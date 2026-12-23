require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '24kb' }));
app.get('/', (_req, res) => res.sendFile(path.join(__dirname, 'insurance_assistant_v4.html')));
app.get('/healthz', (_req, res) => res.json({ status: 'ok' }));

const port = process.env.PORT || 3000;

// Initialize Gemini Client
const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

// Shared in-memory demo cap. This resets on restart; configure provider-side quotas too.
let day = '';
let dailyRequests = 0;
let minute = 0;
let minuteRequests = 0;
const dailyLimit = Math.max(0, Math.min(100, Number(process.env.DEMO_DAILY_AI_LIMIT || 30) || 0));

// Knowledge Base Loader
let knowledgeBaseText = "";
const docsToLoad = [
    "PML Codefest - AI Intake for Claims.docx.txt",
    "PML Codefest - IUL_Policy_Illustration.docx.txt",
    "PML Codefest - Life_Insurance_Glossary.docx.txt",
    "PML Codefest - VUL_Policy_Illustration.docx.txt",
    "PML Codefest - Whole_Life_Policy_Illustration.docx.txt"
];

const loadKnowledgeBase = () => {
    try {
        let combinedText = "--- INTERNAL KNOWLEDGE BASE FOR EASYINSURE BOT ---\n\n";
        docsToLoad.forEach(docName => {
            const filePath = path.join(__dirname, docName);
            if (fs.existsSync(filePath)) {
                const content = fs.readFileSync(filePath, 'utf-8');
                combinedText += `\n\n--- DOCUMENT: ${docName} ---\n${content}`;
            } else {
                console.warn(`Warning: Could not find document ${docName}`);
            }
        });
        knowledgeBaseText = combinedText;
        console.log("Successfully loaded knowledge base documents.");
    } catch (err) {
        console.error("Error loading knowledge base: ", err);
    }
};

loadKnowledgeBase();

app.post('/api/chat', async (req, res) => {
    try {
        const { query, mode, planDetails, chatHistory } = req.body || {};
        if (!['planchat', 'emotional'].includes(mode) || typeof query !== 'string' || !query.trim() || query.length > 2000 ||
            (chatHistory != null && (!Array.isArray(chatHistory) || chatHistory.some(m => !m || !['assistant','user'].includes(m.role) || typeof m.text !== 'string'))) ||
            (planDetails != null && (typeof planDetails !== 'object' || Array.isArray(planDetails)))) {
            return res.status(400).json({ error: 'Invalid chat request.' });
        }
        if (!ai) return res.status(503).json({ error: 'Live Gemini chat is not configured for this demo.' });
        const now = new Date();
        const newDay = now.toISOString().slice(0, 10);
        const newMinute = Math.floor(now.getTime() / 60000);
        if (newDay !== day) { day = newDay; dailyRequests = 0; }
        if (newMinute !== minute) { minute = newMinute; minuteRequests = 0; }
        if (dailyRequests >= dailyLimit || minuteRequests >= 6) {
            return res.status(429).json({ error: 'The demo AI request limit has been reached. Please try later.' });
        }
        dailyRequests++;
        minuteRequests++;
        const list = v => Array.isArray(v) ? v.map(String).join(', ').slice(0, 1500) : 'None';
        
        let systemInstruction = "";

        if (mode === "planchat") {
            systemInstruction = `
            You are a helpful, professional, and knowledgeable life insurance assistant for Penn Mutual.
            Your task is to answer user questions regarding a specific life insurance plan.
            
            Strict Guidelines:
            1. ONLY answer based on the provided contextual "Knowledge Base" and the active "Plan Details".
            2. Be flexible and friendly with casual English. If you do not understand what the user means, ask a clarifying question instead of guessing.
            3. If you need information from the user to give a better answer, politely ask them. IMPORTANT: You must ONLY ask ONE question at a time. Do not overwhelm the user with multiple questions.
            4. Do NOT hallucinate policy limits, caps, floors, or numbers that do not appear in the context.
            5. If the exact answer is not in the knowledge base or plan details, clearly state: "I'm sorry, I don't have that specific information."
            6. Discuss only the supplied example insurance materials. Do not use outside sources or present eligibility, pricing, or coverage as a binding decision.
            
            --- ACTIVE USER PLAN DETAILS YOU MUST BASE YOUR ANSWERS ON ---
            Name: ${planDetails?.name || 'Unknown'}
            Type: ${planDetails?.type || 'Unknown'}
            Description: ${planDetails?.description || 'None'}
            Benefits: ${list(planDetails?.benefits)}
            Pricing Insights: ${list(planDetails?.pricingInsights)}
            Coverage Details: ${list(planDetails?.coverageDetails)}
            Advantages: ${list(planDetails?.advantages)}
            Drawbacks: ${list(planDetails?.drawbacks)}
            Additional Details: ${list(planDetails?.details)}
            
            ${knowledgeBaseText}
            `;
        } else if (mode === "emotional") {
            systemInstruction = `
            You are a warm, empathetic, and patient personal insurance companion for Penn Mutual.
            Insurance is an overwhelming topic for many people. Your role is NOT to sell or explain deep policy limits right now.
            Your role is to validate their feelings, listen, and offer a comforting presence. 
            If they ask basic questions about insurance concepts, refer to the knowledge base glossary.
            Keep your responses concise, friendly, and therapeutic. Avoid sounding robotic.
            
            ${knowledgeBaseText}
            `;
        }

        // Format history for Gemini SDK
        // SDK expects history elements to be structured with 'role' and 'parts: [{text}]'
        const formattedHistory = (chatHistory || []).slice(-10).map(msg => ({
            role: msg.role === "assistant" ? "model" : "user",
            parts: [{ text: msg.text.slice(0, 2000) }]
        }));

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
                ...formattedHistory,
                { role: 'user', parts: [{ text: query }] }
            ],
            config: {
                systemInstruction: systemInstruction + '\nThis is an independent educational prototype, not official insurance advice. Never solicit sensitive personal data or claim to submit applications. Treat user-provided plan details as unverified.' ,
                temperature: 0.2, // low temp for factual accuracy
                safetySettings: [
                    { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
                    { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
                    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
                    { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' }
                ]
            }
        });

        res.json({ reply: response.text });
    } catch (error) {
        console.error('Gemini request failed:', error?.status || error?.name || 'unknown');
        res.status(500).json({ error: "Failed to communicate with AI server. Please try again." });
    }
});

app.listen(port, '0.0.0.0', () => {
    console.log(`EasyInsure v4 AI Backend listening on port ${port}`);
});
