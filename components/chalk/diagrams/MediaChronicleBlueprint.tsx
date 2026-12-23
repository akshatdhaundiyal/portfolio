"use client";

import React from "react";
import { FlowStage, FlowGroup, FlowNode, FlowEdge, FlowLabel } from "../flow/Flow";

export default function MediaChronicleBlueprint() {
  return (
    <FlowStage
      title="How Media Chronicle works"
      badge="PRIVATE PHOTOS"
      badgeColor="#f43f5e"
      viewBox="0 0 560 260"
      footer={
        <div className="mt-3 pt-2.5 border-t border-white/[0.08] flex items-center justify-between text-xs">
          <span className="text-neutral-400">Work in progress · Windows</span>
        </div>
      }
    >
      <FlowGroup x={10} y={8} w={540} h={188} title="🔒 Your PC. Nothing leaves." color="#86efac" />

      <FlowNode
        x={30}
        y={48}
        w={130}
        h={100}
        accent="#f3f4f6"
        step={1}
        lines={[
          { text: "📷 Your photos", size: 12, bold: true, sans: true },
          { text: "Stay on your drive", color: "#9ca3af", sans: true },
          { text: "Never copied", color: "#9ca3af", sans: true },
        ]}
      />
      <FlowEdge from={[165, 98]} to={[195, 98]} step={2} />

      <FlowNode
        x={200}
        y={48}
        w={150}
        h={100}
        accent="#f43f5e"
        step={3}
        lines={[
          { text: "🧠 Local engine", size: 12, bold: true, sans: true },
          { text: "Finds faces", color: "#fef08a", sans: true },
          { text: "Reads the scene", color: "#fef08a", sans: true },
          { text: "Shares one GPU", color: "#9ca3af", sans: true },
        ]}
      />
      <FlowEdge from={[355, 98]} to={[385, 98]} step={4} />

      <FlowNode
        x={390}
        y={48}
        w={140}
        h={100}
        accent="#86efac"
        step={5}
        lines={[
          { text: "🗂 Private index", size: 12, bold: true, sans: true },
          { text: "Names, dates, places", color: "#9ca3af", sans: true },
          { text: "Search in plain words", color: "#86efac", sans: true },
        ]}
      />

      <FlowLabel x={280} y={232} step={6}>
        &ldquo;Mom at the beach, sunset&rdquo; &rarr; found in a blink
      </FlowLabel>
    </FlowStage>
  );
}
