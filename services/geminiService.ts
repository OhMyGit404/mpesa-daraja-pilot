import { GoogleGenAI } from "@google/genai";
import { DarajaConfig, TransactionDetails } from "../types";

const getConfiguredAI = () => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is missing from environment variables");
    throw new Error("API_KEY is missing");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateBackendCode = async (config: DarajaConfig, transaction: TransactionDetails, language: 'node' | 'python' | 'php') => {
  try {
    const ai = getConfiguredAI();
    
    const prompt = `
      You are a Senior Fintech Developer expert in the Safaricom MPesa Daraja API.
      
      Generate a production-ready, secure backend code snippet in ${language === 'node' ? 'Node.js (Express)' : language === 'python' ? 'Python (Flask)' : 'PHP'} to perform an STK Push (Lipa Na M-Pesa Online).
      
      Configuration Context:
      - Consumer Key: ${config.consumerKey}
      - Consumer Secret: ${config.consumerSecret}
      - Shortcode: ${config.shortcode}
      - Passkey: ${config.passkey}
      
      Transaction Context:
      - Amount: ${transaction.amount}
      - Phone: ${transaction.phoneNumber}
      - Reference: ${transaction.accountReference}
      
      Requirements:
      1. Include the Token Generation (OAuth) step.
      2. Include the Timestamp and Password generation logic (Shortcode + Passkey + Timestamp base64).
      3. Include the actual Axios/Request call to the sandbox URL (https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest).
      4. Add comments explaining the specific Daraja API constraints (e.g. timestamp format YYYYMMDDHHmmss).
      5. Do not hide the API keys in .env for this specific snippet, I want to see how they are used, but add a comment that in production they should be in .env.
      
      Return ONLY the markdown code block.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "// Error generating code. Please check your API Key configuration.";
  }
};

export const explainError = async (errorCode: string, errorDesc: string) => {
  try {
    const ai = getConfiguredAI();
    const prompt = `
      I received the following error from the Safaricom MPesa Daraja API STK Push:
      ResultCode: ${errorCode}
      ResultDesc: ${errorDesc}
      
      Explain concisely (in 2-3 sentences) what this means for the user and how to fix it as a developer.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    return "Could not retrieve AI explanation at this time.";
  }
};