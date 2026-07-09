"use client";

type SubmissionModalProps = {
  open: boolean;
  onClose: () => void;
  dark?: boolean;
  title?: string;
  lines?: string[];
  success?: boolean;
};

export default function SubmissionModal({
  open,
  onClose,
  dark = false,
  title,
  lines,
  success,
}: SubmissionModalProps) {
  if (!open) return null;

  const isSuccess = success === true;
  const isError = success === false && (title?.toLowerCase().includes("error") ?? false);
  const isDark = !!dark;

  const overlayBg = isDark ? "bg-slate-950/78" : "bg-slate-900/45";

  const haloGradient = isSuccess
    ? "from-emerald-400/30 via-emerald-500/24 to-cyan-400/24"
    : isError
      ? "from-rose-400/35 via-orange-400/28 to-red-500/30"
      : "from-sky-400/35 via-indigo-400/28 to-cyan-400/30";

  const cardSurface = isDark
    ? "bg-[linear-gradient(180deg,rgba(15,23,42,0.96)_0%,rgba(2,6,23,0.98)_100%)]"
    : "bg-gradient-to-b from-white/98 via-white/97 to-[#E5ECFF]";

  const cardBorder = isDark ? "border-cyan-400/18" : "border-white/80";
  const textMain = isDark ? "text-slate-50" : "text-slate-900";
  const textSub = isDark ? "text-slate-300" : "text-slate-600";
  const panelSurface = isDark
    ? "border border-slate-800/80 bg-slate-900/48"
    : "border border-white/80 bg-white/75";

  const badgeBase =
    "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold shadow-sm";

  const badgeCls = isSuccess
    ? isDark
      ? "border-emerald-400/30 bg-emerald-400/12 text-emerald-200"
      : "border-emerald-200 bg-emerald-50 text-emerald-700"
    : isError
      ? isDark
        ? "border-rose-400/30 bg-rose-400/12 text-rose-200"
        : "border-rose-200 bg-rose-50 text-rose-700"
      : isDark
        ? "border-sky-400/30 bg-sky-400/12 text-sky-200"
        : "border-sky-200 bg-sky-50 text-sky-700";

  const iconBg = isSuccess
    ? "bg-emerald-500"
    : isError
      ? "bg-rose-500"
      : "bg-sky-500";

  const iconRing = isSuccess
    ? "shadow-[0_0_24px_rgba(16,185,129,0.5)]"
    : isError
      ? "shadow-[0_0_24px_rgba(239,68,68,0.5)]"
      : "shadow-[0_0_24px_rgba(56,189,248,0.5)]";

  const primaryBtnBase =
    "inline-flex items-center justify-center rounded-full px-5 py-2 text-sm font-semibold transition";

  const primaryBtnCls = isSuccess
    ? "bg-emerald-500 text-white shadow-md hover:bg-emerald-400 hover:shadow-[0_0_18px_rgba(16,185,129,0.8)]"
    : isError
      ? "bg-rose-500 text-white shadow-md hover:bg-rose-400 hover:shadow-[0_0_18px_rgba(239,68,68,0.8)]"
      : "bg-sky-500 text-white shadow-md hover:bg-sky-400 hover:shadow-[0_0_18px_rgba(56,189,248,0.8)]";

  const pillLabel = isSuccess ? "Stage complete" : isError ? "Run error" : "Stage feedback";

  const defaultTitle = isSuccess
    ? "You finished the stage!"
    : isError
      ? "Something went wrong while running"
      : "Keep tuning this stage";

  const bodyLead = isSuccess
    ? ""
    : isError
      ? "The backend hit an error. Check the notes below, fix anything obvious, and run the stage again."
      : "These notes tell you what still needs adjusting. Nudge a few blocks around and try another run.";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center" aria-modal="true" role="dialog">
      <div
        className={`absolute inset-0 ${overlayBg} backdrop-blur-md transition-opacity`}
        onClick={onClose}
      />

      <div className="relative z-50 mx-auto w-[92%] max-w-2xl">
        <div
          className={`pointer-events-none absolute -inset-1 rounded-[34px] bg-gradient-to-br ${haloGradient} opacity-80 blur-2xl`}
          aria-hidden="true"
        />

        <div
          className={`relative overflow-hidden rounded-[30px] border ${cardBorder} ${cardSurface} px-7 pt-7 pb-6 shadow-[0_22px_60px_rgba(15,23,42,0.5)] animate-[fadeInUp_0.22s_ease-out]`}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.08] bg-[radial-gradient(circle_at_top,_#ffffff_0,_transparent_55%)]"
            aria-hidden="true"
          />

          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-4">
                <div
                  className={`mt-0.5 flex h-14 w-14 shrink-0 items-center justify-center rounded-3xl ${iconBg} ${iconRing} text-[30px] text-white`}
                >
                  {isSuccess ? "✓" : isError ? "!" : "★"}
                </div>

                <div className="min-w-0">
                  <span className={`${badgeBase} ${badgeCls}`}>{pillLabel}</span>
                  <h2 className={`mt-3 max-w-[32rem] text-3xl font-semibold leading-tight ${textMain}`}>
                    {title || defaultTitle}
                  </h2>

                  {bodyLead && (
                    <p className={`mt-2 max-w-[36rem] text-sm leading-7 ${textSub}`}>{bodyLead}</p>
                  )}
                </div>
              </div>

              <button
                onClick={onClose}
                aria-label="Close submission details"
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
                  isDark
                    ? "border-slate-700 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:bg-slate-900 hover:text-slate-100"
                    : "border-slate-200/60 bg-white/80 text-slate-600 hover:bg-white"
                }`}
              >
                Close
              </button>
            </div>

            {lines && lines.length > 0 && (
              <div className={`mt-6 rounded-[24px] px-5 py-4 ${panelSurface}`}>
                {lines.map((ln, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 text-sm leading-7 ${
                      isSuccess ? (isDark ? "text-emerald-100" : "text-emerald-900") : textSub
                    } ${idx > 0 ? "mt-3" : ""}`}
                  >
                    <span
                      className={`mt-2 inline-block h-2 w-2 shrink-0 rounded-full ${
                        isSuccess
                          ? "bg-emerald-400/80"
                          : isError
                            ? "bg-rose-400/80"
                            : "bg-sky-400/80"
                      }`}
                    />
                    <span>{ln}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 flex items-center justify-end">
              <button type="button" onClick={onClose} className={primaryBtnBase + " " + primaryBtnCls}>
                {isSuccess ? "Nice, got it" : "I'll adjust it"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(8px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
}
