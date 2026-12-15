import { text } from 'node:stream/consumers';
import type {LLMResponse, LLMResult} from '../shared/types.ts';

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export const GEMINI_MODEL = "gemini-3.5-flash-lite";
export const GROQ_MODEL = "openai/gpt-oss-20b";

async function callLLM(
    url : string,
    apiKey : string | undefined,
    model : string,
    message : string,
) : Promise<LLMResult> {
    
    if (!apiKey) {
        throw new Error(`Missing API key for model ${model}`);
    }

    const response = await fetch(url,{
        method: "POST",
        headers: {
            "Content-Type" : "application/json",
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: model,
            messages: [{role : "user", content : message}],
        }),
    });

    if(!response.ok){
        const errorText = await response.text();
        throw new Error(`LLM request failed (${response.status}) : ${errorText}`);   
    }

    const data = (await response.json()) as LLMResponse;

    return {
        reply: data.choices?.[0]?.message?.content || "",
        inputTokens: data.usage?.prompt_tokens || 0,
        outputTokens: data.usage?.completion_tokens || 0,
    };    
}


export function callGemini(message: string) : Promise<LLMResult> {
    return callLLM(GEMINI_URL, process.env.GEMINI_API_KEY, GEMINI_MODEL, message);
}

export function callGroq(message: string) : Promise<LLMResult> {
    return callLLM(GROQ_URL, process.env.GROQ_API_KEY, GROQ_MODEL, message);
}
