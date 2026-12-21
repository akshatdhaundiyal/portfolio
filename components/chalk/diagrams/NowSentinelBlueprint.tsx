"use client";

import React from "react";
import Link from "next/link";
import { FlowStage, FlowNode, FlowEdge, FlowLabel } from "../flow/Flow";

export default function NowSentinelBlueprint() {
  return (
    <FlowStage
      title="How NowSentinel works"
      badge="AI COPILOT"
      badgeColor="#06b6d4"
      viewBox="0 0 580 260"
      footer={
        <div className="mt-3 pt-2.5 border-t border-white/[0.08] flex items-center justify-between text-xs">
          <span className="text-neutral-400">Prototype · being rebuilt as an approval-gated workflow</span>
          <Link
            href="/blog/nowsentinel-prd"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 transition-all font-medium text-[11px]"
          >
            <span>Read the full write-up →</span>
          </Link>
        </div>
      }
    >
      <FlowNode
        x={15}
        y={70}
        w={110}
        h={80}
        accent="#f3f4f6"
        lines={[
          { text: "📟 Incident", size: 12, bold: true, sans: true },
          { text: "Raw logs come in", color: "#9ca3af", sans: true },
        ]}
      />
      <FlowEdge from={[130, 110]} to={[155, 110]} step={1} />

      <FlowNode
        x={160}
        y={70}
        w={120}
        h={80}
        accent="#06b6d4"
        step={2}
        lines={[
          { text: "🔎 Look it up", size: 12, bold: true, sans: true },
          { text: "Similar past tickets", color: "#9ca3af", sans: true },
        ]}
      />
      <FlowEdge from={[285, 110]} to={[310, 110]} step={3} />

      <FlowNode
        x={315}
        y={70}
        w={110}
        h={80}
        accent="#a78bfa"
        step={4}
        lines={[
          { text: "✍️ Draft a fix", size: 12, bold: true, sans: true },
          { text: "Plan + a score", color: "#9ca3af", sans: true },
        ]}
      />

      <FlowEdge from={[430, 98]} to={[458, 62]} label="sure" color="#86efac" step={5} />
      <FlowEdge from={[430, 124]} to={[458, 160]} label="not sure" color="#fca5a5" step={5} />

      <FlowNode
        x={462}
        y={20}
        w={105}
        h={70}
        accent="#86efac"
        step={6}
        lines={[
          { text: "✅ 85% or more", size: 11, bold: true, sans: true },
          { text: "Goes ahead", color: "#9ca3af", sans: true },
        ]}
      />
      <FlowNode
        x={462}
        y={130}
        w={105}
        h={70}
        accent="#fca5a5"
        step={6}
        lines={[
          { text: "🙋 Under 85%", size: 11, bold: true, sans: true },
          { text: "A human decides", color: "#9ca3af", sans: true },
        ]}
      />

      <FlowLabel x={290} y={238} step={7}>
        Every step is traced, costed and redacted
      </FlowLabel>
    </FlowStage>
  );
}
