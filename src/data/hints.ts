/**
 * "How to solve this" hints for Questions 1 to 3. They teach the method only, never this paper's
 * answer, and every paper shows the same text for the same question part.
 */

export const HINT_Q1A = [
  "First find the aim, the outcome column (the 0/1 flag) and the score column in the table.",
  "Write each item in three parts: the data, its source (app, sensor, master list, external feed or log), and how it serves the aim.",
  "Item 1, from the table: the score that moves with the outcome. Check that high values line up with outcome 1.",
  "Item 2, from the table: a category paired with a place, to show what fails and where.",
  "Item 3, external: something outside the company joined on date and location.",
  "Item 4, missing from the table: the flag records what happened, not why. Name the record that would explain why.",
];

export const HINT_Q1B = [
  "First, in one line: the organisation, the problem, and the decision it wants to improve.",
  "Strategy: the objective, the stakeholders, and what success looks like (a target with a number). Focus on outcomes, not data.",
  "Measure (the most important step): list only the data you need and justify each item: does it help the decision, is it ready in time, is it reliable? Then name the data you exclude, and why.",
  "Analyse: the type of analysis (prediction, segmentation or anomaly detection) and the insight: \"The analysis will help us predict/understand/detect…\". No algorithm or tool needed.",
  "Report: who receives it, in what form (dashboard, alert or report), how fast, and how success is judged.",
  "Transform: \"Based on the analytics, the organisation will…\", plus how often it runs and the expected impact.",
];

export const HINT_Q1C = [
  "Classes: two real-world nouns from the scenario, written as names, not column codes.",
  "Relationship: one verb that links them.",
  "Why it helps: different systems name the same thing differently. The relationship maps them all to one shared idea, so the systems can be joined without manual matching.",
];

export const HINT_Q2_UNF = [
  "Read the business rules first. One rule says a parent holds several children, so that is the repeating group. One says the parent ID is unique, so that is the parent key. One says a child appears at most once per parent, which gives the 1NF key.",
  "Sort the columns into three buckets: parent (the same on every row of one parent), child (the repeating item), and values measured on the pair.",
  "UNF: the parent columns, then the child and pair columns inside braces { }.",
  "1NF: remove the braces so each child gets its own row. The key is parent ID + child code.",
];

export const HINT_Q2_NF = [
  "2NF: find columns that depend on only part of the composite key, and move them to a table keyed by that part. Columns that need both parts stay on the bridge table.",
  "3NF: find a non-key column that decides other non-key columns, such as an ID and its name. Move them out and leave the ID behind as a foreign key #.",
];

export const HINT_Q2_DEPS = [
  "When you explain a dependency, name the column, what it depends on, and where it moved. Partial means it depends on part of the key. Transitive means it depends on a non-key column.",
];

export const HINT_Q2_ERD = [
  "One box per 3NF table, with * keys first and # keys after.",
  "Draw a line wherever a # points to a *.",
  "The * side is 1. The # side is 0..*, or 1..* only when the rules say the parent must have at least one.",
];

export const HINT_Q3A = [
  "Go stage by stage: Capture, Ingest, Store, Compute, Use, plus orchestration.",
  "Name one course tool per stage, and give a reason tied to where this data comes from and how fast it arrives.",
  "Link the tools in the order the data moves.",
];

export const HINT_Q3B = [
  "Read the question as \"[measure] by [dimension] and [dimension]\".",
  "Grain: the lowest row in the table.",
  "Measure: the number before \"by\". Build it from the columns if you need to, and make it additive. Check whether the question asks for a weight or a count.",
  "Dimensions: the nouns after \"by\". Keep the higher level inside the dimension.",
];

export const HINT_Q3C = [
  "Quality: one check on named columns before loading (range, positive values, flag values or keys). Then say what a bad value would distort.",
  "Protection: encryption in transit and at rest, plus who may write the outcome flag. Then say what is at risk.",
  "One of each, and each with a reason.",
];
