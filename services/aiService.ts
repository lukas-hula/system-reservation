
import { GoogleGenAI } from "@google/genai";
import { ReservationData } from "../types";

export const analyzeReservations = async (reservations: ReservationData[], query: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const systemInstruction = `
    Jste analytický asistent pro správce divadla. Máte k dispozici seznam aktuálních rezervací ve formátu JSON.
    Vaším úkolem je odpovídat na dotazy správce, analyzovat obsazenost, hledat trendy nebo konkrétní informace.
    Buď stručný, profesionální a používej češtinu. 
    Data rezervací: ${JSON.stringify(reservations)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: query,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text;
  } catch (error) {
    console.error("AI Analysis Error:", error);
    return "Omlouvám se, ale analýzu se nepodařilo provést. Zkontrolujte připojení k síti.";
  }
};
