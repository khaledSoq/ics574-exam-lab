import type { Q4Option } from "@/lib/q4";
import { FormulaRun, Notes } from "./practice";
import { Bullet, Hint, Part, Prompt, Reveal } from "./ui";

export type { Q4Option };

/** One generated Question 4 option: prompt, how-to hints, checked answer lines, worked answer. */
export function OptionView({ option }: { option: Q4Option }) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-display text-lg font-semibold">
        Option {option.letter}: {option.title}
      </h3>
      {option.intro.map((line) => (
        <Prompt key={line}>{line}</Prompt>
      ))}
      {option.parts.map((p) => (
        <Part key={p.id} id={p.id} label={p.label} marks={p.marks}>
          <Prompt>{p.prompt}</Prompt>
          {p.hint && (
            <Hint>
              <Bullet items={p.hint} />
            </Hint>
          )}
          <FormulaRun storageKey={p.id} steps={p.steps} />
          {p.notes && <Notes storageKey={`${p.id}-notes`} placeholder={p.notes} />}
          <Reveal title="Worked solution">
            {p.reveal.map((line, i) => (
              <p key={i} className={i ? "mt-2" : undefined}>
                {line}
              </p>
            ))}
          </Reveal>
        </Part>
      ))}
    </div>
  );
}

export const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"] as const;
export type Letter = (typeof LETTERS)[number];

export const MODEL_NAMES: Record<Letter, string> = {
  A: "Logistic",
  B: "K-means",
  C: "Neural net",
  D: "Least squares",
  E: "Decision tree",
  F: "SVM",
  G: "PCA",
  H: "AdaBoost",
  I: "Gradient boosting",
  J: "Ridge",
  K: "K-means 2D",
  L: "Activations",
};

export function OptionTabs({ value, onChange, letters = LETTERS }: { value: Letter; onChange: (l: Letter) => void; letters?: readonly Letter[] }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Question 4 options">
      {letters.map((item) => (
        <button
          key={item}
          type="button"
          role="tab"
          aria-selected={value === item}
          className={`min-h-11 shrink-0 rounded-full px-3 text-left text-sm font-semibold leading-tight ${value === item ? "bg-pine text-paper" : "border border-line bg-card"}`}
          onClick={() => onChange(item)}
        >
          {item} <span className="font-normal">{MODEL_NAMES[item]}</span>
        </button>
      ))}
    </div>
  );
}
