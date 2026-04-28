export type Tri = "ok" | "wrong_place" | "missing";

export type OpSpec =
  | { type: "to_grayscale" }
  | {
      type: "resize";
      mode?: "size" | "fit";
      w?: number;
      h?: number;
      maxside?: number;
      keep?: "TRUE" | "FALSE";
    }
  | { type: "pad"; w: number; h: number; mode?: "constant" | "edge" | "reflect" }
  | { type: "brightness"; b?: number }
  | { type: "contrast"; c?: number }
  | { type: "blur"; blur?: number }
  | { type: "sharpen"; sharp?: number }
  | { type: "brightness_contrast"; b?: number; c?: number }
  | { type: "blur_sharpen"; blur?: number; sharp?: number }
  | { type: "normalize"; mode?: "zero_one" | "minus_one_one" | "zscore" }
  | {
      type: "edges";
      method?: "canny" | "sobel" | "laplacian" | "prewitt";
      threshold?: number;
      overlay?: boolean;
    };

export type StageConfig =
  | {
      id: number | string;
      title: string;
      type: "pipeline";
      intro: string[];
      help: { title: string; text: string };
      requiredBlocks: string[];
      expectedOrder?: string[];
      targetOps?: OpSpec[];
    }
  | {
      id: number | string;
      title: string;
      type: "loop_export";
      intro: string[];
      help: { title: string; text: string };
      requiredBlocksWithinLoop: string[];
      expectedOrderWithinLoop?: string[];
      requireExportAfterLoop?: boolean;
    };

// ---------- Stages (new structure) ----------

