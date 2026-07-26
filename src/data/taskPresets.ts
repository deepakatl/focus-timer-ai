// Preset task labels tailored to AI/ML developer workflows.
// Selecting one instead of typing free text reinforces the
// "I am entering a coding session" psychological trigger.
export interface TaskPreset {
  label: string;
  emoji: string;
  ctaLabel: string; // shown on the start button
}

export const TASK_PRESETS: TaskPreset[] = [
  { label: "Reading Research Papers", emoji: "📄", ctaLabel: "Start Reading Session" },
  { label: "Building RAG Pipeline", emoji: "🔎", ctaLabel: "Start RAG Build Session" },
  { label: "Debugging ML Pipeline", emoji: "🐛", ctaLabel: "Start Debug Session" },
  { label: "Fine-Tuning Model", emoji: "🎛️", ctaLabel: "Start Model Training Session" },
  { label: "Writing & Evaluating Prompts", emoji: "🧪", ctaLabel: "Start Eval Session" },
  { label: "Designing Agent Workflows", emoji: "🕸️", ctaLabel: "Start Agent Design Session" },
  { label: "Building MCP Server", emoji: "🧠", ctaLabel: "Start MCP Build Session" },
  { label: "Custom Task", emoji: "⚙️", ctaLabel: "Start Focus Session" },
];

export const STATUS_MESSAGES = [
  "Agent is processing...",
  "Running inference...",
  "Compiling context...",
  "Executing tool calls...",
  "Indexing embeddings...",
  "Awaiting model response...",
];

export function randomStatusMessage(): string {
  return STATUS_MESSAGES[Math.floor(Math.random() * STATUS_MESSAGES.length)];
}
