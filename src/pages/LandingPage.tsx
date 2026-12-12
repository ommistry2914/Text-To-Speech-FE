import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { submitContactApi } from "@/service/assistant.service";
import {
  ArrowRight,
  FileText,
  Mic,
  Bot,
  CheckCircle2,
  Check,
  ChevronDown,
  Mail,
  MapPin,
  Clock,
  Send,
  ShieldCheck,
  Zap,
  BookOpen,
  Play,
  Volume2,
  Layers,
} from "lucide-react";
import LogoImage from "@/assets/images/janshoai-logo-2-bg-dark.png";
import Navbar from "@/components/landingPage/Navbar";
import { cn } from "@/lib/utils";

const capabilities = [
  {
    icon: FileText,
    status: "Live",
    statusStyle: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    accent: "text-sky-400",
    iconBox: "bg-sky-500/10 border-sky-500/25",
    title: "AI Document Analyzer",
    description:
      "Upload PDFs, Word docs, Markdown, CSV, or JSON files up to 2 MB. Automatic semantic chunking extracts key insights and powers cited Q&A.",
    points: [
      "Executive summary, entities & topic tags",
      "Streaming RAG answers with page citations",
      "Encrypted cloud storage & private PDF preview",
    ],
  },
  {
    icon: Mic,
    status: "Live",
    statusStyle: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    accent: "text-violet-400",
    iconBox: "bg-violet-500/10 border-violet-500/25",
    title: "Neural Voice Studio",
    description:
      "Convert scripts and articles into lifelike speech with natural cadence. Fine-tune voice profiles, speed, and pitch, then export clean WAV audio.",
    points: [
      "English & Hindi bilingual synthesis",
      "Adjustable speed & pitch presets",
      "One-click studio WAV download",
    ],
  },
  {
    icon: Bot,
    status: "Live",
    statusStyle: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    accent: "text-emerald-400",
    iconBox: "bg-emerald-500/10 border-emerald-500/25",
    title: "AI Assistant",
    description:
      "Your always-on AI companion for writing emails, summarizing notes, debugging code, explaining concepts, and brainstorming.",
    points: [
      "Streaming real-time Markdown replies",
      "Persistent conversation history",
      "One-click starter prompts",
    ],
  },
];

const plans = [
  {
    name: "Free",
    price: "₹0",
    period: "/month",
    desc: "Everything you need for daily document analysis and speech generation.",
    features: [
      "Document Analyzer (PDF, DOCX, TXT, MD, CSV)",
      "Up to 2 MB per document with cited RAG chat",
      "Bilingual Voice Studio with WAV export",
      "No credit card required",
    ],
    cta: "Launch Free Workspace",
    highlight: true,
    route: "/register",
  },
  {
    name: "Team & Custom",
    price: "Custom",
    period: "",
    desc: "Tailored limits, dedicated storage buckets, and priority API throughput.",
    features: [
      "Higher file limits & dedicated vector indexes",
      "Role-based access & organization workspaces",
      "Custom voice profiles & batch pipelines",
      "Direct engineering support",
    ],
    cta: "Contact Our Team",
    highlight: false,
    route: "/#contact",
  },
];

const faqs = [
  {
    q: "Which document formats and file sizes are supported?",
    a: "Document Analyzer supports PDF, DOCX, TXT, MD, CSV, and JSON files up to 2 MB per upload. Scanned PDFs automatically fall back to AI OCR extraction.",
  },
  {
    q: "How does JanshoAI prevent AI hallucinations in document Q&A?",
    a: "Every uploaded file is split into page-aware chunks and indexed with vector embeddings. When you ask a question, the top matching excerpts are retrieved and the model cites exact page or section numbers inline.",
  },
  {
    q: "Which languages are supported in Voice Studio?",
    a: "Voice Studio supports both English and Hindi (Devanagari & Hinglish) with selectable speaker voices, speed presets, pitch controls, and instant WAV export.",
  },
  {
    q: "Are my uploaded documents kept private?",
    a: "Yes. Every document, vector index, and chat thread is scoped strictly to your authenticated account and served only over protected JWT-authenticated endpoints.",
  },
];

