"use client";

import { useMemo } from "react";
import type { ArchitectureEdge, ArchitectureNode } from "@/data/projects";

const KIND_STYLE: Record<ArchitectureNode["kind"], { fill: string; stroke: string; label: string }> = {
  service: { fill: "rgba(255, 42, 58,0.12)", stroke: "#ff2a3a", label: "service" },
  agent: { fill: "rgba(255, 107, 118, 0.1)", stroke: "#ff6b76", label: "agent" },
  store: { fill: "rgba(185,190,199,0.08)", stroke: "#8e949e", label: "store" },
  queue: { fill: "rgba(255,255,255,0.05)", stroke: "#b9bec7", label: "queue" },
  external: { fill: "rgba(255,201,120,0.08)", stroke: "#d9a65a", label: "external" },
  human: { fill: "rgba(255,255,255,0.03)", stroke: "#f2f4f7", label: "human" },
};

interface Laid {
  node: ArchitectureNode;
  x: number;
  y: number;
}

/** Longest-path layering: sources on the left, sinks on the right. */
function layout(nodes: ArchitectureNode[], edges: ArchitectureEdge[], width: number, height: number) {
  const depth = new Map<string, number>();
  const incoming = new Map<string, string[]>();
  nodes.forEach((n) => incoming.set(n.id, []));
  edges.forEach((e) => incoming.get(e.to)?.push(e.from));

  const visit = (id: string, stack = new Set<string>()): number => {
    if (depth.has(id)) return depth.get(id)!;
    if (stack.has(id)) return 0; // cycle guard
    stack.add(id);
    const parents = incoming.get(id) ?? [];
    const d = parents.length ? Math.max(...parents.map((p) => visit(p, stack))) + 1 : 0;
    depth.set(id, d);
    return d;
  };
  nodes.forEach((n) => visit(n.id));

  const columns = new Map<number, ArchitectureNode[]>();
  nodes.forEach((n) => {
    const d = depth.get(n.id) ?? 0;
    columns.set(d, [...(columns.get(d) ?? []), n]);
  });
  const colCount = Math.max(1, columns.size);
  const laid: Laid[] = [];
  const padX = 90;
  const padY = 40;
  [...columns.keys()]
    .sort((a, b) => a - b)
    .forEach((d, ci) => {
      const col = columns.get(d)!;
      col.forEach((n, ri) => {
        const x = colCount === 1 ? width / 2 : padX + (ci / (colCount - 1)) * (width - padX * 2);
        const y = col.length === 1 ? height / 2 : padY + (ri / (col.length - 1)) * (height - padY * 2);
        laid.push({ node: n, x, y });
      });
    });
  return laid;
}

export function ArchitectureDiagram({
  nodes,
  edges,
  active,
  accent = "#ff2a3a",
}: {
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  /** ids of nodes/edges to highlight ("a->b" for edges) */
  active?: Set<string>;
  accent?: string;
}) {
  const { cols, rows } = useMemo(() => shape(nodes, edges), [nodes, edges]);
  const W = Math.max(760, 180 + (cols - 1) * 250);
  const H = Math.max(260, 60 + rows * 92);
  const laid = useMemo(() => layout(nodes, edges, W, H), [nodes, edges, W, H]);
  const pos = useMemo(() => new Map(laid.map((l) => [l.node.id, l])), [laid]);

  if (!nodes.length) return <p className="label">No architecture defined yet.</p>;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Architecture diagram">
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5 0 10z" fill="#8e949e" />
        </marker>
        <marker id="arrow-active" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5 0 10z" fill={accent} />
        </marker>
      </defs>
      {edges.map((e, i) => {
        const a = pos.get(e.from);
        const b = pos.get(e.to);
        if (!a || !b) return null;
        const on = active?.has(`${e.from}->${e.to}`);
        const dx = (b.x - a.x) * 0.5;
        const path = `M${a.x + 70},${a.y} C${a.x + 70 + dx},${a.y} ${b.x - 70 - dx},${b.y} ${b.x - 70},${b.y}`;
        return (
          <g key={i}>
            <path d={path} fill="none" stroke={on ? accent : "rgba(185,190,199,0.35)"} strokeWidth={on ? 2 : 1.2} markerEnd={on ? "url(#arrow-active)" : "url(#arrow)"} />
            {e.label && (
              <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 6} textAnchor="middle" fontSize="10" fill={on ? accent : "#8e949e"} fontFamily="var(--font-code)">
                {e.label}
              </text>
            )}
          </g>
        );
      })}
      {laid.map(({ node, x, y }) => {
        const s = KIND_STYLE[node.kind];
        const on = active?.has(node.id);
        return (
          <g key={node.id} transform={`translate(${x - 70},${y - 24})`}>
            <rect width="140" height="48" rx="3" fill={on ? "rgba(255, 42, 58,0.25)" : s.fill} stroke={on ? accent : s.stroke} strokeWidth={on ? 2 : 1} />
            <text x="10" y="19" fontSize="12" fill="#f2f4f7" fontWeight="600" fontFamily="var(--font-body)">
              {node.label}
            </text>
            <text x="10" y="36" fontSize="9.5" fill="#8e949e" fontFamily="var(--font-code)" letterSpacing="0.08em">
              {(node.note ?? s.label).toUpperCase()}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Number of columns and the tallest column, to size the canvas. */
function shape(nodes: ArchitectureNode[], edges: ArchitectureEdge[]) {
  const laid = layout(nodes, edges, 1000, 1000);
  const byX = new Map<number, number>();
  laid.forEach((l) => byX.set(Math.round(l.x), (byX.get(Math.round(l.x)) ?? 0) + 1));
  return { cols: Math.max(1, byX.size), rows: byX.size ? Math.max(...byX.values()) : 1 };
}
