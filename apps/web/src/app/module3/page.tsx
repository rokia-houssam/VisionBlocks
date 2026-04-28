"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, Puzzle, Wrench } from "lucide-react";

export default function Module3Page() {
  const levels = [
    {
      id: "1",
      title: "Challenge 1: Find the Missing Step",
      short:
        "A preprocessing pipeline is already almost complete, but one important step is missing. Find that missing step and place it correctly.",
      tag: "Missing-step challenge",
      href: "/module3/1",
      icon: <Puzzle className="w-5 h-5 text-cyan-300" />,
    },
    {
      id: "2", 
      title: "Challenge 2: Fix the Architecture",
      short:
        "A short neural-network architecture is already present, but something in its structure is wrong. Detect the problem and fix the architecture.",
      tag: "Repair challenge",
      href: "/module3/2",
      icon: <Wrench className="w-5 h-5 text-indigo-300" />,
    },
  ];

  return (
    <div className="relative min-h-screen w-full overflow-hidden animated-bg">
      <div className="pointer-events-none absolute inset-0 neural-grid opacity-70" />
      <div className="pointer-events-none absolute inset-0 neural-connections opacity-55" />
      <div className="pointer-events-none absolute left-[8%] top-24 h-40 w-40 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="pointer-events-none absolute right-[12%] top-40 h-52 w-52 rounded-full bg-fuchsia-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-16 left-1/3 h-48 w-48 rounded-full bg-indigo-500/15 blur-3xl" />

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
            <Link href="/module2" className="hover:text-cyan-300 transition">
              M2
            </Link>
            <Link
              href="/module3"
              className="px-3 py-1 rounded-full bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.35)] hover:bg-cyan-300 transition"
            >
              M3
            </Link>
          </nav>
        </div>
      </header>

      <main className="pt-28 pb-24 px-6 max-w-7xl mx-auto">
        <div className="mb-4">
          <span className="px-3 py-1 text-xs rounded-full bg-slate-900/60 border border-cyan-400/20 text-cyan-100 shadow-[0_10px_30px_rgba(8,47,73,0.25)]">
            ● Challenge what the learner already built
          </span>
        </div>

        <h1 className="text-4xl md:text-5xl font-extrabold leading-tight text-slate-50">
          Challenge Time,
          <br />
          <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 bg-clip-text text-transparent">
            on preprocessing and architecture.
          </span>
        </h1>

        <p className="text-slate-300 mt-4 text-base md:text-lg max-w-3xl">
          Module 3 now acts like a challenge page. After the learner finishes the full
          workflow, they return here to prove they understood two ideas they already saw:
          preprocessing flow and neural-network structure. The first challenge is about
          finding a missing preprocessing step, and the second is about fixing something
          wrong in the architecture.
        </p>

        <section className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-5xl mx-auto place-items-stretch">
          {levels.map((level) => (
            <motion.div
              key={level.id}
              whileHover={{ y: -8 }}
              whileTap={{ scale: 0.98 }}
              className="relative group"
            >
              <div className="absolute inset-0 -z-10 opacity-0 group-hover:opacity-80 transition-opacity duration-300">
                <div className="h-full w-full rounded-3xl blur-2xl bg-cyan-400/20" />
              </div>

              <Link
                href={level.href}
                className="block rounded-3xl border border-cyan-400/15 bg-[linear-gradient(180deg,rgba(15,23,42,0.86)_0%,rgba(10,18,36,0.92)_100%)] shadow-[0_18px_45px_rgba(2,6,23,0.45)] px-5 py-5 h-full transition-all duration-200 group-hover:shadow-[0_22px_55px_rgba(8,145,178,0.18)] group-hover:border-cyan-300/35"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-slate-900/80 border border-cyan-400/15 shadow-[0_10px_25px_rgba(8,145,178,0.15)] flex items-center justify-center">
                      {level.icon}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-100">
                        {level.title}
                      </h3>
                      <p className="text-[11px] text-cyan-200/70">
                        {level.tag}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-300 mt-1 min-h-[72px]">
                  {level.short}
                </p>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-400">
                    Recommended: solve preprocessing first, then architecture
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-300 group-hover:text-cyan-200">
                    Start challenge {level.id}
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </section>

        <p className="text-xs text-slate-400 mt-4 text-center">
          Tip: these challenges should feel familiar, because they are testing parts of
          the preprocessing and architecture work the learner already completed.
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