const FaqItem = ({ q, a }: { q: string; a: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={cn(
        "border rounded-xl transition-colors overflow-hidden",
        open
          ? "bg-zinc-900/90 border-violet-500/40"
          : "bg-zinc-900/40 border-zinc-800 hover:border-zinc-700"
      )}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full px-5 sm:px-6 py-4 sm:py-5 text-left gap-4 cursor-pointer"
      >
        <span className="font-medium text-sm sm:text-base text-zinc-100">
          {q}
        </span>
        <ChevronDown
          className={cn(
            "w-5 h-5 text-zinc-400 shrink-0 transition-transform duration-200",
            open && "rotate-180 text-violet-400"
          )}
        />
      </button>
      {open && (
        <div className="px-5 sm:px-6 pb-5 pt-0">
          <p className="text-sm sm:text-[15px] text-zinc-300 leading-relaxed">
            {a}
          </p>
        </div>
      )}
    </div>
  );
};

const LandingPage = () => {
  const navigate = useNavigate();
  const [previewTab, setPreviewTab] = useState<"docs" | "voice">("docs");
  const [contactForm, setContactForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    message: "",
  });
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactSubmitting, setContactSubmitting] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.email.trim() || !contactForm.message.trim()) return;
    const fullName =
      [contactForm.firstName, contactForm.lastName]
        .filter(Boolean)
        .join(" ")
        .trim() || "Website Visitor";
    try {
      setContactSubmitting(true);
      await submitContactApi({
        name: fullName,
        email: contactForm.email.trim(),
        subject: "Landing Page Inquiry",
        message: contactForm.message.trim(),
      });
      setContactSubmitted(true);
      toast.success("Message received! We'll reply soon.");
    } catch {
      toast.error("Could not send message. Please try again.");
    } finally {
      setContactSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans overflow-x-hidden selection:bg-violet-500/30 selection:text-violet-100">
      <Navbar />

      {/* ── HERO ────────────────────────────────────────────────── */}
      <section className="relative pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24 border-b border-zinc-900">
        {/* Subtle architectural grid */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-72 bg-violet-600/10 blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-xs sm:text-sm text-zinc-200 mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Doc Analyzer &amp; Voice Studio — Live in One Workspace</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.12] mb-5">
              Read Documents Faster.
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-indigo-300 to-sky-400">
                Turn Text Into Natural Speech.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-300 max-w-2xl mx-auto mb-8 leading-relaxed">
              JanshoAI brings cited AI document analysis and bilingual neural text-to-speech together in one fast, private workspace built for real daily workflows.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-10">
              <Button
                size="lg"
                className="w-full sm:w-auto rounded-lg bg-violet-600 hover:bg-violet-500 text-white h-11 px-6 text-sm sm:text-base font-semibold shadow-sm transition-colors gap-2"
                onClick={() => navigate("/register")}
              >
                Open Free Workspace
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto rounded-lg border-zinc-700 bg-zinc-900/60 text-zinc-100 hover:bg-zinc-800 hover:text-white h-11 px-6 text-sm sm:text-base font-medium"
                onClick={() => {
                  const el = document.getElementById("product");
                  el?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Explore Capabilities
              </Button>
            </div>

            {/* Trust / capability strip */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Free forever tier
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-sky-400" />
                JWT-protected private files
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-violet-400" />
                Streaming RAG citations
              </span>
            </div>
          </div>

          {/* ── INTERACTIVE PRODUCT WORKSPACE PREVIEW ── */}
          <div className="mt-12 sm:mt-16 max-w-5xl mx-auto">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 shadow-2xl shadow-black/50 overflow-hidden">
              {/* Top Window Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-zinc-800 bg-zinc-950/80">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                  <span className="ml-2 font-mono text-xs text-zinc-400 hidden sm:inline">
                    janshoai.vercel.app/workspace
                  </span>
                </div>

                <div className="inline-flex items-center gap-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setPreviewTab("docs")}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer",
                      previewTab === "docs"
                        ? "bg-zinc-800 text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    )}
                  >
                    <FileText className="w-3.5 h-3.5 text-sky-400" />
                    Doc Analyzer
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab("voice")}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer",
                      previewTab === "voice"
                        ? "bg-zinc-800 text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    )}
                  >
                    <Mic className="w-3.5 h-3.5 text-violet-400" />
                    Voice Studio
                  </button>
                </div>
              </div>

              {/* Preview Body */}
              {previewTab === "docs" ? (
                <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-800 text-left">
                  {/* Left: Document Insights */}
                  <div className="md:col-span-6 p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            Q4_Architecture_Spec.pdf
                          </p>
                          <p className="text-xs text-zinc-400">
                            1.42 MB · 14 pages · Ready
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                        Indexed
                      </span>
                    </div>

                    <div className="rounded-xl bg-zinc-950/70 border border-zinc-800 p-4 space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                        Executive Summary
                      </p>
                      <p className="text-sm text-zinc-300 leading-relaxed">
                        Outlines the serverless RAG ingestion pipeline using 768-dimensional semantic vectors, page-aware chunking, and strict latency budgets.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {["Serverless RAG", "Latency SLA", "Vector Search", "Security"].map(
                        (tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-md bg-zinc-800/80 border border-zinc-700 text-xs text-zinc-200"
                          >
                            {tag}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  {/* Right: Cited RAG Q&A */}
                  <div className="md:col-span-6 p-5 sm:p-6 bg-zinc-950/40 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex justify-end">
                        <div className="bg-violet-600 text-white text-sm px-3.5 py-2 rounded-xl rounded-tr-sm max-w-[85%]">
                          What is the target API p95 latency and chunk size?
                        </div>
                      </div>

                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl rounded-tl-sm p-3.5 space-y-2.5">
                        <p className="text-sm text-zinc-200 leading-relaxed">
                          The specification targets a <strong className="text-white">140ms p95 API latency</strong> and uses <strong className="text-white">1,100-character semantic chunks</strong> with 180-character overlap for retrieval <span className="text-sky-400 font-mono text-xs">[Page 4]</span>.
                        </p>
                        <div className="flex items-center gap-2 pt-1.5 border-t border-zinc-800">
                          <BookOpen className="w-3.5 h-3.5 text-zinc-400" />
                          <span className="px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs">
                            Page 4 · 94% match
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs">
                            Page 6 · 88% match
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 py-2.5 text-xs text-zinc-400">
                      <span>Ask a follow-up question about this document...</span>
                      <span className="px-2 py-0.5 rounded bg-violet-600 text-white font-medium">
                        Send
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-800 text-left">
                  <div className="md:col-span-7 p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">
                        Script Editor
                      </span>
                      <span className="text-xs text-zinc-400">
                        English &amp; हिन्दी supported
                      </span>
                    </div>
                    <div className="rounded-xl bg-zinc-950/70 border border-zinc-800 p-4 text-sm text-zinc-200 leading-relaxed">
                      "Welcome to JanshoAI Voice Studio. Generate natural bilingual narration in seconds and export studio-ready WAV audio."
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {["Aria (Clear)", "Rohan (Warm)", "Kavya (Expressive)"].map(
                        (v, i) => (
                          <span
                            key={v}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-xs font-medium border",
                              i === 0
                                ? "bg-violet-500/15 border-violet-500/40 text-violet-200"
                                : "bg-zinc-900 border-zinc-800 text-zinc-300"
                            )}
                          >
                            {v}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-5 p-5 sm:p-6 bg-zinc-950/40 flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white flex items-center gap-2">
                        <Volume2 className="w-4 h-4 text-violet-400" />
                        Audio Output
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        24kHz WAV
                      </span>
                    </div>

                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-violet-600 flex items-center justify-center text-white shrink-0">
                        <Play className="w-4 h-4 fill-white ml-0.5" />
                      </div>
                      <div className="flex-1 flex items-center gap-1 h-8">
                        {[40, 70, 55, 90, 65, 85, 45, 75, 95, 60, 50, 80, 55, 70, 40].map(
                          (h, idx) => (
                            <div
                              key={idx}
                              className="flex-1 rounded-full bg-violet-400/70"
                              style={{ height: `${h}%` }}
                            />
                          )
                        )}
                      </div>
                    </div>

                    <div className="text-xs text-zinc-400 flex items-center justify-between">
                      <span>Speed: Normal (1.0x)</span>
                      <span>Pitch: Balanced</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── CAPABILITIES ────────────────────────────────────────── */}
      <section id="product" className="py-16 sm:py-24 border-b border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12 sm:mb-14">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-2.5">
              Platform Suite
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight mb-3">
              Focused tools built for real output
            </h2>
            <p className="text-base text-zinc-300 leading-relaxed">
              No cluttered dashboards or bloated menus. Upload documents for grounded answers or synthesize clean voiceovers in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {capabilities.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-7 flex flex-col justify-between hover:border-zinc-700 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-5">
                      <div
                        className={cn(
                          "w-11 h-11 rounded-xl border flex items-center justify-center",
                          item.iconBox
                        )}
                      >
                        <Icon className={cn("w-5 h-5", item.accent)} />
                      </div>
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full text-xs font-medium border",
                          item.statusStyle
                        )}
                      >
                        {item.status}
                      </span>
                    </div>

                    <h3 className="font-display text-lg sm:text-xl font-bold text-white mb-2.5">
                      {item.title}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-zinc-300 leading-relaxed mb-5">
                      {item.description}
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-4 border-t border-zinc-800/80">
                    {item.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2.5 text-sm text-zinc-200"
                      >
                        <CheckCircle2
                          className={cn("w-4 h-4 shrink-0 mt-0.5", item.accent)}
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── WORKFLOW ────────────────────────────────────────────── */}
      <section id="workflow" className="py-16 sm:py-24 border-b border-zinc-900 bg-zinc-900/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-sky-400 mb-2.5">
              How It Works
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight mb-3">
              From raw file to verified answers in seconds
            </h2>
            <p className="text-base text-zinc-300">
              Engineered to run smoothly across desktop and mobile without setup friction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Upload or Paste Script",
                desc: "Drop PDF, DOCX, TXT, MD, CSV, or JSON files up to 2 MB, or type text directly into Voice Studio.",
              },
              {
                step: "02",
                title: "Semantic Indexing & Insights",
                desc: "Documents are parsed page-by-page, embedded into 768-dim vectors, and summarized into structured takeaways.",
              },
              {
                step: "03",
                title: "Ask With Citations or Export",
                desc: "Stream grounded answers backed by exact page snippets, export Markdown reports, or download studio WAV audio.",
              },
            ].map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-semibold text-violet-400">
                    Step {s.step}
                  </span>
                  <Layers className="w-4 h-4 text-zinc-500" />
                </div>
                <h3 className="font-display text-lg font-semibold text-white">
                  {s.title}
                </h3>
                <p className="text-sm text-zinc-300 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PLANS ───────────────────────────────────────────────── */}
      <section id="pricing" className="py-16 sm:py-24 border-b border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-2.5">
              Simple Access
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight mb-3">
              Start free, no credit card needed
            </h2>
            <p className="text-base text-zinc-300">
              Full access to Document Analyzer and Voice Studio right after signup.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={cn(
                  "rounded-2xl border p-6 sm:p-8 flex flex-col justify-between",
                  plan.highlight
                    ? "bg-zinc-900/90 border-violet-500/50 shadow-xl shadow-violet-950/20"
                    : "bg-zinc-900/40 border-zinc-800"
                )}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display text-xl font-bold text-white">
                      {plan.name}
                    </h3>
                    {plan.highlight && (
                      <span className="px-2.5 py-0.5 rounded-full bg-violet-500/20 border border-violet-500/40 text-violet-300 text-xs font-semibold">
                        Available Now
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-zinc-300 mb-5">{plan.desc}</p>
                  <div className="flex items-baseline gap-1.5 mb-6">
                    <span className="font-display text-3xl sm:text-4xl font-bold text-white">
                      {plan.price}
                    </span>
                    {plan.period && (
                      <span className="text-sm text-zinc-400">{plan.period}</span>
                    )}
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm text-zinc-200"
                      >
                        <div className="w-5 h-5 rounded-full bg-violet-500/15 text-violet-400 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3 h-3" />
                        </div>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  className={cn(
                    "w-full h-11 rounded-lg text-sm font-semibold transition-colors",
                    plan.highlight
                      ? "bg-violet-600 hover:bg-violet-500 text-white"
                      : "bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
                  )}
                  onClick={() => {
                    if (plan.route.startsWith("/#")) {
                      document
                        .getElementById(plan.route.replace("/#", ""))
                        ?.scrollIntoView({ behavior: "smooth" });
                    } else {
                      navigate(plan.route);
                    }
                  }}
                >
                  {plan.cta}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────────── */}
      <section id="faq" className="py-16 sm:py-24 border-b border-zinc-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-2.5">
              FAQ
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight mb-3">
              Common questions
            </h2>
            <p className="text-base text-zinc-300">
              Everything you need to know about security, formats, and capabilities.
            </p>
          </div>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <FaqItem key={faq.q} q={faq.q} a={faq.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACT ─────────────────────────────────────────────── */}
      <section id="contact" className="py-16 sm:py-24 border-b border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10 sm:mb-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-2.5">
                Contact
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight mb-3">
                Get in touch
              </h2>
              <p className="text-base text-zinc-300">
                Questions, feedback, or custom workspace inquiries — we reply within 24 hours.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
              <div className="lg:col-span-5 space-y-4">
                {[
                  {
                    icon: Mail,
                    label: "Email",
                    value: "ommistry1376@gmail.com",
                    href: "mailto:ommistry1376@gmail.com",
                    color: "text-violet-400",
                  },
                  {
                    icon: Clock,
                    label: "Support Window",
                    value: "Replies within 24 hours",
                    href: "#contact",
                    color: "text-sky-400",
                  },
                  {
                    icon: MapPin,
                    label: "Location",
                    value: "Vadodara, Gujarat, India",
                    href: "#contact",
                    color: "text-emerald-400",
                  },
                ].map((info) => {
                  const Icon = info.icon;
                  return (
                    <a
                      key={info.label}
                      href={info.href}
                      className="flex items-center gap-4 p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 transition-colors"
                    >
                      <div className="w-10 h-10 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0">
                        <Icon className={cn("w-5 h-5", info.color)} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-zinc-400">
                          {info.label}
                        </div>
                        <div className="text-sm font-medium text-zinc-100 truncate">
                          {info.value}
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>

              <div className="lg:col-span-7 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 sm:p-7">
                {contactSubmitted ? (
                  <div className="flex flex-col items-center justify-center text-center py-10 space-y-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-white">
                      Message Received
                    </h3>
                    <p className="text-sm text-zinc-300 max-w-sm">
                      Thanks for reaching out. We will follow up at{" "}
                      <span className="text-white font-medium">
                        {contactForm.email}
                      </span>{" "}
                      shortly.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2 border-zinc-700 bg-transparent text-zinc-200 hover:bg-zinc-800"
                      onClick={() => {
                        setContactSubmitted(false);
                        setContactForm({
                          firstName: "",
                          lastName: "",
                          email: "",
                          message: "",
                        });
                      }}
                    >
                      Send another message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="landing-first-name" className="text-xs font-medium text-zinc-300">
                          First Name
                        </Label>
                        <Input
                          id="landing-first-name"
                          value={contactForm.firstName}
                          onChange={(e) =>
                            setContactForm({
                              ...contactForm,
                              firstName: e.target.value,
                            })
                          }
                          className="h-11 bg-zinc-950 border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-lg text-sm focus-visible:border-violet-500"
                          placeholder="John"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="landing-last-name" className="text-xs font-medium text-zinc-300">
                          Last Name
                        </Label>
                        <Input
                          id="landing-last-name"
                          value={contactForm.lastName}
                          onChange={(e) =>
                            setContactForm({
                              ...contactForm,
                              lastName: e.target.value,
                            })
                          }
                          className="h-11 bg-zinc-950 border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-lg text-sm focus-visible:border-violet-500"
                          placeholder="Doe"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="landing-email" className="text-xs font-medium text-zinc-300">
                        Email *
                      </Label>
                      <Input
                        id="landing-email"
                        required
                        type="email"
                        value={contactForm.email}
                        onChange={(e) =>
                          setContactForm({
                            ...contactForm,
                            email: e.target.value,
                          })
                        }
                        className="h-11 bg-zinc-950 border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-lg text-sm focus-visible:border-violet-500"
                        placeholder="you@example.com"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="landing-message" className="text-xs font-medium text-zinc-300">
                        Message *
                      </Label>
                      <Textarea
                        id="landing-message"
                        required
                        value={contactForm.message}
                        onChange={(e) =>
                          setContactForm({
                            ...contactForm,
                            message: e.target.value,
                          })
                        }
                        className="min-h-[110px] bg-zinc-950 border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-lg text-sm focus-visible:border-violet-500 resize-y"
                        placeholder="Tell us how we can help..."
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={contactSubmitting}
                      className="w-full h-11 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-lg gap-2 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      {contactSubmitting ? "Sending..." : "Send Message"}
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────── */}
      <footer className="bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 mb-10">
            <div className="lg:col-span-5">
              <img
                src={LogoImage}
                alt="JanshoAI"
                className="h-9 sm:h-10 w-auto object-contain mb-4"
              />
              <p className="text-sm text-zinc-400 leading-relaxed max-w-sm">
                Unified AI document analysis and bilingual voice studio — built for speed, clarity, and privacy.
              </p>
            </div>

            <div className="lg:col-span-2">
              <h4 className="text-zinc-100 text-xs font-semibold uppercase tracking-wider mb-3.5">
                Platform
              </h4>
              <ul className="space-y-2.5 text-sm text-zinc-400">
                {[
                  { label: "Product", id: "product" },
                  { label: "Workflow", id: "workflow" },
                  { label: "Plans", id: "pricing" },
                  { label: "FAQ", id: "faq" },
                ].map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() =>
                        document
                          .getElementById(item.id)
                          ?.scrollIntoView({ behavior: "smooth" })
                      }
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h4 className="text-zinc-100 text-xs font-semibold uppercase tracking-wider mb-3.5">
                Access
              </h4>
              <ul className="space-y-2.5 text-sm text-zinc-400">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Sign in
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate("/register")}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Create account
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h4 className="text-zinc-100 text-xs font-semibold uppercase tracking-wider mb-3.5">
                Contact
              </h4>
              <ul className="space-y-2.5 text-sm text-zinc-400">
                <li>
                  <a
                    href="mailto:ommistry1376@gmail.com"
                    className="hover:text-white transition-colors break-all"
                  >
                    ommistry1376@gmail.com
                  </a>
                </li>
                <li>Vadodara, Gujarat, India</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-zinc-900 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs sm:text-sm text-zinc-400">
            <span>
              &copy; {new Date().getFullYear()} JanshoAI. All rights reserved.
            </span>
            <span>Built in India</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
