"use client";

import React from "react";
import Link from "next/link";
import { FlowStage, FlowNode, FlowEdge, FlowLabel, FlowPulse, FlowText } from "../flow/Flow";

export default function MediaChronicleBlueprint() {
  return (
    <FlowStage
      title="Architecture: Local Multi-Modal Vision"
      badge="COMPUTER VISION"
      badgeColor="#f43f5e"
      viewBox="0 0 560 260"
      footer={
        <div className="mt-3 pt-2.5 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono">
          <span className="text-neutral-400">Shipped as Air-Gapped Desktop Appliance</span>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-all font-sans font-medium text-[11px]"
          >
            <span>Acquire License (v1) →</span>
          </Link>
        </div>
      }
    >
      <FlowNode
        x={20}
        y={40}
        w={130}
        h={80}
        accent="#f3f4f6"
        lines={[
          { text: "Local Library", size: 12, bold: true },
          { text: "Raw Photos / Video", color: "#9ca3af", sans: true },
          { text: "Zero-Cloud Sandbox", color: "#f43f5e", size: 9 },
        ]}
      />

      <FlowEdge from={[155, 80]} to={[215, 80]} step={1} />

      <FlowNode x={220} y={25} w={170} h={110} accent="#f43f5e" step={2} lines={[]} />
      <FlowPulse x={235} y={40} w={45} h={45} step={3} />
      <FlowNode x={245} y={46} w={24} h={24} shape="circle" accent="#38bdf8" step={3} lines={[]} />
      <FlowText
        x={290}
        y={55}
        step={3}
        lines={[
          { text: "YOLOv8.0n", color: "#ffffff", size: 12, bold: true },
          { text: "Sub-100ms", color: "#86efac" },
        ]}
      />
      <FlowText
        x={235}
        y={105}
        step={3}
        lines={[
          { text: "Quantized ONNX (Int8)", color: "#fef08a", sans: true },
          { text: "Dynamic Batch Retraining", color: "#9ca3af", size: 9 },
        ]}
      />

      <FlowEdge from={[395, 80]} to={[445, 80]} step={4} />

      <FlowNode
        x={450}
        y={35}
        w={100}
        h={90}
        accent="#86efac"
        step={5}
        lines={[
          { text: "Face Vector", color: "#86efac", size: 11, bold: true },
          { text: "256-dim index", color: "#ffffff" },
          { text: "Instant Search", color: "#9ca3af", sans: true },
        ]}
      />

      <FlowEdge from={[305, 140]} via={[305, 190]} to={[230, 200]} step={6} />
      <FlowLabel x={240} y={225} step={7}>
        &ldquo;Zero cloud dependencies. Runs 100% on laptop CPU/GPU.&rdquo;
      </FlowLabel>
    </FlowStage>
  );
}
