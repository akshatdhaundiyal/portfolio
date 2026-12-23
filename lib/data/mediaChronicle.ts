import type { FlowSpec } from "@/components/chalk/flow/Flow";

// Content for the Media Chronicle page
export const mediaChronicleTradeOffs = [
  { decision: "Everything stays local", gain: "Photos are private. No upload, no fee.", cost: "Needs a reasonably capable PC" },
  { decision: "Index in place", gain: "Drives are huge. No copying, no doubled storage.", cost: "Unplug a drive and its photos can't open" },
  { decision: "Models take turns on the GPU", gain: "Two big models fit on a 6 GB card", cost: "Search waits while captions run" },
  { decision: "Nothing downloads by itself", gain: "Big files. Your call, not mine.", cost: "First search needs a one-time download" },
  { decision: "Licence key from the payment provider", gain: "No server to run, and it works offline", cost: "Easy to bypass. Accepted." },
  { decision: "Cut the share link", gain: "No hosting, so photos never leave", cost: "Less shareable" },
  { decision: "Small embedded databases", gain: "Zero setup, no server", cost: "One PC, one user, by design" },
];

export const filingFlow: FlowSpec = {
  title: "Filing: how a photo becomes searchable",
  badge: "INDEXING",
  color: "#f43f5e",
  viewBox: "0 0 760 250",
  tall: true,
  items: [
    {"t":"group","x":150,"y":5,"w":595,"h":232,"title":"🔒 Your PC. Nothing leaves.","color":"#86efac","step":0},
    {"t":"node","x":15,"y":95,"w":120,"h":70,"accent":"#f3f4f6","step":1,"lines":[{"text":"📷 Your photos","sans":true,"size":12,"bold":true},{"text":"Stay on the drive","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[140,130],"to":[168,130],"step":2},
    {"t":"node","x":172,"y":95,"w":130,"h":70,"accent":"#f3f4f6","step":3,"lines":[{"text":"🔍 Scanner","sans":true,"size":12,"bold":true},{"text":"Walks your folders","sans":true,"color":"#9ca3af"},{"text":"Quick previews","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[306,115],"to":[350,72],"step":4},
    {"t":"edge","from":[306,145],"to":[350,178],"step":4},
    {"t":"node","x":354,"y":35,"w":160,"h":75,"accent":"#f43f5e","step":5,"lines":[{"text":"🙂 Face finder","sans":true,"size":12,"bold":true},{"text":"Spots faces","sans":true,"color":"#9ca3af"},{"text":"Groups the same person","sans":true,"color":"#9ca3af"}]},
    {"t":"node","x":354,"y":140,"w":160,"h":75,"accent":"#a78bfa","step":5,"lines":[{"text":"🧠 Meaning maker","sans":true,"size":12,"bold":true},{"text":"Reads each photo","sans":true,"color":"#9ca3af"},{"text":"Turns it into meaning","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[518,72],"to":[556,72],"step":6},
    {"t":"edge","from":[518,178],"to":[556,178],"step":6},
    {"t":"node","x":560,"y":35,"w":170,"h":75,"accent":"#06b6d4","step":7,"lines":[{"text":"📚 Library","sans":true,"size":12,"bold":true},{"text":"Photos, people, ratings","sans":true,"color":"#9ca3af"}]},
    {"t":"node","x":560,"y":140,"w":170,"h":75,"accent":"#86efac","step":7,"lines":[{"text":"🧭 Search index","sans":true,"size":12,"bold":true},{"text":"Meaning, ready to match","sans":true,"color":"#9ca3af"}]},
    {"t":"label","x":440,"y":230,"text":"🚦 The two models take turns on the GPU","step":8,"size":11,"color":"#9ca3af"},
  ],
};

export const searchFlow: FlowSpec = {
  title: "Finding: how a search works",
  badge: "SEARCHING",
  color: "#f43f5e",
  viewBox: "0 0 760 220",
  tall: true,
  items: [
    {"t":"node","x":15,"y":70,"w":150,"h":80,"accent":"#f3f4f6","step":1,"lines":[{"text":"⌨️ You type","sans":true,"size":12,"bold":true},{"text":"“Mom at the beach”","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[170,110],"to":[208,110],"step":2},
    {"t":"group","x":200,"y":5,"w":545,"h":210,"title":"🔒 On your PC","color":"#86efac","step":2},
    {"t":"node","x":214,"y":70,"w":160,"h":80,"accent":"#f43f5e","step":3,"lines":[{"text":"1. Find the person","sans":true,"size":12,"bold":true},{"text":"“Mom” is a name I know","sans":true,"color":"#9ca3af"},{"text":"Keep only her photos","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[378,110],"to":[416,110],"step":4,"label":"narrow"},
    {"t":"node","x":420,"y":70,"w":150,"h":80,"accent":"#a78bfa","step":5,"lines":[{"text":"2. Match the rest","sans":true,"size":12,"bold":true},{"text":"“beach” by meaning","sans":true,"color":"#9ca3af"},{"text":"Best match first","sans":true,"color":"#9ca3af"}]},
    {"t":"edge","from":[574,110],"to":[606,110],"step":6,"label":"rank"},
    {"t":"node","x":610,"y":70,"w":125,"h":80,"accent":"#86efac","step":7,"lines":[{"text":"🖼 Your photos","sans":true,"size":12,"bold":true},{"text":"Best first","sans":true,"color":"#9ca3af"}]},
    {"t":"label","x":470,"y":198,"text":"Names are exact. “Beach” is fuzzy. So two steps.","step":8,"size":12,"color":"#fef08a"},
  ],
};
