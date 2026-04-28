"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Brain,
  ArrowRight,
  PlayCircle,
  Layers3,
  Database,
  Target,
  Sparkles,
  CheckCircle2,
  Orbit,
  ChevronRight,
  X,
} from "lucide-react";

export default function Module1Page() {
  const router = useRouter();

  const [videoWatched, setVideoWatched] = useState(false);
  const [activePopup, setActivePopup] = useState<"video" | "summary" | "continue" | null>(null);

  function handleWatchVideo() {
    setActivePopup("video");
  }

  function handleVideoComplete() {
    setVideoWatched(true);
    setActivePopup("summary");
  }

  function handleOpenSummary() {
    setActivePopup("summary");
  }

  function handleSummaryContinue() {
    setActivePopup("continue");
  }

  function handleClosePopup() {
    setActivePopup(null);
  }

  const summaryCards = [
    {
      title: "Neural Network",
      description:
        "A neural network is a system that helps computers learn patterns from data so they can make predictions or decisions.",
      icon: <Brain className="h-6 w-6 text-cyan-300" />,
      accent: "bg-cyan-400/10 border-cyan-400/20",
    },
    {
      title: "Input Data",
      description:
        "Neural networks work with data such as images, text, sound, or numbers. The input is what the model receives to learn from.",
      icon: <Database className="h-6 w-6 text-indigo-300" />,
      accent: "bg-indigo-400/10 border-indigo-400/20",
    },
    {
      title: "Layers",
      description:
        "Layers help the neural network process information step by step, learning useful features and patterns from the data.",
      icon: <Layers3 className="h-6 w-6 text-emerald-300" />,
      accent: "bg-emerald-400/10 border-emerald-400/20",
    },
    {
      title: "Output / Prediction",
      description:
        "The output is the result the model produces, such as a label, classification, or prediction for a new example.",
      icon: <Target className="h-6 w-6 text-fuchsia-300" />,
      accent: "bg-fuchsia-400/10 border-fuchsia-400/20",
    },
  ];

  const flowSteps = [
    {
      step: "01",
      title: "Watch the intro",
      description: "Start with a short visual lesson that frames the problem simply.",
      accent: "border-cyan-400/20 bg-cyan-400/10 text-cyan-200",
    },
    {
      step: "02",
      title: "Absorb the concepts",
      description: "Review the big ideas: input, layers, and prediction.",
      accent: "border-indigo-400/20 bg-indigo-400/10 text-indigo-200",
    },
    {
      step: "03",
      title: "Move to Module 2",
      description: "Use that mental model to begin preparing the training data.",
      accent: "border-fuchsia-400/20 bg-fuchsia-400/10 text-fuchsia-200",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden animated-bg text-slate-100">
      <div className="pointer-events-none absolute inset-0 neural-grid opacity-70" />
      <div className="pointer-events-none absolute inset-0 neural-connections opacity-55" />
      <div className="pointer-events-none absolute left-[10%] top-24 h-44 w-44 rounded-full bg-cyan-400/15 blur-3xl" />
      <div className="pointer-events-none absolute right-[12%] top-40 h-52 w-52 rounded-full bg-indigo-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 left-1/3 h-56 w-56 rounded-full bg-fuchsia-500/10 blur-3xl" />

      <header className="fixed left-0 top-0 z-20 w-full border-b border-cyan-400/15 bg-slate-950/45 backdrop-blur-xl shadow-[0_12px_40px_rgba(2,6,23,0.45)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold text-slate-100">TeamBlock AI</span>
            <span className="text-xs text-slate-400">
              Collaborative Platform for Neural Network Design
            </span>
          </div>

          <nav className="flex items-center gap-4 text-sm font-medium text-slate-300">
            <button
              onClick={() => router.push("/")}
              className="rounded-full bg-cyan-400 px-3 py-1 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.35)] transition hover:bg-cyan-300"
            >
              Home
            </button>
            <button
              onClick={() => router.push("/module1")}
              className="text-cyan-300 transition hover:text-cyan-200"
            >
              M1
            </button>
            <button
              onClick={() => router.push("/module2")}
              className="transition hover:text-cyan-300"
            >
              M2
            </button>
            <button
              onClick={() => router.push("/module3")}
              className="transition hover:text-cyan-300"
            >
              M3
            </button>
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1400px] px-6 pb-10 pt-32">
        <section className="mb-12 grid gap-8 xl:grid-cols-[1.15fr_0.85fr] xl:items-stretch">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-slate-900/60 px-4 py-2 text-sm text-cyan-100 shadow-[0_10px_30px_rgba(8,47,73,0.22)]">
              <BookOpen className="h-4 w-4" />
              <span>Start your first learning mission</span>
            </div>

            <h1 className="max-w-5xl text-4xl font-extrabold leading-tight md:text-6xl">
              What is a Neural Network,
              <br />
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 bg-clip-text text-transparent">
                and how do we use it to solve problems?
              </span>
            </h1>

            <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">
              In this module, learners begin with a short video lesson that introduces
              neural networks in a simple way. After watching, they review the main
              ideas through summary cards before moving to Module 2.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={handleWatchVideo}
                className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.28)] transition hover:bg-cyan-300"
              >
                <PlayCircle className="h-4 w-4" />
                Start Module 1
              </button>
              <button
                onClick={() => router.push("/")}
                className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-slate-900/70 px-6 py-3 text-sm font-medium text-slate-100 transition hover:border-cyan-300/40 hover:text-cyan-200"
              >
                Back to Homepage
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <div className="rounded-[24px] border border-cyan-400/15 bg-slate-950/55 p-5 shadow-[0_18px_40px_rgba(15,23,42,0.24)] backdrop-blur-md">
                <p className="text-xs uppercase tracking-[0.18em] text-cyan-200/70">
                  Focus
                </p>
                <p className="mt-3 text-lg font-semibold text-slate-100">
                  Build intuition first
                </p>
              </div>
              <div className="rounded-[24px] border border-indigo-400/15 bg-slate-950/55 p-5 shadow-[0_18px_40px_rgba(15,23,42,0.24)] backdrop-blur-md">
                <p className="text-xs uppercase tracking-[0.18em] text-indigo-200/70">
                  Format
                </p>
                <p className="mt-3 text-lg font-semibold text-slate-100">
                  Video + summary cards
                </p>
              </div>
              <div className="rounded-[24px] border border-fuchsia-400/15 bg-slate-950/55 p-5 shadow-[0_18px_40px_rgba(15,23,42,0.24)] backdrop-blur-md">
                <p className="text-xs uppercase tracking-[0.18em] text-fuchsia-200/70">
                  Outcome
                </p>
                <p className="mt-3 text-lg font-semibold text-slate-100">
                  Ready for data prep
                </p>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[32px] border border-cyan-400/15 bg-[linear-gradient(180deg,rgba(15,23,42,0.82)_0%,rgba(6,11,26,0.94)_100%)] p-7 shadow-[0_24px_60px_rgba(2,6,23,0.42)] backdrop-blur-md">
            <div className="pointer-events-none absolute -right-10 top-8 h-36 w-36 rounded-full bg-cyan-400/10 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 left-0 h-32 w-32 rounded-full bg-fuchsia-500/10 blur-3xl" />

            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan-200/70">
                  Neural mission
                </p>
                <h2 className="mt-2 text-3xl font-semibold text-slate-50">
                  Guided learning flow
                </h2>
              </div>
              <Orbit className="h-6 w-6 text-cyan-300" />
            </div>

            <div className="space-y-4">
              {flowSteps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-[24px] border border-white/5 bg-slate-950/70 p-4"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border text-sm font-semibold ${item.accent}`}
                    >
                      {item.step}
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-slate-100">{item.title}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-400">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-[24px] border border-cyan-400/15 bg-slate-900/65 p-5">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-cyan-300" />
                <p className="text-sm font-medium text-slate-200">
                  Designed to remove the fear of AI by starting with concepts, not code.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <div className="rounded-[32px] border border-cyan-400/15 bg-slate-950/55 p-6 shadow-[0_20px_50px_rgba(15,23,42,0.28)] backdrop-blur-md">
            <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-sm font-medium text-cyan-200">
                  <Brain className="h-4 w-4" />
                  Module 1
                </div>

                <h2 className="text-2xl font-semibold text-slate-50 md:text-3xl">
                  Understand the Problem
                </h2>

                <p className="mt-4 max-w-2xl leading-7 text-slate-300">
                  This first module is designed as a guided introduction. The learner
                  watches a video titled{" "}
                  <span className="font-semibold text-slate-100">
                    &quot;What is a neural network and how do we use it to solve
                    problems?&quot;
                  </span>
                  , then reviews the essential ideas needed before continuing to data
                  preparation in Module 2.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    onClick={handleWatchVideo}
                    className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.28)] transition hover:bg-cyan-300"
                  >
                    <PlayCircle className="h-4 w-4" />
                    Watch Video / Demo
                  </button>

                  {videoWatched && (
                    <button
                      onClick={handleOpenSummary}
                      className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-slate-900/80 px-5 py-2.5 text-sm font-medium text-slate-100 transition hover:border-cyan-300/40 hover:text-cyan-200"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Show Summary
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-[28px] border border-cyan-400/15 bg-[linear-gradient(180deg,rgba(15,23,42,0.8)_0%,rgba(9,15,30,0.95)_100%)] p-6 shadow-inner shadow-cyan-950/20">
                <h3 className="text-lg font-semibold text-slate-50">Why this module matters</h3>
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  This lesson builds the learner&apos;s mental model before any data or
                  model building starts. It should feel welcoming, clear, and visual.
                </p>

                <div className="mt-6 space-y-3">
                  <div className="rounded-2xl border border-cyan-400/10 bg-slate-900/75 p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-cyan-200/70">
                      Goal
                    </p>
                    <p className="mt-2 text-sm text-slate-200">
                      Understand what a neural network actually does.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-indigo-400/10 bg-slate-900/75 p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-indigo-200/70">
                      Learner feeling
                    </p>
                    <p className="mt-2 text-sm text-slate-200">
                      Confident enough to continue without feeling lost.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-fuchsia-400/10 bg-slate-900/75 p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-fuchsia-200/70">
                      Next move
                    </p>
                    <p className="mt-2 text-sm text-slate-200">
                      Transition smoothly into data preparation in Module 2.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {activePopup && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 px-4 py-8 backdrop-blur-md">
          <div className="absolute inset-0" onClick={handleClosePopup} />

          {activePopup === "video" && (
            <div className="relative z-10 w-full max-w-5xl overflow-hidden rounded-[34px] border border-cyan-400/20 bg-[linear-gradient(180deg,rgba(15,23,42,0.96)_0%,rgba(6,11,26,0.98)_100%)] p-6 shadow-[0_30px_80px_rgba(2,6,23,0.58)]">
              <button
                onClick={handleClosePopup}
                className="absolute right-5 top-5 rounded-full border border-cyan-400/15 bg-slate-900/80 p-2 text-slate-300 transition hover:border-cyan-300/40 hover:text-cyan-200"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-cyan-200">
                    <PlayCircle className="h-3.5 w-3.5" />
                    Step 1
                  </div>
                  <h2 className="text-3xl font-semibold text-slate-50">Video Lesson</h2>
                  <p className="mt-2 max-w-2xl text-slate-400">
                    Treat this popup like a dedicated learning screen. It keeps the
                    learner focused on one step at a time.
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-200">
                  Demo area active
                </span>
              </div>

              <div className="overflow-hidden rounded-[28px] border border-cyan-400/20 bg-slate-950/80 shadow-[0_20px_50px_rgba(8,47,73,0.2)]">
                <video
                  controls
                  className="aspect-video w-full bg-slate-950"
                  onEnded={handleVideoComplete}
                >
                  <source src="/walkthrough.m4v" type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  onClick={handleClosePopup}
                  className="rounded-full border border-cyan-400/15 bg-slate-900/80 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-cyan-300/40 hover:text-cyan-200"
                >
                  Close
                </button>
                <button
                  onClick={handleVideoComplete}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.28)] transition hover:bg-cyan-300"
                >
                  I watched it
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {activePopup === "summary" && (
            <div className="relative z-10 w-full max-w-6xl overflow-hidden rounded-[34px] border border-cyan-400/20 bg-[linear-gradient(180deg,rgba(15,23,42,0.96)_0%,rgba(6,11,26,0.98)_100%)] p-6 shadow-[0_30px_80px_rgba(2,6,23,0.58)]">
              <button
                onClick={handleClosePopup}
                className="absolute right-5 top-5 rounded-full border border-cyan-400/15 bg-slate-900/80 p-2 text-slate-300 transition hover:border-cyan-300/40 hover:text-cyan-200"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-6">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-indigo-200">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Step 2
                </div>
                <h2 className="text-3xl font-semibold text-slate-50">Summary: Key Concepts</h2>
                <p className="mt-2 max-w-3xl text-slate-400">
                  Review the main ideas in a focused overlay instead of pushing the
                  page downward.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                {summaryCards.map((card) => (
                  <div
                    key={card.title}
                    className="group rounded-[28px] border border-cyan-400/12 bg-slate-950/55 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.24)] backdrop-blur-md transition hover:-translate-y-1 hover:border-cyan-300/30 hover:shadow-[0_22px_48px_rgba(8,145,178,0.15)]"
                  >
                    <div
                      className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border ${card.accent}`}
                    >
                      {card.icon}
                    </div>
                    <h3 className="text-xl font-semibold text-slate-100">{card.title}</h3>
                    <p className="mt-3 leading-7 text-slate-400">{card.description}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  onClick={handleClosePopup}
                  className="rounded-full border border-cyan-400/15 bg-slate-900/80 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-cyan-300/40 hover:text-cyan-200"
                >
                  Close
                </button>
                <button
                  onClick={handleSummaryContinue}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.28)] transition hover:bg-cyan-300"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {activePopup === "continue" && (
            <div className="relative z-10 w-full max-w-3xl overflow-hidden rounded-[34px] border border-cyan-400/20 bg-[linear-gradient(180deg,rgba(15,23,42,0.96)_0%,rgba(6,11,26,0.98)_100%)] p-6 shadow-[0_30px_80px_rgba(2,6,23,0.58)]">
              <button
                onClick={handleClosePopup}
                className="absolute right-5 top-5 rounded-full border border-cyan-400/15 bg-slate-900/80 p-2 text-slate-300 transition hover:border-cyan-300/40 hover:text-cyan-200"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-fuchsia-400/20 bg-fuchsia-400/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-fuchsia-200">
                <ArrowRight className="h-3.5 w-3.5" />
                Step 3
              </div>
              <h2 className="text-3xl font-semibold text-slate-50">Ready for Module 2?</h2>
              <p className="mt-3 text-slate-300">
                Once the learner understands what a neural network is, the next step
                is to prepare the data for training.
              </p>

              <div className="mt-6 rounded-[26px] border border-cyan-400/15 bg-slate-900/70 p-5">
                <p className="text-sm leading-7 text-slate-300">
                  You can close this popup and stay on Module 1, or move directly into
                  Module 2 now. The top navigation button is also unlocked.
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  onClick={handleClosePopup}
                  className="rounded-full border border-cyan-400/15 bg-slate-900/80 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-cyan-300/40 hover:text-cyan-200"
                >
                  Stay here
                </button>
                <button
                  onClick={() => router.push("/module2")}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.28)] transition hover:bg-cyan-300"
                >
                  Continue to Module 2
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <style jsx global>{`
        .animated-bg {
          background:
            radial-gradient(circle at 18% 20%, rgba(34, 211, 238, 0.18), transparent 32%),
            radial-gradient(circle at 80% 18%, rgba(129, 140, 248, 0.2), transparent 28%),
            radial-gradient(circle at 58% 78%, rgba(217, 70, 239, 0.14), transparent 34%),
            linear-gradient(160deg, #020617 0%, #08111f 42%, #0f172a 100%);
          background-size: 200% 200%;
          animation: hueShift 18s ease-in-out infinite alternate;
        }

        .neural-grid {
          background-image:
            linear-gradient(rgba(56, 189, 248, 0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(56, 189, 248, 0.08) 1px, transparent 1px);
          background-size: 72px 72px;
          mask-image: radial-gradient(circle at center, black 55%, transparent 100%);
        }

        .neural-connections {
          background-image:
            radial-gradient(circle at 15% 20%, rgba(103, 232, 249, 0.85) 0 2px, transparent 3px),
            radial-gradient(circle at 35% 42%, rgba(165, 180, 252, 0.75) 0 2px, transparent 3px),
            radial-gradient(circle at 62% 28%, rgba(103, 232, 249, 0.8) 0 2px, transparent 3px),
            radial-gradient(circle at 78% 54%, rgba(217, 70, 239, 0.75) 0 2px, transparent 3px),
            radial-gradient(circle at 48% 70%, rgba(103, 232, 249, 0.65) 0 2px, transparent 3px),
            linear-gradient(115deg, transparent 24%, rgba(56, 189, 248, 0.12) 25%, transparent 26%),
            linear-gradient(145deg, transparent 48%, rgba(129, 140, 248, 0.12) 49%, transparent 50%),
            linear-gradient(90deg, transparent 62%, rgba(217, 70, 239, 0.1) 63%, transparent 64%);
          mix-blend-mode: screen;
        }

        @keyframes hueShift {
          0% {
            background-position: 0% 30%;
          }
          50% {
            background-position: 50% 70%;
          }
          100% {
            background-position: 100% 40%;
          }
        }
      `}</style>
    </div>
  );
}
