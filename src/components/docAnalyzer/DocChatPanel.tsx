import React, { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Send,
  Bot,
  User,
  Trash2,
  Copy,
  Check,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Loader2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { DocChatMessage, DocCitation } from "@/types/document.types";

interface DocChatPanelProps {
  docName: string;
  isDocReady: boolean;
  messages: DocChatMessage[];
  streamingAnswer: string;
  streamingCitations: DocCitation[];
  isStreaming: boolean;
  suggestedQuestions?: string[];
  onSendQuestion: (question: string) => void;
  onClearChat: () => void;
}

const CitationPills: React.FC<{ citations: DocCitation[] }> = ({ citations }) => {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-2.5 pt-2 border-t border-border/60 space-y-2">
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
          <BookOpen className="w-3.5 h-3.5" />
          Sources:
        </span>
        {citations.slice(0, 4).map((c, idx) => {
          const isOpen = expandedIdx === idx;
          const label = c.pageNumber
            ? `Page ${c.pageNumber}`
            : `Section ${c.chunkIndex + 1}`;
          return (
            <button
              key={`${c.chunkId}-${idx}`}
              type="button"
              onClick={() => setExpandedIdx(isOpen ? null : idx)}
              className={cn(
                "inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full border transition-colors",
                isOpen
                  ? "bg-blue-500/15 border-blue-500/40 text-blue-600 dark:text-blue-400"
                  : "bg-background border-border text-muted-foreground hover:text-foreground"
              )}
            >
              <span>{label}</span>
              {isOpen ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>
          );
        })}
      </div>

      {expandedIdx !== null && citations[expandedIdx] && (
        <div className="text-xs text-muted-foreground bg-background/80 border border-border rounded-lg p-3 leading-relaxed">
          <span className="font-semibold text-foreground block mb-1">
            {citations[expandedIdx].pageNumber
              ? `Page ${citations[expandedIdx].pageNumber}`
              : `Section ${citations[expandedIdx].chunkIndex + 1}`}{" "}
            • Relevance {(citations[expandedIdx].score * 100).toFixed(0)}%
          </span>
          "{citations[expandedIdx].snippet}"
        </div>
      )}
    </div>
  );
};

export const DocChatPanel: React.FC<DocChatPanelProps> = ({
  docName,
  isDocReady,
  messages,
  streamingAnswer,
  streamingCitations,
  isStreaming,
  suggestedQuestions = [],
  onSendQuestion,
  onClearChat,
}) => {
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, streamingAnswer]);

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming || !isDocReady) return;
    setInput("");
    onSendQuestion(trimmed);
  };

  const handleCopy = async (id: string, content: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    toast.success("Answer copied");
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-card border border-border rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/20">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white shrink-0">
            <Bot className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-semibold text-foreground truncate">
              Ask AI About This Doc
            </h2>
            <p className="text-xs text-muted-foreground truncate">
              Grounded answers with page citations
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-xs text-muted-foreground hover:text-red-500 gap-1"
            onClick={onClearChat}
            disabled={isStreaming}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </Button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && !isStreaming ? (
          <div className="flex flex-col items-center justify-center text-center py-8 px-2 space-y-4">
            <div className="w-11 h-11 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="space-y-1 max-w-xs">
              <p className="text-sm sm:text-base font-semibold text-foreground">
                Ready to analyze "{docName}"
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Ask specific questions, extract tables, compare clauses, or request summaries.
              </p>
            </div>
            {suggestedQuestions.length > 0 && isDocReady && (
              <div className="w-full max-w-sm space-y-2">
                {suggestedQuestions.slice(0, 3).map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSendQuestion(q)}
                    className="w-full text-left text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-border bg-background/60 hover:bg-blue-500/10 hover:border-blue-500/30 transition-all text-foreground"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg._id}
                  className={cn(
                    "flex gap-2.5",
                    isUser ? "justify-end" : "justify-start"
                  )}
                >
                  {!isUser && (
                    <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/25 flex items-center justify-center text-blue-500 shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                      isUser
                        ? "bg-primary text-primary-foreground rounded-tr-sm"
                        : "bg-muted/50 border border-border text-foreground rounded-tl-sm"
                    )}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <>
                        <div className="prose prose-sm dark:prose-invert max-w-none break-words [&>p]:my-1.5 [&>ul]:my-1.5 [&>ol]:my-1.5">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                        <div className="flex justify-end mt-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopy(msg._id, msg.content)}
                            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                          >
                            {copiedId === msg._id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            Copy
                          </button>
                        </div>
                        <CitationPills citations={msg.citations} />
                      </>
                    )}
                  </div>

                  {isUser && (
                    <div className="w-7 h-7 rounded-lg bg-purple-500/15 border border-purple-500/25 flex items-center justify-center text-purple-500 shrink-0 mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })}

            {isStreaming && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/25 flex items-center justify-center text-blue-500 shrink-0 mt-0.5">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed bg-muted/50 border border-border text-foreground">
                  {streamingAnswer ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none break-words [&>p]:my-1.5">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {streamingAnswer}
                      </ReactMarkdown>
                      <span className="inline-block w-1.5 h-4 bg-blue-500 animate-pulse ml-0.5 align-middle" />
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                      Searching document &amp; generating answer...
                    </span>
                  )}
                  <CitationPills citations={streamingCitations} />
                </div>
              </div>
            )}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-border bg-background/60">
        <div className="flex items-end gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder={
              isDocReady
                ? "Ask anything about this document... (Enter to send)"
                : "Finish processing this document to start chatting..."
            }
            disabled={!isDocReady || isStreaming}
            rows={2}
            className="min-h-[48px] max-h-32 resize-none text-sm rounded-xl"
          />
          <Button
            size="icon"
            onClick={handleSubmit}
            disabled={!isDocReady || isStreaming || !input.trim()}
            className="h-11 w-11 rounded-xl shrink-0 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white"
          >
            {isStreaming ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
