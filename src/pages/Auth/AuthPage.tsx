import { Outlet, Link } from "react-router-dom";
import { FileText, Mic, Bot } from "lucide-react";
import LogoImage from "@/assets/images/janshoai-logo-2-bg-dark.png";

const toolCards = [
  {
    icon: FileText,
    iconColor: "text-sky-400",
    bg: "bg-sky-500/10 border-sky-500/25",
    badge: "Live",
    badgeStyle: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    title: "Document Analyzer",
    desc: "Upload PDFs, DOCX, or text up to 2 MB for cited RAG Q&A",
  },
  {
    icon: Mic,
    iconColor: "text-violet-400",
    bg: "bg-violet-500/10 border-violet-500/25",
    badge: "Live",
    badgeStyle: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    title: "Voice Studio",
    desc: "Convert English & Hindi scripts into studio WAV speech",
  },
  {
    icon: Bot,
    iconColor: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/25",
    badge: "Live",
    badgeStyle: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    title: "AI Assistant",
    desc: "Write, summarize, brainstorm, and debug with AI",
  },
];

function AuthPage() {
  return (
    <div className="flex min-h-dvh bg-zinc-950 text-zinc-100">
      {/* ── Left Brand Panel ── */}
      <div className="hidden lg:flex lg:w-[48%] xl:w-1/2 flex-col relative overflow-hidden border-r border-zinc-900 bg-zinc-950">
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-violet-600/12 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative z-10 flex flex-col h-full px-10 xl:px-14 py-10 justify-between max-w-2xl mx-auto w-full">
          <Link to="/" className="flex items-center w-fit">
            <img
              src={LogoImage}
              alt="JanshoAI"
              className="h-10 w-auto object-contain"
            />
          </Link>

          <div className="my-auto py-8">
            <h1 className="font-display text-3xl xl:text-4xl font-bold text-white leading-[1.15] mb-4">
              Your AI workspace for
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-sky-400">
                documents and voice.
              </span>
            </h1>

            <p className="text-zinc-300 text-sm sm:text-base leading-relaxed mb-8 max-w-md">
              Sign in to analyze documents with page-level citations or generate natural bilingual voiceovers in seconds.
            </p>

            <div className="space-y-3">
              {toolCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="flex items-center gap-4 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800"
                  >
                    <div
                      className={`w-10 h-10 rounded-lg ${card.bg} border flex items-center justify-center shrink-0`}
                    >
                      <Icon className={`w-5 h-5 ${card.iconColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-white text-sm font-semibold">
                          {card.title}
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full border font-medium ${card.badgeStyle}`}
                        >
                          {card.badge}
                        </span>
                      </div>
                      <div className="text-zinc-400 text-xs sm:text-sm mt-0.5">
                        {card.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="text-xs sm:text-sm text-zinc-400">
            Protected by HttpOnly refresh tokens &amp; encrypted sessions
          </div>
        </div>
      </div>

      {/* ── Right Form Panel ── */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-10 bg-zinc-950 relative">
        <div className="w-full max-w-[420px] relative z-10">
          <div className="lg:hidden mb-8 flex items-center justify-center">
            <Link to="/">
              <img
                src={LogoImage}
                alt="JanshoAI"
                className="h-10 w-auto object-contain"
              />
            </Link>
          </div>

          <Outlet />

          <p className="mt-7 text-center text-xs sm:text-sm text-zinc-400">
            By continuing, you agree to our{" "}
            <Link
              to="/#faq"
              className="text-zinc-300 hover:text-white underline underline-offset-2 transition-colors"
            >
              Terms
            </Link>{" "}
            and{" "}
            <Link
              to="/#faq"
              className="text-zinc-300 hover:text-white underline underline-offset-2 transition-colors"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;
