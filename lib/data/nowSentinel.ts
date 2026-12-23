// Content for the NowSentinel page
import type { FlowSpec } from "@/components/chalk/flow/Flow";

export const todayFlow: FlowSpec = {
  title: "From incident to action",
  badge: "THE FLOW",
  color: "#06b6d4",
  viewBox: "0 0 760 430",
  tall: true,
  items: [
    {"t":"group","x":8,"y":5,"w":744,"h":240,"title":"⚙️ Doing the work","color":"#06b6d4","step":0},
    {"t":"node","x":20,"y":55,"w":120,"h":70,"accent":"#f3f4f6","step":1,"lines":[{"text":"📟 Incident","sans":true,"size":12,"bold":true},{"text":"Raw logs arrive","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[144,90],"to":[166,90],"step":2},
    {"t":"node","x":170,"y":55,"w":120,"h":70,"accent":"#f3f4f6","step":3,"lines":[{"text":"🧹 Clean up","sans":true,"size":12,"bold":true},{"text":"Parse + hide secrets","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[294,90],"to":[316,90],"step":4},
    {"t":"node","x":320,"y":55,"w":135,"h":70,"accent":"#06b6d4","step":5,"lines":[{"text":"🔎 Look it up","sans":true,"size":12,"bold":true},{"text":"Similar past tickets","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[459,90],"to":[481,90],"step":6},
    {"t":"node","x":485,"y":55,"w":120,"h":70,"accent":"#a78bfa","step":7,"lines":[{"text":"✍️ Draft a fix","sans":true,"size":12,"bold":true},{"text":"Plan + a score","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[609,90],"to":[631,90],"step":8},
    {"t":"node","x":635,"y":55,"w":108,"h":70,"accent":"#fef08a","step":9,"lines":[{"text":"🎚 Score","sans":true,"size":12,"bold":true},{"text":"How sure?","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[660,129],"to":[595,175],"step":10,"label":"85% or more","labelLeft":true,"color":"#86efac"},
    {"t":"edge","from":[715,129],"to":[715,170],"step":10,"label":"under 85%","labelLeft":true,"color":"#fca5a5"},
    {"t":"node","x":470,"y":175,"w":130,"h":60,"accent":"#86efac","step":11,"lines":[{"text":"✅ Goes ahead","sans":true,"size":12,"bold":true},{"text":"Logged","sans":true,"color":"#9ca3af"}]},
    {"t":"node","x":645,"y":175,"w":100,"h":60,"accent":"#fca5a5","step":11,"lines":[{"text":"🙋 A human","sans":true,"size":12,"bold":true},{"text":"decides","sans":true,"color":"#9ca3af"}]},
    {"t":"group","x":8,"y":262,"w":744,"h":160,"title":"🔭 Watching the work","color":"#a78bfa","step":12},
    {"t":"node","x":40,"y":310,"w":200,"h":90,"accent":"#a78bfa","step":13,"lines":[{"text":"🔬 Langfuse","sans":true,"size":12,"bold":true},{"text":"Every AI step, replayable","sans":true,"color":"#9ca3af"},{"text":"Quality scores","sans":true,"color":"#9ca3af"}]},
    {"t":"node","x":290,"y":310,"w":200,"h":90,"accent":"#fb923c","step":13,"lines":[{"text":"📈 Grafana","sans":true,"size":12,"bold":true},{"text":"Speed, health, spend","sans":true,"color":"#9ca3af"},{"text":"Alerts on budget","sans":true,"color":"#9ca3af"}]},
    {"t":"node","x":540,"y":310,"w":200,"h":90,"accent":"#f3f4f6","step":13,"lines":[{"text":"🧼 Redactor","sans":true,"size":12,"bold":true},{"text":"Keys, passwords, emails","sans":true,"color":"#9ca3af"},{"text":"Scrubbed before logging","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[230,250],"to":[150,305],"step":14,"label":"traces","color":"#a78bfa"},
    {"t":"edge","from":[480,250],"to":[390,305],"step":14,"label":"metrics","color":"#fb923c"},
  ],
};

export const versionTwoFlow: FlowSpec = {
  title: "Version 2: nothing is written without a yes",
  badge: "NEXT",
  color: "#06b6d4",
  viewBox: "0 0 760 230",
  tall: true,
  items: [
    {"t":"node","x":15,"y":70,"w":115,"h":80,"accent":"#f3f4f6","step":1,"lines":[{"text":"⚡ An event","sans":true,"size":12,"bold":true},{"text":"A failed job or ticket","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[134,110],"to":[158,110],"step":2},
    {"t":"node","x":162,"y":70,"w":120,"h":80,"accent":"#06b6d4","step":3,"lines":[{"text":"🔎 Investigate","sans":true,"size":12,"bold":true},{"text":"Reads, never writes","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[286,110],"to":[310,110],"step":4},
    {"t":"node","x":314,"y":70,"w":120,"h":80,"accent":"#a78bfa","step":5,"lines":[{"text":"💡 Propose","sans":true,"size":12,"bold":true},{"text":"An action, with evidence","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[438,110],"to":[462,110],"step":6},
    {"t":"node","x":466,"y":70,"w":120,"h":80,"accent":"#fef08a","step":7,"lines":[{"text":"⏸ Wait for a yes","sans":true,"size":12,"bold":true},{"text":"Human approves or edits","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[590,110],"to":[614,110],"step":8,"label":"yes","color":"#86efac"},
    {"t":"node","x":618,"y":70,"w":125,"h":80,"accent":"#86efac","step":9,"lines":[{"text":"✅ Do it","sans":true,"size":12,"bold":true},{"text":"Then a full audit trail","sans":true,"color":"#9ca3af"}]},
    {"t":"label","x":380,"y":200,"text":"You drive all of it from an AI assistant, over MCP.","step":10,"size":12,"color":"#fef08a"},
  ],
};
