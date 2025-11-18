
import { GoogleGenAI, Type } from "@google/genai";

// Funzione helper per rimuovere l'header data:image/...;base64,
const cleanBase64 = (base64Str: string) => {
    return base64Str.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
};

// Helper per ottenere la chiave API (LocalStorage ha priorità, poi Env)
const getApiKey = () => {
    const localKey = localStorage.getItem('gemini_api_key');
    if (localKey) return localKey;
    return process.env.API_KEY;
};

export const generatePostSuggestion = async (prompt: string): Promise<string> => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) {
      throw new Error("API Key mancante. Configurala nelle impostazioni.");
    }
    const ai = new GoogleGenAI({ apiKey });

    const fullPrompt = `Genera un post breve e coinvolgente per i social media su: "${prompt}". Mantienilo sotto i 280 caratteri. Includi hashtag pertinenti.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: fullPrompt,
    });

    return response.text || "";
  } catch (error: any) {
    console.error("Error generating content with Gemini:", error);
    if (error.message.includes("API Key")) throw error;
    throw new Error("Impossibile generare il suggerimento AI.");
  }
};

export interface SimulationResult {
    viralityScore: number;
    summary: string;
    simulatedComments: {
        type: 'Fan' | 'Hater' | 'Confused';
        user: string;
        comment: string;
    }[];
    improvementTip: string;
}

export const simulatePostReaction = async (
    platform: string, 
    content: string, 
    imageBase64?: string
): Promise<SimulationResult> => {
    try {
        const apiKey = getApiKey();
        if (!apiKey) {
            throw new Error("API Key mancante. Configurala nelle impostazioni (icona ingranaggio in alto a destra).");
        }
        const ai = new GoogleGenAI({ apiKey });

        const parts: any[] = [
            { text: `Agisci come un algoritmo avanzato di social media e un gruppo di utenti reali di ${platform}. Analizza questa bozza di post.` }
        ];

        if (imageBase64) {
            parts.push({
                inlineData: {
                    mimeType: 'image/jpeg', // Assumiamo jpeg per semplicità, o estrai dal base64 reale
                    data: cleanBase64(imageBase64)
                }
            });
        }

        parts.push({ text: `Contenuto testuale: "${content}".` });

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        viralityScore: { type: Type.NUMBER, description: "Punteggio da 0 a 100 sulla potenziale viralità/engagement" },
                        summary: { type: Type.STRING, description: "Breve analisi tecnica del perché funzionerà o meno (max 1 frase)" },
                        simulatedComments: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    type: { type: Type.STRING, description: "Fan, Hater, o Confused" },
                                    user: { type: Type.STRING, description: "Nome utente fittizio realistico" },
                                    comment: { type: Type.STRING, description: "Il commento simulato" }
                                }
                            }
                        },
                        improvementTip: { type: Type.STRING, description: "Un consiglio pratico e specifico per migliorare il post ora." }
                    }
                }
            }
        });

        if (response.text) {
            return JSON.parse(response.text) as SimulationResult;
        }
        throw new Error("Nessuna risposta dall'IA");

    } catch (error: any) {
        console.error("Errore simulazione:", error);
        if (error.message.includes("API Key")) throw error;
        throw new Error("Impossibile simulare la reazione al momento.");
    }
};