export const module2Stages: StageConfig[] = [
  // STAGE 1 – Combined grayscale + clarity cleanup
  {
    id: 1,
    title: "Stage 1: Grayscale, Brightness, Contrast, Blur & Sharpen",
    type: "pipeline",
    intro: [
      "Convert the image to grayscale to focus on structure instead of color.",
      "Then improve visibility with brightness, contrast, blur, and sharpen adjustments in the same stage.",
    ],
    help: {
      title: "Why combine grayscale with clarity cleanup?",
      text: `
    In many image tasks, the model does not need color first. It needs a clean, readable version of the object.

    • Grayscale removes color so the model can focus on shape, outline, and texture.
    • Brightness and contrast make important regions easier to see.
    • Blur can gently reduce noise.
    • Sharpen can make edges and structure stand out more clearly.

    Think of this stage as first turning the picture into a clean sketch, then adjusting that sketch so the details are easier to read.
    `.trim(),
    },
    requiredBlocks: [
      "m2.to_grayscale",
      "m2.brightness",
      "m2.contrast",
      "m2.blur",
      "m2.sharpen",
    ],
    expectedOrder: [
      "m2.to_grayscale",
      "m2.brightness",
      "m2.contrast",
      "m2.blur",
      "m2.sharpen",
    ],
    targetOps: [
      { type: "to_grayscale" },
      { type: "brightness", b: 10 },
      { type: "contrast", c: 10 },
      { type: "blur", blur: 0 },
      { type: "sharpen", sharp: 1.0 },
    ],
  },

  // STAGE 2 – Resize, Pad, and Normalize
  {
    id: 2,
    title: "Stage 2: Resize, Pad, and Normalize",
    type: "pipeline",
    intro: [
      "Resize images so they share a consistent size while keeping aspect ratio.",
      "Then pad them into a clean 150×150 square and normalize pixel values for stable training.",
    ],
    help: {
      title: "Why resize, pad, and normalize together?",
      text: `
    Neural networks expect every image to be the same size, but real datasets come in all shapes:
    wide, tall, small, big, or anything in between.

    • Resize: shrinks or expands the image so its biggest side fits the target size.
      (We keep the original shape so things don’t look stretched or squished.)
    • Pad: adds blank space around the image so it becomes a perfect square like 150×150.
    • Normalize: rescales pixel values into a smaller, stable range so training behaves more smoothly.

    Imagine placing many different photos into identical picture frames, then adjusting the measurement scale so every frame is interpreted consistently.
    `.trim(),
    },
    // Build on Stage 1, then add resize + pad + normalize
    requiredBlocks: [
      "m2.to_grayscale",
      "m2.brightness",
      "m2.contrast",
      "m2.blur",
      "m2.sharpen",
      "m2.resize",
      "m2.pad",
      "m2.normalize",
    ],
    expectedOrder: [
      "m2.to_grayscale",
      "m2.brightness",
      "m2.contrast",
      "m2.blur",
      "m2.sharpen",
      "m2.resize",
      "m2.pad",
      "m2.normalize",
    ],
    targetOps: [
      { type: "to_grayscale" },
      { type: "brightness", b: 10 },
      { type: "contrast", c: 10 },
      { type: "blur", blur: 0 },
      { type: "sharpen", sharp: 1.0 },
      // then resize towards 150 while keeping aspect ratio
      { type: "resize", mode: "size", w: 150, h: 256, keep: "TRUE" },
      // and pad to exactly 150×150
      { type: "pad", w: 150, h: 150, mode: "constant" },
      { type: "normalize", mode: "zero_one" },
    ],
  },

  // STAGE 3 – Loop & Export
  {
    id: 3,
    title: "Stage 3: Loop & Export",
    type: "loop_export",
    intro: [
      "Put your whole preprocessing pipeline inside the loop block.",
      "Then export a new processed dataset that you can use in later modules.",
    ],
    help: {
      title: "Why Use a Loop and Export the Dataset?",
      text: `
    So far, you tested your pipeline on a single sample image. In real projects, you need to apply the same steps to *every* image.

    • The loop runs your processing pipeline on one image at a time.
    • It repeats until all images in the dataset are processed.
    • The export block saves these cleaned images as a brand-new dataset.

    Think of it like applying the same photo filter to an entire album automatically,
    then saving the whole improved collection for training later.
    `.trim(),
    },
    requiredBlocksWithinLoop: [
      "m2.to_grayscale",
      "m2.brightness",
      "m2.contrast",
      "m2.blur",
      "m2.sharpen",
      "m2.resize",
      "m2.pad",
      "m2.normalize",
    ],
    expectedOrderWithinLoop: [
      "m2.to_grayscale",
      "m2.brightness",
      "m2.contrast",
      "m2.blur",
      "m2.sharpen",
      "m2.resize",
      "m2.pad",
      "m2.normalize",
    ],
    requireExportAfterLoop: true,
    targetOps: [
  { type: "resize", mode: "size", w: 150, h: 150 },
  { type: "pad", w: 150, h: 150, mode: "constant", r: 0, g: 0, b: 0 }
]
  },

  // BONUS – Edge Detection (unchanged)
  {
    id: "bonus",
    title: "Bonus: Edge Detection",
    type: "pipeline",
    intro: [
      "Try an edge detector (like Canny) to highlight outlines.",
      "This is useful for shape-heavy tasks, but not required for every dataset.",
    ],
    help: {
      title: "When Should You Use Edge Detection?",
      text: `
    Edge detection highlights where brightness changes sharply, usually object outlines or strong textures.

    It’s useful when:
    • Shape matters more than color (like signs, symbols, tools).
    • You want the model to pay attention to boundaries.

    But for natural photos (animals, landscapes, people), edges can remove too much information.
    So think of edge detection as a special tool, not a default step, in your image toolbox.
    `.trim(),
    },
    requiredBlocks: ["m2.edges"],
    expectedOrder: ["m2.edges"],
    targetOps: [{ type: "edges", method: "canny", threshold: 100, overlay: false }],
  },

  // HIDDEN CHALLENGE – Missing preprocessing step
  {
    id: "challenge-preprocess",
    title: "Challenge: Complete the Missing Preprocessing Step",
    type: "pipeline",
    intro: [
      "This challenge tests whether you can spot the missing step in a nearly complete preprocessing pipeline.",
      "Most of the pipeline is already arranged. Your job is to add the final missing preprocessing block in the correct place.",
    ],
    help: {
      title: "What is missing from this preprocessing pipeline?",
      text: `
    This challenge gives you a preprocessing chain that is almost complete.

    The flow already includes:
    • grayscale
    • brightness
    • contrast
    • blur
    • sharpen
    • resize
    • pad

    One important step is still missing at the end: normalization.

    Your task is to recognize that the image has already been cleaned and framed,
    then add the normalize block after pad so the pipeline becomes training-ready.
    `.trim(),
    },
    requiredBlocks: [
      "m2.to_grayscale",
      "m2.brightness",
      "m2.contrast",
      "m2.blur",
      "m2.sharpen",
      "m2.resize",
      "m2.pad",
      "m2.normalize",
    ],
    expectedOrder: [
      "m2.to_grayscale",
      "m2.brightness",
      "m2.contrast",
      "m2.blur",
      "m2.sharpen",
      "m2.resize",
      "m2.pad",
      "m2.normalize",
    ],
    targetOps: [
      { type: "to_grayscale" },
      { type: "brightness", b: 10 },
      { type: "contrast", c: 10 },
      { type: "blur", blur: 0 },
      { type: "sharpen", sharp: 1.0 },
      { type: "resize", mode: "size", w: 150, h: 256, keep: "TRUE" },
      { type: "pad", w: 150, h: 150, mode: "constant" },
      { type: "normalize", mode: "zero_one" },
    ],
  },
];
