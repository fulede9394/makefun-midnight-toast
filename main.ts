// Midnight Honey-Chilli Banana Toast — one slice, four pantry
// ingredients, under five minutes. The hot banana goes jammy,
// honey pools into the crisp crumb, and a pinch of chilli wakes
// the whole thing up. Built as a config object with section
// builders and a validation pass, then written to /output/entry.txt.

import * as fs from "node:fs";
import { join } from "node:path";

const OUT_DIR = "/output";
const OUT_PATH = join(OUT_DIR, "entry.txt");
const CHAR_LIMIT = 600;
const MAX_PANTRY_ITEMS = 4;

// One slice of bread, four ordinary pantry ingredients.
const TOAST = {
  name: "MIDNIGHT HONEY-CHILLI BANANA TOAST",
  tagline: "one slice, four minutes, zero patience needed",
  bread: "1 thick slice of bread",
  pantry: [
    { item: "butter", amount: "1 tbsp" },
    { item: "ripe banana", amount: "1 small, sliced" },
    { item: "honey", amount: "1 tsp" },
    { item: "chilli flakes", amount: "a pinch" },
  ],
};

function pantryLine(): string {
  const parts = TOAST.pantry.map((p) => `${p.amount} ${p.item}`);
  return `INGREDIENTS: ${TOAST.bread}; ${parts.join("; ")}.`;
}

function methodBlock(): string {
  const steps = [
    "Toast the bread until deep golden and crisp.",
    "Melt the butter in a pan, fry the banana 30 seconds a side until the edges caramelise.",
    "Pile the banana on the toast, drizzle the honey, scatter the chilli flakes.",
  ];
  return "METHOD: " + steps.map((s, i) => `${i + 1}. ${s}`).join(" ");
}

function whyBlock(): string {
  return (
    "WHY IT WORKS: warm banana goes jammy and sweet, honey pools " +
    "into the crisp crumb, and the chilli gives a slow heat that " +
    "makes you take one more bite - then another."
  );
}

function buildEntry(): string {
  const head = `${TOAST.name} - ${TOAST.tagline}.`;
  return [head, pantryLine(), methodBlock(), whyBlock()].join("\n\n") + "\n";
}

function checkEntry(text: string): string[] {
  const faults: string[] = [];
  const size = [...text].length;
  if (size < 1 || size > CHAR_LIMIT) {
    faults.push(`entry is ${size} chars, must be 1-${CHAR_LIMIT}`);
  }
  if (text.trim().length === 0) {
    faults.push("entry is only whitespace");
  }
  if (TOAST.pantry.length > MAX_PANTRY_ITEMS) {
    faults.push(`uses ${TOAST.pantry.length} pantry items, max is ${MAX_PANTRY_ITEMS}`);
  }
  // The title must survive into the entry, so the judge sees the name.
  if (!text.includes(TOAST.name)) {
    faults.push(`entry missing title "${TOAST.name}"`);
  }
  // Every named ingredient and the bread must show up in the text.
  const mustAppear = ["bread", "butter", "banana", "honey", "chilli"];
  for (const word of mustAppear) {
    if (!text.toLowerCase().includes(word)) {
      faults.push(`entry missing "${word}"`);
    }
  }
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    faults.push("entry is not clean UTF-8");
  }
  return faults;
}

function saveEntry(text: string): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_PATH, text, "utf8");
}

function main(): void {
  const text = buildEntry();
  const faults = checkEntry(text);
  if (faults.length > 0) {
    for (const f of faults) console.error("FAIL: " + f);
    process.exit(1);
  }
  saveEntry(text);
  console.log(`wrote ${OUT_PATH}: ${[...text].length} chars`);
  console.log(`bread: 1 slice; pantry: ${TOAST.pantry.map((p) => p.item).join(", ")}`);
}

main();
