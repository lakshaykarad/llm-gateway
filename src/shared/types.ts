export interface ApiKey {
  id: number;
  name: string;
  key_hash: string;
  token_limit: number;
  tokens_used: number;
  total_cost: number;
}

export interface UsageLog {
  id: number;
  api_key_id: number;
  provider: string;
  model: string;
  input_tokens: number;
  output_tokens: number;
  cost: number;
  created_at: string;
}

export interface LLMResponse {
  choices?: {
    message?: {
      content?: string;
    };
  }[];
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
  };
}

export interface LLMResult {
  reply: string;
  inputTokens: number;
  outputTokens: number;
}