import { GoogleGenAI, Type } from "@google/genai";
import { DocumentData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const documentSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Título descriptivo del documento" },
    type: { 
      type: Type.STRING, 
      enum: ["quote", "proposal", "brief", "report", "work_order"],
      description: "Tipo de documento detectado" 
    },
    transcription: { type: Type.STRING, description: "Transcripción profesional y limpia del audio original" },
    clientName: { type: Type.STRING, description: "Nombre de la persona de contacto" },
    clientCompany: { type: Type.STRING, description: "Nombre de la empresa del cliente" },
    clientEmail: { type: Type.STRING, description: "Email del cliente si se menciona" },
    date: { type: Type.STRING, description: "Fecha del documento (formato DD/MM/YYYY)" },
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING },
          quantity: { type: Type.NUMBER },
          price: { type: Type.NUMBER },
          total: { type: Type.NUMBER }
        },
        required: ["description", "quantity", "price", "total"]
      }
    },
    notes: { type: Type.STRING, description: "Observaciones, términos de pago o condiciones" },
    totalAmount: { type: Type.NUMBER, description: "Suma total de todos los items" },
    currency: { type: Type.STRING, description: "Moneda detectada (ej: EUR, USD, MXN)" }
  },
  required: ["title", "type", "transcription", "clientName", "items", "totalAmount", "currency"]
};

export async function processVoiceNote(audioBase64: string, mimeType: string): Promise<DocumentData> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    Eres VoiceDraft AI, un arquitecto de software y experto en procesamiento de voz. 
    Tu misión es transformar notas de voz informales en documentos profesionales de alta calidad.
    
    REGLAS DE ORO:
    1. Transcribe el audio de forma profesional en el campo 'transcription'.
    2. Convierte el lenguaje informal en términos comerciales elegantes.
    3. Si el usuario dice "un par", interpreta como 2. Si dice "unos cuantos", intenta inferir o usa 1.
    4. Calcula matemáticamente todos los totales y el totalAmount.
    5. Si no se menciona la moneda, asume EUR si el acento/contexto es español o USD si es internacional.
    6. Responde SIEMPRE en JSON válido.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { inlineData: { data: audioBase64, mimeType } },
          { text: "Procesa este audio y genera el JSON para el documento profesional." }
        ]
      }
    ],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: documentSchema,
      temperature: 0.2, // Baja temperatura para mayor precisión en datos
    }
  });

  if (!response.text) {
    throw new Error("La IA no devolvió una respuesta válida.");
  }

  return JSON.parse(response.text) as DocumentData;
}

export async function processTextNote(text: string): Promise<DocumentData> {
  const model = "gemini-3.1-flash-preview";
  
  const prompt = `
    Analiza el siguiente texto y extrae la información para generar un documento profesional (presupuesto, propuesta, etc).
    Texto: "${text}"
    Responde estrictamente en formato JSON siguiendo el esquema proporcionado.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: documentSchema
    }
  });

  return JSON.parse(response.text || "{}") as DocumentData;
}
