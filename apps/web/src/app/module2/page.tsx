"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, BookOpen, Rocket, BrainCircuit } from "lucide-react";

type StageTarget = {
  label: string;
  steps: string[];
  visual: "enhanced" | "normalized" | "dataset" | "edges" | "architecture";
};

type TargetPreviewProps = {
  target: StageTarget;
  accent?: "cyan" | "fuchsia";
};

function TargetPreview({ target, accent = "cyan" }: TargetPreviewProps) {
  const tone =
    accent === "fuchsia"
      ? {
          border: "border-fuchsia-400/10",
          label: "text-fuchsia-200/60",
          pill: "border-fuchsia-400/15 bg-fuchsia-400/10 text-fuchsia-100",
          icon: "text-fuchsia-300/45",
        }
      : {
          border: "border-cyan-400/10",
          label: "text-cyan-200/60",
          pill: "border-cyan-400/15 bg-cyan-400/10 text-cyan-100",
          icon: "text-cyan-300/45",
        };

  return (
    <div className={`mt-4 rounded-2xl border ${tone.border} bg-slate-950/55 p-3`}>
      <p className={`text-[10px] uppercase tracking-[0.18em] ${tone.label}`}>
        {target.visual === "architecture" ? "Target workflow" : "Target image / result"}
      </p>
      {target.visual === "architecture" ? (
        <ArchitectureTargetPreview />
      ) : (
        <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <MiniTargetImage kind="source" accent={accent} />
          <ChevronRight className={`h-4 w-4 ${tone.icon}`} />
          <MiniTargetImage kind={target.visual} accent={accent} />
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {target.steps.slice(-3).map((step) => (
          <span
            key={step}
            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${tone.pill}`}
          >
            {step}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-400">{target.label}</p>
    </div>
  );
}

function ArchitectureTargetPreview() {
  const architectureSteps = [
    { label: "Data", color: "border-sky-300/20 bg-sky-300/10 text-sky-100" },
    { label: "Split", color: "border-cyan-300/20 bg-cyan-300/10 text-cyan-100" },
    { label: "CNN", color: "border-indigo-300/20 bg-indigo-300/10 text-indigo-100" },
    { label: "Train", color: "border-emerald-300/20 bg-emerald-300/10 text-emerald-100" },
    { label: "Evaluate", color: "border-amber-300/20 bg-amber-300/10 text-amber-100" },
    { label: "Predict", color: "border-fuchsia-300/20 bg-fuchsia-300/10 text-fuchsia-100" },
  ];

  return (
    <div className="mt-3 rounded-2xl border border-cyan-300/15 bg-slate-950/80 p-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {architectureSteps.map((step, index) => (
          <div key={step.label} className="flex items-center gap-2">
            <span
              className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-bold ${step.color}`}
            >
              {step.label}
            </span>
            {index < architectureSteps.length - 1 && (
              <ChevronRight className="h-3.5 w-3.5 text-cyan-300/45" />
            )}
          </div>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
        <span className="rounded-lg border border-cyan-300/10 bg-cyan-300/5 px-2 py-1">
          prepare
        </span>
        <span className="rounded-lg border border-indigo-300/10 bg-indigo-300/5 px-2 py-1">
          learn
        </span>
        <span className="rounded-lg border border-emerald-300/10 bg-emerald-300/5 px-2 py-1">
          test
        </span>
      </div>
    </div>
  );
}

function MiniTargetImage({
  kind,
  accent,
}: {
  kind: "source" | StageTarget["visual"];
  accent: "cyan" | "fuchsia";
}) {
  const glow = accent === "fuchsia" ? "bg-fuchsia-300/70" : "bg-cyan-300/70";
  const border = accent === "fuchsia" ? "border-fuchsia-300/20" : "border-cyan-300/20";

  if (kind === "architecture") {
    return (
      <div
        className={`relative h-24 overflow-hidden rounded-2xl border ${border} bg-slate-950/80 p-2`}
      >
        <div className={`absolute right-3 top-3 h-2 w-2 rounded-full ${glow}`} />
        <div className="flex h-full flex-col justify-center gap-1.5">
          {["Split", "Conv", "Pool", "Train"].map((block, index) => (
            <div key={block} className="flex items-center gap-1.5">
              <span className="rounded-md border border-cyan-300/15 bg-cyan-300/10 px-1.5 py-0.5 text-[9px] font-semibold text-cyan-100">
                {block}
              </span>
              {index < 3 && <span className="h-px flex-1 bg-cyan-300/25" />}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === "dataset") {
    return (
      <div
        className={`relative grid h-24 grid-cols-3 gap-1.5 overflow-hidden rounded-2xl border ${border} bg-slate-950/80 p-2`}
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="rounded-lg border border-cyan-200/10 bg-[radial-gradient(circle_at_48%_38%,rgba(226,232,240,0.85),rgba(14,165,233,0.25)_42%,rgba(15,23,42,0.95)_70%)]"
          />
        ))}
      </div>
    );
  }

  if (kind === "edges") {
    return (
      <div
        className={`relative h-24 overflow-hidden rounded-2xl border ${border} bg-slate-950/80`}
      >
        <div className="absolute inset-4 rounded-[45%] border-2 border-fuchsia-200/80 shadow-[0_0_18px_rgba(217,70,239,0.55)]" />
        <div className="absolute left-7 top-8 h-5 w-5 rounded-full border-2 border-fuchsia-100/80" />
        <div className="absolute right-7 top-8 h-5 w-5 rounded-full border-2 border-fuchsia-100/80" />
        <div className="absolute bottom-6 left-1/2 h-4 w-10 -translate-x-1/2 rounded-b-full border-b-2 border-fuchsia-100/80" />
      </div>
    );
  }

  return (
    <div
      className={`relative h-24 overflow-hidden rounded-2xl border ${border} ${
        kind === "source"
          ? "bg-[radial-gradient(circle_at_48%_35%,rgba(248,250,252,0.75),rgba(56,189,248,0.22)_42%,rgba(15,23,42,0.95)_72%)]"
          : kind === "normalized"
            ? "bg-[linear-gradient(135deg,rgba(8,47,73,0.95),rgba(14,165,233,0.4)),radial-gradient(circle_at_50%_50%,rgba(226,232,240,0.8),rgba(15,23,42,0.15)_38%,rgba(2,6,23,0.95)_62%)]"
            : "bg-[radial-gradient(circle_at_50%_36%,rgba(248,250,252,0.92),rgba(34,211,238,0.3)_38%,rgba(2,6,23,0.95)_68%)]"
      }`}
    >
      <div className="absolute left-1/2 top-1/2 h-10 w-14 -translate-x-1/2 -translate-y-1/2 rounded-[45%] bg-slate-100/80 shadow-[0_0_22px_rgba(103,232,249,0.28)]" />
      <div className="absolute left-[38%] top-[42%] h-1.5 w-1.5 rounded-full bg-slate-950/70" />
      <div className="absolute right-[38%] top-[42%] h-1.5 w-1.5 rounded-full bg-slate-950/70" />
      <div className="absolute bottom-[31%] left-1/2 h-1 w-6 -translate-x-1/2 rounded-full bg-slate-950/45" />
      {kind === "normalized" && (
        <div className="absolute inset-x-3 bottom-3 h-1 rounded-full bg-cyan-200/60" />
      )}
      {kind === "enhanced" && (
        <div className={`absolute right-3 top-3 h-2 w-2 rounded-full ${glow}`} />
      )}
    </div>
  );
}

export default function Module2Index() {
  const stages = [
    {
      id: "1",
      title: "Stage 1: Grayscale, Brightness, Contrast, Blur & Sharpen",
      short:
        "Convert images to grayscale first, then improve clarity with brightness, contrast, blur, and sharpen adjustments in one combined stage.",
      target: {
        label: "You finish with a clearer image that reveals structure before resizing.",
        steps: ["Original", "Grayscale", "Brightness", "Contrast", "Blur", "Sharpen"],
        visual: "enhanced",
      },
    },
    {
      id: "2",
      title: "Stage 2: Resize, Pad, and Normalize",
      short:
        "Resize images to a consistent frame, pad them into a clean square, and normalize pixel values so they are ready for stable training.",
      target: {
        label: "You finish with consistent, model-ready image tensors.",
        steps: ["Clean image", "Resize", "Pad", "Normalize", "Model input"],
        visual: "normalized",
      },
    },
    {
      id: "3",
      title: "Stage 3: Looping & Exporting",
      short:
        "Apply your whole pipeline to the dataset in a loop and export a fresh, processed dataset.",
      target: {
        label: "You finish with the full dataset processed and ready to reuse.",
        steps: ["Pipeline", "Loop", "All images", "Export"],
        visual: "dataset",
      },
    },
    {
      id: "bonus",
      title: "Bonus: Edge Detection",
      short:
        "Use edge filters to highlight outlines and structure in your images.",
      target: {
        label: "You finish with an outline-focused view that highlights shapes.",
        steps: ["Image", "Edge filter", "Outlines"],
        visual: "edges",
      },
    },
    {
      id: "4",
      title: "Stage 4: Build the Full Architecture",
      short:
        "Move beyond preprocessing and assemble the full neural-network workflow, including split, model structure, training, evaluation, and prediction.",
      target: {
        label: "You finish with the complete neural-network workflow from data to prediction.",
        steps: ["Split", "Model", "Train", "Evaluate", "Predict"],
        visual: "architecture",
      },
    },
  ];
  const coreStages = stages.filter((stage) => stage.id !== "bonus" && stage.id !== "4");
  const bonusStage = stages.find((stage) => stage.id === "bonus");
  const architectureStage = stages.find((stage) => stage.id === "4");
  const highlights = [
    {
      label: "Focus",
      value: "Data preparation first",
      accent: "border-cyan-400/15 text-cyan-200/75",
    },
    {
      label: "Flow",
      value: "Preprocess, export, then build",
      accent: "border-indigo-400/15 text-indigo-200/75",
    },
    {
      label: "Outcome",
      value: "Training-ready pipeline",
      accent: "border-fuchsia-400/15 text-fuchsia-200/75",
    },
  ];

  return (
    <div className="relative min-h-screen w-full overflow-hidden animated-bg">
      <div className="pointer-events-none absolute inset-0 neural-grid opacity-70" />
      <div className="pointer-events-none absolute inset-0 neural-connections opacity-55" />
      <div className="pointer-events-none absolute left-[9%] top-24 h-44 w-44 rounded-full bg-cyan-400/15 blur-3xl" />
      <div className="pointer-events-none absolute right-[12%] top-36 h-52 w-52 rounded-full bg-indigo-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-12 left-1/3 h-56 w-56 rounded-full bg-fuchsia-500/12 blur-3xl" />

      <header className="w-full backdrop-blur-xl bg-slate-950/45 border-b border-cyan-400/15 fixed top-0 left-0 z-20 shadow-[0_12px_40px_rgba(2,6,23,0.45)]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold text-slate-100">
              TeamBlock AI
            </span>
            <span className="text-xs text-slate-400">
              Collaborative Platform for Neural Network Design
            </span>
          </div>

          <nav className="flex items-center gap-4 text-sm font-medium text-slate-300">
            <Link
              href="/"
              className="px-3 py-1 rounded-full hover:bg-slate-900/70 hover:text-cyan-300 transition"
            >
              Home
            </Link>
            <Link href="/module1" className="hover:text-cyan-300 transition">
              M1
            </Link>
            <Link
              href="/module2"
              className="px-3 py-1 rounded-full bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.35)] hover:bg-cyan-300 transition"
            >
              M2
            </Link>
            <Link href="/module3" className="hover:text-cyan-300 transition">
              M3
            </Link>
          </nav>
        </div>
      </header>

      <main className="pt-28 pb-24 px-6 max-w-7xl mx-auto">
        <div className="mb-4">
          <span className="px-3 py-1 text-xs rounded-full bg-slate-900/60 border border-cyan-400/20 text-cyan-100 shadow-[0_10px_30px_rgba(8,47,73,0.25)]">
            ● Learn the pipeline behind neural networks, one guided stage at a time
          </span>
        </div>

        <h1 className="text-4xl md:text-5xl font-extrabold leading-tight text-slate-50 max-w-5xl">
          Build the neural-network workflow,
          <br />
          <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 bg-clip-text text-transparent">
            from preprocessing to architecture.
          </span>
        </h1>

        <p className="text-slate-300 mt-4 text-base md:text-lg max-w-3xl">
          Module 2 now covers the full learning path: clean the images, standardize them,
          export a processed dataset, explore a bonus image-analysis step, and then build
          the full neural-network workflow on top of that prepared data.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {highlights.map((item) => (
            <div
              key={item.label}
              className={`rounded-[24px] border bg-slate-950/55 p-5 shadow-[0_18px_40px_rgba(15,23,42,0.24)] backdrop-blur-md ${item.accent}`}
            >
              <p className="text-xs uppercase tracking-[0.18em]">{item.label}</p>
              <p className="mt-3 text-lg font-semibold text-slate-100">{item.value}</p>
            </div>
          ))}
        </div>

        <section className="mt-12 mb-10 space-y-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-cyan-200/70">
                Core Path
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-100">
                Preprocessing missions
              </h2>
            </div>
            <p className="max-w-xl text-sm text-slate-400 text-right">
              These stages prepare the dataset step by step so the model receives
              cleaner, more consistent inputs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {coreStages.map((stage, index) => (
              <motion.div
                key={stage.id}
                whileHover={{ y: -8 }}
                whileTap={{ scale: 0.98 }}
                className="relative group"
              >
                <div className="absolute inset-0 -z-10 opacity-0 group-hover:opacity-80 transition-opacity duration-300">
                  <div className="h-full w-full rounded-3xl blur-2xl bg-cyan-400/20" />
                </div>

                <Link
                  href={`/module2/${stage.id}`}
                  className="block rounded-3xl border border-cyan-400/15 bg-[linear-gradient(180deg,rgba(15,23,42,0.86)_0%,rgba(10,18,36,0.92)_100%)] shadow-[0_18px_45px_rgba(2,6,23,0.45)] px-5 py-5 h-full transition-all duration-200 group-hover:shadow-[0_22px_55px_rgba(8,145,178,0.18)] group-hover:border-cyan-300/35"
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-2xl bg-slate-900/80 border border-cyan-400/15 shadow-[0_10px_25px_rgba(8,145,178,0.15)] flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-cyan-300" />
                      </div>
                      <div>
                        <h2 className="text-sm font-semibold text-slate-100">
                          {stage.title}
                        </h2>
                        <p className="text-[11px] text-cyan-200/70">
                          {`Core stage ${index + 1}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-slate-300 mt-1 min-h-[60px]">
                    {stage.short}
                  </p>

                  <TargetPreview target={stage.target} />

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-400">
                        Recommended: follow the stages in order
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-300 group-hover:text-cyan-200">
                      Start stage {stage.id}
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {bonusStage && (
            <div className="rounded-[28px] border border-fuchsia-400/12 bg-slate-950/35 p-4 sm:p-5">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-fuchsia-200/70">
                    Optional Mission
                  </p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-100">
                    Bonus exploration
                  </h2>
                </div>
                <p className="max-w-lg text-sm text-slate-400 text-right">
                  Use this as an extra visual-analysis step once the main preprocessing
                  pipeline already makes sense to you.
                </p>
              </div>

              <motion.div
                whileHover={{ y: -8 }}
                whileTap={{ scale: 0.98 }}
                className="relative group mx-auto w-full max-w-md"
              >
                <div className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-80">
                  <div className="h-full w-full rounded-3xl bg-fuchsia-400/20 blur-2xl" />
                </div>

                <Link
                  href={`/module2/${bonusStage.id}`}
                  className="block rounded-3xl border border-fuchsia-400/20 bg-[linear-gradient(180deg,rgba(15,23,42,0.86)_0%,rgba(10,18,36,0.92)_100%)] shadow-[0_18px_45px_rgba(2,6,23,0.45)] px-5 py-5 h-full transition-all duration-200 group-hover:shadow-[0_22px_55px_rgba(168,85,247,0.18)] group-hover:border-fuchsia-300/35"
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-2xl bg-slate-900/80 border border-fuchsia-400/15 shadow-[0_10px_25px_rgba(168,85,247,0.15)] flex items-center justify-center">
                        <Rocket className="w-5 h-5 text-fuchsia-300" />
                      </div>
                      <div>
                        <h2 className="text-sm font-semibold text-slate-100">
                          {bonusStage.title}
                        </h2>
                        <p className="text-[11px] text-fuchsia-200/70">
                          Challenge mission
                        </p>
                      </div>
                    </div>

                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-fuchsia-400/10 text-fuchsia-200 border border-fuchsia-400/20">
                      Bonus
                    </span>
                  </div>

                  <p className="text-sm text-slate-300 mt-1 min-h-[60px]">
                    {bonusStage.short}
                  </p>

                  <TargetPreview target={bonusStage.target} accent="fuchsia" />

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-400">
                        Try this after Stage 3
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-fuchsia-300 group-hover:text-fuchsia-200">
                      Start bonus stage
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            </div>
          )}

          {architectureStage && (
            <div className="rounded-[28px] border border-cyan-400/12 bg-slate-950/35 p-4 sm:p-5">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-cyan-200/70">
                    Final Stage
                  </p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-100">
                    Full workflow build
                  </h2>
                </div>
                <p className="max-w-lg text-sm text-slate-400 text-right">
                  After preparing the data, finish Module 2 by assembling the full
                  neural-network pipeline from split to prediction.
                </p>
              </div>

              <motion.div
                whileHover={{ y: -8 }}
                whileTap={{ scale: 0.98 }}
                className="relative group mx-auto w-full max-w-2xl"
              >
                <div className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-80">
                  <div className="h-full w-full rounded-3xl bg-cyan-400/20 blur-2xl" />
                </div>

                <Link
                  href={`/module2/${architectureStage.id}`}
                  className="block rounded-3xl border border-cyan-400/20 bg-[linear-gradient(180deg,rgba(15,23,42,0.86)_0%,rgba(10,18,36,0.92)_100%)] shadow-[0_18px_45px_rgba(2,6,23,0.45)] px-5 py-5 h-full transition-all duration-200 group-hover:shadow-[0_22px_55px_rgba(8,145,178,0.18)] group-hover:border-cyan-300/35"
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-2xl bg-slate-900/80 border border-cyan-400/15 shadow-[0_10px_25px_rgba(8,145,178,0.15)] flex items-center justify-center">
                        <BrainCircuit className="w-5 h-5 text-cyan-300" />
                      </div>
                      <div>
                        <h2 className="text-sm font-semibold text-slate-100">
                          {architectureStage.title}
                        </h2>
                        <p className="text-[11px] text-cyan-200/70">
                          Full workflow mission
                        </p>
                      </div>
                    </div>

                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-cyan-400/10 text-cyan-200 border border-cyan-400/20">
                      New
                    </span>
                  </div>

                  <p className="text-sm text-slate-300 mt-1 min-h-[60px]">
                    {architectureStage.short}
                  </p>

                  <TargetPreview target={architectureStage.target} />

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-400">
                        Continue here after the bonus stage
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-300 group-hover:text-cyan-200">
                      Start stage 4
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            </div>
          )}
        </section>

        <p className="text-xs text-slate-400 mt-4 text-center">
          Tip: You can always come back here to replay any stage, try the bonus, or
          continue into the full architecture build once you&apos;re ready.
        </p>
      </main>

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
