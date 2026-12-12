import axios from "axios";
import api from "@/api";
import { TokenStorage } from "@/api/tokenStorage";
import type { ApiResponse } from "@/types/api.types";

const isProduction =
  import.meta.env.PROD ||
  (typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1");

const BASE_URL =
  (import.meta.env.VITE_API_URL as string) ||
  (isProduction ? "https://jansho-ai-be.vercel.app/v1" : "http://localhost:5000/v1");

export interface AssistantMessage {
  _id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export const getAssistantHistoryApi = async (): Promise<{
  messages: AssistantMessage[];
}> => {
  const res = await api.axios.get<
    ApiResponse<{ messages: AssistantMessage[] }>
  >("/assistant/history");
  return res.data.data;
};

export const clearAssistantHistoryApi = async (): Promise<void> => {
  await api.axios.delete("/assistant/history");
};

async function openAssistantStream(message: string): Promise<Response> {
  const executeFetch = (token: string | null) =>
    fetch(`${BASE_URL}/assistant/chat`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ message, stream: true }),
    });

  let response = await executeFetch(TokenStorage.getAccessToken());

  if (response.status === 401) {
    const refreshRes = await axios.post<ApiResponse<{ accessToken: string }>>(
      `${BASE_URL}/auth/refresh`,
      {},
      { withCredentials: true }
    );
    const newToken = refreshRes.data.data.accessToken;
    TokenStorage.setAccessToken(newToken);
    response = await executeFetch(newToken);
  }

  return response;
}

export const streamAssistantChatApi = async (params: {
  message: string;
  onToken: (token: string) => void;
  onDone: (payload: {
    userMessage: AssistantMessage;
    assistantMessage: AssistantMessage;
  }) => void;
  onError: (message: string) => void;
}): Promise<void> => {
  const response = await openAssistantStream(params.message);

  if (!response.ok || !response.body) {
    let errMsg = "Failed to connect to AI Assistant";
    try {
      const json = await response.json();
      errMsg = json.message || errMsg;
    } catch {
      // ignore non-JSON body
    }
    params.onError(errMsg);
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() || "";

    for (const rawEvent of events) {
      const line = rawEvent.split("\n").find((l) => l.startsWith("data: "));
      if (!line) continue;

      try {
        const parsed = JSON.parse(line.slice(6));
        if (parsed.type === "token") {
          params.onToken(parsed.token || "");
        } else if (parsed.type === "done") {
          params.onDone({
            userMessage: parsed.userMessage,
            assistantMessage: parsed.assistantMessage,
          });
        } else if (parsed.type === "error") {
          params.onError(parsed.message || "Assistant error");
        }
      } catch {
        // ignore partial JSON chunk
      }
    }
  }
};

export const submitContactApi = async (payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ id: string; submittedAt: string }> => {
  const res = await api.axios.post<
    ApiResponse<{ id: string; submittedAt: string }>
  >("/contact", payload);
  return res.data.data;
};
