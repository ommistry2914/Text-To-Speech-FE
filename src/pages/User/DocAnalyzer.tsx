import React, { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileText,
  Sparkles,
  MessageSquare,
  FolderOpen,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  clearDocChatApi,
  deleteDocumentApi,
  getDocumentDetailApi,
  listDocumentsApi,
  processDocumentUntilReadyApi,
  requestUploadUrlApi,
  streamDocChatApi,
  uploadDocumentFileApi,
} from "@/service/document.service";
import type {
  DocChatMessage,
  DocCitation,
  UploadStage,
} from "@/types/document.types";
import {
  DocUploadZone,
  MAX_DOC_FILE_SIZE_BYTES,
  MAX_DOC_FILE_SIZE_MB,
} from "@/components/docAnalyzer/DocUploadZone";
import { DocLibraryPanel } from "@/components/docAnalyzer/DocLibraryPanel";
import { DocInsightsPanel } from "@/components/docAnalyzer/DocInsightsPanel";
import { DocChatPanel } from "@/components/docAnalyzer/DocChatPanel";

function getErrorMessage(error: unknown, fallback: string): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: { data?: { message?: string } } }).response?.data
      ?.message === "string"
  ) {
    return (error as { response: { data: { message: string } } }).response.data
      .message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

const DocAnalyzer: React.FC = () => {
  const queryClient = useQueryClient();

  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [mobilePane, setMobilePane] = useState<"library" | "insights" | "chat">(
    "library"
  );

  // Upload & indexing state
  const [uploadStage, setUploadStage] = useState<UploadStage>("idle");
  const [uploadPercent, setUploadPercent] = useState(0);
  const [indexingProgress, setIndexingProgress] = useState<{
    indexed: number;
    total: number;
  } | null>(null);

  // Delete / Retry state
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  // Streaming chat state
  const [localMessages, setLocalMessages] = useState<DocChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingAnswer, setStreamingAnswer] = useState("");
  const [streamingCitations, setStreamingCitations] = useState<DocCitation[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const docsQuery = useQuery({
    queryKey: ["documents", debouncedSearch],
    queryFn: () =>
      listDocumentsApi({ page: 1, limit: 40, search: debouncedSearch || undefined }),
  });

  const documents = useMemo(
    () => docsQuery.data?.documents || [],
    [docsQuery.data?.documents]
  );
  const totalBytes = docsQuery.data?.stats?.totalBytes || 0;

  // Auto-select first document on load
  useEffect(() => {
    if (!selectedDocId && documents.length > 0) {
      setSelectedDocId(documents[0]._id);
    }
  }, [documents, selectedDocId]);

  const detailQuery = useQuery({
    queryKey: ["document-detail", selectedDocId],
    queryFn: () => getDocumentDetailApi(selectedDocId!),
    enabled: Boolean(selectedDocId),
  });

  useEffect(() => {
    if (detailQuery.data?.messages) {
      setLocalMessages(detailQuery.data.messages);
    } else {
      setLocalMessages([]);
    }
    setStreamingAnswer("");
    setStreamingCitations([]);
  }, [detailQuery.data, selectedDocId]);

  const activeDoc = detailQuery.data?.document || null;

  const handleUploadFile = async (file: File) => {
    if (file.size <= 0) {
      toast.error("File is empty. Please select a valid document.");
      return;
    }
    if (file.size > MAX_DOC_FILE_SIZE_BYTES) {
      toast.error(`File size exceeds the maximum ${MAX_DOC_FILE_SIZE_MB} MB limit`);
      return;
    }

    try {
      setUploadStage("preparing");
      setUploadPercent(0);
      setIndexingProgress(null);

      const initRes = await requestUploadUrlApi({
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        fileSize: file.size,
      });

      setUploadStage("uploading");
      await uploadDocumentFileApi(initRes, file, (pct) => setUploadPercent(pct));

      const document = initRes.document;
      setUploadStage("processing");
      setSelectedDocId(document._id);
      await queryClient.invalidateQueries({ queryKey: ["documents"] });

      await processDocumentUntilReadyApi(document._id, (progressDoc) => {
        if (progressDoc.chunkCount > 0) {
          setUploadStage("indexing");
          setIndexingProgress({
            indexed: progressDoc.indexedChunks,
            total: progressDoc.chunkCount,
          });
        }
      });

      toast.success(`"${file.name}" is ready for analysis!`);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["documents"] }),
        queryClient.invalidateQueries({
          queryKey: ["document-detail", document._id],
        }),
      ]);
      setMobilePane("insights");
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Upload or processing failed"));
      await queryClient.invalidateQueries({ queryKey: ["documents"] });
    } finally {
      setUploadStage("idle");
      setUploadPercent(0);
      setIndexingProgress(null);
    }
  };

  const handleRetryProcess = async (docId: string) => {
    try {
      setRetryingId(docId);
      await processDocumentUntilReadyApi(docId);
      toast.success("Document indexed successfully!");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["documents"] }),
        queryClient.invalidateQueries({ queryKey: ["document-detail", docId] }),
      ]);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Retry failed"));
    } finally {
      setRetryingId(null);
    }
  };

  const handleDeleteDoc = async (docId: string) => {
    try {
      setDeletingId(docId);
      await deleteDocumentApi(docId);
      toast.success("Document deleted");
      if (selectedDocId === docId) {
        setSelectedDocId(null);
      }
      await queryClient.invalidateQueries({ queryKey: ["documents"] });
    } catch {
      toast.error("Failed to delete document");
    } finally {
      setDeletingId(null);
    }
  };

  const handleSendQuestion = async (question: string) => {
    if (!activeDoc || activeDoc.status !== "ready" || isStreaming) return;

    const tempUserMsg: DocChatMessage = {
      _id: `temp-${Date.now()}`,
      documentId: activeDoc._id,
      role: "user",
      content: question,
      citations: [],
      createdAt: new Date().toISOString(),
    };

    setLocalMessages((prev) => [...prev, tempUserMsg]);
    setIsStreaming(true);
    setStreamingAnswer("");
    setStreamingCitations([]);
    setMobilePane("chat");

    try {
      await streamDocChatApi({
        docId: activeDoc._id,
        question,
        onCitations: (citations) => setStreamingCitations(citations),
        onToken: (token) => setStreamingAnswer((prev) => prev + token),
        onDone: ({ userMessage, assistantMessage }) => {
          setLocalMessages((prev) => [
            ...prev.filter((m) => m._id !== tempUserMsg._id),
            userMessage,
            assistantMessage,
          ]);
          setStreamingAnswer("");
          setStreamingCitations([]);
          setIsStreaming(false);
        },
        onError: (msg) => {
          toast.error(msg);
          setIsStreaming(false);
          setStreamingAnswer("");
        },
      });
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "Failed to send message"));
      setIsStreaming(false);
      setStreamingAnswer("");
    }
  };

  const handleClearChat = async () => {
    if (!activeDoc) return;
    try {
      await clearDocChatApi(activeDoc._id);
      setLocalMessages([]);
      toast.success("Chat cleared");
    } catch {
      toast.error("Failed to clear chat");
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100dvh-6.75rem)] lg:h-[calc(100dvh-6.75rem)] max-w-7xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap shrink-0">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2.5">
            <FileText className="w-6 h-6 text-blue-500" />
            Doc Analyzer
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-0.5">
            Upload PDFs, Word docs, or text files (up to 2 MB) for instant AI insights &amp; cited Q&amp;A
          </p>
        </div>

        <Badge
          variant="outline"
          className="text-blue-600 dark:text-blue-400 border-blue-500/30 bg-blue-500/5 hidden sm:flex items-center gap-1.5 text-xs px-3 py-1"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          RAG Citations + Cloud Storage
        </Badge>
      </div>

      {/* Mobile View Switcher */}
      <div className="grid grid-cols-3 gap-1.5 lg:hidden bg-muted p-1 rounded-xl shrink-0">
        <button
          type="button"
          onClick={() => setMobilePane("library")}
          className={cn(
            "flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all",
            mobilePane === "library"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground"
          )}
        >
          <FolderOpen className="w-3.5 h-3.5" />
          Library
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("insights")}
          className={cn(
            "flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all",
            mobilePane === "insights"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground"
          )}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Insights
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("chat")}
          className={cn(
            "flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all",
            mobilePane === "chat"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground"
          )}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          AI Chat
        </button>
      </div>

      {/* 3-Pane Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Upload + Library */}
        <div
          className={cn(
            "lg:col-span-3 flex flex-col min-h-[420px] lg:min-h-0 bg-card border border-border rounded-2xl p-3.5 space-y-3",
            mobilePane !== "library" && "hidden lg:flex"
          )}
        >
          <DocUploadZone
            stage={uploadStage}
            uploadPercent={uploadPercent}
            indexingProgress={indexingProgress}
            onFileSelected={handleUploadFile}
          />

          <DocLibraryPanel
            documents={documents}
            selectedDocId={selectedDocId}
            search={search}
            totalBytes={totalBytes}
            isLoading={docsQuery.isLoading}
            deletingId={deletingId}
            retryingId={retryingId}
            onSearchChange={setSearch}
            onSelectDoc={(id) => {
              setSelectedDocId(id);
              setMobilePane("insights");
            }}
            onDeleteDoc={handleDeleteDoc}
            onRetryDoc={handleRetryProcess}
          />
        </div>

        {/* Middle: Insights & Preview */}
        <div
          className={cn(
            "lg:col-span-5 min-h-[460px] lg:min-h-0 flex flex-col",
            mobilePane !== "insights" && "hidden lg:flex"
          )}
        >
          {activeDoc ? (
            <DocInsightsPanel
              document={activeDoc}
              onAskSuggested={handleSendQuestion}
              onRetryProcess={handleRetryProcess}
              isRetrying={retryingId === activeDoc._id}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center bg-card border border-border rounded-2xl p-8 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-foreground">
                No Document Selected
              </h3>
              <p className="text-xs text-muted-foreground max-w-xs">
                Upload a PDF, Word document, Markdown, CSV, or text file on the left to unlock executive summaries, key takeaways, and cited Q&A.
              </p>
            </div>
          )}
        </div>

        {/* Right: AI Chat */}
        <div
          className={cn(
            "lg:col-span-4 min-h-[480px] lg:min-h-0 flex flex-col",
            mobilePane !== "chat" && "hidden lg:flex"
          )}
        >
          {activeDoc ? (
            <DocChatPanel
              docName={activeDoc.originalName}
              isDocReady={activeDoc.status === "ready"}
              messages={localMessages}
              streamingAnswer={streamingAnswer}
              streamingCitations={streamingCitations}
              isStreaming={isStreaming}
              suggestedQuestions={activeDoc.analysis?.suggestedQuestions}
              onSendQuestion={handleSendQuestion}
              onClearChat={handleClearChat}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center bg-card border border-border rounded-2xl p-8 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-500">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-foreground">
                Document Q&A Chat
              </h3>
              <p className="text-xs text-muted-foreground max-w-xs">
                Select a processed document to ask questions and get AI answers backed by exact page citations.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocAnalyzer;
