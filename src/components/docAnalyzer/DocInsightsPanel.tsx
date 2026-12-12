import React, { useEffect, useState } from "react";
import {
  Sparkles,
  Eye,
  Copy,
  Download,
  Check,
  ExternalLink,
  Loader2,
  Tag,
  HelpCircle,
  Users,
  Building2,
  Calendar,
  BarChart3,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { fetchDocumentPreviewBlobUrlApi } from "@/service/document.service";
import { formatBytes, type DocItem } from "@/types/document.types";

interface DocInsightsPanelProps {
  document: DocItem;
  onAskSuggested: (question: string) => void;
  onRetryProcess: (docId: string) => void;
  isRetrying: boolean;
}

export const DocInsightsPanel: React.FC<DocInsightsPanelProps> = ({
  document,
  onAskSuggested,
  onRetryProcess,
  isRetrying,
}) => {
  const [activeTab, setActiveTab] = useState<"insights" | "preview">("insights");
  const [copied, setCopied] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewIsObjectUrl, setPreviewIsObjectUrl] = useState(false);
  const [loadingPreview, setLoadingPreview] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl && previewIsObjectUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl, previewIsObjectUrl]);

  useEffect(() => {
    setPreviewUrl(null);
    setPreviewIsObjectUrl(false);
  }, [document._id]);

  useEffect(() => {
    if (
      activeTab === "preview" &&
      document.mimeType === "application/pdf" &&
      !previewUrl
    ) {
      setLoadingPreview(true);
      fetchDocumentPreviewBlobUrlApi(document._id, false)
        .then((res) => {
          setPreviewUrl(res.url);
          setPreviewIsObjectUrl(res.isObjectUrl);
        })
        .catch(() => toast.error("Could not load secure preview"))
        .finally(() => setLoadingPreview(false));
    }
  }, [activeTab, document._id, document.mimeType, previewUrl]);

  const handleDownload = async () => {
    try {
      const res = await fetchDocumentPreviewBlobUrlApi(document._id, true);
      if (res.isObjectUrl) {
        const a = window.document.createElement("a");
        a.href = res.url;
        a.download = res.fileName || document.originalName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(res.url), 1000);
      } else {
        window.open(res.url, "_blank", "noopener,noreferrer");
      }
    } catch {
      toast.error("Failed to generate download link");
    }
  };

  const buildMarkdownExport = () => {
    const a = document.analysis;
    if (!a) return "";
    return [
      `# ${document.originalName} — AI Analysis`,
      ``,
      `## Executive Summary`,
      a.summary,
      ``,
      `## Key Takeaways`,
      ...a.keyPoints.map((p) => `- ${p}`),
      ``,
      `## Topics`,
      a.topics.join(", "),
      ``,
      `## Suggested Questions`,
      ...a.suggestedQuestions.map((q) => `- ${q}`),
    ].join("\n");
  };

  const handleCopyAnalysis = async () => {
    const md = buildMarkdownExport();
    if (!md) return;
    await navigator.clipboard.writeText(md);
    setCopied(true);
    toast.success("Analysis copied as Markdown");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    const md = buildMarkdownExport();
    if (!md) return;
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement("a");
    a.href = url;
    a.download = `${document.originalName.replace(/\.[^/.]+$/, "")}-analysis.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const analysis = document.analysis;

  return (
    <div className="flex flex-col h-full min-h-0 bg-card border border-border rounded-2xl overflow-hidden">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 border-b border-border bg-muted/20">
        <div className="min-w-0 flex-1">
          <h2 className="text-sm sm:text-base font-semibold text-foreground truncate">
            {document.originalName}
          </h2>
          <p className="text-xs text-muted-foreground">
            {formatBytes(document.fileSize)} • {document.pageCount || 1} pages •{" "}
            {document.wordCount.toLocaleString()} words
          </p>
        </div>

        <div className="flex items-center gap-1 bg-muted p-1 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("insights")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all",
              activeTab === "insights"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            Insights
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all",
              activeTab === "preview"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Eye className="w-3.5 h-3.5 text-purple-500" />
            Preview
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "insights" ? (
          document.status !== "ready" ? (
            <div className="flex flex-col items-center justify-center text-center py-12 space-y-3">
              {document.status === "failed" ? (
                <>
                  <p className="text-sm font-medium text-red-500">
                    Processing failed
                  </p>
                  <p className="text-xs text-muted-foreground max-w-sm">
                    {document.errorMessage || "An error occurred while analyzing this document."}
                  </p>
                  <Button
                    size="sm"
                    onClick={() => onRetryProcess(document._id)}
                    disabled={isRetrying}
                    className="gap-1.5 rounded-xl"
                  >
                    <RefreshCw
                      className={cn("w-3.5 h-3.5", isRetrying && "animate-spin")}
                    />
                    Retry Processing
                  </Button>
                </>
              ) : (
                <>
                  <Loader2 className="w-7 h-7 text-blue-500 animate-spin" />
                  <p className="text-sm font-medium text-foreground">
                    Document is {document.status}...
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {document.chunkCount > 0
                      ? `Indexed ${document.indexedChunks} of ${document.chunkCount} chunks`
                      : "Preparing chunks and AI insights"}
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onRetryProcess(document._id)}
                    disabled={isRetrying}
                    className="gap-1.5 rounded-xl"
                  >
                    <RefreshCw
                      className={cn("w-3.5 h-3.5", isRetrying && "animate-spin")}
                    />
                    Continue Processing
                  </Button>
                </>
              )}
            </div>
          ) : analysis ? (
            <div className="space-y-5">
              {/* Action Bar */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Badge variant="outline" className="text-[11px]">
                    {analysis.language || "English"}
                  </Badge>
                  <Badge variant="outline" className="text-[11px]">
                    {document.chunkCount} semantic chunks
                  </Badge>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs gap-1 rounded-lg"
                    onClick={handleCopyAnalysis}
                  >
                    {copied ? (
                      <Check className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    Copy
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs gap-1 rounded-lg"
                    onClick={handleDownloadMarkdown}
                  >
                    <Download className="w-3 h-3" />
                    Export .md
                  </Button>
                </div>
              </div>

              {/* Executive Summary */}
              <div className="rounded-xl border border-border bg-background/60 p-3.5 space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-500">
                  Executive Summary
                </h3>
                <p className="text-sm text-foreground leading-relaxed">
                  {analysis.summary}
                </p>
              </div>

              {/* Key Points */}
              {analysis.keyPoints.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Key Takeaways
                  </h3>
                  <ul className="space-y-2">
                    {analysis.keyPoints.map((point, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-foreground leading-relaxed bg-muted/30 rounded-lg p-3 border border-border/50"
                      >
                        <span className="w-5 h-5 rounded-full bg-blue-500/15 text-blue-500 font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Topics */}
              {analysis.topics.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    Topics
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.topics.map((topic, i) => (
                      <Badge
                        key={i}
                        variant="secondary"
                        className="text-xs font-normal px-2.5 py-0.5"
                      >
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Extracted Entities */}
              {(analysis.entities?.people?.length > 0 ||
                analysis.entities?.organizations?.length > 0 ||
                analysis.entities?.dates?.length > 0 ||
                analysis.entities?.metrics?.length > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {analysis.entities.people?.length > 0 && (
                    <div className="rounded-xl border border-border p-2.5 space-y-1">
                      <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                        <Users className="w-3 h-3" /> People
                      </span>
                      <p className="text-xs text-foreground">
                        {analysis.entities.people.join(", ")}
                      </p>
                    </div>
                  )}
                  {analysis.entities.organizations?.length > 0 && (
                    <div className="rounded-xl border border-border p-2.5 space-y-1">
                      <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                        <Building2 className="w-3 h-3" /> Organizations
                      </span>
                      <p className="text-xs text-foreground">
                        {analysis.entities.organizations.join(", ")}
                      </p>
                    </div>
                  )}
                  {analysis.entities.dates?.length > 0 && (
                    <div className="rounded-xl border border-border p-2.5 space-y-1">
                      <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Key Dates
                      </span>
                      <p className="text-xs text-foreground">
                        {analysis.entities.dates.join(", ")}
                      </p>
                    </div>
                  )}
                  {analysis.entities.metrics?.length > 0 && (
                    <div className="rounded-xl border border-border p-2.5 space-y-1">
                      <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                        <BarChart3 className="w-3 h-3" /> Key Metrics
                      </span>
                      <p className="text-xs text-foreground">
                        {analysis.entities.metrics.join(", ")}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Suggested Questions */}
              {analysis.suggestedQuestions.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5" />
                    Suggested Questions (Click to Ask)
                  </h3>
                  <div className="flex flex-col gap-2">
                    {analysis.suggestedQuestions.map((q, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => onAskSuggested(q)}
                        className="text-left text-sm px-3.5 py-2.5 rounded-xl border border-border bg-background/70 hover:bg-blue-500/10 hover:border-blue-500/30 transition-all text-foreground"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">No insights generated.</p>
          )
        ) : (
          /* Preview Tab */
          <div className="flex flex-col h-full min-h-[360px] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">
                Authenticated private document preview
              </span>
              <div className="flex items-center gap-2">
                {previewUrl && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs gap-1 rounded-lg"
                    onClick={() =>
                      window.open(previewUrl, "_blank", "noopener,noreferrer")
                    }
                  >
                    <ExternalLink className="w-3 h-3" />
                    Open Tab
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs gap-1 rounded-lg"
                  onClick={handleDownload}
                >
                  <Download className="w-3 h-3" />
                  Download
                </Button>
              </div>
            </div>

            {document.mimeType === "application/pdf" ? (
              loadingPreview ? (
                <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading PDF viewer...
                </div>
              ) : previewUrl ? (
                <iframe
                  src={previewUrl}
                  title={document.originalName}
                  className="w-full flex-1 min-h-[450px] rounded-xl border border-border bg-white"
                />
              ) : (
                <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground">
                  Preview unavailable. Use Download above.
                </div>
              )
            ) : (
              <div className="flex-1 rounded-xl border border-border bg-background/70 p-4 overflow-y-auto">
                <pre className="text-xs text-foreground whitespace-pre-wrap font-sans leading-relaxed">
                  {document.extractedTextPreview ||
                    "No text preview available. Use Download above."}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
