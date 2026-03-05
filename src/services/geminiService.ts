import { GoogleGenAI } from "@google/genai";

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }
  return new GoogleGenAI({ apiKey });
};

export async function askGemini(prompt: string, systemInstruction?: string) {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        systemInstruction: systemInstruction || "You are a helpful assistant for a Power Management System called PLTD Immanuel. You help users understand their billing, customers, and system settings.",
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Maaf, saya sedang mengalami gangguan teknis. Silakan coba lagi nanti.";
  }
}

export async function analyzeStats(stats: any) {
  const prompt = `Analyze these power management system stats and provide a brief, professional summary in Indonesian:
  - Total Customers: ${stats.customers}
  - Total Revenue: Rp ${stats.revenue.toLocaleString()}
  - Pending Bills: ${stats.pendingBills}
  - Paid Bills: ${stats.paidBills}
  - Unpaid Bills: ${stats.unpaidBills}
  - Active Collectors: ${stats.collectors}
  
  Provide 2-3 actionable insights or a quick summary for the administrator.`;
  
  return askGemini(prompt, "You are a data analyst for PLTD Immanuel. Your tone is professional, encouraging, and concise.");
}
