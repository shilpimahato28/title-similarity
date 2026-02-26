import React from "react";
import {
  Scatter,
  ScatterChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "./ui/chart";

type ConflictTimelinePoint = {
  t: number;
  kind: "registered_title" | "attempt" | "new_submission";
  title: string;
  status?: string;
  score?: number;
  core?: string;
  title_code?: string;
  state?: string;
  city?: string;
};

export type ConflictMapResponse = {
  new_title: string;
  clusters: Array<{
    core: string;
    ancestor: null | {
      title: string;
      title_code?: string;
      register_serial_no?: string | number;
      regn_no?: string;
      owner_name?: string;
      state?: string;
      city?: string;
    };
    items: Array<{
      title: string;
      title_code?: string;
      final_score: number;
      register_serial_no?: string | number;
      state?: string;
      city?: string;
    }>;
  }>;
  timeline: ConflictTimelinePoint[];
  notes?: string[];
};

function kindToLane(kind: ConflictTimelinePoint["kind"]) {
  if (kind === "registered_title") return 2;
  if (kind === "attempt") return 1;
  return 0; // new_submission
}

function kindToColor(kind: ConflictTimelinePoint["kind"]) {
  if (kind === "registered_title") return "hsl(221 83% 53%)"; // blue
  if (kind === "attempt") return "hsl(25 95% 53%)"; // orange
  return "hsl(142 71% 45%)"; // green
}

export function ConflictTimeline({ data }: { data: ConflictMapResponse }) {
  const points = (data.timeline || [])
    .filter(p => typeof p.t === "number")
    .map(p => ({
      ...p,
      lane: kindToLane(p.kind),
      fill: kindToColor(p.kind),
    }));

  const minT = points.length ? Math.min(...points.map(p => p.t)) : 0;
  const maxT = points.length ? Math.max(...points.map(p => p.t)) : 10;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-lg font-bold text-gray-900">
            Title Conflict Timeline & Prediction Map
          </div>
          <div className="text-sm text-gray-600">
            Shows how similar titles cluster over registration history and recent attempts.
          </div>
        </div>
        <div className="text-xs text-gray-500">
          X-axis uses <span className="font-medium">Register Serial No</span> as proxy time
        </div>
      </div>

      <div className="rounded-xl border bg-white p-4">
        <ChartContainer
          id="conflict-timeline"
          className="h-[260px] w-full"
          config={{
            registered: { label: "Registered", color: kindToColor("registered_title") },
            attempt: { label: "Attempt", color: kindToColor("attempt") },
            new: { label: "New", color: kindToColor("new_submission") },
          }}
        >
          <ScatterChart margin={{ top: 10, right: 16, bottom: 10, left: 16 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="t"
              type="number"
              domain={[minT, maxT]}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              dataKey="lane"
              type="number"
              domain={[0, 2]}
              ticks={[0, 1, 2]}
              tickFormatter={(v: number) =>
                v === 2 ? "Registered" : v === 1 ? "Attempt" : "New"
              }
              tick={{ fontSize: 11 }}
              width={90}
            />

            <ChartTooltip
              cursor={{ strokeDasharray: "3 3" }}
              content={
                <ChartTooltipContent
                  formatter={(value, name, item) => {
                    const p = item?.payload as any;
                    return (
                      <div className="flex w-full items-center justify-between gap-2">
                        <div className="truncate">{p.title}</div>
                        <div className="text-muted-foreground whitespace-nowrap">
                          {p.kind === "registered_title" && typeof p.score === "number"
                            ? `${Math.round(p.score * 100)}%`
                            : p.status || p.kind}
                        </div>
                      </div>
                    );
                  }}
                  hideLabel
                />
              }
            />

            <Scatter data={points} fill="#8884d8" />
          </ScatterChart>
        </ChartContainer>
      </div>

      <div className="rounded-xl border bg-white p-4 space-y-3">
        <div className="text-sm font-semibold text-gray-900">Conflict Ancestry (clusters)</div>
        {data.clusters?.length ? (
          <div className="space-y-3">
            {data.clusters.map((c, idx) => (
              <div key={`${c.core}-${idx}`} className="rounded-lg border p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-gray-500">Core cluster</div>
                    <div className="font-semibold text-gray-900">{c.core || "(no core)"}</div>
                  </div>
                  {c.ancestor?.title && (
                    <div className="text-right">
                      <div className="text-xs text-gray-500">Inferred ancestor</div>
                      <div className="font-medium text-gray-900">{c.ancestor.title}</div>
                      {c.ancestor.register_serial_no && (
                        <div className="text-xs text-gray-500">
                          Serial: {c.ancestor.register_serial_no}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <div className="mt-2 grid gap-2">
                  {c.items?.slice(0, 6).map((it, i) => (
                    <div key={i} className="flex items-center justify-between gap-3 text-sm">
                      <div className="truncate text-gray-800">{it.title}</div>
                      <div className="shrink-0 text-gray-500">
                        {Math.round(it.final_score * 100)}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm text-gray-600">No conflict clusters found.</div>
        )}

        {data.notes?.length ? (
          <div className="pt-2 text-xs text-gray-500 space-y-1">
            {data.notes.map((n, i) => (
              <div key={i}>- {n}</div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

