export type DocumentStatus =
  | "uploading"
  | "processing"
  | "indexing"
  | "ready"
  | "failed";

export interface DocEntities {
  people: string[];
  organizations: string[];
  dates: string[];
  metrics: string[];
}

export interface DocAnalysis {
  summary: string;
  keyPoints: string[];
  topics: string[];
  entities: DocEntities;
  suggestedQuestions: string[];
  language: string;
  generatedAt: string;
}

export interface DocItem {
  _id: string;
  userId: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  storagePath: string;
  pageCount: number;
  wordCount: number;
  chunkCount: number;
  indexedChunks: number;
  status: DocumentStatus;
  errorMessage?: string;
  extractedTextPreview?: string;
  analysis?: DocAnalysis;
  createdAt: string;
  updatedAt: string;
}

export interface DocCitation {
  chunkId: string;
  chunkIndex: number;
  pageNumber?: number | null;
  snippet: string;
  score: number;
}

export interface DocChatMessage {
  _id: string;
  documentId: string;
  role: "user" | "assistant";
  content: string;
  citations: DocCitation[];
  createdAt: string;
}

export interface DocListResponse {
  documents: DocItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  stats: {
    totalBytes: number;
    readyCount: number;
  };
}

export type UploadStage =
  | "idle"
  | "preparing"
  | "uploading"
  | "processing"
  | "indexing";

export function formatBytes(bytes: number): string {
  if (!bytes) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Date(isoDate).toLocaleDateString();
}
