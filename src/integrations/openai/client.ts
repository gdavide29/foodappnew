import OpenAI from "openai";

const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

if (!apiKey) {
  console.warn("OpenAI API key not found in environment variables. Please check your .env file.");
} else if (!apiKey.startsWith('sk-')) {
  console.warn("OpenAI API key appears to be invalid. API keys should start with 'sk-'");
} else {
  console.log("OpenAI API key found:", apiKey.substring(0, 3) + "..." + apiKey.substring(apiKey.length - 4));
}

export const openai = new OpenAI({
  apiKey: apiKey,
  dangerouslyAllowBrowser: true
}); 