import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getBudgetingTips(transactions: any[]) {
  const prompt = `Based on these financial transactions: ${JSON.stringify(transactions.slice(-10))}, provide 3 short, actionable budgeting tips for a beginner. 
Format each tip with a bold title and a brief explanation. Keep it encouraging and concise.`;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "Keep tracking your spends to see patterns!";
  } catch (error) {
    console.error("AI Error:", error);
    return "Start by categorizing your daily coffee and snacks!";
  }
}

export async function getSkillResources(skillName: string) {
  const prompt = `I want to learn ${skillName}. Provide a structured learning guide with:
1. **Top Resources**: 2-3 high-quality free resources (videos/articles).
2. **Actionable Steps**: A 3-step plan to get started today.
3. **Pro Tip**: One advanced tip to accelerate learning.
Use clear headings and bullet points. Keep it concise and beginner-friendly.`;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "Check out YouTube for beginner tutorials!";
  } catch (error) {
    return "Search for 'beginner guide to " + skillName + "' on Google!";
  }
}

export async function getTaskShortcuts(taskTitle: string) {
  const prompt = `For the task "${taskTitle}", suggest one way to complete it faster or an automation idea. Keep it brief.`;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "Try breaking it into 15-minute chunks!";
  } catch (error) {
    return "Focus on the most important part first.";
  }
}
