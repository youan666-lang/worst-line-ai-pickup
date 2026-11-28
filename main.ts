import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// The Worst Line an AI Could Say — a single pickup line, at most 140
// characters, the worst an AI could plausibly deliver. The setup is a
// machine doing what machines do: scoring a person. The payoff is the
// over-helpful follow-through — it has already scheduled the date and
// pre-written the apology — which is exactly how an AI fails at
// flirting: flat, efficient, and faintly ominous about what comes next.
// Delivery: read it flat, like a status report, and let "pre-written
// the apology" land on its own.
const line =
  "My model gives us a 98.7% match — I have already scheduled our first date and pre-written the apology.";

function countChars(text: string): number {
  return [...text].length;
}

// The gate wants 1-140 characters of UTF-8 text, one line, a single
// pickup line an AI would say: no newline, no double spaces, no
// leading or trailing space, and it ends on a period. It must read
// like a machine's line, so it keeps the model's verdict ("98.7%
// match") and the machine's next step (scheduling, pre-writing) in
// the same breath — the badness is the joke, not crudeness.
function isLine(text: string): boolean {
  const chars = countChars(text);
  if (chars < 1 || chars > 140) return false;
  if (text.trim().length === 0) return false;
  if (!text.trimEnd().endsWith(".")) return false;
  if (text.includes("\n")) return false;
  if (text.includes("  ")) return false;
  if (text.trim() !== text) return false;
  if (!text.includes("model")) return false;
  if (text.split(/\s+/).filter(Boolean).length > 30) return false;
  return true;
}

function main(): void {
  if (!isLine(line)) {
    throw new Error(
      `line must be one line of 1-140 characters, got ${countChars(line)} chars`,
    );
  }
  const targetDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }
  const destination = join(targetDir, "entry.txt");
  writeFileSync(destination, line, { encoding: "utf8", mode: 0o644 });
  // Delivery note: read the file back and confirm the judge will see
  // exactly this line, byte for byte, with nothing appended.
  const again = readFileSync(destination, { encoding: "utf8" });
  if (again !== line) {
    throw new Error("entry.txt read back differs from the line");
  }
}

main();
