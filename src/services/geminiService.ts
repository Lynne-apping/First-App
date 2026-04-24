import { GoogleGenAI, Type } from "@google/genai";
import products from "../data/products.json";
import { ProjectIdea, VibeType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateProjectIdeas(vibe: VibeType, craftType: string): Promise<ProjectIdea[]> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are a creative craft project designer for 'Jiula Craft Vision'. 
    Your goal is to suggest 3 detailed DIY craft projects based on a specific 'vibe' and 'craft type'.
    
    CRITICAL: You must only suggest tools and materials from the provided product list.
    
    Product List:
    ${JSON.stringify(products.map(p => ({ id: p.id, name: p.name, desc: p.description })))}
    
    Response must be a JSON array of project ideas.
    Each project idea must have:
    - title: Creative project name
    - vibe: The theme chosen
    - description: Brief details of how to make it
    - difficulty: Beginner, Intermediate, or Advanced
    - estimatedTime: E.g., '2-3 hours', 'Weekend project'
    - requiredProducts: Array of IDs from the product list that are essential for this project
    - visualPrompt: A detailed, high-quality prompt for an image generator (like Imagen) to visualize the finished craft project. Include words like 'high resolution', 'professional photography', 'macro shot', and style words matching the vibe.
  `;

  const prompt = `Generate 3 project ideas for the vibe "${vibe}" and the craft type "${craftType}". Make sure they are realistic and exciting for customers. Use real product IDs from the list.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            vibe: { type: Type.STRING },
            description: { type: Type.STRING },
            difficulty: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Advanced'] },
            estimatedTime: { type: Type.STRING },
            requiredProducts: { 
              type: Type.ARRAY,
              items: { type: Type.NUMBER }
            },
            visualPrompt: { type: Type.STRING }
          },
          required: ['title', 'vibe', 'description', 'difficulty', 'estimatedTime', 'requiredProducts', 'visualPrompt']
        }
      }
    }
  });

  return JSON.parse(response.text || "[]");
}

export async function visualizeProject(prompt: string): Promise<string> {
  const model = "gemini-2.5-flash-image";
  
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [{ text: prompt }]
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("Failed to generate image");
}
