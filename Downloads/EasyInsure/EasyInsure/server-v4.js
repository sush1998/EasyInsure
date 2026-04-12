require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');

const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 3000;

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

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
        const { query, mode, planDetails, chatHistory } = req.body;
        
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
            6. IMPORTANT: You are strictly limited to Penn Mutual insurance. If you use Google Search, you MUST append "site:pennmutual.com" to your search query. You MUST absolutely refuse to discuss, compare against, or reference any other insurance company's plans from the internet.
            
            --- ACTIVE USER PLAN DETAILS YOU MUST BASE YOUR ANSWERS ON ---
            Name: ${planDetails?.name || 'Unknown'}
            Type: ${planDetails?.type || 'Unknown'}
            Description: ${planDetails?.description || 'None'}
            Benefits: ${planDetails?.benefits?.join(", ") || 'None'}
            Pricing Insights: ${planDetails?.pricingInsights?.join(", ") || 'None'}
            Coverage Details: ${planDetails?.coverageDetails?.join(", ") || 'None'}
            Advantages: ${planDetails?.advantages?.join(", ") || 'None'}
            Drawbacks: ${planDetails?.drawbacks?.join(", ") || 'None'}
            Additional Details: ${planDetails?.details?.join(" ") || 'None'}
            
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
        const formattedHistory = (chatHistory || []).map(msg => ({
            role: msg.role === "assistant" ? "model" : "user",
            parts: [{ text: msg.text }]
        }));

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
                ...formattedHistory,
                { role: 'user', parts: [{ text: query }] }
            ],
            config: {
                systemInstruction: systemInstruction,
                temperature: 0.2, // low temp for factual accuracy
                tools: [{ googleSearch: {} }], // Enable Google Search Grounding for Penn Mutual websites context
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
        console.error("Gemini API Error:", error);
        res.status(500).json({ error: "Failed to communicate with AI server. Please try again." });
    }
});

app.listen(port, () => {
    console.log(`EasyInsure v4 AI Backend listening on port ${port}`);
});
