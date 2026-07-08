"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { Badge } from "@/components/ui/Badge";
import type { FraudRecord } from "@/lib/types";

type GraphNode = d3.SimulationNodeDatum & {
  id: string;
  label: string;
  upi: string;
  bank: string;
  ipBlock: string;
  reportedCount: number;
  riskLevel: "high" | "medium" | "low";
  record: FraudRecord;
};

type GraphEdge = d3.SimulationLinkDatum<GraphNode> & {
  source: string | GraphNode;
  target: string | GraphNode;
};

const riskColors = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#22c55e",
};

export function FraudGraph() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [selected, setSelected] = useState<GraphNode | null>(null);
  const [graph, setGraph] = useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>({
    nodes: [],
    edges: [],
  });
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/fraud-network")
      .then((response) => response.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setGraph(data);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  const stats = useMemo(() => {
    const high = graph.nodes.filter((node) => node.riskLevel === "high").length;
    return { total: graph.nodes.length, high };
  }, [graph.nodes]);

  useEffect(() => {
    if (!svgRef.current || graph.nodes.length === 0) return;

    const width = svgRef.current.clientWidth || 760;
    const height = 560;
    const nodes = graph.nodes.map((node) => ({ ...node }));
    const nodeById = new Map(nodes.map((node) => [node.id, node]));
    const links = graph.edges
      .map((edge) => ({
        source:
          typeof edge.source === "string" ? nodeById.get(edge.source) : edge.source,
        target:
          typeof edge.target === "string" ? nodeById.get(edge.target) : edge.target,
      }))
      .filter(
        (edge): edge is { source: GraphNode; target: GraphNode } =>
          Boolean(edge.source && edge.target),
      );

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    svg.attr("viewBox", `0 0 ${width} ${height}`);

    const simulation = d3
      .forceSimulation(nodes)
      .force(
        "link",
        d3.forceLink<GraphNode, d3.SimulationLinkDatum<GraphNode>>(links).distance(120),
      )
      .force("charge", d3.forceManyBody().strength(-360))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide<GraphNode>().radius(42));

    const link = svg
      .append("g")
      .attr("stroke", "rgba(148, 163, 184, 0.45)")
      .attr("stroke-width", 1.4)
      .selectAll("line")
      .data(links)
      .join("line");

    const node = svg
      .append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .attr("cursor", "pointer")
      .on("click", (_event, d) => setSelected(d));

    node
      .append("circle")
      .attr("r", (d) => Math.max(16, Math.min(34, 12 + d.reportedCount * 1.3)))
      .attr("fill", (d) => riskColors[d.riskLevel])
      .attr("fill-opacity", 0.85)
      .attr("stroke", "rgba(255,255,255,0.8)")
      .attr("stroke-width", 1.2);

    node
      .append("text")
      .text((d) => d.label.slice(-5))
      .attr("text-anchor", "middle")
      .attr("dy", 4)
      .attr("fill", "white")
      .attr("font-size", 11)
      .attr("font-weight", 700);

    simulation.on("tick", () => {
      link
        .attr("x1", (d) => d.source.x || 0)
        .attr("y1", (d) => d.source.y || 0)
        .attr("x2", (d) => d.target.x || 0)
        .attr("y2", (d) => d.target.y || 0);

      node.attr("transform", (d) => `translate(${d.x || 0},${d.y || 0})`);
    });

    return () => {
      simulation.stop();
    };
  }, [graph]);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="rounded-lg border border-white/10 bg-black/20 p-3">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-300">
          <span>
            {stats.total} entities, {stats.high} high-risk clusters
          </span>
          <div className="flex gap-2">
            <Badge tone="red">High</Badge>
            <Badge tone="yellow">Medium</Badge>
            <Badge tone="green">Low</Badge>
          </div>
        </div>
        {error ? (
          <p className="p-6 text-sm text-red-200">{error}</p>
        ) : (
          <svg ref={svgRef} className="h-[560px] w-full" role="img" />
        )}
      </div>
      <aside className="rounded-lg border border-white/10 bg-white/[0.05] p-5">
        <h2 className="text-lg font-semibold text-white">Entity details</h2>
        {selected ? (
          <dl className="mt-4 grid gap-3 text-sm">
            <div>
              <dt className="text-slate-500">Phone</dt>
              <dd className="font-medium text-white">{selected.record.phone_number}</dd>
            </div>
            <div>
              <dt className="text-slate-500">UPI ID</dt>
              <dd className="font-medium text-white">{selected.record.upi_id}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Shared bank</dt>
              <dd className="font-medium text-white">{selected.record.shared_bank}</dd>
            </div>
            <div>
              <dt className="text-slate-500">IP block</dt>
              <dd className="font-medium text-white">{selected.record.shared_ip_block}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Reports</dt>
              <dd className="font-medium text-white">{selected.record.reported_count}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Risk</dt>
              <dd>
                <Badge
                  tone={
                    selected.record.risk_level === "high"
                      ? "red"
                      : selected.record.risk_level === "medium"
                        ? "yellow"
                        : "green"
                  }
                >
                  {selected.record.risk_level}
                </Badge>
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-4 text-sm text-slate-400">
            Select a node to inspect the linked phone, UPI, bank, and IP details.
          </p>
        )}
      </aside>
    </div>
  );
}
