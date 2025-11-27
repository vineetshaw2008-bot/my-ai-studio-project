import { GoogleGenAI, Type, Schema } from "@google/genai";
import { CompoundState, AnalysisResult } from "../types";

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    iupacName: { type: Type.STRING, description: "The IUPAC name of the coordination compound." },
    geometry: { type: Type.STRING, description: "The molecular geometry (e.g., Octahedral, Tetrahedral)." },
    hybridization: { type: Type.STRING, description: "The hybridization of the central metal (e.g., sp3d2)." },
    magneticNature: { type: Type.STRING, description: "Paramagnetic or Diamagnetic." },
    colorPrediction: { type: Type.STRING, description: "Predicted color of the compound visually." },
    explanation: { type: Type.STRING, description: "A concise explanation of how the complex forms, oxidation state calculation, and ligand field theory application." },
    bondDescription: { type: Type.STRING, description: "Description of the coordinate covalent bonds formed." },
  },
  required: ["iupacName", "geometry", "hybridization", "magneticNature", "colorPrediction", "explanation", "bondDescription"],
};

export const analyzeCompound = async (compound: CompoundState): Promise<AnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Analyze the following coordination compound components:
    Central Metal: ${compound.metal.symbol} (Assuming common stable oxidation state based on ligands, usually +2 or +3)
    Ligands: ${compound.ligands.map(l => `${l.formula} (${l.name})`).join(', ')}
    Counter Ions: ${compound.counterIons.map(c => `${c.formula} (${c.name})`).join(', ')}

    Total Ligand Count: ${compound.ligands.length}.

    Please deduce the most likely oxidation state of the metal based on the overall charge balance if counter ions are present, or assume a standard stable complex.
    Explain the formation of the coordinate bonds.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Return a fallback if AI fails, to keep app usable
    return {
      iupacName: "Analysis Failed",
      geometry: "Unknown",
      hybridization: "-",
      magneticNature: "-",
      colorPrediction: "Gray",
      explanation: "Could not retrieve analysis from Gemini. Please check your API key or connection.",
      bondDescription: "N/A"
    };
  }
};
