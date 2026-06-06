import type { CSSProperties, ReactNode } from "react";
import type { LayoutNode } from "@/lib/types";

interface RenderOpts {
  gap: number;
  radius: number;
  /** Render the slot contents for the given depth-first leaf index. */
  renderLeaf: (index: number) => ReactNode;
}

/** Recursively render a layout tree to flexbox, assigning leaf indices in order. */
function walk(
  node: LayoutNode,
  weight: number,
  opts: RenderOpts,
  counter: { i: number },
  key: string
): ReactNode {
  const flexStyle: CSSProperties = {
    flex: `${weight} ${weight} 0%`,
    minWidth: 0,
    minHeight: 0,
  };

  if (node.type === "cell") {
    const index = counter.i++;
    return (
      <div
        key={key}
        style={{ ...flexStyle, borderRadius: opts.radius, overflow: "hidden" }}
      >
        {opts.renderLeaf(index)}
      </div>
    );
  }

  return (
    <div
      key={key}
      style={{
        ...flexStyle,
        display: "flex",
        flexDirection: node.dir === "row" ? "row" : "column",
        gap: opts.gap,
      }}
    >
      {node.children.map((child, ci) =>
        walk(child, node.weights[ci] ?? 1, opts, counter, `${key}.${ci}`)
      )}
    </div>
  );
}

export function renderLayout(root: LayoutNode, opts: RenderOpts): ReactNode {
  return walk(root, 1, opts, { i: 0 }, "root");
}
