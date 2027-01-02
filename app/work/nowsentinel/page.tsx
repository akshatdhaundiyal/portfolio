import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import NightShiftGame from "@/components/work/nowsentinel/NightShiftGame";
import GoalsBoard from "@/components/work/media-chronicle/GoalsBoard";
import HowItWorks from "@/components/work/media-chronicle/HowItWorks";
import Roadmap from "@/components/work/media-chronicle/Roadmap";
import Lessons from "@/components/work/media-chronicle/Lessons";
import HoodRoad from "@/components/work/media-chronicle/HoodRoad";
import FlipCards from "@/components/chalk/FlipCards";
import NumberCharts from "@/components/chalk/NumberCharts";
import { todayFlow, versionTwoFlow } from "@/lib/data/nowSentinel";
import "@/components/about/about-motion.css"; // the stickman's walk and drawn ticks

export const metadata: Metadata = {
  title: "NowSentinel | Akshat Dhaundiyal",
  description: "An AI copilot for IT incidents that shows its working, says how sure it is, and hands over to a person when it isn't.",
};

const GAPS = [
  ["Would you run a command an AI can't back up?", "Show similar past tickets as evidence."],
  ["Would a black box pass a compliance check?", "Trace every step, hide secrets, keep a human in charge."],
  ["Who notices the bill creeping up?", "Count tokens, price each incident, alert on budget."],
];

const CHOICES = [
  ["Auto-approve only at 85%", "Higher floods people with reviews. Lower lets bad fixes through.", "The catch: the number is a starting guess to tune."],
  ["Two monitoring tools", "One shows how the AI thinks, the other how the system runs.", "The catch: more to run."],
  ["State kept in memory for now", "Simple demo. A real database plugs in later.", "The catch: a restart loses state."],
  ["Local vector database", "Free for anyone to try, easy to move to the cloud.", "The catch: you run it yourself."],
  ["A fast, cheap model", "Incidents are time-sensitive and spend adds up.", "The catch: less depth than a bigger model."],
];

const TARGETS = [
  ["Time to fix", "40% faster", "Compare before and after"],
  ["Handled without a human", "70 to 85%", "Auto-approved against sent to review"],
  ["Plan backed by evidence", "0.85 or better", "Similarity plus the model's own check"],
  ["Review queue wait", "Under 15 min", "Time from queued to decided"],
  ["Response time", "Under 3 s", "Measured on every request"],
  ["Cost per incident", "Under $0.01", "Live token counter"],
];

const RISKS = [
  ["The AI is confidently wrong", "A score decides, and anything unsure goes to a person."],
  ["Secrets leak into logs", "They're scrubbed before anything is stored."],
  ["Spend creeps up", "Per-incident cost and a budget alert."],
  ["A one-character typo broke the main endpoint", "Found on the first test run. Fixed, covered by tests, and every build step is logged."],
];

const ROAD = [
  { title: "Built", mark: "✓", line: "border-solid border-emerald-600 dark:border-emerald-300", items: ["Agent, queue and dashboards", "Pause and resume across restarts, event intake", "14 sample incidents", "MCP server and approval steps, on sample data"] },
  { title: "Next", mark: "○", line: "border-dashed border-amber-600 dark:border-amber-300", items: ["Investigation agent", "State saved in a real database"] },
  { title: "Later", mark: "○", line: "border-dotted border-sky-600 dark:border-sky-300", items: ["Plug into ServiceNow-style tools", "Several specialist agents", "Nightly quality checks"] },
];

const LESSONS = [
  { rule: "Trust is the product.", story: "The approval step matters more than the model." },
  { rule: "Show the evidence.", story: "People accept a plan when they can see why." },
  { rule: "Be plain about status.", story: "A prototype is fine, as long as you say so." },
];

export default function NowSentinelPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-12 pt-1 sm:px-6 sm:pb-16">
      <h1 className="text-center font-chalk text-4xl font-bold">NowSentinel</h1>
      <p className="mb-3 text-center font-handwritten text-lg text-neutral-600 dark:text-neutral-400">
        A copilot for IT incidents. It runs; version 2 is partly built.
      </p>
      <NightShiftGame />
      <HoodRoad href="/work/nowsentinel/under-the-hood" />
      {[
        { title: "Three trust gaps", body: <FlipCards rows={GAPS} /> },
        { title: "Goals and non-goals", body: <GoalsBoard goals={["Fix incidents faster, with a plan people trust", "A person approves anything risky", "Every step is on record", "Cost visible per incident"]} nonGoals={["A replacement for ServiceNow or Jira", "A polished screen before the workflow works", "Unreviewed writes to other systems"]} /> },
        { title: "How it works", body: <HowItWorks charts={[{ name: "Today", spec: todayFlow }, { name: "Version 2", spec: versionTwoFlow }]} /> },
        { title: "What each choice cost", body: <FlipCards rows={CHOICES} /> },
        { title: "What I'd measure", body: <><p className="text-center text-sm text-neutral-600 dark:text-neutral-400">These are targets, not results. I haven't run enough real incidents to claim any.</p><NumberCharts rows={TARGETS} /></> },
        { title: "Risks", body: <FlipCards rows={RISKS} /> },
        { title: "The road ahead", body: <Roadmap custom={ROAD} /> },
        { title: "What I learned", body: <Lessons lessons={LESSONS} /> },
      ].map((section) => (
        <section key={section.title} className="mt-20">
          <h2 className="mb-6 text-center font-chalk text-3xl font-bold">{section.title}</h2>
          {section.body}
        </section>
      ))}

      <p className="mt-16 text-center font-chalk text-lg">
        <Link href="/work/nowsentinel/under-the-hood" className="underline">Under the hood</Link>
      </p>
    </div>
  );
}
