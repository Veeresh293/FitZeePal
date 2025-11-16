import { GoogleGenAI, Type } from "@google/genai";
import { GeminiAnalysisResponse, GeminiFoodItem } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const foodItemSchema = {
  type: Type.OBJECT,
  properties: {
    name: {
      type: Type.STRING,
      description: 'The name of the food item.',
    },
    calories: {
      type: Type.NUMBER,
      description: 'Estimated calories for the item.',
    },
    protein: {
      type: Type.NUMBER,
      description: 'Estimated protein in grams.',
    },
    carbs: {
      type: Type.NUMBER,
      description: 'Estimated carbohydrates in grams.',
    },
    fat: {
      type: Type.NUMBER,
      description: 'Estimated fat in grams.',
    },
    fiber: {
      type: Type.NUMBER,
      description: 'Estimated fiber in grams, if available.'
    }
  },
  required: ['name', 'calories', 'protein', 'carbs', 'fat'],
};


function base64ToGenerativePart(base64Data: string, mimeType: string) {
  return {
    inlineData: {
      data: base64Data.split(',')[1],
      mimeType,
    },
  };
}

const geminiConfig = {
  responseMimeType: 'application/json',
  responseSchema: {
    type: Type.OBJECT,
    properties: {
      foods: {
        type: Type.ARRAY,
        description: 'A list of food items identified.',
        items: foodItemSchema,
      },
    },
    required: ['foods'],
  },
};

const parseGeminiResponse = (responseText: string): GeminiAnalysisResponse => {
    const jsonText = responseText.trim();
    try {
      const result: { foods: GeminiFoodItem[] } = JSON.parse(jsonText);
      return result;
    } catch (e) {
      console.error('Failed to parse Gemini response as JSON:', jsonText);
      throw new Error('Invalid response format from AI service.');
    }
}

export const analyzeImageWithGemini = async (imageDataUrl: string): Promise<GeminiAnalysisResponse> => {
  const imagePart = base64ToGenerativePart(imageDataUrl, 'image/jpeg');

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        imagePart,
        {
          text: 'Analyze the food items in this image. Identify each distinct item and provide an estimate of its nutritional information, including calories, protein, carbohydrates, fat, and fiber (if available). Act as an expert nutritionist.',
        },
      ],
    },
    config: geminiConfig,
  });
  
  return parseGeminiResponse(response.text);
};

export const searchFoodWithGemini = async (query: string): Promise<GeminiAnalysisResponse> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [{
                text: `Provide an estimate of the nutritional information (calories, protein, carbohydrates, fat, and fiber) for the following food item: "${query}". Act as an expert nutritionist. If there are multiple reasonable interpretations, provide the most common one. Only one item should be returned.`
            }]
        },
        config: geminiConfig,
    });
  
    return parseGeminiResponse(response.text);
};

export const searchBarcodeWithGemini = async (barcode: string): Promise<GeminiAnalysisResponse> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [{
                text: `Provide nutritional information (calories, protein, carbohydrates, fat, and fiber) for a food product with UPC barcode: ${barcode}. Find the most common product associated with this barcode and return its nutritional details.`
            }]
        },
        config: geminiConfig,
    });

    return parseGeminiResponse(response.text);
}