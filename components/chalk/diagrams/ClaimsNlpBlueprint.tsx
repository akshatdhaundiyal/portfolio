"use client";

import React from "react";
import { FlowStage, FlowNode, FlowEdge, FlowLabel, FlowScan } from "../flow/Flow";

export default function ClaimsNlpBlueprint() {
  return (
    <FlowStage
      title="Architecture: Sub-100ms Vertex AI NLP Ingestion"
      badge="CLOUD ARCHITECTURE"
      badgeColor="#06b6d4"
      viewBox="0 0 570 260"
    >
      <FlowNode
        x={20}
        y={35}
        w={150}
        h={115}
        lines={[
          { text: "Adjuster Notes (Raw)", color: "#94a3b8", bold: true },
          { text: '"...attorney retained..."', color: "#fef08a", size: 9 },
          { text: '"...third-party liability..."', color: "#7dd3fc", size: 9 },
          { text: "[PII scrubbed]", color: "#f43f5e", size: 9 },
        ]}
      />
      <FlowScan x={22} y={40} w={146} h={105} />

      <FlowEdge from={[175, 90]} to={[220, 90]} step={1} />

      <FlowNode
        x={225}
        y={30}
        w={165}
        h={125}
        accent="#06b6d4"
        step={2}
        lines={[
          { text: "Google Vertex AI", color: "#38bdf8", size: 11, bold: true },
          { text: "Quantized BERT (Int8)", size: 11 },
          { text: "FastAPI Container", color: "#86efac" },
          { text: "Auto-Scaling Endpoints", color: "#9ca3af", size: 9 },
          { text: "Pre-warmed Replicas", color: "#fef08a", size: 9 },
        ]}
      />

      <FlowEdge from={[395, 90]} to={[440, 90]} step={3} />

      <FlowNode
        x={450}
        y={50}
        w={80}
        h={80}
        shape="circle"
        accent="#10b981"
        step={4}
        lines={[
          { text: "<85ms", color: "#86efac", size: 14, bold: true },
          { text: "p95 Latency", color: "#9ca3af", size: 9 },
        ]}
      />

      <FlowLabel x={200} y={210} step={5}>
        &ldquo;Eliminated 10-second cold start spikes on morning batch processing.&rdquo;
      </FlowLabel>
    </FlowStage>
  );
}
