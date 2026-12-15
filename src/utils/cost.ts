export function calculateCost(
    provider : 'gemini' | 'groq',
    inputTokens : number,
    outputTokens : number
) : number{
    
    let inputPricePer1M = 0;
    let outputPricePer1M = 0;

    if(provider === 'gemini'){
        inputPricePer1M = 0.30;
        outputPricePer1M = 2.50;
    }else if(provider === 'groq'){
        inputPricePer1M = 0.17;
        outputPricePer1M = 0.36
    }

    const inputCost = (inputTokens / 1_000_000) * inputPricePer1M;
    const outputCost = (outputTokens / 1_000_000) * outputPricePer1M;

    return inputCost + outputCost;

}