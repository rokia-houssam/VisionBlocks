"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { WorkspaceSvg, Block as BlocklyBlock } from "blockly";
import { Blockly, setDatasetOptions } from "@/lib/blockly";
import { DarkTheme } from "@/lib/blockly/theme";
import { toolboxJsonModule2 } from "@/components/toolboxModule2";

import OutputPanel, { type LogItem } from "@/components/OutputPanel";
import BaymaxPanel from "@/components/BaymaxPanel";
import InfoModal from "@/components/InfoModal";
import SubmissionModal from "@/components/SubmissionModal";
import MissionChecklistStage, {
  type StageChecklistItem,
  type Tri,
} from "@/components/MissionChecklistStage";
import TargetPanel from "@/components/TargetPanel";

import {
  module2Stages,
  type StageConfig,
  type OpSpec,
} from "@/data/module2Stages";

const API_BASE = "http://localhost:8000";

/* ----------------- HTTP helper ----------------- */
async function fetchJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

/* ----------------- API types ----------------- */
type SampleResp = {
  dataset_key: string;
  index_used: number;
  label: string;
  image_data_url: string;
  path: string;
};

type ApplyResp = {
  dataset_key: string;
  path: string;
  before_data_url: string;
  after_data_url: string;
  after_shape: [number, number, number];
};

type ExportResp = {
  base_dataset: string;
  new_dataset_key: string;
  processed: number;
  classes: string[];
};

type DatasetListItem = { key: string; name: string };
type DatasetListResponse = { items: DatasetListItem[] };

type DatasetInfo = {
  key: string;
  name: string;
  description?: string | null;
  image_shape?: [number | null, number | null, number | null] | null;
  num_classes: number;
  classes: string[];
  approx_count: Record<string, number>;
  version?: string;
};

type SplitResp = { r_data_url: string; g_data_url: string; b_data_url: string };

/* ----------------- Blockly → ops ----------------- */
function blocksToOps(first: BlocklyBlock | null): OpSpec[] {
  const ops: OpSpec[] = [];
  let b: BlocklyBlock | null = first;
  while (b) {
    switch (b.type) {
      case "m2.resize": {
        const mode = b.getFieldValue("MODE");
        if (mode === "size") {
          ops.push({
            type: "resize",
            mode: "size",
            w: Number(b.getFieldValue("W") || 256),
            h: Number(b.getFieldValue("H") || 256),
            keep: b.getFieldValue("KEEP"),
          } as any);
        } else if (mode === "fit") {
          ops.push({
            type: "resize",
            mode: "fit",
            maxside: Number(b.getFieldValue("MAXSIDE") || 256),
          } as any);
        } else {
          ops.push({
            type: "resize",
            mode: "scale",
            pct: Number(b.getFieldValue("PCT") || 100),
          } as any);
        }
        break;
      }
      case "m2.crop_center":
        ops.push({
          type: "crop_center",
          w: Number(b.getFieldValue("W") || 224),
          h: Number(b.getFieldValue("H") || 224),
        } as any);
        break;
      case "m2.pad":
        ops.push({
          type: "pad",
          w: Number(b.getFieldValue("W") || 256),
          h: Number(b.getFieldValue("H") || 256),
          mode: b.getFieldValue("MODE"),
          r: Number(b.getFieldValue("R") || 0),
          g: Number(b.getFieldValue("G") || 0),
          b: Number(b.getFieldValue("B") || 0),
        } as any);
        break;
      case "m2.brightness":
        ops.push({
          type: "brightness_contrast",
          b: Number(b.getFieldValue("B") || 0),
          c: 0,
        } as any);
        break;
      case "m2.contrast":
        ops.push({
          type: "brightness_contrast",
          b: 0,
          c: Number(b.getFieldValue("C") || 0),
        } as any);
        break;
      case "m2.blur":
        ops.push({
          type: "blur_sharpen",
          blur: Number(b.getFieldValue("BLUR") || 0),
          sharp: 0,
        } as any);
        break;
      case "m2.sharpen":
        ops.push({
          type: "blur_sharpen",
          blur: 0,
          sharp: Number(b.getFieldValue("SHARP") || 0),
        } as any);
        break;
      case "m2.edges":
        ops.push({
          type: "edges",
          method: b.getFieldValue("METHOD"),
          threshold: Number(b.getFieldValue("THRESH") || 100),
          overlay: b.getFieldValue("OVERLAY") === "TRUE",
        } as any);
        break;
      case "m2.to_grayscale":
        ops.push({ type: "to_grayscale" } as any);
        break;
      case "m2.normalize":
        ops.push({ type: "normalize", mode: b.getFieldValue("MODE") } as any);
        break;
      default:
        break;
    }
    b = b.getNextBlock();
  }
  return ops;
}

/* ----------------- chain helpers ----------------- */
function walkConnectedChainFrom(top: BlocklyBlock | null): string[] {
  const seq: string[] = [];
  for (let b: BlocklyBlock | null = top; b; b = b.getNextBlock()) seq.push(b.type);
  return seq;
}

function findBlockByTypeInChain(
  top: BlocklyBlock | null,
  type: string
): BlocklyBlock | null {
  for (let b: BlocklyBlock | null = top; b; b = b.getNextBlock())
    if (b.type === type) return b;
  return null;
}

function findFirstPipelineTop(ws: WorkspaceSvg): BlocklyBlock | null {
  const tops = ws.getTopBlocks(true) as BlocklyBlock[];
  for (const top of tops) {
    for (let b: BlocklyBlock | null = top; b; b = b.getNextBlock()) {
      if (b.type.startsWith("m2.")) return top;
    }
  }
  return null;
}

// For dataset-chain inspection (like Module 1)
function getTopChains(ws: WorkspaceSvg): BlocklyBlock[][] {
  const tops = ws.getTopBlocks(true) as BlocklyBlock[];
  const chains: BlocklyBlock[][] = [];
  for (const top of tops) {
    const chain: BlocklyBlock[] = [];
    for (let b: BlocklyBlock | null = top; b; b = b.getNextBlock()) chain.push(b);
    chains.push(chain);
  }
  return chains;
}
const hasType = (chain: BlocklyBlock[], type: string) =>
  chain.some((b) => b.type === type);
const indexOfType = (chain: BlocklyBlock[], type: string) =>
  chain.findIndex((b) => b.type === type);
const isAfter = (chain: BlocklyBlock[], beforeType: string, targetType: string) => {
  const a = indexOfType(chain, beforeType);
  const b = indexOfType(chain, targetType);
  return a !== -1 && b !== -1 && b > a;
};

/* ----------------- Baymax mood ----------------- */
type BaymaxMood = "neutral" | "hint" | "warning" | "success" | "error";

/* Small helper so Baymax can vary his lines deterministically */
function pickLine(options: string[], key: string): string {
  if (!options.length) return "";
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) | 0;
  }
  const idx = Math.abs(hash) % options.length;
  return options[idx];
}

/* ----------------- Stage target ops helper ----------------- */
/**
 * Build the ops used to generate the TARGET image.
 * For Stage 2 we force a true 150×150 resize AND 150×150 pad
 * so the visual goal always shows a clean square frame.
 */
function buildTargetOpsForStage(stage: StageConfig): OpSpec[] | undefined {
  if (!stage.targetOps) return undefined;

  const stageKey = String(stage.id);
  const base = stage.targetOps.map((op) => ({ ...(op as any) })) as OpSpec[];

  if (stageKey === "2") {
    let hasResize = false;
    let hasPad = false;

    for (const op of base as any[]) {
      if (op.type === "resize") {
        op.mode = "size";
        op.w = 150;
        op.h = 150;
        hasResize = true;
      }
      if (op.type === "pad") {
        op.w = 150;
        op.h = 150;
        hasPad = true;
      }
    }

    if (!hasResize) {
      (base as any).push({
        type: "resize",
        mode: "size",
        w: 150,
        h: 150,
        keep: false,
      });
    }

    if (!hasPad) {
      (base as any).push({
        type: "pad",
        w: 150,
        h: 150,
        mode: "constant",
        r: 0,
        g: 0,
        b: 0,
      });
    }
  }

  return base;
}

/* ----------------- param mismatch for checklist ----------------- */
function paramMismatch(block: BlocklyBlock | null, spec?: OpSpec): boolean {
  if (!block || !spec) return false;

  // Stages that care about a true 150×150 resize & pad
  if (spec.type === "resize") {
    const mode = block.getFieldValue("MODE");
    if (mode !== "size") return true;

    const w = Number(block.getFieldValue("W") || 0);
    const h = Number(block.getFieldValue("H") || 0);
    return !(w === 150 && h === 150);
  }

  if (spec.type === "pad") {
    const w = Number(block.getFieldValue("W") || 0);
    const h = Number(block.getFieldValue("H") || 0);
    return !(w === 150 && h === 150);
  }

  if (spec.type === "normalize") {
    if ((spec as any).mode) {
      const m = block.getFieldValue("MODE");
      return m !== (spec as any).mode;
    }
    return false;
  }

  return false;
}

