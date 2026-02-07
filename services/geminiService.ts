
import { GoogleGenAI, Type } from "@google/genai";
import { RelationshipType, Category } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const suggestQuestions = async (creatorName: string, relType: RelationshipType) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate 3 unique and creative "How well do you know me" multiple-choice questions for a quiz created by ${creatorName} for their ${relType}. 
      Categories available: ${Object.values(Category).join(", ")}.
      Make them fun and engaging.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List exactly 4 options"
              },
              category: { type: Type.STRING, description: "Must be one of the provided categories" }
            },
            required: ["text", "options", "category"]
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini suggestion error:", error);
    return null;
  }
};
