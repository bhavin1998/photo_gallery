import type { CollageLayout, LayoutNode } from "./types";

// ---- Tree builders ----
const cell = (): LayoutNode => ({ type: "cell" });

function split(
  dir: "row" | "col",
  children: LayoutNode[],
  weights?: number[]
): LayoutNode {
  return {
    type: "split",
    dir,
    children,
    weights: weights ?? children.map(() => 1),
  };
}

const rowN = (n: number) => split("row", Array.from({ length: n }, cell));
const colN = (n: number) => split("col", Array.from({ length: n }, cell));

function countLeaves(node: LayoutNode): number {
  return node.type === "cell"
    ? 1
    : node.children.reduce((sum, c) => sum + countLeaves(c), 0);
}

/** Structural signature (weights included) for de-duplication. */
function signature(node: LayoutNode): string {
  if (node.type === "cell") return "c";
  return `${node.dir}[${node.weights.join(",")}](${node.children
    .map(signature)
    .join("|")})`;
}

// ---- Composition helpers ----
/** All ordered compositions of `n` (e.g. 3 -> [3],[2,1],[1,2],[1,1,1]). */
function compositions(n: number): number[][] {
  if (n === 0) return [[]];
  const out: number[][] = [];
  for (let first = 1; first <= n; first++) {
    for (const rest of compositions(n - first)) out.push([first, ...rest]);
  }
  return out;
}

/** Stack of rows: row i holds `parts[i]` equal cells. */
function rowsFrom(parts: number[], weights?: number[]): LayoutNode {
  const rows = parts.map((p) => (p === 1 ? cell() : rowN(p)));
  return rows.length === 1 ? rows[0] : split("col", rows, weights);
}

/** Strip of columns: column i holds `parts[i]` equal cells (transpose). */
function colsFrom(parts: number[], weights?: number[]): LayoutNode {
  const cols = parts.map((p) => (p === 1 ? cell() : colN(p)));
  return cols.length === 1 ? cols[0] : split("row", cols, weights);
}

// Top-level proportion variants, keyed by number of top-level children.
const WEIGHT_SETS: Record<number, number[][]> = {
  2: [
    [1, 1],
    [2, 1],
    [1, 2],
    [3, 2],
    [2, 3],
    [3, 1],
  ],
  3: [
    [1, 1, 1],
    [2, 1, 1],
    [1, 2, 1],
    [1, 1, 2],
  ],
};

function nameOf(root: LayoutNode, index: number): string {
  if (root.type === "split" && root.children.every((c) => c.type === "cell")) {
    return root.dir === "row" ? "Row" : "Column";
  }
  return `Mosaic ${index + 1}`;
}

const CAP = 16;

function generate(count: number): CollageLayout[] {
  const seen = new Set<string>();
  const out: CollageLayout[] = [];

  const add = (root: LayoutNode) => {
    if (out.length >= CAP) return;
    if (countLeaves(root) !== count) return;
    const sig = signature(root);
    if (seen.has(sig)) return;
    seen.add(sig);
    out.push({
      id: `${count}-${seen.size}`,
      name: nameOf(root, out.length),
      photoCount: count,
      root,
    });
  };

  const comps = compositions(count);

  // Pass 1 — one clean (equal-weight) layout per composition + transpose,
  // plus named feature layouts. Maximises structural variety first.
  for (const parts of comps) {
    add(rowsFrom(parts));
    add(colsFrom(parts));
  }
  if (count >= 3) {
    add(split("row", [cell(), colN(count - 1)], [2, 1])); // left feature
    add(split("row", [colN(count - 1), cell()], [1, 2])); // right feature
    add(split("col", [cell(), rowN(count - 1)], [2, 1])); // top feature
    add(split("col", [rowN(count - 1), cell()], [1, 2])); // bottom feature
  }

  // Pass 2 — proportion variants, interleaved by weight set so the gallery
  // stays varied rather than 12 tweaks of one shape.
  const maxSets = Math.max(
    ...Object.values(WEIGHT_SETS).map((s) => s.length),
    0
  );
  for (let w = 0; w < maxSets && out.length < CAP; w++) {
    for (const parts of comps) {
      const m = parts.length;
      const sets = WEIGHT_SETS[m];
      if (!sets || w >= sets.length) continue;
      add(rowsFrom(parts, sets[w]));
      add(colsFrom(parts, sets[w]));
    }
  }

  return out;
}

/** All layouts, grouped by photo count (2..6). Computed once at module load. */
export const LAYOUTS: CollageLayout[] = [2, 3, 4, 5, 6].flatMap(generate);

export function layoutsForCount(count: number): CollageLayout[] {
  return LAYOUTS.filter((l) => l.photoCount === count);
}

export function getLayoutById(id: string): CollageLayout | undefined {
  return LAYOUTS.find((l) => l.id === id);
}
