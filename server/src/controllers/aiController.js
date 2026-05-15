import { Technician } from "../models/Technician.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { detectCategory, rankTechnicians } from "../utils/aiEngine.js";
import { serializeTechnician } from "../utils/serializers.js";
import { env } from "../config/env.js";
import { analyzeProblemWithGemini } from "../utils/gemini.js";

export const analyzeProblem = asyncHandler(async (request, response) => {
  const { problemText } = request.body;
  if (!problemText?.trim()) {
    throw new AppError("problemText is required", 400);
  }

  const baseFilter = {
    status: "approved",
    "verification.status": "approved"
  };

  try {
    const aiResult = await analyzeProblemWithGemini(problemText);
    
    const category = aiResult.category;
    const requiredSkills = aiResult.requiredSkills || [];
    
    const query = {
      ...baseFilter,
      $or: [
        { category },
        { serviceCategories: { $in: [category] } }
      ]
    };
    
    const candidateTechnicians = await Technician.find(query).lean();
    
    const rankedTechnicians = candidateTechnicians.map(tech => {
      const techSkills = (tech.skills || []).map(s => s.toLowerCase());
      const reqSkills = requiredSkills.map(s => s.toLowerCase());
      
      const matchedSkills = techSkills.filter(s => reqSkills.some(req => req.includes(s) || s.includes(req)));
      
      // Calculate a comprehensive match score out of 100
      let score = 0;
      
      // Skill match is heavily weighted (up to 50 points)
      if (reqSkills.length > 0) {
         score += Math.min(50, (matchedSkills.length / reqSkills.length) * 50);
      } else {
         score += 20; // Base score if no specific skills required
      }
      
      // Rating weight (up to 25 points)
      score += (tech.rating / 5) * 25;
      
      // Experience weight (up to 15 points, maxing out at 10 years)
      score += Math.min(15, (tech.experience / 10) * 15);
      
      // Availability bonus (10 points)
      if (tech.isAvailable) {
        score += 10;
      }
      
      return {
        ...serializeTechnician(tech),
        matchedSkills: tech.skills?.filter(s => matchedSkills.includes(s.toLowerCase())) || [],
        matchScore: Math.round(score),
        aiConfidence: matchedSkills.length > 0 ? "High" : "Medium"
      };
    }).sort((a, b) => b.matchScore - a.matchScore).slice(0, 10);
      
    // Fallback if no specific category matched
    const finalPool = rankedTechnicians.length > 0 
      ? rankedTechnicians 
      : (await Technician.find(baseFilter).sort({ rating: -1, experience: -1, isAvailable: -1 }).limit(10).lean()).map(t => ({
          ...serializeTechnician(t),
          matchedSkills: [],
          matchScore: Math.round((t.rating / 5) * 50 + (t.isAvailable ? 20 : 0)),
          aiConfidence: "Low"
      }));
      
    sendSuccess(response, {
      ...aiResult,
      confidence: "high",
      technicians: finalPool,
      provider: "gemini"
    });
    
  } catch (error) {
    console.warn("[Gemini Fallback Triggered]:", error.message);
    
    const { category, priceRange, confidence } = detectCategory(problemText);

    const technicians =
      confidence === "low"
        ? await Technician.find(baseFilter).lean()
        : await Technician.find({
            ...baseFilter,
            $or: [{ category }, { serviceCategories: { $in: [category] } }]
          }).lean();

    const fallbackPool =
      confidence === "low" && technicians.length === 0
        ? await Technician.find(baseFilter).lean()
        : technicians;

    const ranked = rankTechnicians(fallbackPool, category, problemText).map(serializeTechnician);

    sendSuccess(response, {
      category,
      keywords: [],
      urgency: "Medium",
      priceRange,
      requiredSkills: [],
      problemSummary: "Analyzed using basic keyword matching heuristic.",
      confidence,
      technicians: ranked,
      provider: "heuristic"
    });
  }
});

export const aiAssistantChat = asyncHandler(async (request, response) => {
  const { message, history = [] } = request.body;
  if (!message?.trim()) {
    throw new AppError("message is required", 400);
  }

  const systemPrompt =
    "You are GEN-SERV assistant. Help users with service categories, booking flow, technician selection, and troubleshooting in concise markdown.";

  if (!env.OPENAI_API_KEY) {
    const { category } = detectCategory(message);
    sendSuccess(response, {
      reply: `It sounds like a **${category}** issue. You can start with AI diagnosis, choose a technician, then track booking status live from pending to completed.`,
      provider: "fallback"
    });
    return;
  }

  const apiResponse = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      input: [
        { role: "system", content: [{ type: "input_text", text: systemPrompt }] },
        ...history.slice(-10).map((item) => ({
          role: item.role,
          content: [{ type: "input_text", text: item.content }]
        })),
        { role: "user", content: [{ type: "input_text", text: message }] }
      ],
      max_output_tokens: 400
    })
  });

  if (!apiResponse.ok) {
    throw new AppError("AI provider request failed", 502);
  }
  const json = await apiResponse.json();
  const reply = json.output_text ?? "I could not generate a response. Please try again.";
  sendSuccess(response, { reply, provider: "openai" });
});
