import { GoogleGenAI, Type } from "@google/genai";
import { PlannerResult, Location, Challenge } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateDayPlan = async (
  preferences: string,
  budgetType: 'low' | 'medium' | 'high',
  adults: number,
  children: number
): Promise<PlannerResult> => {

  const model = "gemini-2.5-flash";

  const prompt = `
    Je bent een AI-reisplanner voor een specifieke stad.
    Maak een dagplanning gebaseerd op:
    - Voorkeuren: ${preferences}
    - Budget: ${budgetType}
    - Groep: ${adults} volwassenen, ${children} kinderen.

    Geef een JSON antwoord met:
    1. Een 'itinerary' array (tijd, activiteit, locatie, geschatte kosten).
    2. 'totalCostNormal': totaalprijs normaal.
    3. 'totalCostPremium': totaalprijs als ze een denkbeeldige 'Stadpas' (Premium) hebben die gemiddeld 20% korting geeft op activiteiten en eten.
    4. 'summary': Korte samenvatting van de dag in het Nederlands.
  `;

  try {
    const response = await genAI.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            itinerary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING },
                  activity: { type: Type.STRING },
                  location: { type: Type.STRING },
                  costEstimate: { type: Type.NUMBER },
                }
              }
            },
            totalCostNormal: { type: Type.NUMBER },
            totalCostPremium: { type: Type.NUMBER },
            summary: { type: Type.STRING },
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as PlannerResult;

  } catch (error) {
    console.error("Gemini Error:", error);
    // Fallback Mock Response for demo if API key is missing or fails
    return {
      itinerary: [
        { time: "10:00", activity: "Wandeling in het stadspark", location: "Centraal Park", costEstimate: 0 },
        { time: "12:30", activity: "Lunch bij lokale bistro", location: "Grote Markt", costEstimate: 45 },
        { time: "14:00", activity: "Museum bezoek", location: "Stedelijk Museum", costEstimate: 30 },
      ],
      totalCostNormal: 75,
      totalCostPremium: 60,
      summary: "Een ontspannen dag met cultuur en natuur. (AI generatie mislukt, dit is een voorbeeld)"
    };
  }
};

// --- GeoQuest AI Functions ---

export const generateChallengesForLocation = async (location: Location): Promise<Challenge[]> => {
  try {
    const prompt = `
      Generate 5 fun, safe, and unique scavenger hunt challenges for a user located at latitude ${location.lat}, longitude ${location.lng}.
      The challenges should be feasible to complete in an urban or suburban environment.
      Assign a point value between 10 and 50 based on difficulty.
      Return the response in JSON format.
    `;

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] },
              points: { type: Type.INTEGER },
              type: { type: Type.STRING, enum: ["PHOTO", "CHECKIN", "QUIZ"] },
              latOffset: { type: Type.NUMBER, description: "Small offset from user lat (approx +/- 0.002)" },
              lngOffset: { type: Type.NUMBER, description: "Small offset from user lng (approx +/- 0.002)" }
            },
            required: ["id", "title", "description", "difficulty", "points", "type", "latOffset", "lngOffset"]
          }
        }
      }
    });

    const rawData = JSON.parse(response.text || "[]");
    
    // Transform data to match our application state (adding absolute lat/lng)
    return rawData.map((item: any) => ({
      ...item,
      location: {
        lat: location.lat + (item.latOffset || 0),
        lng: location.lng + (item.lngOffset || 0)
      },
      completed: false
    }));

  } catch (error) {
    console.error("Failed to generate challenges:", error);
    return [];
  }
};

export const verifyChallengeSubmission = async (
  challenge: Challenge,
  imageBase64: string
): Promise<{ success: boolean; message: string; bonusPoints?: number }> => {
  try {
    const prompt = `
      The user is attempting to complete a scavenger hunt challenge: "${challenge.title}".
      Description: "${challenge.description}".
      
      Analyze the provided image. 
      1. Does the image reasonably match the requirement? 
      2. If yes, are there any interesting details that deserve bonus points?
      
      Return JSON.
    `;

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: imageBase64 } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            success: { type: Type.BOOLEAN },
            message: { type: Type.STRING },
            bonusPoints: { type: Type.INTEGER }
          },
          required: ["success", "message"]
        }
      }
    });

    return JSON.parse(response.text || '{"success": false, "message": "Could not analyze image."}');
  } catch (error) {
    console.error("Verification failed:", error);
    return { success: false, message: "AI verification service unavailable." };
  }
};

export const generateDealsForLocation = async (location: Location) => {
    // Mocking deals generation using AI for variety
    const prompt = `
      Create 3 fictional but realistic local business deals/coupons for a user at ${location.lat}, ${location.lng}.
      Use generic business names like "City Coffee" or "Downtown Books".
    `;

    const response = await genAI.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    businessName: { type: Type.STRING },
                    title: { type: Type.STRING },
                    discount: { type: Type.STRING },
                    description: { type: Type.STRING },
                    expiresIn: { type: Type.STRING },
                    latOffset: { type: Type.NUMBER },
                    lngOffset: { type: Type.NUMBER }
                }
            }
          }
        }
    });
    
    const rawData = JSON.parse(response.text || "[]");
    return rawData.map((item: any) => ({
        ...item,
        location: {
            lat: location.lat + (item.latOffset || 0),
            lng: location.lng + (item.lngOffset || 0)
        }
    }));
}