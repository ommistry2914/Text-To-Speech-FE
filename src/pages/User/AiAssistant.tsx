import React, { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Bot,
  User,
  Send,
  Trash2,
  Loader2,
  Copy,
  Check,
  Mail,
  FileText,
  Lightbulb,
  BookOpen,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  clearAssistantHistoryApi,
  getAssistantHistoryApi,
  streamAssistantChatApi,
  type AssistantMessage,
} from "@/service/assistant.service";

const starterPrompts = [
  {
    label: "Write an email",
    prompt: "Help me write a concise, professional follow-up email to a client.",
    icon: Mail,
  },
  {
    label: "Summarize text",
    prompt: "Can you help me summarize meeting notes into clear action items?",
    icon: FileText,
  },
  {
    label: "Explain a concept",
    prompt: "Explain how Retrieval-Augmented Generation (RAG) works in simple terms.",
    icon: BookOpen,
  },
  {
    label: "Brainstorm ideas",
    prompt: "Brainstorm 5 SaaS product growth ideas for a developer productivity app.",
    icon: Lightbulb,
  },
];

const AiAssistant: React.FC = () => {
  const queryClient = useQueryClient();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingReply, setStreamingReply] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const historyQuery = useQuery({
    queryKey: ["assistant-history"],
    queryFn: getAssistantHistoryApi,
  });

  useEffect(() => {
    if (historyQuery.data?.messages) {
      setMessages(historyQuery.data.messages);
    }
  }, [historyQuery.data]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, streamingReply]);

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || isStreaming) return;
    if (!textToSend) setInput("");

    const tempUser: AssistantMessage = {
      _id: `temp-${Date.now()}`,
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempUser]);
    setIsStreaming(true);
    setStreamingReply("");

    try {
      await streamAssistantChatApi({
        message: trimmed,
        onToken: (token) => setStreamingReply((prev) => prev + token),
        onDone: ({ userMessage, assistantMessage }) => {
          setMessages((prev) => [
            ...prev.filter((m) => m._id !== tempUser._id),
            userMessage,
            assistantMessage,
          ]);
          setStreamingReply("");
          setIsStreaming(false);
          queryClient.invalidateQueries({ queryKey: ["assistant-history"] });
        },
        onError: (msg) => {
          toast.error(msg);
          setStreamingReply("");
          setIsStreaming(false);
        },
      });
    } catch {
      toast.error("Failed to reach AI Assistant");
      setStreamingReply("");
      setIsStreaming(false);
    }
  };

  const handleClear = async () => {
    try {
      await clearAssistantHistoryApi();
      setMessages([]);
      queryClient.invalidateQueries({ queryKey: ["assistant-history"] });
      toast.success("Conversation cleared");
    } catch {
      toast.error("Failed to clear conversation");
    }
  };

  const handleCopy = async (id: string, content: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="flex flex-col min-h-[calc(100dvh-6.75rem)] lg:h-[calc(100dvh-6.75rem)] max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center text-primary shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
              AI Assistant
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground mt-0.5">
              Your general-purpose AI companion for writing, learning, coding, and brainstorming.
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleClear}
            disabled={isStreaming}
            className="rounded-xl gap-1.5 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
            Clear Chat
          </Button>
        )}
      </div>

      {/* Chat Container */}
      <Card className="flex-1 min-h-[460px] flex flex-col border-border bg-card overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {historyQuery.isLoading ? (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading conversation...
            </div>
          ) : messages.length === 0 && !isStreaming ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-8 px-2 space-y-6">
              <div className="w-14 h-14 rounded-2xl bg-primary/15 border border-primary/25 flex items-center justify-center text-primary shadow-sm">
                <Bot className="w-7 h-7" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                  How can I help you today?
                </h2>
                <p className="text-sm text-muted-foreground">
                  Pick a quick starter below or ask anything in your own words.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-xl">
                {starterPrompts.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Button
                      key={item.label}
                      type="button"
                      variant="outline"
                      onClick={() => sendMessage(item.prompt)}
                      className="h-auto justify-start gap-2.5 px-4 py-3 rounded-xl text-left hover:bg-primary/10 hover:border-primary/40"
                    >
                      <Icon className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-sm font-medium text-foreground">
                        {item.label}
                      </span>
                    </Button>
                  );
                })}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg._id}
                    className={cn(
                      "flex gap-3",
                      isUser ? "justify-end" : "justify-start"
                    )}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center text-primary shrink-0 mt-0.5">
                        <Bot className="w-4 h-4" />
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
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCopy(msg._id, msg.content)}
                              className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
                            >
                              {copiedId === msg._id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              Copy
                            </Button>
                          </div>
                        </>
                      )}
                    </div>

                    {isUser && (
                      <div className="w-8 h-8 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground shrink-0 mt-0.5">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                );
              })}

              {isStreaming && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center text-primary shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="max-w-[85%] rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed bg-muted/50 border border-border text-foreground">
                    {streamingReply ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none break-words [&>p]:my-1.5">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {streamingReply}
                        </ReactMarkdown>
                        <span className="inline-block w-1.5 h-4 bg-primary animate-pulse ml-0.5 align-middle" />
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        Thinking...
                      </span>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Composer */}
        <div className="p-3 sm:p-4 border-t border-border bg-background/60">
          <div className="flex items-end gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask anything... (Enter to send, Shift+Enter for new line)"
              disabled={isStreaming}
              rows={2}
              className="min-h-[48px] max-h-32 resize-none text-sm rounded-xl"
            />
            <Button
              size="icon"
              aria-label="Send message"
              onClick={() => sendMessage()}
              disabled={isStreaming || !input.trim()}
              className="h-12 w-12 rounded-xl shrink-0"
            >
              {isStreaming ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AiAssistant;
