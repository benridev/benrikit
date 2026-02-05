const fs = require("fs");
const path = require("path");

function optimizeMarkdown(inputText) {
  const lines = inputText.split(/\r?\n/);
  const output = [];

  for (let line of lines) {
    // Convert top-level numbered sections to H2 headings
    // e.g. "1. 概要" -> "## 1. 概要"
    if (/^\d+\. /.test(line)) {
      line = line.replace(/^(\d+)\. (.*)/, "## $1. $2");
      output.push(line);
      output.push(""); // blank line after header
      continue;
    }

    // Normalize tabs to two spaces
    line = line.replace(/\t/g, "  ");

    // Normalize numbered lists spacing
    line = line.replace(/^(\s*)(\d+\.)\s+/, "$1$2 ");

    // Normalize bullet lists spacing
    line = line.replace(/^(\s*)-\s+/, "$1- ");

    output.push(line);
  }

  // Remove excessive blank lines (max 2)
  const cleaned = [];
  let blankCount = 0;

  for (const line of output) {
    if (line.trim() === "") {
      blankCount++;
      if (blankCount <= 2) {
        cleaned.push(line);
      }
    } else {
      blankCount = 0;
      cleaned.push(line);
    }
  }

  return cleaned.join("\n");
}

// -----------------------------
// CLI usage
// -----------------------------
const inputPath = path.resolve(process.argv[2] || "input.md");
const outputPath = path.resolve(process.argv[3] || "optimized.md");

if (!fs.existsSync(inputPath)) {
  console.error(`Input file not found: ${inputPath}`);
  process.exit(1);
}

const inputText = fs.readFileSync(inputPath, "utf8");
const optimizedText = optimizeMarkdown(inputText);
fs.writeFileSync(outputPath, optimizedText, "utf8");

console.log(`Optimized markdown written to: ${outputPath}`);
