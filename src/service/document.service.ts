import axios from "axios";
import api from "@/api";
import { TokenStorage } from "@/api/tokenStorage";
import type { ApiResponse } from "@/types/api.types";
import type {
  DocChatMessage,
  DocCitation,
  DocItem,
  DocListResponse,
} from "@/types/document.types";

const isProduction =
  import.meta.env.PROD ||
  (typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1");

const BASE_URL =
  (import.meta.env.VITE_API_URL as string) ||
  (isProduction ? "https://jansho-ai-be.vercel.app/v1" : "http://localhost:5000/v1");

export type UploadInitResponse =
  | {
      uploadMode: "chunked";
      chunkSizeBytes: number;
      document: DocItem;
    }
  | {
      uploadMode: "signed-url";
      document: DocItem;
      uploadUrl: string;
      requiredHeaders: Record<string, string>;
    };

export const listDocumentsApi = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<DocListResponse> => {
  const res = await api.axios.get<ApiResponse<DocListResponse>>("/docs", {
    params,
  });
  return res.data.data;
};

export const getDocumentDetailApi = async (
  docId: string
): Promise<{ document: DocItem; messages: DocChatMessage[] }> => {
  const res = await api.axios.get<
    ApiResponse<{ document: DocItem; messages: DocChatMessage[] }>
  >(`/docs/${docId}`);
  return res.data.data;
};

export const requestUploadUrlApi = async (payload: {
  fileName: string;
  mimeType: string;
  fileSize: number;
}): Promise<UploadInitResponse> => {
  const res = await api.axios.post<ApiResponse<UploadInitResponse>>(
    "/docs/upload-url",
    payload
  );
  return res.data.data;
};

/**
 * Uploads the file using whichever mode the backend selected:
 * - "chunked": 2.5 MB slices into MongoDB GridFS (bypasses Vercel 4.5 MB limit, 100% free)
 * - "signed-url": direct PUT to Supabase / Firebase Storage
 */
export const uploadDocumentFileApi = async (
  initRes: UploadInitResponse,
  file: File,
  onProgress?: (percent: number) => void
): Promise<void> => {
  if (initRes.uploadMode === "signed-url") {
    await axios.put(initRes.uploadUrl, file, {
      headers: {
        "Content-Type":
          initRes.requiredHeaders["Content-Type"] ||
          file.type ||
          "application/octet-stream",
      },
      onUploadProgress: (evt) => {
        if (evt.total && onProgress) {
          onProgress(Math.min(100, Math.round((evt.loaded * 100) / evt.total)));
        }
      },
    });
    return;
  }

  const chunkSize = initRes.chunkSizeBytes || 2.5 * 1024 * 1024;
  const totalChunks = Math.max(1, Math.ceil(file.size / chunkSize));

  for (let index = 0; index < totalChunks; index++) {
    const start = index * chunkSize;
    const end = Math.min(file.size, start + chunkSize);
    const slice = file.slice(start, end);

    await api.axios.put(`/docs/${initRes.document._id}/chunk`, slice, {
      params: { index, total: totalChunks },
      headers: {
        "Content-Type": "application/octet-stream",
      },
      onUploadProgress: (evt) => {
        if (onProgress) {
          const chunkLoaded = evt.loaded || 0;
          const totalLoaded = Math.min(file.size, start + chunkLoaded);
          onProgress(Math.min(100, Math.round((totalLoaded * 100) / file.size)));
        }
      },
    });
  }
};

/**
 * Triggers document parsing, chunking, embedding, and AI insights generation.
 * Automatically continues batched indexing if the backend returns `completed: false` (Vercel 10s safety).
 */
export const processDocumentUntilReadyApi = async (
  docId: string,
  onProgress?: (doc: DocItem) => void
): Promise<DocItem> => {
  const MAX_BATCH_ITERATIONS = 15;
  for (let i = 0; i < MAX_BATCH_ITERATIONS; i++) {
    const res = await api.axios.post<
      ApiResponse<{ document: DocItem; completed: boolean }>
    >(`/docs/${docId}/process`);

    const { document, completed } = res.data.data;
    onProgress?.(document);

    if (completed || document.status === "ready") {
      return document;
    }
  }
  throw new Error("Document indexing took too many steps. Please retry processing.");
};

export const getPreviewUrlApi = async (
  docId: string,
  download = false
): Promise<{
  previewMode: "url" | "proxy";
  url: string;
  mimeType: string;
  fileName: string;
}> => {
  const res = await api.axios.get<
    ApiResponse<{
      previewMode: "url" | "proxy";
      url: string;
      mimeType: string;
      fileName: string;
    }>
  >(`/docs/${docId}/preview-url`, {
    params: { download: download ? "true" : "false" },
  });
  return res.data.data;
};

export const fetchDocumentPreviewBlobUrlApi = async (
  docId: string,
  download = false
): Promise<{ url: string; isObjectUrl: boolean; fileName: string }> => {
  const info = await getPreviewUrlApi(docId, download);
  if (info.previewMode === "url" && info.url) {
    return { url: info.url, isObjectUrl: false, fileName: info.fileName };
  }

  const fileRes = await api.axios.get<Blob>(`/docs/${docId}/file`, {
    params: { download: download ? "true" : "false" },
    responseType: "blob",
  });
  const objectUrl = URL.createObjectURL(fileRes.data);
  return { url: objectUrl, isObjectUrl: true, fileName: info.fileName };
};

export const clearDocChatApi = async (docId: string): Promise<void> => {
  await api.axios.delete(`/docs/${docId}/chat`);
};

export const deleteDocumentApi = async (docId: string): Promise<void> => {
  await api.axios.delete(`/docs/${docId}`);
};

async function openChatStream(docId: string, question: string): Promise<Response> {
  const executeFetch = (token: string | null) =>
    fetch(`${BASE_URL}/docs/${docId}/chat`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ question, stream: true }),
    });

  let response = await executeFetch(TokenStorage.getAccessToken());

  // Transparently refresh expired in-memory access token if needed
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

export const streamDocChatApi = async (params: {
  docId: string;
  question: string;
  onCitations?: (citations: DocCitation[]) => void;
  onToken: (token: string) => void;
  onDone: (payload: {
    userMessage: DocChatMessage;
    assistantMessage: DocChatMessage;
  }) => void;
  onError: (message: string) => void;
}): Promise<void> => {
  const response = await openChatStream(params.docId, params.question);

  if (!response.ok || !response.body) {
    let errMsg = "Failed to start chat stream";
    try {
      const json = await response.json();
      errMsg = json.message || errMsg;
    } catch {
      // ignore non-JSON error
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
      const line = rawEvent
        .split("\n")
        .find((l) => l.startsWith("data: "));
      if (!line) continue;

      try {
        const parsed = JSON.parse(line.slice(6));
        if (parsed.type === "citations") {
          params.onCitations?.(parsed.citations || []);
        } else if (parsed.type === "token") {
          params.onToken(parsed.token || "");
        } else if (parsed.type === "done") {
          params.onDone({
            userMessage: parsed.userMessage,
            assistantMessage: parsed.assistantMessage,
          });
        } else if (parsed.type === "error") {
          params.onError(parsed.message || "Error generating response");
        }
      } catch {
        // Ignore malformed partial chunks
      }
    }
  }
};
