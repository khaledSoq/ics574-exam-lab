import { Fragment, type ReactNode } from "react";
import type { Q4Option } from "@/lib/q4";
import { DiagramBoard } from "./board";
import { PaperCalculations } from "./calc";
import { Notes } from "./practice";
import { Bullet, Callout, Hint, Mono, Part, Prompt, Reveal, Section } from "./ui";

/** A block of a model answer. Strings may use **bold**. */
export type Block = string | { mono: string } | { ol: string[] } | { ul: string[] };

export type PaperPart = {
  id: string;
  label: string;
  marks: string;
  prompt: string;
  hint: string[];
  notes: string;
  answer: Block[];
};

type Box = { title: string; body: string; x: number; y: number; role?: "stage" | "tool" | "box"; stage?: string };
type Edge = { from: number; to: number; label: string };

export type PaperContent = {
  prefix: string;
  callout: string;
  q1: PaperPart[];
  q2: PaperPart[];
  erd: { presets: string[]; boxes: Box[]; edges: Edge[] };
  q3: PaperPart[];
  pipeline: { boxes: Box[]; edges: Edge[] };
  q4note: string;
  q4: Q4Option[];
};

function rich(text: string): ReactNode {
  return text.split(/\*\*(.+?)\*\*/g).map((piece, i) => (i % 2 ? <strong key={i}>{piece}</strong> : <Fragment key={i}>{piece}</Fragment>));
}

function Answer({ blocks }: { blocks: Block[] }) {
  return (
    <div className="flex flex-col gap-2">
      {blocks.map((b, i) => {
        if (typeof b === "string") return <p key={i}>{rich(b)}</p>;
        if ("mono" in b) return <Mono key={i}>{b.mono}</Mono>;
        const Tag = "ol" in b ? "ol" : "ul";
        const items = "ol" in b ? b.ol : b.ul;
        return (
          <Tag key={i} className={`${Tag === "ol" ? "list-decimal" : "list-disc"} space-y-2 pl-5`}>
            {items.map((item, j) => (
              <li key={j}>{rich(item)}</li>
            ))}
          </Tag>
        );
      })}
    </div>
  );
}

function PartView({ part, children }: { part: PaperPart; children?: ReactNode }) {
  return (
    <Part id={part.id} label={part.label} marks={part.marks}>
      <Prompt>{part.prompt}</Prompt>
      <Hint>
        <Bullet items={part.hint} />
      </Hint>
      {children}
      <Notes storageKey={part.id} placeholder={part.notes} />
      <Reveal>
        <Answer blocks={part.answer} />
      </Reveal>
    </Part>
  );
}

/** A full practice paper (Questions 1 to 4) described by data. */
export function PracticePaper({ content }: { content: PaperContent }) {
  const p = content.prefix;
  return (
    <div>
      <Callout>{content.callout}</Callout>

      <Section id={`${p}-q1`} kicker="Question 1" title="Data and planning" marks="25">
        {content.q1.map((part) => (
          <PartView key={part.id} part={part} />
        ))}
      </Section>

      <Section id={`${p}-q2`} kicker="Question 2" title="Data modelling" marks="25">
        {content.q2.map((part, i) => (
          <PartView key={part.id} part={part}>
            {i === content.q2.length - 1 && (
              <DiagramBoard
                variant="erd"
                storageKey={`${p}-erd`}
                title="ERD drawing"
                help="Drag a box to move it. Tap a box to type its keys. Link the parent to the child."
                edgeDefault="1 to 0..*"
                presets={content.erd.presets}
                model={{ boxes: content.erd.boxes, edges: content.erd.edges }}
              />
            )}
          </PartView>
        ))}
      </Section>

      <Section id={`${p}-q3`} kicker="Question 3" title="Pipeline and data warehouse" marks="25">
        {content.q3.map((part, i) => (
          <PartView key={part.id} part={part}>
            {i === 0 && (
              <DiagramBoard
                variant="pipeline"
                storageKey={`${p}-pipe`}
                title="Pipeline drawing"
                help="Tap a stage and type the tool. Drag boxes to arrange them. Link tools in the order data moves. X returns to the question."
                model={content.pipeline}
              />
            )}
          </PartView>
        ))}
      </Section>

      <Section id={`${p}-q4`} kicker="Question 4" title="Model calculation: choose one option" marks="25">
        <PaperCalculations options={content.q4} note={content.q4note} />
      </Section>
    </div>
  );
}
