import Anthropic from "@anthropic-ai/sdk";

export const client = new Anthropic({
    apiKey: process.env["LLM_API_KEY_ANTHROPIC"]
});
