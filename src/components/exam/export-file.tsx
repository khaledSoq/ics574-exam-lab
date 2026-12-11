import { useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { Check, Copy, Download } from "lucide-react";
import { carePaper, freshPaper } from "@/data/practice-papers";
import { CityLoopExam } from "./cityloop";
import { ExportContext } from "./export-context";
import { MedChainExam } from "./medchain";
import { PracticePaper } from "./paper";

const PAPERS = [
  { title: "Doctor’s paper: CityLoop", node: <CityLoopExam /> },
  { title: "Mock paper: MedChain", node: <MedChainExam /> },
  { title: "Practice 1: FreshCart", node: <PracticePaper content={freshPaper} /> },
  { title: "Practice 2: CareLab", node: <PracticePaper content={carePaper} /> },
];

const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ") || " ";
const quote = (text: string) =>
  text
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n");

/** A model answer's HTML as Markdown: paragraphs, bold, numbered and bulleted lists, code blocks. */
function markdown(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
  if (!(node instanceof HTMLElement)) return "";
  const inner = () => Array.from(node.childNodes).map(markdown).join("");
  switch (node.tagName) {
    case "STRONG":
    case "B":
      return `**${inner().trim()}**`;
    case "P":
      return `${inner().trim()}\n\n`;
    case "PRE":
      return `\`\`\`\n${node.textContent ?? ""}\n\`\`\`\n\n`;
    case "OL":
    case "UL": {
      const items = Array.from(node.children).map((li, i) => `${node.tagName === "OL" ? `${i + 1}.` : "-"} ${markdown(li).trim().replace(/\n+/g, " ")}`);
      return `${items.join("\n")}\n\n`;
    }
    default:
      return inner();
  }
}

/** Walk the marked-up paper and write the Markdown for it. */
function walk(el: Element, out: string[], inOption: boolean) {
  for (const child of Array.from(el.children)) {
    const kind = child.getAttribute("data-x");
    const title = child.getAttribute("data-title") ?? "";
    const marks = child.getAttribute("data-marks");
    const withMarks = marks ? `${title} (${marks} marks)` : title;
    if (kind === "section") {
      out.push(`## ${withMarks}`, "");
      walk(child, out, false);
      if (child.querySelector('[data-x="option"]') && !child.querySelector('[data-x="option"] [data-answered="1"]')) out.push("_No Question 4 option started._", "");
    } else if (kind === "option") {
      if (!child.querySelector('[data-answered="1"]')) continue;
      out.push(`### Question 4, ${title}`, "");
      walk(child, out, true);
    } else if (kind === "part") {
      out.push(`${inOption ? "####" : "###"} ${withMarks}`, "");
      walk(child, out, inOption);
    } else if (kind === "callout") {
      out.push(quote((child.textContent ?? "").trim()), "");
    } else if (kind === "prompt") {
      out.push(`**Question:** ${(child.textContent ?? "").trim()}`, "");
    } else if (kind === "answer") {
      const text = child.getAttribute("data-text") ?? "";
      out.push("**My answer:**", "", text ? quote(text) : "_Not answered._", "");
    } else if (kind === "model") {
      out.push("**Model answer:**", "", markdown(child).trim(), "");
    } else if (kind === "board") {
      const boxes = JSON.parse(child.getAttribute("data-boxes") ?? "[]") as string[];
      const links = JSON.parse(child.getAttribute("data-links") ?? "[]") as string[];
      out.push(`**My ${title.startsWith("ERD") ? title : title.toLowerCase()}:**`, "");
      if (!boxes.length && !links.length) out.push("_Nothing drawn._", "");
      else {
        out.push("Boxes:", "", ...(boxes.length ? boxes.map((b) => `- ${b}`) : ["- (none)"]), "");
        out.push("Links:", "", ...(links.length ? links.map((l) => `- ${l}`) : ["- (none)"]), "");
      }
    } else if (kind === "steps") {
      const rows = Array.from(child.querySelectorAll('[data-x="step"]'));
      const got = (r: Element) => r.getAttribute("data-got") ?? "";
      const right = rows.filter((r) => r.getAttribute("data-ok") === "1").length;
      const wrong = rows.filter((r) => r.getAttribute("data-ok") === "0").length;
      const blank = rows.length - right - wrong;
      out.push("| Step | Formula | My answer | Model answer | Result |", "| --- | --- | --- | --- | --- |");
      rows.forEach((r, i) => {
        const ok = r.getAttribute("data-ok");
        out.push(
          `| ${cell(r.getAttribute("data-group") || String(i + 1))} | ${cell(r.getAttribute("data-eq") ?? "")} | ${cell(got(r) || "not answered")} | ${cell(r.getAttribute("data-want") ?? "")} | ${ok === "1" ? "✓" : ok === "0" ? "✗" : "blank"} |`,
        );
      });
      out.push("", `Score: ${right} of ${rows.length} correct, ${wrong} wrong, ${blank} not answered.`, "");
    } else {
      walk(child, out, inOption);
    }
  }
}

/** Render all four papers off screen with saved answers filled in, and turn them into one Markdown file. */
export function buildAnswersFile(now = new Date()): string {
  const host = document.createElement("div");
  const root = createRoot(host);
  flushSync(() =>
    root.render(
      <ExportContext.Provider value={true}>
        {PAPERS.map((p) => (
          <div key={p.title} data-x="paper" data-title={p.title}>
            {p.node}
          </div>
        ))}
      </ExportContext.Provider>,
    ),
  );
  const out = [
    "# ICS 574 exam lab: my answers",
    "",
    `Exported ${now.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}.`,
    "",
    "Please review my answers against the model answers. For Questions 1 to 3, say what I would lose marks for and why. For every ✗ in Question 4, show where my working went wrong. In Question 4, only the options I started are included.",
    "",
  ];
  for (const paper of Array.from(host.querySelectorAll(':scope > [data-x="paper"]'))) {
    out.push("---", "", `# ${paper.getAttribute("data-title")}`, "");
    walk(paper, out, false);
  }
  root.unmount();
  return `${out.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
}

export function fileName(now = new Date()) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `ICS574-answers-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.md`;
}

/** Save or copy every saved answer from all four papers as one Markdown file. */
export function ExportBar() {
  const [copied, setCopied] = useState(false);

  function download() {
    const now = new Date();
    const url = URL.createObjectURL(new Blob([buildAnswersFile(now)], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName(now);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function copy() {
    const text = buildAnswersFile();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mt-5 rounded-2xl border border-line bg-card p-4" data-export-bar>
      <h2 className="font-display text-lg font-semibold">Save my answers</h2>
      <p className="mt-1 text-sm text-muted">One Markdown file with all four papers: your answers, the model answers, and your drawings. Upload it to Claude for a review.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={download} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-pine px-4 text-sm font-semibold text-paper">
          <Download className="size-4" aria-hidden /> Save as .md file
        </button>
        <button type="button" onClick={copy} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-semibold">
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          {copied ? "Copied" : "Copy text"}
        </button>
      </div>
    </div>
  );
}
