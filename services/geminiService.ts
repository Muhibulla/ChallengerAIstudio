
import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_FLASH = 'gemini-2.5-flash';

export const generateTagsForChallenge = async (title: string, description: string, base64Image?: string): Promise<string[]> => {
  try {
    const prompt = `Analyze this challenge and generate 3-5 short, punchy tags (e.g., "Soccer", "TrickShot", "Vocals"). 
    Title: ${title}
    Description: ${description}
    Return ONLY a JSON array of strings.`;

    const parts: any[] = [{ text: prompt }];
    
    if (base64Image) {
        // Strip data:image/...;base64, prefix if present
        const cleanBase64 = base64Image.split(',')[1] || base64Image;
        parts.unshift({
            inlineData: {
                mimeType: 'image/jpeg',
                data: cleanBase64
            }
        });
    }

    const response = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
        }
      }
    });

    const jsonText = response.text || "[]";
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Gemini Tagging Error:", error);
    return ["Challenge", "Skill"];
  }
};

export const judgeDuel = async (
  challengeTitle: string,
  challengerDesc: string,
  opponentDesc: string,
  challengerName: string,
  opponentName: string
): Promise<{ winner: string; commentary: string; scoreA: number; scoreB: number }> => {
  try {
    const prompt = `
      You are the "Challenger Arena AI Judge", an energetic, fair, but hyped-up commentator.
      
      We have a duel!
      Challenge: "${challengeTitle}"
      
      Contender 1 (${challengerName}): ${challengerDesc}
      Contender 2 (${opponentName}): ${opponentDesc}
      
      Task:
      1. Pick a winner based on creativity, difficulty, and flair described.
      2. Provide a short, high-energy commentary (max 50 words) explaining the result.
      3. Give a score out of 100 for both.
      
      Output JSON format:
      {
        "winner": "${challengerName}" or "${opponentName}",
        "commentary": "string",
        "scoreA": number, 
        "scoreB": number
      }
    `;

    const response = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are a hype-man sports announcer mixed with an art critic.",
         responseSchema: {
            type: Type.OBJECT,
            properties: {
                winner: { type: Type.STRING },
                commentary: { type: Type.STRING },
                scoreA: { type: Type.NUMBER },
                scoreB: { type: Type.NUMBER }
            },
            required: ["winner", "commentary", "scoreA", "scoreB"]
        }
      }
    });

    const jsonText = response.text || "{}";
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Gemini Judge Error:", error);
    return {
      winner: challengerName,
      commentary: "The AI Judge is out for a snack, but both competitors looked amazing!",
      scoreA: 85,
      scoreB: 85
    };
  }
};

export const suggestChallengeIdeas = async (category: string): Promise<string[]> => {
    try {
        const response = await ai.models.generateContent({
            model: MODEL_FLASH,
            contents: `Give me 3 creative, viral challenge ideas for the category: ${category}. Keep them short titles.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                }
            }
        });
        return JSON.parse(response.text || "[]");
    } catch (e) {
        return ["Freestyle Dance", "Trick Shot", "High Note Challenge"];
    }
}

export const polishDescription = async (draft: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: MODEL_FLASH,
            contents: `Rewrite this challenge description to be more exciting, competitive, and clear. Keep it under 2 sentences. Draft: "${draft}"`,
        });
        return response.text?.trim() || draft;
    } catch (e) {
        return draft;
    }
}
