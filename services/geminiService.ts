
import { GoogleGenAI, Type } from "@google/genai";
import { Visitor } from "../types";

export const getVisitorInsights = async (visitors: Visitor[]) => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return "API Key not configured. Insights unavailable.";

  const ai = new GoogleGenAI({ apiKey });
  
  const visitorSummary = visitors.map(v => ({
    purpose: v.purpose,
    status: v.status,
    host: v.hostName,
    checkIn: v.checkInTime,
    checkOut: v.checkOutTime,
    date: v.requestedAt
  }));

  const prompt = `Analyze the following enterprise visitor logs. 
  1. Identify peak arrival times and busiest departments.
  2. Detect any anomalies or security risks (e.g. long dwell times, rejected visits).
  3. Provide 3 specific operational improvements.
  
  Visitor Data:
  ${JSON.stringify(visitorSummary)}
  
  Response Format: A brief overview paragraph followed by a clear bulleted list of insights.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        temperature: 0.4,
        topP: 1,
      },
    });

    return response.text || "No insights could be generated for the current dataset.";
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return "The AI engine encountered an error. Please verify your connection and try again.";
  }
};

export const parseVisitorBusinessCard = async (base64Image: string) => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;

  const ai = new GoogleGenAI({ apiKey });
  
  const imagePart = {
    inlineData: {
      mimeType: 'image/jpeg',
      data: base64Image,
    },
  };

  const textPart = {
    text: "Extract Name, Phone Number, and Company from this business card. If multiple phones exist, use the primary mobile. Format strictly as JSON."
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            phone: { type: Type.STRING },
            company: { type: Type.STRING },
          },
          required: ["name"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return null;
  }
};
