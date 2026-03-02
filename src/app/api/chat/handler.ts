/**
 * Message Handler for Upkeep
 *
 * Parses natural language and extracts structured actions
 */

import { UPKEEP_SYSTEM_PROMPT } from "./prompt.js";

export interface UpkeepTask {
  title: string;
  description?: string;
  dueDate?: string;
  frequency?: string;
  category?: string;
  priority?: "low" | "medium" | "high";
}

export interface UpkeepReminder {
  text: string;
  remindDate?: string;
  repeatPattern?: string;
}

export interface UpkeepUploadSpec {
  documentType?: string;
  equipmentName?: string;
}

export type UpkeepAction =
  | { type: "create_task"; data: UpkeepTask }
  | { type: "create_reminder"; data: UpkeepReminder }
  | { type: "upload_spec"; data: UpkeepUploadSpec }
  | { type: "answer_question"; data: { answer: string } }
  | { type: "clarify"; data: { question: string } };

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatRequest {
  message: string;
  context?: {
    tasks?: UpkeepTask[];
    reminders?: UpkeepReminder[];
  };
}

export interface ChatResponse {
  action: string;
  data: Record<string, unknown>;
  message: string;
}

/**
 * Example demonstrating how "change furnace filter" is parsed
 */
export const EXAMPLE_PARSING = {
  input: "change furnace filter",
  expectedOutput: {
    action: "create_task",
    data: {
      title: "Change furnace filter",
      category: "hvac",
      priority: "medium",
    },
    message:
      "I've created a task to change your furnace filter. This is typically recommended every 1-3 months depending on usage.",
  },
};

/**
 * Builds the messages array for the LLM API call
 */
export function buildPromptMessages(userMessage: string): Array<{ role: string; content: string }> {
  return [
    { role: "system", content: UPKEEP_SYSTEM_PROMPT },
    { role: "user", content: userMessage },
  ];
}

/**
 * Parses the LLM response into structured action data
 */
export function parseLLMResponse(llmResponse: string): ChatResponse {
  try {
    // Try to parse as JSON
    const parsed = JSON.parse(llmResponse);
    if (parsed.action && parsed.data && parsed.message) {
      return parsed as ChatResponse;
    }
  } catch {
    // If JSON parsing fails, treat as an answer
  }

  // Default to answering question if parsing fails
  return {
    action: "answer_question",
    data: { answer: llmResponse },
    message: llmResponse,
  };
}

/**
 * Maps action type to frontend-friendly string
 */
export function mapActionToString(action: UpkeepAction["type"]): string {
  const mapping: Record<UpkeepAction["type"], string> = {
    create_task: "create_task",
    create_reminder: "create_reminder",
    upload_spec: "upload_spec",
    answer_question: "answer_question",
    clarify: "clarify",
  };
  return mapping[action];
}
