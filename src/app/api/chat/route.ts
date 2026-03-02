/**
 * Upkeep Chat API Route
 *
 * POST /api/chat
 * Receives messages and returns AI responses
 *
 * Request body:
 * {
 *   message: string,
 *   context?: {
 *     tasks?: UpkeepTask[],
 *     reminders?: UpkeepReminder[]
 *   }
 * }
 *
 * Response:
 * {
 *   action: string,
 *   data: Record<string, unknown>,
 *   message: string
 * }
 */

import {
  buildPromptMessages,
  parseLLMResponse,
  type ChatRequest,
  type ChatResponse,
} from "./handler.js";

// Type for the OpenAI API response
interface OpenAIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface OpenAIChoice {
  message: {
    role: string;
    content: string;
  };
}

interface OpenAIResponse {
  choices: OpenAIChoice[];
}

/**
 * Calls the OpenAI API to process the user message
 */
async function callLLM(messages: Array<{ role: string; content: string }>): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY not configured");
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: messages as OpenAIMessage[],
      temperature: 0.7,
      max_tokens: 1000,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenAI API error: ${response.status} - ${error}`);
  }

  const data: OpenAIResponse = await response.json();

  if (!data.choices || data.choices.length === 0) {
    throw new Error("No response from OpenAI");
  }

  return data.choices[0].message.content;
}

/**
 * Main handler for POST requests to /api/chat
 */
export async function handleChatRequest(request: ChatRequest): Promise<ChatResponse> {
  const { message } = request;

  if (!message || typeof message !== "string") {
    return {
      action: "clarify",
      data: { question: "What would you like help with?" },
      message: "I didn't receive a message. How can I help you with your home maintenance today?",
    };
  }

  // Build prompt with context if available
  const messages = buildPromptMessages(message);

  try {
    // Call the LLM
    const llmResponse = await callLLM(messages);

    // Parse the response into structured data
    const parsed = parseLLMResponse(llmResponse);

    return parsed;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Chat API error:", errorMessage);

    return {
      action: "answer_question",
      data: { error: errorMessage },
      message: "I'm sorry, I encountered an error processing your request. Please try again.",
    };
  }
}

/**
 * HTTP handler for the route (compatible with OpenClaw's HTTP server)
 * Use this when integrating with OpenClaw's server-http.ts
 */
export async function handleChatRoute(
  req: { method: string; url?: string },
  res: {
    statusCode: number;
    setHeader: (key: string, value: string) => void;
    end: (data: string) => void;
  },
  body: unknown,
): Promise<void> {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "Method Not Allowed" }));
    return;
  }

  try {
    const request = body as ChatRequest;
    const response = await handleChatRequest(request);

    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(response));
  } catch {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        action: "error",
        data: {},
        message: "Internal server error",
      }),
    );
  }
}

// Export types for external use
export type { ChatRequest, ChatResponse } from "./handler.js";
