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
  ListChecks,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { fetchDocumentPreviewBlobUrlApi } from "@/service/document.service";
import type { DocItem } from "@/types/document.types";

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
  const [activeTab, setActiveTab] = useState("overview");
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
    setActiveTab("overview");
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

  const renderNotReady = () => (
    <div className="flex flex-col items-center justify-center text-center py-14 space-y-3">
      {document.status === "failed" ? (
        <>
          <p className="text-base font-semibold text-destructive">
            Processing failed
          </p>
          <p className="text-sm text-muted-foreground max-w-sm">
            {document.errorMessage ||
              "An error occurred while analyzing this document."}
          </p>
          <Button
            size="sm"
            onClick={() => onRetryProcess(document._id)}
            disabled={isRetrying}
            className="gap-1.5 rounded-xl"
          >
            <RefreshCw
              className={`w-4 h-4 ${isRetrying ? "animate-spin" : ""}`}
            />
            Retry Processing
          </Button>
        </>
      ) : (
        <>
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-base font-medium text-foreground">
            Document is {document.status}...
          </p>
          <p className="text-sm text-muted-foreground">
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
              className={`w-4 h-4 ${isRetrying ? "animate-spin" : ""}`}
            />
            Continue Processing
          </Button>
        </>
      )}
    </div>
  );

  return (
    <Card className="flex flex-col h-full min-h-0 border-border bg-card overflow-hidden">
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex flex-col h-full min-h-0"
      >
        {/* Top Tabs Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-border bg-muted/20">
          <TabsList className="h-9">
            <TabsTrigger value="overview" className="gap-1.5 text-xs sm:text-sm">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="takeaways" className="gap-1.5 text-xs sm:text-sm">
              <ListChecks className="w-3.5 h-3.5 text-sky-400" />
              Key Takeaways
            </TabsTrigger>
            <TabsTrigger value="preview" className="gap-1.5 text-xs sm:text-sm">
              <Eye className="w-3.5 h-3.5 text-emerald-400" />
              Preview
            </TabsTrigger>
          </TabsList>

          {document.status === "ready" && analysis && (
            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                className="h-8 text-xs gap-1.5 rounded-lg"
                onClick={handleCopyAnalysis}
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                Copy
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-8 text-xs gap-1.5 rounded-lg"
                onClick={handleDownloadMarkdown}
              >
                <Download className="w-3.5 h-3.5" />
                Export .md
              </Button>
            </div>
          )}
        </div>

        {/* Overview Tab */}
        <TabsContent
          value="overview"
          className="flex-1 overflow-y-auto p-4 sm:p-5 mt-0 space-y-5"
        >
          {document.status !== "ready" ? (
            renderNotReady()
          ) : analysis ? (
            <>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className="text-xs">
                  {analysis.language || "English"}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {document.chunkCount} semantic chunks
                </Badge>
              </div>

              {/* Executive Summary */}
              <div className="rounded-xl border border-border bg-background/60 p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-primary flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Executive Summary
                </h3>
                <p className="text-sm sm:text-[15px] text-foreground leading-relaxed">
                  {analysis.summary}
                </p>
              </div>

              {/* Topics */}
              {analysis.topics.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    Topics
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {analysis.topics.map((topic, i) => (
                      <Badge
                        key={i}
                        variant="secondary"
                        className="text-xs font-normal px-2.5 py-1"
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {analysis.entities.people?.length > 0 && (
                    <div className="rounded-xl border border-border p-3 space-y-1 bg-background/40">
                      <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" /> People
                      </span>
                      <p className="text-sm text-foreground">
                        {analysis.entities.people.join(", ")}
                      </p>
                    </div>
                  )}
                  {analysis.entities.organizations?.length > 0 && (
                    <div className="rounded-xl border border-border p-3 space-y-1 bg-background/40">
                      <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5" /> Organizations
                      </span>
                      <p className="text-sm text-foreground">
                        {analysis.entities.organizations.join(", ")}
                      </p>
                    </div>
                  )}
                  {analysis.entities.dates?.length > 0 && (
                    <div className="rounded-xl border border-border p-3 space-y-1 bg-background/40">
                      <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" /> Key Dates
                      </span>
                      <p className="text-sm text-foreground">
                        {analysis.entities.dates.join(", ")}
                      </p>
                    </div>
                  )}
                  {analysis.entities.metrics?.length > 0 && (
                    <div className="rounded-xl border border-border p-3 space-y-1 bg-background/40">
                      <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                        <BarChart3 className="w-3.5 h-3.5" /> Key Metrics
                      </span>
                      <p className="text-sm text-foreground">
                        {analysis.entities.metrics.join(", ")}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Top Takeaways Preview */}
              {analysis.keyPoints.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Top Takeaways
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-primary"
                      onClick={() => setActiveTab("takeaways")}
                    >
                      View all ({analysis.keyPoints.length})
                    </Button>
                  </div>
                  <ul className="space-y-2">
                    {analysis.keyPoints.slice(0, 3).map((point, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-foreground leading-relaxed bg-muted/30 rounded-xl p-3 border border-border/50"
                      >
                        <span className="w-5 h-5 rounded-full bg-primary/15 text-primary font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              No insights generated.
            </p>
          )}
        </TabsContent>

        {/* Key Takeaways & Suggested Questions Tab */}
        <TabsContent
          value="takeaways"
          className="flex-1 overflow-y-auto p-4 sm:p-5 mt-0 space-y-6"
        >
          {document.status !== "ready" ? (
            renderNotReady()
          ) : analysis ? (
            <>
              {analysis.keyPoints.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Key Takeaways
                  </h3>
                  <ul className="space-y-2">
                    {analysis.keyPoints.map((point, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-foreground leading-relaxed bg-muted/30 rounded-xl p-3 border border-border/50"
                      >
                        <span className="w-5 h-5 rounded-full bg-primary/15 text-primary font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.suggestedQuestions.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5" />
                    Suggested Questions (Click to Ask)
                  </h3>
                  <div className="flex flex-col gap-2">
                    {analysis.suggestedQuestions.map((q, i) => (
                      <Button
                        key={i}
                        type="button"
                        variant="outline"
                        onClick={() => onAskSuggested(q)}
                        className="h-auto justify-start text-left whitespace-normal py-2.5 px-3.5 rounded-xl text-sm font-normal hover:bg-primary/10 hover:border-primary/40"
                      >
                        {q}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </TabsContent>

        {/* Preview Tab */}
        <TabsContent
          value="preview"
          className="flex-1 flex flex-col min-h-[380px] p-4 sm:p-5 mt-0 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs sm:text-sm text-muted-foreground">
              Authenticated private document preview
            </span>
            <div className="flex items-center gap-2">
              {previewUrl && (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs gap-1.5 rounded-lg"
                  onClick={() =>
                    window.open(previewUrl, "_blank", "noopener,noreferrer")
                  }
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Tab
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                className="h-8 text-xs gap-1.5 rounded-lg"
                onClick={handleDownload}
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </Button>
            </div>
          </div>

          {document.mimeType === "application/pdf" ? (
            loadingPreview ? (
              <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground gap-2">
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
              <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
                Preview unavailable. Use Download above.
              </div>
            )
          ) : (
            <div className="flex-1 rounded-xl border border-border bg-background/70 p-4 overflow-y-auto">
              <pre className="text-sm text-foreground whitespace-pre-wrap font-sans leading-relaxed">
                {document.extractedTextPreview ||
                  "No text preview available. Use Download above."}
              </pre>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </Card>
  );
};
