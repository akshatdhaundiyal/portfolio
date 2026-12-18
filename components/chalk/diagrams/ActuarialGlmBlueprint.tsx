"use client";

import React from "react";
import { FlowStage, FlowNode, FlowEdge, FlowLabel, FlowHighlight } from "../flow/Flow";

export default function ActuarialGlmBlueprint() {
  return (
    <FlowStage
      title="Architecture: Two-Stage Actuarial GLM Triage"
      badge="ENTERPRISE ML"
      badgeColor="#6366f1"
      viewBox="0 0 580 270"
    >
      <FlowNode
        x={15}
        y={55}
        w={120}
        h={75}
        accent="#9ca3af"
        lines={[
          { text: "Policy Influx", size: 11, bold: true },
          { text: "$100M+ Volume", color: "#9ca3af", sans: true },
          { text: "Commercial Lines", color: "#6366f1", size: 9 },
        ]}
      />

      <FlowEdge from={[140, 92]} to={[180, 92]} step={1} />

      <FlowNode
        x={185}
        y={45}
        w={145}
        h={95}
        accent="#6366f1"
        step={2}
        lines={[
          { text: "STAGE 1: BINOMIAL", color: "#a5b4fc", bold: true },
          { text: "P(Adjustment)", size: 11, bold: true, sans: true },
          { text: "Logit Link Function", color: "#9ca3af", size: 9 },
          { text: "Transparent Betas", color: "#86efac", size: 9 },
        ]}
      />

      <FlowEdge from={[335, 92]} to={[375, 92]} step={3} />

      <FlowNode
        x={380}
        y={45}
        w={140}
        h={95}
        accent="#d94e34"
        step={4}
        lines={[
          { text: "STAGE 2: GAMMA", color: "#fca5a5", bold: true },
          { text: "E[Recoverable $]", size: 11, bold: true, sans: true },
          { text: "Log Link Severity", color: "#9ca3af", size: 9 },
          { text: "EAV Matrix", color: "#fef08a", size: 9 },
        ]}
      />

      <FlowEdge from={[450, 145]} via={[450, 195]} to={[380, 205]} color="#86efac" step={5} />

      <FlowHighlight
        cx={290}
        cy={210}
        rx={85}
        ry={32}
        step={6}
        lines={[
          { text: "+$12M Lift", color: "#86efac", size: 18, bold: true },
          { text: "Annual Recovered Exposure", color: "#9ca3af", size: 9 },
        ]}
      />

      <FlowLabel x={290} y={264} size={13} step={7}>
        &ldquo;Actuaries trusted the GLM coefficients over black-box trees.&rdquo;
      </FlowLabel>
    </FlowStage>
  );
}
