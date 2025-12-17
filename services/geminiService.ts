import { GoogleGenAI, Type } from "@google/genai";
import { Category, Urgency } from "../types";

// Initialize Gemini
// Note: In a production app, never expose API keys on the client side.
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

interface AnalysisResult {
  category: string;
  urgency: string;
  title: string;
  summary: string;
  isDuplicate: boolean;
  duplicateId: string | null;
}

interface NearbyComplaint {
  id: string;
  description: string;
  title: string;
}

export const analyzeComplaintContent = async (
  description: string, 
  imageBase64?: string,
  nearbyComplaints: NearbyComplaint[] = []
): Promise<AnalysisResult> => {
  try {
    if (!apiKey) {
      console.warn("No API Key provided for Gemini. Returning mock analysis.");
      return {
        category: Category.OTHER,
        urgency: Urgency.MEDIUM,
        title: "New Civic Issue",
        summary: description.substring(0, 50) + "...",
        isDuplicate: false,
        duplicateId: null
      };
    }

    const model = "gemini-2.5-flash";
    
    const parts: any[] = [];
    
    if (imageBase64) {
      const cleanBase64 = imageBase64.split(',')[1] || imageBase64;
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: cleanBase64
        }
      });
    }

    let prompt = `Analyze this civic complaint.
      1. Category: Choose from [Roads & Potholes, Garbage & Sanitation, Streetlights & Electrical, Water Supply, Traffic & Signals, Other].
      2. Urgency: Choose from [Low, Medium, High, Critical].
      3. Title: 3-5 words.
      4. Summary: 1 sentence.
      
      Description: "${description}"
    `;

    if (nearbyComplaints.length > 0) {
      prompt += `
      5. DUPLICATE CHECK: 
      Here are existing issues reported within 100 meters:
      ${JSON.stringify(nearbyComplaints)}
      
      If the new description/image plausibly refers to the SAME physical issue as one of these (e.g. same pothole, same pile of trash), set "isDuplicate" to true and return the "duplicateId".
      If it is a different issue, set "isDuplicate" to false and "duplicateId" to null.
      `;
    } else {
      prompt += `
      5. Set "isDuplicate" to false and "duplicateId" to null.
      `;
    }

    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: model,
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            urgency: { type: Type.STRING },
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            isDuplicate: { type: Type.BOOLEAN },
            duplicateId: { type: Type.STRING, nullable: true }
          },
          required: ["category", "urgency", "title", "summary", "isDuplicate"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      category: Category.OTHER,
      urgency: Urgency.MEDIUM,
      title: "Reported Issue",
      summary: description,
      isDuplicate: false,
      duplicateId: null
    };
  }
};