/* ----------------- Component ----------------- */

export default function StageRunner({
  stageId,
  moduleContext = "module2",
}: {
  stageId: string;
  moduleContext?: "module2" | "module3";
}) {
  const router = useRouter();

  const stage: StageConfig | undefined = useMemo(
    () => module2Stages.find((s) => String(s.id) === String(stageId)),
    [stageId]
  );

  const currentIndex = useMemo(
    () => module2Stages.findIndex((s) => String(s.id) === String(stageId)),
    [stageId]
  );
  const nextStage = currentIndex >= 0 ? module2Stages[currentIndex + 1] : undefined;
  const isBonusStage = String(stageId) === "bonus";
  const isModule3PreprocessChallenge =
    moduleContext === "module3" && String(stageId) === "challenge-preprocess";
  const nextTitle = isModule3PreprocessChallenge
    ? "Go to Challenge 2: Fix the Architecture"
    : isBonusStage
      ? "Go to Stage 4: Build the Full Architecture"
      : nextStage
        ? `Go to Stage ${nextStage.id}: ${nextStage.title}`
        : "Finish Module";
  const nextButtonLabel = isModule3PreprocessChallenge
    ? "Next Challenge"
    : isBonusStage
      ? "Next Stage"
      : nextStage
        ? "Next Stage"
        : "Finish Module";
  const moduleLabel = moduleContext === "module3" ? "Module 3" : "Module 2";
  const moduleShortLabel = moduleContext === "module3" ? "M3" : "M2";
  const moduleTrackLabel =
    moduleContext === "module3"
      ? "Preprocessing challenge"
      : "Image preprocessing";

  const blocklyDivRef = useRef<HTMLDivElement | null>(null);
  const workspaceRef = useRef<WorkspaceSvg | null>(null);

  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<LogItem[]>([]);

  const [baymax, setBaymax] = useState<string>(
    "This stage is all about shaping the image before the model sees it. Start by chaining your preprocessing blocks under the sample image."
  );
  const [baymaxMood, setBaymaxMood] = useState<BaymaxMood>("neutral");
  const [baymaxTyping, setBaymaxTyping] = useState<boolean>(false);

  // Baymax bump animation
  const [baymaxBump, setBaymaxBump] = useState(false);
  const lastBaymaxTextRef = useRef<string>(baymax);

  const [infoOpen, setInfoOpen] = useState(false);
  const [infoTitle, setInfoTitle] = useState<string>();
  const [infoText, setInfoText] = useState<string>();

  const [submitOpen, setSubmitOpen] = useState(false);
  const [submitTitle, setSubmitTitle] = useState("Submission");
  const [submitLines, setSubmitLines] = useState<string[]>([]);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // last successful completion toggle (enables Next Stage)
  const [canGoNext, setCanGoNext] = useState(false);

  const sampleRef = useRef<SampleResp | null>(null);
  const datasetKeyRef = useRef<string | null>(null);
  const dsInfoRef = useRef<DatasetInfo | null>(null);

  const [targetSrc, setTargetSrc] = useState<string>();
  const [currentSrc, setCurrentSrc] = useState<string>();

  // debounce/thrash control
  const previewTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const genTokenRef = useRef(0);
  const lastCtxSigRef = useRef<string>("");

  // dataset instant-feedback signature
  const datasetSigRef = useRef<string>("");
  const datasetTokenRef = useRef(0);

  const [checkItems, setCheckItems] = useState<StageChecklistItem[]>([]);
  const lastChecklistRef = useRef<StageChecklistItem[] | null>(null);

  // separate logs for dataset vs pipeline so we can merge them cleanly
  const datasetLogsRef = useRef<LogItem[]>([]);
  const pipelineLogsRef = useRef<LogItem[]>([]);

  /* ---------- Global CSS for glow + Baymax animation ---------- */
  useEffect(() => {
    if (typeof document === "undefined") return;
    const existing = document.getElementById("vb-m2-style");
    if (existing) return;

    const style = document.createElement("style");
    style.id = "vb-m2-style";
    style.textContent = `
      @keyframes vb-mission-breathe {
        0%   { filter: drop-shadow(0 0 0 rgba(251,191,36,0)); }
        50%  { filter: drop-shadow(0 0 12px rgba(251,191,36,0.85)); }
        100% { filter: drop-shadow(0 0 22px rgba(251,191,36,1)); }
      }
      .vb-mission-glow-block .blocklyPath {
        stroke: #fbbf24 !important;
        stroke-width: 2.4px;
        animation: vb-mission-breathe 1.6s ease-in-out infinite alternate;
      }

      @keyframes vb-baymax-pop {
        0%   { transform: translateY(0) scale(1); box-shadow: 0 0 0 0 rgba(56,189,248,0); }
        35%  { transform: translateY(-6px) scale(1.04); box-shadow: 0 14px 30px rgba(56,189,248,0.7); }
        100% { transform: translateY(0) scale(1); box-shadow: 0 0 0 0 rgba(56,189,248,0); }
      }
      .vb-baymax-bump {
        animation: vb-baymax-pop 0.5s ease-out;
      }
    `;
    document.head.appendChild(style);
  }, []);

  function setBaymaxState(text: string, mood: BaymaxMood, typing: boolean) {
    setBaymax(text);
    setBaymaxMood(mood);
    setBaymaxTyping(typing);

    if (text !== lastBaymaxTextRef.current) {
      lastBaymaxTextRef.current = text;
      setBaymaxBump(false);
      requestAnimationFrame(() => {
        setBaymaxBump(true);
        setTimeout(() => setBaymaxBump(false), 500);
      });
    }
  }

  /* ---------- Dataset dropdown options (same as Module 1) ---------- */
  useEffect(() => {
    async function loadDatasets() {
      try {
        const resp = await fetchJSON<DatasetListResponse>(`${API_BASE}/datasets`);
        const items = resp.items ?? [];
        if (items.length > 0) {
          setDatasetOptions(
            items.map((d) => ({
              name: d.name,
              key: d.key,
            }))
          );
        }
      } catch {
        // keep whatever fallback options exist
      }
    }
    loadDatasets();
  }, []);

  /* ---------- Helper: highlight needed blocks in toolbox ---------- */
  function updateToolboxGlow() {
    const wsAny = workspaceRef.current as any;
    if (!wsAny || !stage) return;

    const flyout =
      wsAny.getFlyout?.() ||
      wsAny.toolbox_?.flyout_ ||
      wsAny.toolbox_?.getFlyout?.();
    if (!flyout) return;

    const flyWs = flyout.getWorkspace?.();
    if (!flyWs) return;

    const required = new Set<string>();
    if (stage.type === "pipeline") {
      (stage.requiredBlocks || []).forEach((t) => required.add(t));
      required.add("dataset.select");
      required.add("dataset.sample_image");
    } else {
      (stage.requiredBlocksWithinLoop || []).forEach((t) => required.add(t));
      if (stage.requireExportAfterLoop) required.add("m2.export_dataset");
      required.add("m2.loop_dataset"); // make loop block glow as a key block
      required.add("dataset.select");
    }

    const topBlocks = flyWs.getTopBlocks(false) || [];
    topBlocks.forEach((b: any) => {
      const svgRoot = b.getSvgRoot?.();
      if (!svgRoot) return;

      if (required.has(b.type)) {
        svgRoot.classList.add("vb-mission-glow-block");
      } else {
        svgRoot.classList.remove("vb-mission-glow-block");
      }
    });
  }

  /* ---------- Blockly inject + listeners ---------- */
  useEffect(() => {
    if (!stage || !blocklyDivRef.current) return;

    // reset image/log state + tokens on stage change
    lastCtxSigRef.current = "";
    genTokenRef.current = 0;
    datasetSigRef.current = "";
    datasetTokenRef.current = 0;
    setTargetSrc(undefined);
    setCurrentSrc(undefined);
    setCanGoNext(false);
    datasetLogsRef.current = [];
    pipelineLogsRef.current = [];
    setLogs([]);
    dsInfoRef.current = null;
    sampleRef.current = null;

    const ws = Blockly.inject(blocklyDivRef.current, {
      toolbox: toolboxJsonModule2,
      renderer: "zelos",
      theme: DarkTheme,
      trashcan: true,
      scrollbars: true,
      zoom: { controls: true, wheel: true, startScale: 0.9 },
    });

    workspaceRef.current = ws;
    try {
      (ws as any).scrollCenter?.();
    } catch {}

    // Seed workspace with dataset + sample blocks
    if (stage.type === "pipeline") {
      const ds = ws.newBlock("dataset.select");
      ds.initSvg();
      ds.render();

      const smp = ws.newBlock("dataset.sample_image");
      smp.initSvg();
      smp.render();

      const next = (ds as any).nextConnection;
      if (next && smp.previousConnection) {
        next.connect(smp.previousConnection);
      }

      if (String(stage.id) === "challenge-preprocess") {
        const gray = ws.newBlock("m2.to_grayscale");
        gray.initSvg();
        gray.render();

        const brightness = ws.newBlock("m2.brightness");
        brightness.initSvg();
        brightness.render();

        const contrast = ws.newBlock("m2.contrast");
        contrast.initSvg();
        contrast.render();

        const blur = ws.newBlock("m2.blur");
        blur.initSvg();
        blur.render();

        const sharpen = ws.newBlock("m2.sharpen");
        sharpen.initSvg();
        sharpen.render();

        const resize = ws.newBlock("m2.resize");
        resize.initSvg();
        resize.render();

        const pad = ws.newBlock("m2.pad");
        pad.initSvg();
        pad.render();

        const smpNext = (smp as any).nextConnection;
        if (smpNext && gray.previousConnection) {
          smpNext.connect(gray.previousConnection);
        }
        if (gray.nextConnection && brightness.previousConnection) {
          gray.nextConnection.connect(brightness.previousConnection);
        }
        if (brightness.nextConnection && contrast.previousConnection) {
          brightness.nextConnection.connect(contrast.previousConnection);
        }
        if (contrast.nextConnection && blur.previousConnection) {
          contrast.nextConnection.connect(blur.previousConnection);
        }
        if (blur.nextConnection && sharpen.previousConnection) {
          blur.nextConnection.connect(sharpen.previousConnection);
        }
        if (sharpen.nextConnection && resize.previousConnection) {
          sharpen.nextConnection.connect(resize.previousConnection);
        }
        if (resize.nextConnection && pad.previousConnection) {
          resize.nextConnection.connect(pad.previousConnection);
        }
      }
    } else {
      const ds = ws.newBlock("dataset.select");
      ds.initSvg();
      ds.render();
    }

    // Initial toolbox glow once flyout exists
    setTimeout(() => {
      updateToolboxGlow();
    }, 0);

    const onInfo = (e: any) => {
      const { title, text } = e?.detail ?? {};
      setInfoTitle(title || "About this block");
      setInfoText(text || "");
      setInfoOpen(true);
    };
    window.addEventListener("vb:blockInfo", onInfo as any);

    const onChange = () => {
      setTimeout(async () => {
        if (!workspaceRef.current || !stage) return;
        const wsNow = workspaceRef.current;

        // Dataset + sample + split + stats (instant)
        await instantDatasetFeedback(wsNow);

        // Preprocessing preview (pipeline stages only)
        if (stage.type === "pipeline") {
          previewPipelineDebounced();
        }

        const items = computeChecklist(wsNow, stage);
        setCheckItems(items);
        const prev = lastChecklistRef.current || undefined;
        lastChecklistRef.current = items;
        updateBaymaxFromChecklist(stage, items, prev);
        updateToolboxGlow();
      }, 200);
    };
    ws.addChangeListener(onChange);

    // initial checklist + Baymax text
    const initialItems = computeChecklist(ws, stage);
    setCheckItems(initialItems);
    lastChecklistRef.current = initialItems;
    updateBaymaxFromChecklist(stage, initialItems, undefined);

    return () => {
      window.removeEventListener("vb:blockInfo", onInfo as any);
      ws.removeChangeListener(onChange);
      ws.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageId]);

  /* ---------- dataset/sample helpers ---------- */

  function ensureDatasetKey(ws: WorkspaceSvg) {
    const blocks = ws.getAllBlocks(false) as BlocklyBlock[];
    for (const b of blocks) {
      if (b.type === "dataset.select") {
        datasetKeyRef.current = b.getFieldValue("DATASET");
        break;
      }
    }
  }

  // Only fetch a sample when sample block is connected after dataset in same chain
  async function ensureSample(ws: WorkspaceSvg): Promise<void> {
    if (!stage) return;

    let foundDsKey: string | null = null;
    let foundSample: { mode: "random" | "index"; index?: number } | null = null;

    const tops = ws.getTopBlocks(true) as BlocklyBlock[];
    for (const top of tops) {
      let dsKeyInThisChain: string | null = null;
      for (let b: BlocklyBlock | null = top; b; b = b.getNextBlock()) {
        if (b.type === "dataset.select") {
          dsKeyInThisChain = b.getFieldValue("DATASET");
        }
        if (b.type === "dataset.sample_image") {
          if (dsKeyInThisChain) {
            const mode = b.getFieldValue("MODE") as "random" | "index";
            const raw = b.getFieldValue("INDEX");
            const idx =
              typeof raw === "number"
                ? raw
                : parseInt(String(raw || 0), 10) || 0;

            foundDsKey = dsKeyInThisChain;
            foundSample = mode === "index" ? { mode, index: idx } : { mode };
            break;
          }
        }
      }
      if (foundDsKey && foundSample) break;
    }

    ensureDatasetKey(ws);

    if (!foundDsKey || !foundSample) return;

    const needFetch =
      !sampleRef.current ||
      sampleRef.current.dataset_key !== foundDsKey ||
      (foundSample.mode === "index" &&
        sampleRef.current.index_used !== (foundSample.index ?? 0));

    if (!needFetch) {
      datasetKeyRef.current = foundDsKey;
    } else {
      const url =
        foundSample.mode === "index"
          ? `${API_BASE}/datasets/${encodeURIComponent(
              foundDsKey
            )}/sample?mode=index&index=${foundSample.index}`
          : `${API_BASE}/datasets/${encodeURIComponent(
              foundDsKey
            )}/sample?mode=random`;

      const sample = await fetchJSON<SampleResp>(url);
      datasetKeyRef.current = foundDsKey;
      sampleRef.current = sample;
    }

    if (sampleRef.current) {
      // 🔧 Fix: don't overwrite the processed preview in pipeline stages
      // once a preprocessing chain exists. Let the preview logic own currentSrc.
      const hasPipelineBlocks = findFirstPipelineTop(ws) !== null;
      if (stage.type !== "pipeline" || !hasPipelineBlocks) {
        setCurrentSrc(sampleRef.current.image_data_url);
      }
    }

    // Build TARGET (pipeline stages only) with corrected ops
    if (stage.type === "pipeline" && sampleRef.current) {
      const targetOps = buildTargetOpsForStage(stage);
      if (targetOps && datasetKeyRef.current) {
        try {
          const tgt = await fetchJSON<ApplyResp>(`${API_BASE}/preprocess/apply`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              dataset_key: datasetKeyRef.current,
              path: sampleRef.current.path,
              ops: targetOps,
            }),
          });
          setTargetSrc(tgt.after_data_url);
        } catch {
          // ignore target errors so the main pipeline still works
        }
      }
    }
  }

  /* ---------- Instant dataset feedback (info, counts, dist, sample, split) ---------- */
  async function instantDatasetFeedback(ws: WorkspaceSvg) {
    const chains = getTopChains(ws);
    const dsChain =
      chains.find((ch) => hasType(ch, "dataset.select")) || null;

    // dataset key from that chain
    if (dsChain) {
      const dsBlock = dsChain.find((b) => b.type === "dataset.select");
      datasetKeyRef.current = (dsBlock?.getFieldValue("DATASET") as string) || null;
    } else {
      datasetKeyRef.current = null;
    }

    const infoInChain = !!(
      dsChain && isAfter(dsChain, "dataset.select", "dataset.info")
    );
    const countsInChain = !!(
      dsChain && isAfter(dsChain, "dataset.select", "dataset.class_counts")
    );
    const distInChain = !!(
      dsChain &&
      isAfter(dsChain, "dataset.select", "dataset.class_distribution_preview")
    );
    const sampleInChain = !!(
      dsChain && isAfter(dsChain, "dataset.select", "dataset.sample_image")
    );
    const splitInChain = !!(
      dsChain && isAfter(dsChain, "dataset.select", "image.channels_split")
    );

    let sampleConf: { mode: "random" | "index"; index?: number } | null = null;
    if (sampleInChain && dsChain) {
      const smp = dsChain.find((b) => b.type === "dataset.sample_image");
      if (smp) {
        const mode = (smp.getFieldValue("MODE") as "random" | "index") || "random";
        const raw = smp.getFieldValue("INDEX");
        const idx =
          typeof raw === "number"
            ? raw
            : parseInt(String(raw || 0), 10) || 0;
        sampleConf = mode === "index" ? { mode, index: idx } : { mode };
      }
    }

    const sig = JSON.stringify({
      ds: datasetKeyRef.current ?? null,
      infoInChain,
      countsInChain,
      distInChain,
      sampleInChain,
      splitInChain,
      sample: sampleConf || null,
    });

    if (sig === datasetSigRef.current) return;
    datasetSigRef.current = sig;
    const myToken = ++datasetTokenRef.current;

    try {
      const newLogs: LogItem[] = [];

      if (datasetKeyRef.current) {
        // dataset info
        if (infoInChain) {
          dsInfoRef.current = await fetchJSON<DatasetInfo>(
            `${API_BASE}/datasets/${encodeURIComponent(
              datasetKeyRef.current
            )}/info`
          );
          newLogs.push({
            kind: "card",
            title: "Dataset Info",
            lines: [
              `Name: ${dsInfoRef.current.name}`,
              `Classes: ${dsInfoRef.current.classes.join(", ") || "(none)"}`,
            ],
          });
        }

        // class counts
        if (countsInChain) {
          if (!dsInfoRef.current) {
            dsInfoRef.current = await fetchJSON<DatasetInfo>(
              `${API_BASE}/datasets/${encodeURIComponent(
                datasetKeyRef.current
              )}/info`
            );
          }
          const lines = Object.entries(dsInfoRef.current.approx_count || {}).map(
            ([c, n]) => `${c}: ${n}`
          );
          newLogs.push({
            kind: "card",
            title: "Class Counts",
            lines: lines.length ? lines : ["(no images)"],
          });
        }

        // distribution chart
        if (distInChain) {
          if (!dsInfoRef.current) {
            dsInfoRef.current = await fetchJSON<DatasetInfo>(
              `${API_BASE}/datasets/${encodeURIComponent(
                datasetKeyRef.current
              )}/info`
            );
          }
          const total =
            Object.values(dsInfoRef.current.approx_count || {}).reduce(
              (a, c) => a + c,
              0
            ) || 1;
          const chart = Object.entries(dsInfoRef.current.approx_count || {}).map(
            ([label, count]) => ({
              label,
              percent: (count / total) * 100,
            })
          );
          newLogs.push({
            kind: "chart",
            title: "Class Distribution (%)",
            data: chart,
          });
        }
      }

      // sample + split (keep sample pinned: only refetch when dataset or index actually change)
      if (datasetKeyRef.current && sampleConf && sampleInChain) {
        const needsFetch =
          !sampleRef.current ||
          sampleRef.current.dataset_key !== datasetKeyRef.current ||
          (sampleConf.mode === "index" &&
            sampleRef.current.index_used !== (sampleConf.index ?? 0));

        if (needsFetch) {
          const url =
            sampleConf.mode === "index"
              ? `${API_BASE}/datasets/${encodeURIComponent(
                  datasetKeyRef.current
                )}/sample?mode=index&index=${sampleConf.index}`
              : `${API_BASE}/datasets/${encodeURIComponent(
                  datasetKeyRef.current
                )}/sample?mode=random`;

          sampleRef.current = await fetchJSON<SampleResp>(url);
          setCurrentSrc(sampleRef.current.image_data_url);
        }

        if (sampleRef.current) {
          newLogs.push({
            kind: "image",
            src: sampleRef.current.image_data_url,
            caption: `Sample — label: ${sampleRef.current.label}`,
          });

          if (splitInChain) {
            const split = await fetchJSON<SplitResp>(
              `${API_BASE}/datasets/${encodeURIComponent(
                datasetKeyRef.current
              )}/split_channels?path=${encodeURIComponent(sampleRef.current.path)}`
            );
            newLogs.push({
              kind: "images",
              items: [
                { src: split.r_data_url, caption: "Red channel" },
                { src: split.g_data_url, caption: "Green channel" },
                { src: split.b_data_url, caption: "Blue channel" },
              ],
            });
          }
        }
      }

      if (myToken === datasetTokenRef.current) {
        datasetLogsRef.current = newLogs;
        setLogs([...datasetLogsRef.current, ...pipelineLogsRef.current]);
      }
    } catch {
      // ignore transient errors
    }
  }

  /* ---------- Preprocessing preview (pipeline stages only) ---------- */
  async function previewPipelineDebounced() {
    const ws = workspaceRef.current;
    if (!ws || !stage || stage.type !== "pipeline") return;

    if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
    previewTimerRef.current = setTimeout(async () => {
      const token = ++genTokenRef.current;

      await ensureSample(ws);
      if (!sampleRef.current || !datasetKeyRef.current) return;

      const top = findFirstPipelineTop(ws);
      if (!top) {
        // no preprocessing yet, just keep dataset logs
        pipelineLogsRef.current = [];
        setLogs([...datasetLogsRef.current]);
        return;
      }

      const ops = blocksToOps(top);
      const ctxSig = JSON.stringify({
        ds: datasetKeyRef.current,
        samplePath: sampleRef.current.path,
        ops,
      });
      if (ctxSig === lastCtxSigRef.current) return;
      lastCtxSigRef.current = ctxSig;

      try {
        const resp = await fetchJSON<ApplyResp>(`${API_BASE}/preprocess/apply`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            dataset_key: datasetKeyRef.current,
            path: sampleRef.current.path,
            ops,
          }),
        });

        if (token === genTokenRef.current) {
          setCurrentSrc(resp.after_data_url);
          const [h, w, c] = resp.after_shape;

          pipelineLogsRef.current = [
            {
              kind: "image",
              src: resp.after_data_url,
              caption: `Preprocessed sample — ${w}×${h}`,
            },
          ];
          setLogs([...datasetLogsRef.current, ...pipelineLogsRef.current]);
        }
      } catch {
        // ignore rapid-edit errors
      }
    }, 350);
  }

  /* ---------- Checklist (tri-state) ---------- */

  function computeChecklist(ws: WorkspaceSvg, s: StageConfig): StageChecklistItem[] {
    const items: StageChecklistItem[] = [];

    if (s.type === "pipeline") {
      const topPipeline = findFirstPipelineTop(ws);
      const connectedOrder = topPipeline ? walkConnectedChainFrom(topPipeline) : [];

      const expected = s.expectedOrder || [];
      const present = new Map<string, boolean>();
      expected.forEach((t) => present.set(t, connectedOrder.includes(t)));

      const orderOK = new Map<string, boolean>();
      if (expected.length > 0) {
        let pos = -1;
        for (const t of expected) {
          const i = connectedOrder.indexOf(t);
          const ok = i !== -1 && i > pos;
          orderOK.set(t, ok);
          if (ok) pos = i;
        }
      }

      (s.requiredBlocks || []).forEach((t) => {
        const inChain = !!present.get(t);
        const okOrder = !!orderOK.get(t);

        let paramOK = true;
        if (inChain && s.targetOps && topPipeline) {
          const spec = s.targetOps.find((o) => "m2." + o.type === t);
          const blk = findBlockByTypeInChain(topPipeline, t);
          if (spec && blk) paramOK = !paramMismatch(blk, spec);
        }

        let state: Tri = "missing";
        if (inChain) {
          if (!okOrder || !paramOK) state = "wrong_place";
          else state = "ok";
        }

        items.push({
          key: t,
          label: t.replace("m2.", "").replaceAll("_", " "),
          state,
        });
      });
    } else {
      // Loop + export stage
      const allBlocks = ws.getAllBlocks(false) as BlocklyBlock[];
      const loopBlock = allBlocks.find((b) => b.type === "m2.loop_dataset") || null;

      const loopInner = loopBlock?.getInputTargetBlock("DO") || null;
      const innerOrder = loopInner ? walkConnectedChainFrom(loopInner) : [];

      // Explicit checklist item for the loop itself
      const loopState: Tri = loopBlock ? "ok" : "missing";
      items.push({
        key: "m2.loop_dataset",
        label: "loop over dataset",
        state: loopState,
      });

      const required = s.requiredBlocksWithinLoop || [];
      const expected = s.expectedOrderWithinLoop || required;

      const present = new Map<string, boolean>();
      required.forEach((bt) => present.set(bt, innerOrder.includes(bt)));

      const orderOK = new Map<string, boolean>();
      if (expected.length > 0) {
        let pos = -1;
        for (const t of expected) {
          const i = innerOrder.indexOf(t);
          const ok = i !== -1 && i > pos;
          orderOK.set(t, ok);
          if (ok) pos = i;
        }
      }

      // Required blocks inside the loop body, including param checks (like 150×150)
      required.forEach((t) => {
        const inLoop = !!present.get(t);
        const okOrder = !!orderOK.get(t);

        let paramOK = true;
        if (inLoop && s.targetOps && loopInner) {
          const spec = s.targetOps.find((o) => "m2." + o.type === t);
          const blk = findBlockByTypeInChain(loopInner, t);
          if (spec && blk) paramOK = !paramMismatch(blk, spec);
        }

        let state: Tri = "missing";
        if (inLoop) {
          if (!okOrder || !paramOK) state = "wrong_place";
          else state = "ok";
        }

        items.push({
          key: t,
          label: `${t.replace("m2.", "").replaceAll("_", " ")} (inside loop)`,
          state,
        });
      });

      let exportState: Tri = "missing";
      if (loopBlock) {
        let cur: BlocklyBlock | null = loopBlock.getNextBlock();
        while (cur && cur.type !== "m2.export_dataset") cur = cur.getNextBlock();
        if (cur) exportState = "ok";
      }
      if (s.requireExportAfterLoop) {
        items.push({
          key: "m2.export_dataset",
          label: "export dataset (after loop)",
          state: exportState,
        });
      }
    }

    return items;
  }

  /* ---------- Param / value inspection for extra Baymax hints ---------- */

  function getParamHints(s: StageConfig) {
    const ws = workspaceRef.current;
    const hints = {
      extremeBC: false,
      extremeBlurSharp: false,
      resizePadAlmost150: false,
      normalizeModeNot01: false,
    };
    if (!ws) return hints;

    const stageKey = String(s.id);
    const allBlocks = ws.getAllBlocks(false) as BlocklyBlock[];

    // Stage 2: gently warn about very strong edits
    if (stageKey === "1" || stageKey === "2" || stageKey === "3" || stageKey === "challenge-preprocess") {
      for (const b of allBlocks) {
        if (b.type === "m2.brightness" || b.type === "m2.contrast") {
          const amount =
            b.type === "m2.brightness"
              ? Number(b.getFieldValue("B") || 0)
              : Number(b.getFieldValue("C") || 0);
          if (Math.abs(amount) >= 40) {
            hints.extremeBC = true;
          }
        }
        if (b.type === "m2.blur" || b.type === "m2.sharpen") {
          const amount =
            b.type === "m2.blur"
              ? Number(b.getFieldValue("BLUR") || 0)
              : Number(b.getFieldValue("SHARP") || 0);
          if (amount >= 4) {
            hints.extremeBlurSharp = true;
          }
        }
      }
    }

    // Stages 3 & 4: resize + pad present but not exactly 150×150 (pipeline)
    if (stageKey === "2" || stageKey === "challenge-preprocess") {
      const top = findFirstPipelineTop(ws);
      if (top) {
        const resizeBlock = findBlockByTypeInChain(top, "m2.resize");
        const padBlock = findBlockByTypeInChain(top, "m2.pad");

        if (resizeBlock && padBlock) {
          const mode = resizeBlock.getFieldValue("MODE");
          const rw = Number(resizeBlock.getFieldValue("W") || 0);
          const rh = Number(resizeBlock.getFieldValue("H") || 0);
          const pw = Number(padBlock.getFieldValue("W") || 0);
          const ph = Number(padBlock.getFieldValue("H") || 0);
          if (
            mode === "size" &&
            (rw !== 150 || rh !== 150 || pw !== 150 || ph !== 150)
          ) {
            hints.resizePadAlmost150 = true;
          }
        }

        if (stageKey === "2" || stageKey === "challenge-preprocess") {
          const normBlock = findBlockByTypeInChain(top, "m2.normalize");
          if (normBlock) {
            const mode = (normBlock.getFieldValue("MODE") || "").toString();
            // Allow a few possible spellings of "0-1"
            const is01 =
              mode === "0-1" ||
              mode === "0_1" ||
              mode === "zero_one" ||
              mode === "ZERO_ONE";
            if (!is01 && mode !== "") {
              hints.normalizeModeNot01 = true;
            }
          }
        }
      }
    }

    // Stage 5: resize + pad in loop body but not exactly 150×150
    if (stageKey === "3") {
      const loopBlock =
        allBlocks.find((b) => b.type === "m2.loop_dataset") || null;
      const loopInner = loopBlock?.getInputTargetBlock("DO") || null;
      if (loopInner) {
        const resizeBlock = findBlockByTypeInChain(loopInner, "m2.resize");
        const padBlock = findBlockByTypeInChain(loopInner, "m2.pad");
        if (resizeBlock && padBlock) {
          const mode = resizeBlock.getFieldValue("MODE");
          const rw = Number(resizeBlock.getFieldValue("W") || 0);
          const rh = Number(resizeBlock.getFieldValue("H") || 0);
          const pw = Number(padBlock.getFieldValue("W") || 0);
          const ph = Number(padBlock.getFieldValue("H") || 0);
          if (
            mode === "size" &&
            (rw !== 150 || rh !== 150 || pw !== 150 || ph !== 150)
          ) {
            hints.resizePadAlmost150 = true;
          }
        }
      }
    }

    return hints;
  }

  /* ---------- Baymax driven by checklist ---------- */

    // Friendly label for a block type (used in Baymax hints)
  function labelForType(type: string): string {
    if (type === "dataset.select") return "use dataset";
    if (type === "dataset.sample_image") return "get sample image";
    if (type === "m2.to_grayscale") return "convert to grayscale";
    if (type === "m2.brightness") return "adjust brightness";
    if (type === "m2.contrast") return "adjust contrast";
    if (type === "m2.blur") return "blur image";
    if (type === "m2.sharpen") return "sharpen image";
    return type.replace("m2.", "").replaceAll("_", " ");
  }

  /**
   * For pipeline stages: walk the user's chain top-to-bottom and compare it
   * with the stage's expectedOrder / requiredBlocks.
   *
   * Returns a sentence like:
   *   “After X, I was expecting Y, but I see Z instead.”
   *
   * Used for the “the next step should be THIS block, not THAT block”
   * behaviour (including Stage 4 with normalize).
   */
  function pipelineNextStepHint(
    s: StageConfig,
    _items: StageChecklistItem[]
  ): string | null {
    if (s.type !== "pipeline") return null;

    const ws = workspaceRef.current;
    if (!ws) return null;

    const top = findFirstPipelineTop(ws);
    if (!top) return null;

    const chainTypes = walkConnectedChainFrom(top);

    // What the stage *wants*, in order
    const rawExpected =
      (s.expectedOrder && s.expectedOrder.length
        ? s.expectedOrder
        : s.requiredBlocks || []) || [];

    // Only look at the m2.* preprocessing blocks
    const expected = rawExpected.filter((t) => t.startsWith("m2."));
    if (!expected.length) return null;

    const pipelineTypes = chainTypes.filter((t) => t.startsWith("m2."));
    if (!pipelineTypes.length) return null;

    const maxLen = Math.max(expected.length, pipelineTypes.length);

    for (let i = 0; i < maxLen; i++) {
      const expType = expected[i];
      const actType = pipelineTypes[i];

      if (!expType) break; // nothing more expected

      const prevType = i === 0 ? null : expected[i - 1];

      // No block in this slot yet → "you’re missing Y after X"
      if (!actType) {
        const prevLabel = prevType
          ? `"${labelForType(prevType)}"`
          : "the sample image";
        const expLabel = `"${labelForType(expType)}"`;
        return `Look at the step right after ${prevLabel}. Something important is still missing there. Think about which kind of operation should come next before the pipeline can continue cleanly.`;
      }

      // Wrong block in this slot → "this should be Y, not Z"
      if (actType !== expType) {
        const prevLabel = prevType
          ? `"${labelForType(prevType)}"`
          : "the sample image";
        const expLabel = `"${labelForType(expType)}"`;
        const actLabel = `"${labelForType(actType)}"`;
        return `Look at the step after ${prevLabel}. ${actLabel} seems a little early in the pipeline. Ask yourself which kind of step should come before it.`;
      }
    }

    // Order matches our simple check, nothing specific to say
    return null;
  }


  /* ---------- Baymax driven by checklist ---------- */
