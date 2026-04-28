export type StageType =
  | "split"
  | "model_build"
  | "train"
  | "eval_predict";

export type StageConfig = {
  id: number | string;
  title: string;
  type: StageType;

  // Text shown in the right-side panel (like Module 2)
  intro: string[];
  help: {
    title: string;
    text: string;
  };

  /**
   * Block types that must appear at least once in the main chain for this stage
   * (or in the model / training chain, depending on StageRunner4 logic).
   *
   * These are the *concepts* this stage is teaching.
   */
  requiredBlocks: string[];

  /**
   * Optional recommended order for the required blocks.
   * StageRunner4 can treat this as a soft ordering constraint
   * (like Module 2’s expectedOrder).
   */
  expectedOrder?: string[];

  /**
   * Extra model-specific constraints that StageRunner4 can enforce.
   * For non-model stages these can be ignored.
   */
  minConvLayers?: number;
  minPoolLayers?: number;
  minDenseLayers?: number;

  /**
   * Whether this stage assumes a train/test split already exists,
   * or that a trained model already exists.
   */
  requiresSplit?: boolean;
  requiresTrainedModel?: boolean;
  requiresSavedModel?: boolean;
};

export const module4Stages: StageConfig[] = [
  // ────────────────────────────────────────────────
  // STAGE 1 – Continue the missing layer
  // ────────────────────────────────────────────────
  {
    id: 1,
    title: "Level 1: Continue the Missing Layer",
    type: "model_build",
    intro: [
      "A small neural network has already been started for you, but one important layer is missing.",
      "Your job is to spot the missing step in the architecture, place the correct block in sequence, and finish the short model flow.",
    ],
    help: {
      title: "How do I continue a partial architecture?",
      text: `
    This level is about reading the shape of a neural network and completing what comes next.

    • Convolution layer: looks for patterns like edges and simple shapes.
    • Pooling layer: shrinks the feature maps so the model keeps the important patterns while reducing detail.
    • Dense layer: takes the learned features at the end and helps produce the final decision.

    In this level, the model begins with:
    use dataset → start new model → conv layer → ? → dense layer → model summary

    The missing part is the pooling step. Drag the pooling block into the gap so the architecture flows correctly from feature extraction to decision making.
    `.trim(),
    },
    requiredBlocks: [
      "dataset.select",
      "m4.model_init",
      "m4.layer_conv2d",
      "m4.layer_pool",
      "m4.layer_dense",
      "m4.model_summary",
    ],
    expectedOrder: [
      "dataset.select",
      "m4.model_init",
      "m4.layer_conv2d",
      "m4.layer_pool",
      "m4.layer_dense",
      "m4.model_summary",
    ],
    minConvLayers: 1,
    minPoolLayers: 1,
    minDenseLayers: 1,
    requiresSplit: false,
  },

  // ────────────────────────────────────────────────
  // STAGE 2 – Fix the architecture
  // ────────────────────────────────────────────────
  {
    id: 2,
    title: "Level 2: Fix the Architecture",
    type: "model_build",
    intro: [
      "This time the architecture already contains the needed blocks, but they are arranged in the wrong order.",
      "Your job is to inspect the short network, detect the structural mistake, and rearrange the blocks so the model flow makes sense.",
    ],
    help: {
      title: "How do I repair a broken architecture?",
      text: `
    This level is not about adding a missing block. It is about spotting a wrong sequence and fixing it.

    • Convolution should come before dense, because the model first learns visual features from the image.
    • Pooling should come after convolution, because it shrinks and cleans up the feature maps.
    • Dense layers should come later, after the image features have already been extracted.

    In this level, the short network is intentionally broken:
    use dataset → start new model → dense layer → conv layer → pooling layer → model summary

    Rearrange the blocks into the correct CNN flow:
    use dataset → start new model → conv layer → pooling layer → dense layer → model summary
    `.trim(),
    },
    requiredBlocks: [
      "dataset.select",
      "m4.model_init",
      "m4.layer_conv2d",
      "m4.layer_pool",
      "m4.layer_dense",
      "m4.model_summary",
    ],
    expectedOrder: [
      "dataset.select",
      "m4.model_init",
      "m4.layer_conv2d",
      "m4.layer_pool",
      "m4.layer_dense",
      "m4.model_summary",
    ],
    minConvLayers: 1,
    minPoolLayers: 1,
    minDenseLayers: 1,
    requiresSplit: false,
  },

  // ────────────────────────────────────────────────
  // STAGE 3 – Build the full architecture
  // ────────────────────────────────────────────────
  {
    id: 3,
    title: "Level 3: Build the Full Architecture",
    type: "eval_predict",
    intro: [
      "This final level asks you to build the full neural-network workflow, not just the architecture.",
      "That means creating the split, building a larger CNN, training it, then evaluating it and trying a prediction.",
    ],
    help: {
      title: "What should the full neural-network workflow look like?",
      text: `
    This final level combines the whole story into one pipeline.

    • Split first: separate the dataset into training and testing examples.
    • Convolution layers learn image features such as edges, corners, textures, and shapes.
    • Pooling layers reduce the size of those feature maps so the model focuses on the strongest patterns.
    • Dense layers sit near the end and combine all learned features into a final decision.
    • Training teaches the model by adjusting it over many passes through the training data.
    • Evaluation checks how well the trained model performs on the test data.
    • Prediction lets you inspect what the model says for one sample image.

    In this final level, aim for a full flow such as:
    use dataset → set split ratio → apply split → start new model → conv → pool → conv → pool → dense → dense → model summary → training setup → start training → evaluate on test set → get sample image → predict current sample

    That means this level should include:
    • the split blocks
    • at least 2 convolution layers
    • at least 2 pooling layers
    • at least 2 dense layers
    • training blocks
    • evaluation and prediction blocks

    The idea is to practice the complete pipeline from data preparation all the way to final prediction.
    `.trim(),
    },
    requiredBlocks: [
      "dataset.select",
      "m3.set_split_ratio",
      "m3.apply_split",
      "m4.model_init",
      "m4.layer_conv2d",
      "m4.layer_pool",
      "m4.layer_dense",
      "m4.model_summary",
      "m4.train_hparams",
      "m4.train_start",
      "m4.eval_test",
      "dataset.sample_image",
      "m4.predict_sample",
    ],
    expectedOrder: [
      "dataset.select",
      "m3.set_split_ratio",
      "m3.apply_split",
      "m4.model_init",
      "m4.layer_conv2d",
      "m4.layer_pool",
      "m4.layer_dense",
      "m4.model_summary",
      "m4.train_hparams",
      "m4.train_start",
      "m4.eval_test",
      "dataset.sample_image",
      "m4.predict_sample",
    ],
    minConvLayers: 2,
    minPoolLayers: 2,
    minDenseLayers: 2,
    requiresSplit: true,
    requiresTrainedModel: true,
  },

  // ────────────────────────────────────────────────
  // STAGE 4 – Evaluate & predict
  // ────────────────────────────────────────────────
  {
    id: 4,
    title: "Stage 4: Evaluate & Predict",
    type: "eval_predict",
    intro: [
      "Use the TEST split to measure how well your trained model generalizes.",
      "Then pick individual images and ask the model to predict their class.",
    ],
    help: {
      title: "How do we evaluate the model?",
      text: `
    Once the model has finished training, we test it on images it has never seen before. This shows how well it might perform in the real world.

    • Evaluate on test set: runs the model on the TEST split and reports overall accuracy and accuracy per class.
    • Single-sample prediction: lets you pick one image and see exactly what the model guesses and how confident it is.

    In this stage you connect evaluate → get sample image → predict current sample at the end of your pipeline, so you can both see the big picture (test accuracy) and zoom in on individual predictions.
    `.trim(),
    },
    requiredBlocks: [
      "dataset.select",
      "m3.set_split_ratio",
      "m3.apply_split",
      "m4.model_init",
      "m4.layer_conv2d",
      "m4.layer_pool",
      "m4.layer_dense",
      "m4.model_summary",
      "m4.train_hparams",
      "m4.train_start",
      "m4.eval_test",
      "m4.predict_sample",
    ],
    expectedOrder: [
      "dataset.select",
      "m3.set_split_ratio",
      "m3.apply_split",
      "m4.model_init",
      "m4.layer_conv2d",
      "m4.layer_pool",
      "m4.layer_dense",
      "m4.model_summary",
      "m4.train_hparams",
      "m4.train_start",
      "m4.eval_test",
      "m4.predict_sample",
    ],
    minConvLayers: 1,
    minPoolLayers: 1,
    minDenseLayers: 1,
    requiresSplit: true,
    requiresTrainedModel: true,
  },
];
