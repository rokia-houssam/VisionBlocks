"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, BookOpen, Layers, Brain } from "lucide-react";

export default function HomePage() {
  const modules = [
    {
      id: "1",
      title: "Module 1: Understand the Problem",
      desc: "Learn what neural networks are and explore are problem you're solving.",
      href: "/module1",
      icon: <BookOpen className="w-5 h-5 text-cyan-300" />,
      tag: "Start here",
    },
    {
      id: "2",
      title: "Module 2: Prepare the Data and  Build the Neural Network",
      desc: "Resize, normalize, and split your dataset for training.",
      href: "/module2",
      icon: <Layers className="w-5 h-5 text-indigo-300" />,
      tag: "Core skills",
    },
    {
      id: "3",
      title: "Module 3: Challenge Yourself",
      desc: "Complete, fix, and design neural nets  using drag and drop blocks.",
      href: "/module3",
      icon: <Brain className="w-5 h-5 text-fuchsia-300" />,
      tag: "Modeling",
    },
  ];

  return (
    <div className="relative min-h-screen w-full overflow-hidden animated-bg">
      <div className="pointer-events-none absolute inset-0 neural-grid opacity-70" />
      <div className="pointer-events-none absolute inset-0 neural-connections opacity-60" />
      <div className="pointer-events-none absolute left-[8%] top-24 h-40 w-40 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="pointer-events-none absolute right-[12%] top-40 h-52 w-52 rounded-full bg-fuchsia-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-16 left-1/3 h-48 w-48 rounded-full bg-indigo-500/15 blur-3xl" />

      {/* TOP NAV – aligned with Module 2 styling */}
      <header className="w-full backdrop-blur-xl bg-slate-950/45 border-b border-cyan-400/15 fixed top-0 left-0 z-20 shadow-[0_12px_40px_rgba(2,6,23,0.45)]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold text-slate-100">
              TeamBlock AI
            </span>
            <span className="text-xs text-slate-400">
              Collaborative  Platform for Neural Network Design
            </span>
          </div>

          <nav className="flex items-center gap-4 text-sm font-medium text-slate-300">
            <Link
              href="/"
              className="px-3 py-1 rounded-full bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.35)] hover:bg-cyan-300 transition"
            >
              Home
            </Link>
            <Link href="/module1" className="hover:text-cyan-300 transition">
              M1
            </Link>
            <Link href="/module2" className="hover:text-cyan-300 transition">
              M2
            </Link>
            <Link href="/module3" className="hover:text-cyan-300 transition">
              M3
            </Link>
          </nav>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="pt-32 pb-24 px-6 max-w-7xl mx-auto">
        {/* Intro pill */}
        <div className="mb-4">
          <span className="px-3 py-1 text-xs rounded-full bg-slate-900/60 border border-cyan-400/20 text-cyan-100 shadow-[0_10px_30px_rgba(8,47,73,0.25)]">
            ● Learn neural network, one mission at a time
          </span>
        </div>

        {/* Hero */}
        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight text-slate-50">
          Build Neural Networks visually,
          <br />
          <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 bg-clip-text text-transparent">
            and Understand How AI thinks
          </span>
        </h1>

        <p className="text-slate-300 mt-4 text-lg max-w-3xl">
          Explore data, design models, and collaborate with peers  
          using drag-and-drop blocks instead of code.
        </p>

        {/* MODULE CARDS – styled like Module 2’s stage tiles */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
          {modules.map((mod) => (
            <motion.div
              key={mod.id}
              whileHover={{ y: -8 }}
              whileTap={{ scale: 0.98 }}
              className="relative group"
            >
              {/* Soft glow behind card */}
              <div className="absolute inset-0 -z-10 opacity-0 group-hover:opacity-80 transition-opacity duration-300">
                <div className="h-full w-full rounded-3xl blur-2xl bg-cyan-400/20" />
              </div>

              <Link
                href={mod.href}
                className={`
                  module-card
                  block rounded-3xl border border-cyan-400/15
                  bg-[linear-gradient(180deg,rgba(15,23,42,0.86)_0%,rgba(10,18,36,0.92)_100%)]
                  shadow-[0_18px_45px_rgba(2,6,23,0.45)]
                  px-5 py-6 h-full
                  transition-all duration-200
                  group-hover:shadow-[0_22px_55px_rgba(8,145,178,0.18)]
                  group-hover:border-cyan-300/35
                `}
              >
                {/* Top: icon + title + tag */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-slate-900/80 border border-cyan-400/15 shadow-[0_10px_25px_rgba(8,145,178,0.15)] flex items-center justify-center">
                      {mod.icon}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-100">
                        {mod.title}
                      </h3>
                      <p className="text-[11px] text-cyan-200/70">
                        {mod.tag}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-slate-300 mt-1 min-h-[60px]">
                  {mod.desc}
                </p>

                {/* CTA row */}
                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-400">
                    Click to jump into this mission.
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-300 group-hover:text-cyan-200">
                    Start
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </section>
      </main>

      {/* GLOBAL CSS */}
      <style jsx global>{`
        /* ----------------------------- */
        /* DYNAMIC BACKGROUND ANIMATION */
        /* ----------------------------- */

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

        /* ----------------------------- */
        /* MODULE CARD GLOSS OVERLAY     */
        /* ----------------------------- */

        .module-card {
          position: relative;
          overflow: hidden;
        }

        .module-card::before {
          content: "";
          position: absolute;
          inset: -20%;
          background: linear-gradient(
            135deg,
            rgba(34, 211, 238, 0.18),
            rgba(129, 140, 248, 0.05)
          );
          opacity: 0;
          pointer-events: none;
          transition: opacity 160ms ease-out;
        }

        .module-card:hover::before {
          opacity: 1;
        }
      `}</style>
    </div>
  );
}
