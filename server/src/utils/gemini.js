import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env.js";

const ai = env.GEMINI_API_KEY ? new GoogleGenerativeAI(env.GEMINI_API_KEY) : null;

const AI_DIAGNOSIS_PROMPT = `
You are an expert home services and repair diagnostic AI for the GEN-SERV platform.
Analyze the user's problem description and return ONLY a valid JSON object matching the exact structure below.
Do NOT wrap the output in markdown code blocks. Do NOT include any conversational text. Return raw JSON.

Detect the service category from these primary ones:
- AC Repair
- Plumbing Repair
- Electrical
- Appliance Repair
- General Service

If the problem doesn't clearly match, default to "General Service".

Estimate the price range in Indian Rupees (e.g. "₹1500 - ₹3500").
Determine the urgency: "Low", "Medium", "High", or "Emergency".
Extract 3-5 important keywords.
Suggest 2-4 required technician skills.
Provide a short 1-sentence problemSummary.

Expected JSON Structure:
{
  "category": "string",
  "keywords": ["string", "string"],
  "urgency": "string",
  "priceRange": "string",
  "requiredSkills": ["string", "string"],
  "problemSummary": "string"
}
`;

export async function analyzeProblemWithGemini(problemText) {
  if (!ai) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const model = ai.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      temperature: 0.2, // Low temperature for consistent JSON output
      responseMimeType: "application/json"
    }
  });

  const prompt = `${AI_DIAGNOSIS_PROMPT}\n\nUser Problem:\n"${problemText}"`;

  try {
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Parse the JSON safely
    const parsedData = JSON.parse(responseText);
    
    // Basic validation to ensure required fields exist
    if (!parsedData.category || !parsedData.keywords || !parsedData.problemSummary) {
      throw new Error("Gemini returned incomplete JSON structure.");
    }
    
    return parsedData;
  } catch (error) {
    console.error("[Gemini AI Error]:", error);
    throw new Error("Failed to analyze problem using Gemini AI.");
  }
}
