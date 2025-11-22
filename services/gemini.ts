import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY || ''; // Ensure environment variable is set

export const generateAIResponse = async (prompt: string, context?: string) => {
  if (!API_KEY) return "AI Service Unavailable: Missing API Key";

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    
    const systemInstruction = `You are "NexBot", the intelligent shopping assistant for NexMart. 
    Your tone is helpful, professional, and concise. 
    You help users find products, track orders, and answer technical questions about electronics and fashion.
    ${context ? `Context: ${context}` : ''}
    Keep answers short (under 100 words) unless asked for details.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    return response.text || "I couldn't process that request right now.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble connecting to the AI brain right now.";
  }
};

export const analyzeProductReviews = async (productName: string, reviews: string[]) => {
  if (!API_KEY) return "Summary unavailable.";

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const prompt = `Summarize these reviews for ${productName} into 3 key pros and 1 con. Format as JSON. Reviews: ${reviews.join(' | ')}`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
         responseMimeType: "application/json",
      }
    });
    return response.text;
  } catch (e) {
    return null;
  }
};