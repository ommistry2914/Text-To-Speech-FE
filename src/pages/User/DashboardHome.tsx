import React from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  FileText,
  Bot,
  Mic,
  Mail,
  ArrowRight,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Clock,
  UploadCloud,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppSelector } from "@/slice/hook";
import { listDocumentsApi } from "@/service/document.service";
import { formatBytes, formatRelativeTime } from "@/types/document.types";
import { cn } from "@/lib/utils";

const quickTools = [
  {
    title: "Doc Analyzer",
    description: "Upload PDFs or docs to extract summaries, insights & cited Q&A.",
    actionLabel: "Analyze Docs",
    route: "/docAnalyzer",
    icon: FileText,
    iconBox: "bg-sky-500/15 border-sky-500/30 text-sky-400",
  },
  {
    title: "AI Assistant",
    description: "Chat with AI to draft content, summarize ideas, or debug code.",
    actionLabel: "Start Chat",
    route: "/aiAssistant",
    icon: Bot,
    iconBox: "bg-primary/15 border-primary/30 text-primary",
  },
  {
    title: "Voice Studio",
    description: "Convert English & Hindi text into natural studio WAV speech.",
    actionLabel: "Create Voice",
    route: "/voiceStudio",
    icon: Mic,
    iconBox: "bg-violet-500/15 border-violet-500/30 text-violet-400",
  },
  {
    title: "Contact Us",
    description: "Need support, feedback, or custom limits? Reach our team.",
    actionLabel: "Get Support",
    route: "/contactUs",
    icon: Mail,
    iconBox: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
  },
];

const DashboardHome: React.FC = () => {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);

  const docsQuery = useQuery({
    queryKey: ["documents", "recent-home"],
    queryFn: () => listDocumentsApi({ page: 1, limit: 5 }),
  });

  const recentDocs = docsQuery.data?.documents || [];
  const firstName = user?.firstName || "there";

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Welcome Banner */}
      <Card className="relative overflow-hidden border-primary/25 bg-gradient-to-br from-primary/15 via-card to-card shadow-sm">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary/15 blur-3xl pointer-events-none" />
        <CardContent className="p-6 sm:p-8 relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <Badge
              variant="outline"
              className="border-primary/30 bg-primary/10 text-primary text-xs font-medium"
            >
              All-in-One AI Workspace
            </Badge>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
              Hello, {firstName}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Analyze documents with page-level citations, chat with your AI assistant, and generate natural bilingual speech — all in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              className="rounded-xl h-10 px-5 gap-2 font-semibold"
              onClick={() => navigate("/docAnalyzer")}
            >
              <UploadCloud className="w-4 h-4" />
              Upload Document
            </Button>
            <Button
              variant="outline"
              className="rounded-xl h-10 px-4 gap-2"
              onClick={() => navigate("/voiceStudio")}
            >
              <Mic className="w-4 h-4" />
              Voice Studio
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Launch Tools */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {quickTools.map((tool) => {
          const Icon = tool.icon;
          return (
            <Card
              key={tool.title}
              onClick={() => navigate(tool.route)}
              className="group cursor-pointer border-border bg-card hover:border-primary/40 hover:bg-accent/20 transition-all"
            >
              <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                <div className="space-y-3">
                  <div
                    className={cn(
                      "w-11 h-11 rounded-xl border flex items-center justify-center",
                      tool.iconBox
                    )}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-semibold text-foreground">
                      {tool.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-primary pt-1">
                  <span>{tool.actionLabel}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <Card className="border-border bg-card">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <CardTitle className="font-display text-base sm:text-lg font-semibold">
              Recent Activity
            </CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs sm:text-sm text-primary hover:text-primary gap-1"
            onClick={() => navigate("/docAnalyzer")}
          >
            View All
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </CardHeader>

        <CardContent className="pt-0">
          {docsQuery.isLoading ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((idx) => (
                <Skeleton key={idx} className="h-14 w-full rounded-xl" />
              ))}
            </div>
          ) : recentDocs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center space-y-3">
              <p className="text-sm text-muted-foreground">
                No documents analyzed yet. Upload your first PDF, DOCX, or text file to see it here.
              </p>
              <Button
                size="sm"
                className="rounded-lg gap-1.5"
                onClick={() => navigate("/docAnalyzer")}
              >
                <FileText className="w-4 h-4" />
                Go to Doc Analyzer
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentDocs.map((doc) => (
                <div
                  key={doc._id}
                  onClick={() => navigate(`/docAnalyzer?docId=${doc._id}`)}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 py-3 px-2 -mx-2 rounded-xl hover:bg-accent/40 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {doc.originalName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatBytes(doc.fileSize)}
                        {doc.pageCount > 0 ? ` · ${doc.pageCount} pages` : ""}
                        {" · "}
                        {formatRelativeTime(doc.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {doc.status === "ready" ? (
                      <Badge
                        variant="outline"
                        className="border-emerald-500/30 bg-emerald-500/10 text-emerald-500 gap-1 text-xs"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Analyzed
                      </Badge>
                    ) : doc.status === "failed" ? (
                      <Badge
                        variant="outline"
                        className="border-destructive/40 bg-destructive/10 text-destructive gap-1 text-xs"
                      >
                        <AlertCircle className="w-3 h-3" />
                        Failed
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="border-primary/30 bg-primary/10 text-primary gap-1 text-xs"
                      >
                        <Loader2 className="w-3 h-3 animate-spin" />
                        {doc.status}
                      </Badge>
                    )}
                    <ArrowRight className="w-4 h-4 text-muted-foreground hidden sm:block" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardHome;
