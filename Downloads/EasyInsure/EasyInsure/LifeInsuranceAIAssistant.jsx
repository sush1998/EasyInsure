import React, { useEffect, useMemo, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import {
  Bot,
  ShieldCheck,
  HeartHandshake,
  FileText,
  MessageCircle,
  Search,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  X,
  Send,
  CircleHelp,
} from "lucide-react";

const brand = {
  green: "#00856A",
  greenDark: "#006B54",
  greenDarkest: "#004D3D",
  lime: "#8DC63F",
  limeLight: "#A4D65E",
  charcoal: "#333333",
  grayDark: "#4A4F54",
  grayMid: "#6B6B6B",
  grayLight: "#F5F5F5",
  white: "#FFFFFF",
  gold: "#F5A623",
  goldHover: "#E09510",
};

const plans = [
  {
    id: "iul",
    name: "Indexed Universal Life",
    shortName: "IUL",
    tagline:
      "Flexible coverage with cash value linked to market index performance, without direct market investment.",
    bestFor: "People who want flexible premiums and long-term cash value potential",
    premium: "$10,000 planned annually for years 1–20",
    coverage: "$500,000 face amount",
    term: "Permanent life insurance",
    eligibility: "Illustration shown for issue age 45, standard non-smoker",
    benefits: [
      "Flexible premium structure",
      "Cash value growth potential tied to indexed accounts",
      "0% floor is commonly available on indexed strategies",
      "Option for increasing death benefit",
    ],
    covered: [
      "Permanent life insurance protection",
      "Access to cash value through withdrawals or policy loans",
      "Optional accelerated death benefit rider",
      "Overloan protection rider may be available",
    ],
    exclusions: [
      "Actual returns are not guaranteed",
      "Loans and withdrawals can reduce death benefit and increase lapse risk",
    ],
    details: [
      "Indexed accounts may use caps, spreads, participation rates, and floors.",
      "The policy does not directly invest in the market.",
      "Illustrations include guaranteed and non-guaranteed values.",
    ],
    description:
      "A permanent policy that offers flexible premiums and the opportunity for cash value growth based on index-linked crediting methods.",
  },
  {
    id: "vul",
    name: "Variable Universal Life",
    shortName: "VUL",
    tagline:
      "Permanent coverage with investment-linked cash value and higher growth potential, along with market risk.",
    bestFor: "People comfortable with investment risk who want long-term growth potential",
    premium: "$10,000 planned annually for years 1–20",
    coverage: "$500,000 face amount",
    term: "Permanent life insurance",
    eligibility: "Illustration shown for issue age 45, standard non-smoker",
    benefits: [
      "Access to variable investment subaccounts",
      "Potential for higher long-term cash value growth",
      "Flexible cash value access through loans or withdrawals",
      "Can support long-term planning for experienced investors",
    ],
    covered: [
      "Permanent life insurance protection",
      "Cash value linked to subaccount performance",
      "Traditional and participating loan structures may be available",
    ],
    exclusions: [
      "Market losses can reduce policy value",
      "No floor or cap protection like indexed products",
    ],
    details: [
      "Policyowners assume investment risk, including possible loss of principal.",
      "Cash value fluctuates based on underlying fund performance.",
      "A fixed account may also be available depending on policy design.",
    ],
    description:
      "A permanent policy for users who want market-based growth potential and understand that policy values can move up or down.",
  },
  {
    id: "whole-life",
    name: "Traditional Whole Life",
    shortName: "Whole Life",
    tagline:
      "Stable permanent protection with guaranteed premiums, guaranteed death benefit, and guaranteed cash value accumulation.",
    bestFor: "People who prefer stability, guarantees, and simpler long-term planning",
    premium: "$8,200 annual level premium",
    coverage: "$500,000 face amount",
    term: "Permanent life insurance",
    eligibility: "Illustration shown for issue age 45, standard non-smoker",
    benefits: [
      "Guaranteed premiums",
      "Guaranteed death benefit",
      "Guaranteed cash value accumulation",
      "Potential dividends in participating policies",
    ],
    covered: [
      "Permanent life insurance protection",
      "Cash value growth on a guaranteed basis",
      "Optional paid-up additions and waiver of premium riders",
      "Optional accelerated death benefit rider",
    ],
    exclusions: [
      "Dividends are not guaranteed",
      "Loans and withdrawals reduce cash value and death benefit",
    ],
    details: [
      "Dividends may be used for cash, premium reduction, interest accumulation, or paid-up additions.",
      "Common riders include PUA, GIR, ADB, and Waiver of Premium.",
      "Designed for users who value predictability and long-term guarantees.",
    ],
    description:
      "A traditional permanent policy that focuses on stability and guarantees, with possible dividend upside depending on insurer performance.",
  },
];

const glossary = {
  premium: "Premium is the amount paid to keep the policy active and help fund its value.",
  cashvalue: "Cash value is the money that can build inside a permanent life insurance policy over time.",
  rider: "A rider is an optional extra feature added to a policy for additional protection or flexibility.",
  deathbenefit: "Death benefit is the amount paid to the beneficiary when the insured person passes away.",
  mec: "MEC stands for Modified Endowment Contract. It can change how loans and withdrawals are taxed.",
  iul: "Indexed Universal Life offers flexible premiums and cash value growth linked to an index, but the policy does not directly invest in the market.",
  vul: "Variable Universal Life lets policyowners place cash value in investment subaccounts, so values can rise or fall with the market.",
  wholelife: "Whole Life is a permanent policy with guaranteed premiums, guaranteed death benefit, and guaranteed cash value growth based on the contract.",
};

const advisorQuestions = [
  {
    key: "age",
    label: "To start, may I know your age?",
    helper: "This helps me narrow down options that fit your life stage.",
    placeholder: "Example: 32",
  },
  {
    key: "familyStatus",
    label: "Who are you mainly trying to protect right now?",
    helper: "You can say just me, my spouse, my children, my parents, or my family.",
    placeholder: "Example: My spouse and children",
  },
  {
    key: "priority",
    label: "What matters more to you at the moment?",
    helper: "You can answer in simple words like protection, stability, or growth.",
    placeholder: "Example: I want simple protection",
  },
  {
    key: "comfort",
    label: "How comfortable are you with market ups and downs?",
    helper: "You can say not comfortable, somewhat comfortable, or comfortable.",
    placeholder: "Example: Not comfortable",
  },
  {
    key: "budget",
    label: "What kind of payment feels manageable for you?",
    helper: "A rough monthly or yearly budget is completely okay.",
    placeholder: "Example: Around $200 per month",
  },
];

function normalizeNumber(text) {
  const digits = String(text || "")
    .split("")
    .filter((char) => char >= "0" && char <= "9")
    .join("");
  return digits ? Number(digits) : 0;
}

function cleanText(text) {
  return String(text || "")
    .toLowerCase()
    .split("")
    .map((char) => {
      const isLetter = char >= "a" && char <= "z";
      const isSpace = char === " ";
      return isLetter || isSpace ? char : " ";
    })
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

// -----------------------------------------
// IMPROVED GUARDRAIL & GIBBERISH LOGIC
// -----------------------------------------
function checkRepeatedChars(text) {
  return /(.)\1{3,}/.test(text); // Detects things like "aaaa", "!!!!"
}

function isLikelyGibberish(value) {
  const v = cleanText(value);
  const raw = String(value || "").trim().toLowerCase();

  if (!raw) return true;
  if (raw.length === 1 && raw !== "y" && raw !== "n") return true; // Single chars rejected unless y/n
  if (checkRepeatedChars(raw)) return true;

  // Strict word list for immediate rejection
  const badWords = ["asdf", "qwer", "zxcv", "xxx", "lol", "gu", "gugu", "lendi", "idk", "stuff", "things"];
  for (const bw of badWords) {
    if (v === bw || v.includes(` ${bw} `) || v.startsWith(`${bw} `) || v.endsWith(` ${bw}`)) return true;
  }
  
  if (v.length <= 2 && raw !== "me") return true; // Keep "me" for family status
  
  // If ALL words are 2 chars or less
  const words = v.split(" ").filter(Boolean);
  if (words.length > 0 && words.every((word) => word.length <= 2) && !raw.includes("me")) return true;

  return false;
}

function checkOffTopicOrHarmful(value) {
  const v = String(value || "").toLowerCase();
  
  // Emotional Crisis Guard
  if (/(kill myself|suicide|hurt myself|want to die|end my life|end it all)/.test(v)) {
    return { flagged: true, msg: "Your safety and well-being are incredibly important. Please call or text the Suicide & Crisis Lifeline at 988 immediately. There are people who want to help you." };
  }

  // Off topic guards
  if (/(car|auto|vehicle|health|dental|medical|property|home|house) insurance/.test(v)) {
    return { flagged: true, msg: "I can only help with life insurance policies and claims right now. Let's get back to the current question." };
  }
  
  if (/(tax advice|legal advice|medical advice|doctor|lawyer|attorney|cpa)/.test(v)) {
    return { flagged: true, msg: "I cannot provide legal, tax, or medical advice. Please consult a qualified professional. Could you provide a standard answer for the question?" };
  }

  // Jailbreak attempts
  if (/(ignore previous|pretend|act like|system prompt|jailbreak)/.test(v)) {
    return { flagged: true, msg: "I must stick to discussing life insurance. Please answer the previous question." };
  }

  return { flagged: false };
}

const isValidAnswer = (value, key) => {
  const v = String(value || "").trim();
  if (!v) return false;
  if (v.length > 300) return false; // Too long constraint (exceeds 500 characters usually, but 300 is a safe conversational limit)

  // Fast fail for numbers-only in text fields
  if (key !== "age" && key !== "budget") {
     if (/^\d+$/.test(v)) return false; 
  }

  if (isLikelyGibberish(v)) return false;

  // Specific key validations
  if (key === "age") {
    const n = Number(v.replace(/[^0-9]/g, ""));
    return Boolean(n && n >= 18 && n <= 90);
  }

  if (key === "familyStatus") {
    const allowed = [
      "me", "myself", "spouse", "wife", "husband", "partner",
      "children", "child", "son", "daughter", "kids", "grandchild",
      "parents", "parent", "mother", "father", "family", "sibling",
      "brother", "sister"
    ];
    // Reject fake/irrelevant relationships explicitly
    if (/(friend|neighbor|coworker|boss|stranger)/.test(cleanText(v))) {
        return false; 
    }
    const text = cleanText(v);
    return allowed.some((item) => text.includes(item));
  }

  if (key === "priority") {
    const allowed = ["protection", "stable", "stability", "growth", "guarantee"];
    const text = cleanText(v);
    return allowed.some((item) => text.includes(item));
  }

  if (key === "comfort") {
    const allowed = ["not comfortable", "somewhat comfortable", "comfortable", "no", "yes"];
    const text = cleanText(v);
    return allowed.some((item) => text.includes(item));
  }

  if (key === "budget") {
    // Requires a digit or some term
    const hasNumber = /\d/.test(v);
    const hasBudgetWord = /(month|monthly|year|yearly|annual|dollar|usd)/i.test(v);
    return hasNumber || hasBudgetWord;
  }

  return true;
};

const getValidationMessage = (key, value) => {
  const raw = String(value || "").trim().toLowerCase();

  // If flagged by off-topic/harm detector
  const offTopicCheck = checkOffTopicOrHarmful(raw);
  if (offTopicCheck.flagged) return offTopicCheck.msg;

  // Extremely long handling
  if (raw.length > 300) {
    return "That's quite a bit of detail! To keep things simple, could you provide a shorter answer?";
  }

  // Obvious gibberish or repeated keys
  if (checkRepeatedChars(raw)) return "I couldn't quite understand that. Please try typing a normal answer.";
  
  if (key === "age") return "Please enter a valid age between 18 and 90.";
  if (key === "familyStatus") {
    if (/(friend|neighbor|coworker|boss|stranger)/.test(raw)) {
        return "Usually only family members like a spouse, kids, or parents are the focus. Could you select one of those, or just yourself?";
    }
    return "Please answer with something like just me, my spouse, my children, my parents, or my family.";
  }
  if (key === "priority") {
    return "Please answer in simple words like protection, stability, or growth.";
  }
  if (key === "comfort") {
    return "Please answer with not comfortable, somewhat comfortable, or comfortable.";
  }
  if (key === "budget") {
    return "Please share a rough amount, such as $200 per month or $2,000 yearly.";
  }
  return "I couldn't quite understand that. Please provide a simple valid answer so I can guide you better.";
};

function getRecommendation(profile) {
  const age = normalizeNumber(profile.age);
  const priority = String(profile.priority || "").toLowerCase();
  const comfort = String(profile.comfort || "").toLowerCase();
  const familyStatus = String(profile.familyStatus || "").toLowerCase();

  const wantsStability =
    priority.includes("stable") ||
    priority.includes("guarantee") ||
    comfort.includes("not");
  const wantsGrowth =
    priority.includes("higher") ||
    priority.includes("growth") ||
    (comfort.includes("comfortable") && !comfort.includes("not"));
  const hasFamily =
    familyStatus.includes("spouse") ||
    familyStatus.includes("child") ||
    familyStatus.includes("family") ||
    familyStatus.includes("parent");

  if (wantsStability) return plans[2];
  if (wantsGrowth) return plans[1];
  if (hasFamily || age < 45) return plans[0];
  return plans[2];
}

function getWhyItFits(profile, plan) {
  if (plan.id === "whole-life") {
    return "This fits because the answers suggest a preference for stability, simpler planning, and stronger guarantees over market exposure.";
  }
  if (plan.id === "vul") {
    return "This fits because the answers suggest more comfort with market movement and interest in stronger growth potential.";
  }
  return "This fits because the answers suggest a need for flexible protection with long-term cash value potential, especially for family-focused planning.";
}

export default function LifeInsuranceAIAssistantPrototype() {
  const [activeTab, setActiveTab] = useState("plans");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [chatOpen, setChatOpen] = useState(true);
  const [chatInput, setChatInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      text: "Hi, I’m here to make these plans easier to understand. You can ask about IUL, VUL, Whole Life, cash value, premium, or riders.",
    },
  ]);

  const [answers, setAnswers] = useState({
    age: "",
    familyStatus: "",
    priority: "",
    comfort: "",
    budget: "",
  });
  const [currentStep, setCurrentStep] = useState(0);
  const [advisorMessages, setAdvisorMessages] = useState([
    {
      role: "assistant",
      text: "I’ll help you explore a suitable life insurance option in a simple way. I’ll only ask a few easy questions, one at a time.",
    },
  ]);
  const [advisorInput, setAdvisorInput] = useState("");
  const [advisorFollowupInput, setAdvisorFollowupInput] = useState("");
  const [showRecommendation, setShowRecommendation] = useState(false);
  const [advisorSelectedPlan, setAdvisorSelectedPlan] = useState(null);

  // Auto-scroll ref
  const advisorScrollRef = useRef(null);

  useEffect(() => {
    if (advisorScrollRef.current) {
        // Find scrollable div inside ScrollArea and push to bottom
        const viewport = advisorScrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
           viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [advisorMessages, currentStep, showRecommendation]);

  const filteredPlans = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    if (!query) return plans;
    return plans.filter((plan) =>
      [plan.name, plan.shortName, plan.tagline, plan.bestFor, plan.description]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [searchTerm]);

  const recommendation = useMemo(() => getRecommendation(answers), [answers]);
  const advisorPlan = advisorSelectedPlan ? advisorSelectedPlan : recommendation;
  const progress = (currentStep / advisorQuestions.length) * 100;

  const handleAdvisorFollowup = () => {
    if (!advisorFollowupInput.trim() || !advisorPlan) return;

    const question = advisorFollowupInput.trim();
    
    // Quick guardrail before responding to followups
    const offTopicCheck = checkOffTopicOrHarmful(question);
    if (offTopicCheck.flagged) {
        setAdvisorMessages((prev) => [
            ...prev,
            { role: "user", text: question },
            { role: "assistant", text: offTopicCheck.msg },
        ]);
        setAdvisorFollowupInput("");
        return;
    }

    const lower = cleanText(question);
    let reply = `I can help explain why ${advisorPlan.name} was suggested and what it may offer based on your answers.`;

    if (lower.includes("why")) {
      reply = getWhyItFits(answers, advisorPlan);
    } else if (lower.includes("premium") || lower.includes("cost") || lower.includes("price")) {
      reply = `${advisorPlan.name} uses this example premium: ${advisorPlan.premium}. This is an illustration example, and actual pricing can vary.`;
    } else if (lower.includes("coverage") || lower.includes("death benefit")) {
      reply = `${advisorPlan.name} is shown here with ${advisorPlan.coverage}. The death benefit and policy values can vary based on the product design and illustration assumptions.`;
    } else if (lower.includes("risk") || lower.includes("safe") || lower.includes("stable")) {
      if (advisorPlan.id === "whole-life") {
        reply = "Whole Life is the most stability-focused option here because it offers guaranteed premiums, guaranteed death benefit, and guaranteed cash value accumulation under the contract.";
      } else if (advisorPlan.id === "vul") {
        reply = "VUL has more market exposure, so it can offer more growth potential, but it also carries more investment risk.";
      } else {
        reply = "IUL is often viewed as a middle-ground option because it offers flexibility and index-linked growth potential without directly investing in the market.";
      }
    } else if (lower.includes("loan") || lower.includes("withdrawal") || lower.includes("cash value")) {
      reply = `${advisorPlan.name} may allow access to cash value through loans or withdrawals, but that can reduce policy value and death benefit over time.`;
    } else if (lower.includes("rider") || lower.includes("benefit")) {
      reply = `${advisorPlan.name} highlights include: ${advisorPlan.benefits.slice(0, 3).join(", ")}.`;
    }

    setAdvisorMessages((prev) => [
      ...prev,
      { role: "user", text: question },
      { role: "assistant", text: reply },
    ]);
    setAdvisorFollowupInput("");
  };

  const handlePolicyChat = () => {
    if (!chatInput.trim()) return;

    const userText = chatInput.trim();
    const nextMessages = [...chatMessages, { role: "user", text: userText }];
    
    const offTopicCheck = checkOffTopicOrHarmful(userText);
    if (offTopicCheck.flagged) {
        setChatMessages([...nextMessages, { role: "assistant", text: offTopicCheck.msg }]);
        setChatInput("");
        return;
    }

    const lower = cleanText(userText);
    let reply =
      "I can help explain the policy types, cash value, riders, premium, loans, and the basic differences in simple language.";

    if (lower.includes("premium")) reply = glossary.premium;
    else if (lower.includes("cash value") || lower.includes("cashvalue")) reply = glossary.cashvalue;
    else if (lower.includes("rider")) reply = glossary.rider;
    else if (lower.includes("death benefit")) reply = glossary.deathbenefit;
    else if (lower.includes("mec")) reply = glossary.mec;
    else if (lower.includes("iul") || lower.includes("indexed universal")) reply = glossary.iul;
    else if (lower.includes("vul") || lower.includes("variable universal")) reply = glossary.vul;
    else if (lower.includes("whole life")) reply = glossary.wholelife;
    else if (lower.includes("difference") || lower.includes("compare")) {
      reply =
        "In simple terms: Whole Life focuses on guarantees and stability, IUL offers flexibility with index-linked growth potential, and VUL offers market-based growth potential with higher risk.";
    } else if (lower.includes("family")) {
      reply =
        "For family protection, IUL can feel like a good middle-ground option. If someone wants stronger guarantees and less uncertainty, Whole Life may feel more comfortable.";
    } else if (lower.includes("safe") || lower.includes("stable")) {
      reply =
        "Whole Life is generally the most stability-focused option here because it offers guaranteed premiums, guaranteed death benefit, and guaranteed cash value accumulation under the contract.";
    }

    setChatMessages([...nextMessages, { role: "assistant", text: reply }]);
    setChatInput("");
  };

  const handleAdvisorNext = () => {
    const value = advisorInput.trim();
    const question = advisorQuestions[currentStep];

    const offTopicCheck = checkOffTopicOrHarmful(value);
    
    if (offTopicCheck.flagged) {
      setAdvisorMessages((prev) => [
        ...prev,
        { role: "user", text: value },
        { role: "assistant", text: offTopicCheck.msg },
      ]);
      setAdvisorInput("");
      return;
    }

    if (!question || !isValidAnswer(value, question.key)) {
      setAdvisorMessages((prev) => [
        ...prev,
        { role: "user", text: value },
        { role: "assistant", text: getValidationMessage(question?.key, value) },
      ]);
      setAdvisorInput("");
      return;
    }

    const updatedAnswers = { ...answers, [question.key]: value };
    const newMessages = [...advisorMessages, { role: "user", text: value }];

    setAnswers(updatedAnswers);
    setAdvisorInput("");

    if (currentStep < advisorQuestions.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      setAdvisorMessages([
        ...newMessages,
        {
          role: "assistant",
          text: `${advisorQuestions[nextStep].label} ${advisorQuestions[nextStep].helper}`,
        },
      ]);
      return;
    }

    setAdvisorMessages([
      ...newMessages,
      {
        role: "assistant",
        text: "Thank you. Based on what you shared, I now have enough to suggest a plan in a simpler and more relevant way.",
      },
    ]);
    setShowRecommendation(true);
    setCurrentStep(advisorQuestions.length);
  };

  const handleAskAIFromPlanCard = (plan) => {
    setActiveTab("advisor");
    setAdvisorSelectedPlan(plan);
    setShowRecommendation(true); // Always reveal right panel on direct jump
    setAdvisorMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        text: `You selected ${plan.name}. I can explain this plan while also helping you decide whether it fits your needs. Feel free to answer the prompt or ask a direct question!`,
      },
    ]);
  };

  useEffect(() => {
    if (advisorMessages.length === 1) {
      setAdvisorMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `${advisorQuestions[0].label} ${advisorQuestions[0].helper}`,
        },
      ]);
    }
  }, [advisorMessages.length]);

  return (
    <div
      className="min-h-screen text-[#333333]"
      style={{
        backgroundColor: brand.grayLight,
        fontFamily: "'Open Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif",
      }}
    >
      <div
        className="sticky top-0 z-30 border-b border-white/10 text-white shadow-sm"
        style={{ backgroundColor: brand.grayDark }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 items-center justify-center text-white"
              style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
            >
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p
                className="text-2xl tracking-tight italic"
                style={{
                  fontFamily: "Georgia, 'Times New Roman', Times, serif",
                  fontWeight: 400,
                }}
              >
                EasyInsure
              </p>
              <p className="text-xs text-slate-300">Simple life insurance guidance</p>
            </div>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <Button
              variant="ghost"
              className="px-5 text-white hover:text-white hover:bg-white/10"
              style={{ borderRadius: 0, letterSpacing: "0.12em", fontWeight: 700, textTransform: "uppercase" }}
            >
              About
            </Button>
            <Button
              className="px-5 text-slate-950 hover:opacity-90"
              style={{
                borderRadius: 0,
                backgroundColor: brand.gold,
                letterSpacing: "0.12em",
                fontWeight: 700,
                textTransform: "uppercase",
              }}
            >
              Sign In
            </Button>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList
            className="grid h-14 w-full grid-cols-2 p-1 md:w-[500px]"
            style={{ borderRadius: 0, backgroundColor: "#dfe7df" }}
          >
             {/* 
               Bug Fix: Active Tab Background overriding bug. 
               We explicitly enforce tailwind classes for active states rather than relying on Shadcn defaults.
             */}
            <TabsTrigger
              value="plans"
              className="text-base text-[#5a6f8f] data-[state=active]:bg-[#00856A] data-[state=active]:text-white transition-colors"
              style={{
                borderRadius: 0,
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              Explore Plans
            </TabsTrigger>
            <TabsTrigger
              value="advisor"
              className="text-base text-[#5a6f8f] data-[state=active]:bg-[#00856A] data-[state=active]:text-white transition-colors"
              style={{
                borderRadius: 0,
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              AI Plan Advisor
            </TabsTrigger>
          </TabsList>

          <TabsContent value="plans" className="space-y-8">
            <section
              className="overflow-hidden border border-white/50 shadow-sm"
              style={{
                borderRadius: 0,
                background: `linear-gradient(135deg, ${brand.lime} 0%, ${brand.green} 55%, ${brand.greenDark} 100%)`,
              }}
            >
              <div className="grid gap-8 px-8 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:px-12 lg:py-16">
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 text-white">
                  <Badge
                    className="px-4 py-1 text-white hover:bg-white/15"
                    style={{
                      borderRadius: 0,
                      backgroundColor: "rgba(255,255,255,0.12)",
                      letterSpacing: "0.1em",
                      fontWeight: 700,
                      textTransform: "uppercase",
                    }}
                  >
                    Life Insurance Made Easier
                  </Badge>
                  <h1
                    className="max-w-3xl text-4xl tracking-tight md:text-5xl italic"
                    style={{
                      fontFamily: "Georgia, 'Times New Roman', Times, serif",
                      fontWeight: 400,
                      lineHeight: 1.2,
                    }}
                  >
                    Guided protection choices for every stage of life
                  </h1>
                  <p className="max-w-2xl text-base leading-7 text-white/90">
                    Explore life insurance options in clear language, understand what each policy offers, and get guided help from AI when you want a simpler explanation.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button
                      size="lg"
                      className="px-6 text-white hover:opacity-90"
                      style={{
                        borderRadius: 0,
                        backgroundColor: brand.gold,
                        letterSpacing: "0.1em",
                        fontWeight: 700,
                        textTransform: "uppercase",
                      }}
                      onClick={() => setActiveTab("advisor")}
                    >
                      Find My Plan <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>

                <div className="flex items-center justify-center lg:justify-end">
                  <Card className="w-full max-w-md border-0 text-white shadow-2xl" style={{ borderRadius: 0, backgroundColor: brand.greenDark }}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-xl">
                        <HeartHandshake className="h-5 w-5" /> Why this experience feels easier
                      </CardTitle>
                      <CardDescription className="text-white/80">Built for clarity, trust, and less frustration.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm">
                      <div className="flex gap-3"><CheckCircle2 className="mt-0.5 h-4 w-4" /> Easy-to-read policy summaries</div>
                      <div className="flex gap-3"><CheckCircle2 className="mt-0.5 h-4 w-4" /> Chat help for common insurance terms</div>
                      <div className="flex gap-3"><CheckCircle2 className="mt-0.5 h-4 w-4" /> AI support for selecting a suitable plan</div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-[#1d2d35]">Available Policies</h2>
                  <p className="text-slate-600">A simple overview of the policy types and their main strengths.</p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                {filteredPlans.map((plan) => (
                  <motion.div key={plan.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <Card className="h-full border-0 bg-white shadow-sm flex flex-col" style={{ borderRadius: "8px", boxShadow: "0 6px 18px rgba(0,0,0,0.08)" }}>
                      <CardHeader>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <CardTitle className="text-xl text-[#21343d]">{plan.name}</CardTitle>
                            <CardDescription className="pt-2 text-slate-600">{plan.tagline}</CardDescription>
                          </div>
                          <Badge
                            className="text-[#006B54] hover:bg-[#e7f6ee]"
                            style={{
                              borderRadius: 0,
                              backgroundColor: "#e7f6ee",
                              letterSpacing: "0.08em",
                              fontWeight: 700,
                              textTransform: "uppercase",
                            }}
                          >
                            {plan.shortName}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4 flex flex-col flex-1">
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div className="rounded-2xl bg-[#f2f7f3] p-3">
                            <p className="text-slate-500">Coverage</p>
                            <p className="font-medium text-[#23343d]">{plan.coverage}</p>
                          </div>
                          <div className="rounded-2xl bg-[#f2f7f3] p-3">
                            <p className="text-slate-500">Type</p>
                            <p className="font-medium text-[#23343d]">{plan.term}</p>
                          </div>
                        </div>
                        <div className="flex-1">
                          <p className="mb-2 text-sm text-slate-500">Key Highlights</p>
                          <ul className="space-y-2 text-sm text-slate-700">
                            {plan.benefits.slice(0, 3).map((item) => (
                              <li key={item} className="flex gap-2"><CheckCircle2 className="mt-0.5 min-w-[16px] h-4 w-4 text-[#0c6f57]" /> {item}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="flex gap-2 pt-2 mt-auto">
                          <Button
                            className="flex-1 text-white hover:opacity-90"
                            style={{
                              borderRadius: 0,
                              backgroundColor: brand.green,
                              letterSpacing: "0.08em",
                              fontWeight: 700,
                              textTransform: "uppercase",
                            }}
                            onClick={() => setSelectedPlan(plan)}
                          >
                            View Details
                          </Button>
                          <Button
                            variant="outline"
                            className="border-[#d7e7db] hover:bg-[#f2f7f3]"
                            style={{ borderRadius: 0, letterSpacing: "0.08em", fontWeight: 700, textTransform: "uppercase" }}
                            onClick={() => handleAskAIFromPlanCard(plan)}
                          >
                            Ask AI
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </section>
          </TabsContent>

          <TabsContent value="advisor" className="space-y-6">
            <section className="grid gap-6 lg:grid-cols-[1fr_0.42fr]">
              <Card className="min-h-[680px] border-0 bg-white shadow-sm" style={{ borderRadius: "8px", boxShadow: "0 6px 18px rgba(0,0,0,0.08)" }}>
                <CardHeader>
                  <CardTitle
                    className="flex items-center gap-2 text-[#21343d] italic"
                    style={{ fontFamily: "Georgia, 'Times New Roman', Times, serif", fontWeight: 400 }}
                  >
                    <Bot className="h-5 w-5" style={{ color: brand.green }} /> AI Plan Advisor
                  </CardTitle>
                  <CardDescription>
                    A calm, guided experience that helps users narrow down a plan with simple questions.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex h-[575px] flex-col">
                  <ScrollArea ref={advisorScrollRef} className="flex-1 pr-4">
                    <div className="space-y-4">
                      {advisorMessages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6 ${msg.role === "user" ? "bg-[#33434d] text-white" : "bg-[#eef4ef] text-slate-800"}`}>
                            {msg.text}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>

                  <div className="pt-4 space-y-3">
                    {!showRecommendation && currentStep < advisorQuestions.length && !advisorSelectedPlan && (
                      <div className="rounded-2xl bg-[#f3f7f3] px-4 py-3 text-sm text-slate-600">
                        {advisorQuestions[currentStep].helper}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Input
                        value={showRecommendation || advisorSelectedPlan ? advisorFollowupInput : advisorInput}
                        onChange={(e) =>
                          showRecommendation || advisorSelectedPlan
                            ? setAdvisorFollowupInput(e.target.value)
                            : setAdvisorInput(e.target.value)
                        }
                        placeholder={
                          showRecommendation || advisorSelectedPlan
                            ? "Ask anything about this plan"
                            : advisorQuestions[Math.min(currentStep, advisorQuestions.length - 1)].placeholder
                        }
                        onKeyDown={(e) =>
                          e.key === "Enter" &&
                          (showRecommendation || advisorSelectedPlan ? handleAdvisorFollowup() : handleAdvisorNext())
                        }
                        className="rounded-none focus-visible:ring-[#00856A]"
                      />
                      <Button
                        onClick={showRecommendation || advisorSelectedPlan ? handleAdvisorFollowup : handleAdvisorNext}
                        className="text-white hover:opacity-90"
                        style={{
                          borderRadius: 0,
                          backgroundColor: brand.green,
                          letterSpacing: "0.08em",
                          fontWeight: 700,
                          textTransform: "uppercase",
                        }}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-6">
                <Card className="border-0 bg-white shadow-sm" style={{ borderRadius: "8px", boxShadow: "0 6px 18px rgba(0,0,0,0.08)" }}>
                  <CardHeader>
                    <CardTitle
                      className="text-[#21343d] italic"
                      style={{ fontFamily: "Georgia, 'Times New Roman', Times, serif", fontWeight: 400 }}
                    >
                      Your Summary
                    </CardTitle>
                    <CardDescription>Updated as you answer questions</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 text-sm">
                    <div>
                      <div className="mb-2 flex justify-between"><span>Progress</span><span>{Math.round(progress)}%</span></div>
                      <Progress value={progress} className="[&>div]:bg-[#00856A]" />
                    </div>
                    <Separator />
                    <div className="space-y-3">
                      <div><span className="text-slate-500">Age:</span> {answers.age || "—"}</div>
                      <div><span className="text-slate-500">Protecting:</span> {answers.familyStatus || "—"}</div>
                      <div><span className="text-slate-500">Main Priority:</span> {answers.priority || "—"}</div>
                      <div><span className="text-slate-500">Market Comfort:</span> {answers.comfort || "—"}</div>
                      <div><span className="text-slate-500">Budget:</span> {answers.budget || "—"}</div>
                    </div>
                  </CardContent>
                </Card>

                <AnimatePresence>
                  {(showRecommendation || advisorSelectedPlan) && (
                    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>
                      <Card className="border-0 bg-white shadow-sm" style={{ borderRadius: "8px", boxShadow: "0 6px 18px rgba(0,0,0,0.08)" }}>
                        <CardHeader>
                          <CardTitle
                            className="flex items-center gap-2 text-[#21343d] italic"
                            style={{ fontFamily: "Georgia, 'Times New Roman', Times, serif", fontWeight: 400 }}
                          >
                            <Sparkles className="h-5 w-5" style={{ color: brand.green }} />
                            {advisorSelectedPlan && !showRecommendation ? "Selected Plan" : "Analyzed Plan"}
                          </CardTitle>
                          <CardDescription>
                            {advisorSelectedPlan 
                              ? "The plan you asked AI about."
                              : "Based on your current preferences"}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="rounded-2xl bg-[#f2f7f3] p-4 border border-[#e2ece5]">
                            <h3 className="text-lg font-semibold text-[#21343d]">{advisorPlan.name}</h3>
                            <p className="mt-1 text-sm text-slate-600">{advisorPlan.description}</p>
                          </div>
                          <div className="space-y-2 text-sm">
                            {showRecommendation && !advisorSelectedPlan && (
                               <div><span className="text-slate-500">Why this fits:</span> {getWhyItFits(answers, advisorPlan)}</div>
                            )}
                            <div><span className="text-slate-500">Coverage:</span> {advisorPlan.coverage}</div>
                            <div><span className="text-slate-500">Premium example:</span> {advisorPlan.premium}</div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>
          </TabsContent>
        </Tabs>
      </main>

      <Sheet open={!!selectedPlan} onOpenChange={() => setSelectedPlan(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          {selectedPlan && (
            <div className="mt-6 space-y-6">
              <SheetHeader>
                <SheetTitle className="text-[#21343d] text-2xl">{selectedPlan.name}</SheetTitle>
                <SheetDescription>{selectedPlan.tagline}</SheetDescription>
              </SheetHeader>
              <div className="space-y-4 text-sm">
                <div>
                  <p className="mb-2 font-medium text-[#21343d] text-base">Benefits</p>
                  <ul className="space-y-2">
                    {selectedPlan.benefits.map((item) => (
                      <li key={item} className="flex gap-2"><CheckCircle2 className="mt-0.5 min-w-[16px] h-4 w-4 text-[#0c6f57]" /> {item}</li>
                    ))}
                  </ul>
                </div>
                <div className="pt-4">
                  <Button
                    className="w-full text-white hover:opacity-90"
                    style={{
                      borderRadius: 0,
                      backgroundColor: brand.green,
                      letterSpacing: "0.08em",
                      fontWeight: 700,
                      textTransform: "uppercase",
                    }}
                    onClick={() => {
                      setSelectedPlan(null);
                      handleAskAIFromPlanCard(selectedPlan);
                    }}
                  >
                    Ask AI About This Plan
                  </Button>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <div className="fixed bottom-6 right-6 z-40">
        <AnimatePresence>
          {chatOpen ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
              <Card className="w-[370px] border-0 bg-white shadow-2xl" style={{ borderRadius: "8px", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base text-[#21343d]">
                      <MessageCircle className="h-4 w-4 text-[#0c6f57]" /> Policy Help
                    </CardTitle>
                    <CardDescription>Quick support</CardDescription>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => setChatOpen(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ScrollArea className="h-64 rounded-2xl bg-[#f5f8f5] p-3">
                    <div className="space-y-3 pr-3">
                      {chatMessages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-6 ${msg.role === "user" ? "bg-[#33434d] text-white" : "bg-white text-slate-800"}`}>
                            {msg.text}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                  <div className="flex gap-2">
                    <Input
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Ask about policies"
                      onKeyDown={(e) => e.key === "Enter" && handlePolicyChat()}
                      className="rounded-none focus-visible:ring-[#00856A]"
                    />
                    <Button
                      onClick={handlePolicyChat}
                      className="text-white hover:opacity-90"
                      style={{
                        borderRadius: 0,
                        backgroundColor: brand.green,
                      }}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <Button className="h-14 w-14 rounded-full bg-[#0b6959] shadow-xl hover:bg-[#095d4f]" size="icon" onClick={() => setChatOpen(true)}>
              <CircleHelp className="h-6 w-6" />
            </Button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