function updateBaymaxFromChecklist(
  s: StageConfig,
  items: StageChecklistItem[],
  _prevItems?: StageChecklistItem[]
) {
  const done = items.filter((i) => i.state === "ok").length;
  const missing = items.filter((i) => i.state === "missing");
  const wrong = items.filter((i) => i.state === "wrong_place");

  const stageKey = String(s.id);
  const hints = getParamHints(s);

  const loopItem = items.find((i) => i.key === "m2.loop_dataset");
  const exportItem = items.find((i) => i.key === "m2.export_dataset");

  // Nothing to inspect yet
  if (items.length === 0) {
    const lines = [
      "Build one straight chain under the sample image block.",
      "Start with the sample image, then place this stage's blocks underneath it in one line.",
      "Keep everything in one top-to-bottom chain for this stage.",
    ];
    setBaymaxState(pickLine(lines, stageKey + "-empty"), "neutral", false);
    return;
  }

  /* ---------- Wrong-place blocks ---------- */
  if (wrong.length > 0) {
    // For pipeline stages 1–4, we want the top-to-bottom
    // "after this block should be THAT block" style hints.
    if (s.type === "pipeline" && ["1", "2", "challenge-preprocess"].includes(stageKey)) {
      // Special param hints first: 150×150 and normalize-mode for 3 & 4
      if (
        (stageKey === "2" || stageKey === "challenge-preprocess") &&
        missing.length === 0 &&
        hints.resizePadAlmost150
      ) {
        if (stageKey === "2" || stageKey === "challenge-preprocess") {
          const lines = [
            "Your frame still does not match the target yet. Compare the output size with the goal before worrying about later steps.",
            "The structure is close, but the frame size is still off. Recheck the size values against the target.",
            "The position of those blocks looks fine. The next clue is in their size settings.",
          ];
          setBaymaxState(
            pickLine(lines, stageKey + "-wrong-params-150-stage4"),
            "warning",
            true
          );
          return;
        }

        // Stage 3
        const lines = [
          "Resize and pad are both present. The remaining clue is in their settings.",
          "You are close. Compare the frame your pipeline produces with the target frame.",
          "The structure is correct. The remaining difference is in the frame dimensions.",
        ];
        setBaymaxState(
          pickLine(lines, stageKey + "-wrong-params-150"),
          "warning",
          true
        );
        return;
      }

      if ((stageKey === "2" || stageKey === "challenge-preprocess") && missing.length === 0 && hints.normalizeModeNot01) {
        const lines = [
          "The normalize block is present, but its setting does not match this stage’s goal.",
          "Look closely at the normalize options. One mode matches this stage better than the others.",
          "The placement is fine. The remaining issue is the normalize mode.",
        ];
        setBaymaxState(
          pickLine(lines, stageKey + "-wrong-normalize-mode"),
          "warning",
          true
        );
        return;
      }

      // Now do the "after this block, that block should be here" logic.
      const seqLine = pipelineNextStepHint(s, items);
      if (seqLine) {
        setBaymaxState(seqLine, "warning", true);
        return;
      }
      // If we somehow can't compute a sequence hint, fall through
      // to the generic wrong-place messages below.
    }

    // 🔹 NEW: Stage 5 – loop body has resize/pad but not 150×150
    if (
      s.type === "loop_export" &&
      stageKey === "3" &&
      missing.length === 0 &&
      hints.resizePadAlmost150
    ) {
      const lines = [
        "Inside the loop, compare your frame size with the target again.",
        "The loop structure is good, but the image size coming out of it still does not match the goal.",
        "Your next clue is in the size values inside the loop.",
      ];
      setBaymaxState(
        pickLine(lines, stageKey + "-wrong-params-150-loop"),
        "warning",
        true
      );
      return;
    }

    // Loop/export stage (Stage 5) or generic fallback
    const lines =
      s.type === "loop_export"
        ? [
            loopItem?.state === "wrong_place" && !exportItem
              ? "The loop is there, but the other blocks are misplaced. Keep the preprocessing blocks inside the loop and put export after the loop."
              : "Some blocks are in the wrong place. Keep preprocessing inside the loop and put export after the loop.",
            "Move all preprocessing blocks inside the loop. Put export as the last block after the loop.",
            "The correct order is: loop, preprocessing inside the loop, then export after the loop.",
          ]
        : stageKey === "1"
          ? [
              "The cleanup steps are not in their best order yet. Think about what should happen first when preparing an image for clarity.",
              "Some cleanup steps probably belong earlier, and some later. Compare your chain with the visual goal.",
              "Ask yourself which step changes the image type first, and which ones only refine it afterward.",
            ]
          : [
              "The pipeline is close, but the stages of cleanup, framing, and scaling are not in the best order yet.",
              "You have the right kinds of steps, but think about which ones prepare the image, which ones shape it, and which one should finish the job.",
              "A useful clue: one group of steps improves the image, another sets its frame, and one final step prepares values for the model.",
            ];
    setBaymaxState(
      pickLine(lines, stageKey + "-wrong-" + wrong.length),
      "warning",
      true
    );
    return;
  }

  /* ---------- Missing blocks ---------- */
  if (missing.length > 0) {
    if (s.type === "pipeline" && ["1", "2", "challenge-preprocess"].includes(stageKey)) {
      const seqLine = pipelineNextStepHint(s, items);
      if (seqLine) {
        setBaymaxState(seqLine, "hint", true);
        return;
      }
    }

    if (s.type === "loop_export") {
      // Stage 5 / loop-export style hints
      if (loopItem?.state === "missing") {
        const lines = [
          "Add the loop block first.",
          "This stage needs a loop so the same recipe runs on many images.",
          "You are missing the loop block that repeats the preprocessing steps.",
        ];
        setBaymaxState(
          pickLine(lines, stageKey + "-loop-missing-loop"),
          "hint",
          true
        );
        return;
      }
      if (exportItem?.state === "missing") {
        const lines = [
          "The images can be processed, but where is the step that saves the finished dataset?",
          "The repeated processing is there, but the final output step is still missing.",
          "Think about how the workflow should end once every image has been processed.",
        ];
        setBaymaxState(
          pickLine(lines, stageKey + "-loop-missing-export"),
          "hint",
          true
        );
        return;
      }

      const lines = [
        "Treat the loop body like a miniature version of the preprocessing recipe you built earlier.",
        "The loop exists, but it still does not contain the full recipe you built earlier.",
        "Think back to the earlier stages, then ask how that full recipe should repeat and how the final result should be saved.",
      ];
      setBaymaxState(
        pickLine(lines, stageKey + "-loop-missing-" + missing.length),
        "hint",
        true
      );
      return;
    }

    if (stageKey === "1") {
      const lines = [
        "What should happen to the image type before the cleanup adjustments begin?",
        "One early step is missing that changes how the image is represented before refinement.",
        "Think about whether color is supposed to stay, or whether this stage is focusing only on structure and intensity.",
      ];
      setBaymaxState(
        pickLine(lines, stageKey + "-missing-" + missing.length),
        "hint",
        true
      );
    } else if (stageKey === "2") {
      const lines = [
        "After the cleanup part, there are still a few training-ready steps missing.",
        "Ask yourself what has to happen after cleanup so every image ends up in a consistent form for the model.",
        "The image is not fully training-ready yet. Think about shape consistency and value scaling.",
      ];
      setBaymaxState(
        pickLine(lines, stageKey + "-missing-" + missing.length),
        "hint",
        true
      );
    } else if (stageKey === "challenge-preprocess") {
      const lines = [
        "The chain is almost complete, but one final preparation step usually comes after framing the image.",
        "Something is still missing at the very end of the preprocessing chain.",
        "Think about which operation usually comes last once the image size and frame are already settled.",
      ];
      setBaymaxState(
        pickLine(lines, stageKey + "-missing-" + missing.length),
        "hint",
        true
      );
    } else if (stageKey === "3") {
      const lines = [
        "This stage should feel like your earlier preprocessing recipe repeated at dataset scale.",
        "Think about which part should repeat for every image and which part should happen once at the end.",
        "A good mental model here is: repeat the recipe, then save the finished collection.",
      ];
      setBaymaxState(
        pickLine(lines, stageKey + "-missing-" + missing.length),
        "hint",
        true
      );
    } else if (stageKey === "bonus") {
      const lines = [
        "This bonus stage is about highlighting outlines rather than full appearance.",
        "Ask yourself which kind of operation reveals boundaries and strong contours.",
        "Think about what would make the object boundaries stand out most clearly.",
      ];
      setBaymaxState(
        pickLine(lines, stageKey + "-missing-" + missing.length),
        "hint",
        true
      );
    } else {
      const lines = [
        "Some required blocks are still missing. Add the highlighted blocks from the toolbox.",
        "Your chain has started, but at least one important block is missing.",
        "Use the highlighted toolbox blocks and the target image to find the missing step.",
      ];
      setBaymaxState(
        pickLine(lines, stageKey + "-missing-generic-" + missing.length),
        "hint",
        true
      );
    }
    return;
  }

  /* ---------- All checklist items structurally OK ---------- */
  if (done === items.length && items.length > 0) {
    // Stage 2: gentle nudge about extreme values
    if (stageKey === "2" && (hints.extremeBC || hints.extremeBlurSharp)) {
      const lines = [
        "Your blocks are correct, but the brightness, contrast, blur, or sharpen values are too strong. Try smaller values.",
        "This stage passes, but the image edits are stronger than needed. Reduce them a little.",
        "Good structure. Now soften the brightness, contrast, blur, or sharpen settings.",
      ];
      setBaymaxState(
        pickLine(lines, stageKey + "-done-soften"),
        "hint",
        true
      );
      return;
    }

    if (s.type === "loop_export") {
      const lines = [
        "Your loop and export setup is correct. Submit when you are ready.",
        "Good. The loop runs the preprocessing steps and export saves the new dataset.",
        "This stage is ready. Your loop and export blocks are in the correct places.",
      ];
      setBaymaxState(
        pickLine(lines, stageKey + "-done-loop"),
        "success",
        false
      );
    } else if (stageKey === "3") {
      const lines = [
        "Good. Your images now end in a 150 × 150 frame.",
        "Resize and pad are correct. The result should match the 150 × 150 target.",
        "This stage is ready. Your image size is now 150 × 150.",
      ];
      setBaymaxState(pickLine(lines, stageKey + "-done"), "success", false);
    } else if (stageKey === "4") {
      const lines = [
        "Good. Your normalize block is in the right place and uses 0–1 mode.",
        "This stage is ready. Pixel values now end in the 0–1 range.",
        "Normalization is correct. You can submit now.",
      ];
      setBaymaxState(pickLine(lines, stageKey + "-done"), "success", false);
    } else {
      const lines = [
        "This stage looks correct. Compare your result with the target, then submit.",
        "All required blocks are present and in the right order. You can run it now.",
        "Your chain matches the goal for this stage. Submit when you are ready.",
      ];
      setBaymaxState(pickLine(lines, stageKey + "-done"), "success", false);
    }
    return;
  }

  /* ---------- Fallback “nearly there” ---------- */
  const lines = [
    "You are close. Compare your result with the target and adjust one block at a time.",
    "Almost done. One or two blocks still need to be added or moved.",
    "You are on the right track. Use the target image to decide your next change.",
  ];
  setBaymaxState(
    pickLine(lines, stageKey + "-nearly-" + done),
    "neutral",
    true
  );
}




  /* ---------- Submit & Run ---------- */
  async function run() {
    if (!stage || !workspaceRef.current) return;
    setRunning(true);
    setBaymaxTyping(true);

    try {
      const ws = workspaceRef.current;
      ensureDatasetKey(ws);
      await ensureSample(ws);

      const newLogs: LogItem[] = [];
      let ok = true;
      const lines: string[] = [];

      if (stage.type === "pipeline") {
        const top = findFirstPipelineTop(ws);
        if (!top || !datasetKeyRef.current || !sampleRef.current) {
          ok = false;
          lines.push(
            "• Make sure the dataset, sample, and preprocessing blocks are connected in one chain."
          );
        } else {
          const ops = blocksToOps(top);
          const resp = await fetchJSON<ApplyResp>(`${API_BASE}/preprocess/apply`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              dataset_key: datasetKeyRef.current,
              path: sampleRef.current.path,
              ops,
            }),
          });
          setCurrentSrc(resp.after_data_url);

          const [h, w, c] = resp.after_shape;
          newLogs.push({
            kind: "image",
            src: resp.after_data_url,
            caption: `Preprocessed sample — ${w}×${h}×${c}`,
          });

          const itemsNow = computeChecklist(ws, stage);
          setCheckItems(itemsNow);
          const allOk = itemsNow.every((i) => i.state === "ok");
          ok = ok && allOk;

          if (!allOk) {
            lines.push(
              "• Some preprocessing steps are missing, out of order, or have settings that don’t match this stage’s goal. Compare your output to the target image and follow Neuro's hints. For example, stages that resize and pad want both at 150×150, and Stage 4 wants normalize in the 0–1 mode."
            );
          }
        }
      } else {
        // Loop + export stage
        const allBlocks = ws.getAllBlocks(false) as BlocklyBlock[];
        const loopBlock = allBlocks.find((b) => b.type === "m2.loop_dataset") || null;

        if (!loopBlock) {
          ok = false;
          lines.push("• Add the loop block and put your preprocessing pipeline inside it.");
        } else {
          const inner = loopBlock.getInputTargetBlock("DO");
          const ops = blocksToOps(inner);

          // Export block after loop
          let cur: BlocklyBlock | null = loopBlock.getNextBlock();
          let exportBlock: BlocklyBlock | null = null;
          while (cur) {
            if (cur.type === "m2.export_dataset") {
              exportBlock = cur;
              break;
            }
            cur = cur.getNextBlock();
          }

          const itemsNow = computeChecklist(ws, stage);
          setCheckItems(itemsNow);
          const structureOK = itemsNow.every((i) => i.state === "ok");
          ok = ok && structureOK;

          if (ok && datasetKeyRef.current && exportBlock) {
            const newName = exportBlock.getFieldValue("NAME") || "processed";
            const overwrite = exportBlock.getFieldValue("OVERWRITE") === "TRUE";

            const subsetMode = loopBlock.getFieldValue("SUBSET");
            const N = Number(loopBlock.getFieldValue("N") || 0);
            const shuffle = loopBlock.getFieldValue("SHUFFLE") === "TRUE";

            const resp = await fetchJSON<ExportResp>(
              `${API_BASE}/preprocess/batch_export`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  dataset_key: datasetKeyRef.current,
                  subset: {
                    mode: subsetMode,
                    n: subsetMode === "all" ? null : N,
                    shuffle,
                  },
                  ops,
                  new_dataset_name: newName,
                  overwrite,
                }),
              }
            );

            newLogs.push({
              kind: "card",
              title: "Export Complete",
              lines: [
                `New dataset: ${resp.new_dataset_key}`,
                `Images processed: ${resp.processed}`,
                `Classes: ${resp.classes.join(", ") || "(none)"}`,
              ],
            });
          } else if (!structureOK) {
            ok = false;
            lines.push(
              "• The loop body should contain the full preprocessing recipe (with the same 150×150 frame as earlier stages), and there should be a save step right after the loop."
            );
          } else if (!datasetKeyRef.current) {
            ok = false;
            lines.push("• Add a 'use dataset' block so we know which dataset to loop over.");
          } else if (!exportBlock) {
            ok = false;
            lines.push("• Add a block after the loop that saves the processed dataset.");
          }
        }
      }

      const stageKey = String(stage.id);

      if (ok) {
        setSubmitSuccess(true);

        if (stage.type === "loop_export") {
          setSubmitTitle("Stage Complete - Pipeline on repeat!");
          setSubmitLines([
            "✓ You wrapped the preprocessing steps inside a loop and exported a new dataset. This is exactly how real ML pipelines get their data ready.",
          ]);
        } else if (stageKey === "1") {
          setSubmitTitle("Stage 1 Complete - Seeing in grayscale");
          setSubmitLines([
            "✓ You built a pipeline that reduces the image to light and dark while keeping the structure clear. Great base step for later stages.",
          ]);
        } else if (stageKey === "2") {
          setSubmitTitle("Stage 2 Complete - Clean up the signal");
          setSubmitLines([
            "✓ You added gentle lighting and detail tweaks so images are clearer without being over-edited.",
          ]);
        } else if (stageKey === "3") {
          setSubmitTitle("Stage 3 Complete - Frame locked in");
          setSubmitLines([
            "✓ Your pipeline now shapes images into a consistent square space without weird stretching.",
          ]);
        } else if (stageKey === "4") {
          setSubmitTitle("Stage 4 Complete - Numbers under control");
          setSubmitLines([
            "✓ You normalized pixel values into a stable range, which helps training behave nicely later.",
          ]);
        } else if (stageKey === "bonus") {
          setSubmitTitle("Bonus Stage Complete - Edge detective");
          setSubmitLines([
            "✓ You used an edge-focused pipeline to highlight outlines and structure. This is a powerful optional trick for shape-heavy tasks.",
          ]);
        } else {
          setSubmitTitle("Stage Complete!");
          setSubmitLines([
            "✓ All required preprocessing steps are in place for this mission.",
          ]);
        }

        setCanGoNext(true);
        setLogs((prev) => [...prev, ...newLogs]);
        setBaymaxState(
          stage.type === "loop_export"
            ? "That’s a full preprocessing production line right there. Your dataset is officially glow-up ready for training."
            : "Nice, this stage’s pipeline looks solid. When you’re ready, we can hop to the next mission and layer more steps on top.",
          "success",
          false
        );
      } else {
        setSubmitSuccess(false);
        setSubmitTitle("Keep tuning this stage");
        if (lines.length === 0) {
          lines.push(
            "• Some core steps for this stage are still missing or out of order. Check Neuro's hints on the right and tweak your chain."
          );
        }
        setSubmitLines(lines);
        setLogs((prev) => [...prev, ...newLogs]);

        let failLine: string;
        if (stage.type === "loop_export") {
          failLine =
            "You’re close to a full automation pipeline. Make sure the loop body looks like a mini preprocessing chain with the same 150×150 frame as before, and that an export dataset block sits right after the loop to save the results.";
        } else if (stageKey === "3") {
          failLine =
            "You’re not far off. You’re using the right kinds of blocks—now match the exact frame by setting both resize and pad to 150 × 150, then compare your output to the target image.";
        } else if (stageKey === "4") {
          failLine =
            "You’re close. Double-check your resize/pad values (150 × 150) and your normalize block: for this stage, switch its mode to 0–1 so values end up between 0 and 1.";
        } else {
          failLine =
            "You’re not far off. Compare your output with the target image on the right and use my hints to decide whether you need to add a block, change the order, or tweak a parameter.";
        }

        setBaymaxState(failLine, "warning", false);
        setCanGoNext(false);
      }

      setSubmitOpen(true);
    } catch (e: any) {
      setSubmitSuccess(false);
      setCanGoNext(false);
      setSubmitTitle("Error while running");
      setSubmitLines([e?.message || String(e)]);
      setSubmitOpen(true);
      setBaymaxState(
        "Something broke while running the pipeline. Fix any obvious errors and try again.",
        "error",
        false
      );
    } finally {
      setRunning(false);
    }
  }

  /* ---------- Navigation helpers ---------- */
  function goModuleHome() {
    router.push(moduleContext === "module3" ? "/module3" : "/module2");
  }

  function goHome() {
    router.push("/");
  }

  function goNext() {
    if (isModule3PreprocessChallenge) {
      router.push("/module3/2");
    } else if (isBonusStage) {
      router.push("/module2/4");
    } else if (nextStage) {
      router.push(`/module2/${nextStage.id}`);
    } else if (moduleContext === "module3") {
      router.push("/module3");
    } else {
      router.push("/module2");
    }
  }

  /* ---------- Mission counter ---------- */
  const stageProgress = useMemo(() => {
    if (!stage || checkItems.length === 0) return { total: 0, done: 0 };
    const total = checkItems.length;
    const done = checkItems.filter((i) => i.state === "ok").length;
    return { total, done };
  }, [stage, checkItems]);

  /* ---------- UI ---------- */

  if (!stage) return <div className="p-6 text-red-600">Stage not found.</div>;

  return (
    <div className="relative h-screen w-screen overflow-hidden animated-bg">
      <div className="pointer-events-none absolute inset-0 neural-grid opacity-70" />
      <div className="pointer-events-none absolute inset-0 neural-connections opacity-55" />
      <div className="pointer-events-none absolute left-[10%] top-24 h-44 w-44 rounded-full bg-cyan-400/15 blur-3xl" />
      <div className="pointer-events-none absolute right-[12%] top-40 h-52 w-52 rounded-full bg-indigo-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 left-1/3 h-56 w-56 rounded-full bg-fuchsia-500/10 blur-3xl" />

      <header className="fixed top-0 left-0 right-0 z-20 border-b border-cyan-400/15 bg-slate-950/45 backdrop-blur-xl shadow-[0_12px_40px_rgba(2,6,23,0.45)]">
        <div className="max-w-[1400px] mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold text-slate-100">TeamBlock AI</span>
            <span className="text-xs text-slate-400">
              {moduleLabel} · {moduleTrackLabel} · {stage.title}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={goHome}
              className="px-3 py-1.5 rounded-full border border-cyan-400/20 bg-slate-900/70 text-xs font-medium text-slate-200 transition hover:border-cyan-300/40 hover:text-cyan-200"
            >
              Home
            </button>

            <button
              onClick={goModuleHome}
              className="px-3 py-1.5 rounded-full bg-cyan-400 text-xs font-semibold text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.35)] transition hover:bg-cyan-300"
            >
              {moduleShortLabel}
            </button>

            <button
              onClick={() => {
                if (!running) run();
              }}
              disabled={running}
              className={`relative px-4 py-1.5 rounded-full text-sm font-semibold text-slate-950 shadow-md transition
                ${
                  running
                    ? "bg-emerald-400/70 cursor-not-allowed"
                    : "bg-emerald-400 hover:bg-emerald-300 hover:shadow-[0_0_18px_rgba(16,185,129,0.75)]"
                }`}
            >
              <span className="relative z-10">
                {running ? "Submitting…" : "Submit & Run"}
              </span>
              {!running && (
                <span className="absolute inset-0 rounded-full bg-emerald-400/50 blur-sm opacity-0 hover:opacity-100 transition" />
              )}
            </button>

            <button
              onClick={goNext}
              disabled={!canGoNext}
              className={`px-4 py-1.5 rounded-full border text-sm font-medium transition
                ${
                  canGoNext
                    ? "border-cyan-400/30 bg-slate-900/80 text-cyan-300 hover:border-cyan-300/50 hover:text-cyan-200"
                    : "border-slate-800 bg-slate-900/70 text-slate-500 cursor-not-allowed"
                }`}
              title={
                canGoNext
                  ? nextTitle
                  : "Complete this stage to unlock the next one"
              }
            >
              {nextButtonLabel}
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10 pt-20 h-full">
        <div
          className="max-w-[1400px] mx-auto px-4 h-[calc(100vh-5rem)] grid gap-4"
          style={{ gridTemplateColumns: `minmax(0, 1.9fr) minmax(0, 1.2fr)` }}
        >
          <div className="h-full min-h-0 rounded-3xl border border-cyan-400/15 bg-[linear-gradient(180deg,rgba(15,23,42,0.86)_0%,rgba(10,18,36,0.92)_100%)] shadow-[0_22px_60px_rgba(2,6,23,0.45)] overflow-hidden">
            <div ref={blocklyDivRef} className="w-full h-full min-h-0" />
          </div>

          <div className="h-full min-h-0 rounded-3xl border border-cyan-400/15 bg-[linear-gradient(180deg,rgba(15,23,42,0.88)_0%,rgba(9,15,30,0.95)_100%)] shadow-[0_18px_45px_rgba(2,6,23,0.4)] flex flex-col">
            <div className="flex flex-col min-h-0 px-4 py-4 gap-4">
              <div className="flex items-center justify-between mb-1">
                <div
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm transition-colors
                  ${
                    stageProgress.done >= stageProgress.total && stageProgress.total > 0
                      ? "bg-emerald-400/12 border-emerald-400/30 text-emerald-300"
                      : "bg-amber-400/10 border-amber-400/30 text-amber-300"
                  }`}
                >
                  <span>Stage blocks:</span>
                  <span>
                    {stageProgress.done} / {stageProgress.total}
                  </span>
                </div>

                <button
                  aria-label="Stage help"
                  onClick={() => {
                    if (stage?.help) {
                      setInfoTitle(stage.help.title);
                      setInfoText(stage.help.text);
                      setInfoOpen(true);
                    }
                  }}
                  className="h-8 w-8 rounded-full flex items-center justify-center border border-cyan-400/15 text-sm text-slate-200 bg-slate-900/80 hover:border-cyan-300/40 hover:text-cyan-200 transition"
                  title="What does this stage teach?"
                >
                  ?
                </button>
              </div>

              {/* Baymax helper */}
              <div
                className={`shrink-0 transition-transform ${
                  baymaxBump ? "vb-baymax-bump" : ""
                }`}
              >
                <BaymaxPanel
                  line={baymax}
                  mood={baymaxMood}
                  typing={baymaxTyping}
                  dark={true}
                />
              </div>

              {stage.type === "pipeline" && (
                <TargetPanel
                  targetSrc={targetSrc}
                  currentSrc={currentSrc}
                  dark={true}
                />
              )}

              <div className="flex-1 min-h-0">
                <OutputPanel logs={logs} onClear={() => setLogs([])} dark={true} />
              </div>

              <div className="hidden">
                <MissionChecklistStage items={checkItems} dark={true} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info modal */}
      <InfoModal
        open={infoOpen}
        title={infoTitle}
        text={infoText}
        dark={true}
        onClose={() => setInfoOpen(false)}
      />

      {/* Submission modal */}
      <SubmissionModal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        dark={true}
        title={submitTitle}
        lines={submitLines}
        success={submitSuccess}
      />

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
