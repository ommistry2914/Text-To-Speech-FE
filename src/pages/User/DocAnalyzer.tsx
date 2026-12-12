import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileText,
  Sparkles,
  MessageSquare,
  ArrowLeft,
  UploadCloud,
  Download,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  clearDocChatApi,
  deleteDocumentApi,
  fetchDocumentPreviewBlobUrlApi,
  getDocumentDetailApi,
  listDocumentsApi,
  processDocumentUntilReadyApi,
  requestUploadUrlApi,
  streamDocChatApi,
  uploadDocumentFileApi,
} from "@/service/document.service";
import {
  formatBytes,
  type DocChatMessage,
  type DocCitation,
  type UploadStage,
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
    typeof (error as { response?: { data?: { message?: string } } }).response
      ?.data?.message === "string"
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
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedDocId, setSelectedDocId] = useState<string | null>(() =>
    searchParams.get("docId")
  );
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [mobilePane, setMobilePane] = useState<"insights" | "chat">("insights");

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
  const [streamingCitations, setStreamingCitations] = useState<DocCitation[]>(
    []
  );

  useEffect(() => {
    const paramId = searchParams.get("docId");
    if (paramId && paramId !== selectedDocId) {
      setSelectedDocId(paramId);
    }
  }, [searchParams, selectedDocId]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const docsQuery = useQuery({
    queryKey: ["documents", debouncedSearch],
    queryFn: () =>
      listDocumentsApi({
        page: 1,
        limit: 40,
        search: debouncedSearch || undefined,
      }),
  });

  const documents = useMemo(
    () => docsQuery.data?.documents || [],
    [docsQuery.data?.documents]
  );
  const totalBytes = docsQuery.data?.stats?.totalBytes || 0;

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

  const selectDocument = (docId: string | null) => {
    setSelectedDocId(docId);
    if (docId) {
      setSearchParams({ docId });
      setMobilePane("insights");
    } else {
      setSearchParams({});
    }
  };

  const handleUploadFile = async (file: File) => {
    if (file.size <= 0) {
      toast.error("File is empty. Please select a valid document.");
      return;
    }
    if (file.size > MAX_DOC_FILE_SIZE_BYTES) {
      toast.error(
        `File size exceeds the maximum ${MAX_DOC_FILE_SIZE_MB} MB limit`
      );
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
      selectDocument(document._id);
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
        selectDocument(null);
      }
      await queryClient.invalidateQueries({ queryKey: ["documents"] });
    } catch {
      toast.error("Failed to delete document");
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownloadActive = async () => {
    if (!activeDoc) return;
    try {
      const res = await fetchDocumentPreviewBlobUrlApi(activeDoc._id, true);
      if (res.isObjectUrl) {
        const a = window.document.createElement("a");
        a.href = res.url;
        a.download = res.fileName || activeDoc.originalName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(res.url), 1000);
      } else {
        window.open(res.url, "_blank", "noopener,noreferrer");
      }
    } catch {
      toast.error("Failed to download file");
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

  // ── VIEW 1: UPLOAD & RECENT DOCUMENTS HUB (Matches Mockup Upload Screen) ──
  if (!selectedDocId) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center text-primary shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                Doc Analyzer
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground mt-0.5">
                Upload a document to get instant AI insights, a concise summary, key takeaways, and cited Q&amp;A.
              </p>
            </div>
          </div>
        </div>

        {/* Upload Dropzone Card */}
        <Card className="border-border bg-card">
          <CardContent className="p-4 sm:p-6">
            <DocUploadZone
              stage={uploadStage}
              uploadPercent={uploadPercent}
              indexingProgress={indexingProgress}
              onFileSelected={handleUploadFile}
            />
          </CardContent>
        </Card>

        {/* Recent Documents Library */}
        <Card className="border-border bg-card">
          <CardContent className="p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base sm:text-lg font-semibold text-foreground">
                Recent Documents
              </h2>
            </div>

            <div className="max-h-[420px] flex flex-col min-h-0">
              <DocLibraryPanel
                documents={documents}
                selectedDocId={selectedDocId}
                search={search}
                totalBytes={totalBytes}
                isLoading={docsQuery.isLoading}
                deletingId={deletingId}
                retryingId={retryingId}
                onSearchChange={setSearch}
                onSelectDoc={(id) => selectDocument(id)}
                onDeleteDoc={handleDeleteDoc}
                onRetryDoc={handleRetryProcess}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── VIEW 2: DOCUMENT ANALYSIS RESULTS WORKSPACE (Matches Mockup Results Screen) ──
  return (
    <div className="flex flex-col min-h-[calc(100dvh-6.75rem)] lg:h-[calc(100dvh-6.75rem)] max-w-7xl mx-auto space-y-4">
      {/* Top File Header Bar */}
      <Card className="border-border bg-card shrink-0">
        <CardContent className="p-3.5 sm:px-5 sm:py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Button
              variant="ghost"
              size="sm"
              className="rounded-lg gap-1.5 px-2.5 shrink-0"
              onClick={() => selectDocument(null)}
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">All Docs</span>
            </Button>

            <div className="w-9 h-9 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 shrink-0">
              <FileText className="w-4 h-4" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-sm sm:text-base font-bold text-foreground truncate max-w-[220px] sm:max-w-md">
                  {activeDoc?.originalName || "Loading document..."}
                </h1>
                {activeDoc?.status === "ready" && (
                  <Badge
                    variant="outline"
                    className="border-emerald-500/30 bg-emerald-500/10 text-emerald-500 text-xs gap-1"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    Analyzed
                  </Badge>
                )}
                {activeDoc &&
                  activeDoc.status !== "ready" &&
                  activeDoc.status !== "failed" && (
                    <Badge
                      variant="outline"
                      className="border-primary/30 bg-primary/10 text-primary text-xs gap-1"
                    >
                      <Loader2 className="w-3 h-3 animate-spin" />
                      {activeDoc.status}
                    </Badge>
                  )}
                {activeDoc?.status === "failed" && (
                  <Badge
                    variant="outline"
                    className="border-destructive/40 bg-destructive/10 text-destructive text-xs gap-1"
                  >
                    <AlertCircle className="w-3 h-3" />
                    Failed
                  </Badge>
                )}
              </div>

              {activeDoc && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {formatBytes(activeDoc.fileSize)}
                  {activeDoc.pageCount > 0
                    ? ` · ${activeDoc.pageCount} page${
                        activeDoc.pageCount === 1 ? "" : "s"
                      }`
                    : ""}
                  {activeDoc.wordCount > 0
                    ? ` · ${activeDoc.wordCount.toLocaleString()} words`
                    : ""}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-lg gap-1.5 text-xs"
              onClick={handleDownloadActive}
              disabled={!activeDoc}
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </Button>
            <Button
              size="sm"
              className="h-8 rounded-lg gap-1.5 text-xs"
              onClick={() => selectDocument(null)}
            >
              <UploadCloud className="w-3.5 h-3.5" />
              Upload New
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Mobile Pane Switcher */}
      <Tabs
        value={mobilePane}
        onValueChange={(v) => setMobilePane(v as "insights" | "chat")}
        className="lg:hidden shrink-0"
      >
        <TabsList className="grid grid-cols-2 w-full">
          <TabsTrigger value="insights" className="gap-1.5 text-xs">
            <Sparkles className="w-3.5 h-3.5" />
            Insights &amp; Preview
          </TabsTrigger>
          <TabsTrigger value="chat" className="gap-1.5 text-xs">
            <MessageSquare className="w-3.5 h-3.5" />
            Ask AI
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Main Split Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          className={cn(
            "lg:col-span-7 min-h-[460px] lg:min-h-0 flex flex-col",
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
            <Card className="flex-1 flex items-center justify-center p-8 text-sm text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              Loading analysis...
            </Card>
          )}
        </div>

        <div
          className={cn(
            "lg:col-span-5 min-h-[480px] lg:min-h-0 flex flex-col",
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
            <Card className="flex-1 flex items-center justify-center p-8 text-sm text-muted-foreground">
              Loading chat...
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocAnalyzer;
