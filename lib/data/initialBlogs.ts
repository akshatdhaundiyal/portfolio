export interface InitialBlog {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  summary: string;
  readTime: string;
  accentColor: string;
  tags: string[];
  featured: boolean;
  content: string;
  coverImage?: string;
  status: "published" | "draft";
}

export const initialBlogs: InitialBlog[] = [
  {
    slug: "nowsentinel-under-the-hood",
    title: "NowSentinel under the hood",
    subtitle: "The pipeline, the score, why version 2 waits for people, and the decisions behind it.",
    category: "Enterprise AI",
    readTime: "7 min read",
    accentColor: "#06b6d4",
    tags: ["Architecture", "Agents", "Governance", "Trade-offs"],
    summary: "How the incident copilot runs, how its confidence is calculated, why the next version is asynchronous, and what broke on the first test run.",
    featured: false,
    status: "published",
    content: `> **In one line:** how the copilot actually runs, why version 2 is asynchronous, how the confidence score is built, and what each design choice cost.

## 🕒 When does what run?

| Trigger | What starts | Waits for you? |
|---|---|---|
| Someone posts a log | Version 1: parse, look up, ask, score | No. It answers in one call. |
| A GitHub workflow fails | Version 2: a run starts, you get a run id back at once | Yes, if it proposes an action |
| An Airflow task fails | The same run | Yes |
| A person decides | The paused run resumes where it stopped | n/a |
| The server restarts | Runs that were mid-flight are marked interrupted. Paused runs just wait. | n/a |

## 🏭 Version 1: the copilot pipeline

\`\`\`flow
{"title":"Version 1: one photo-finish request","badge":"COPILOT","color":"#06b6d4","viewBox":"0 0 760 340","tall":true,"items":[{"t":"node","x":15,"y":25,"w":130,"h":80,"accent":"#f3f4f6","step":1,"lines":[{"text":"1. Read the log","sans":true,"size":12,"bold":true},{"text":"Regex patterns per","sans":true,"color":"#9ca3af"},{"text":"system (5 kinds)","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[150,65],"to":[167,65],"step":2},{"t":"node","x":171,"y":25,"w":140,"h":80,"accent":"#06b6d4","step":3,"lines":[{"text":"2. Find look-alikes","sans":true,"size":12,"bold":true},{"text":"Embed the errors,","sans":true,"color":"#9ca3af"},{"text":"top 3 from Qdrant","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[316,65],"to":[333,65],"step":4},{"t":"node","x":337,"y":25,"w":130,"h":80,"accent":"#a78bfa","step":5,"lines":[{"text":"3. Build prompt","sans":true,"size":12,"bold":true},{"text":"Errors + tickets,","sans":true,"color":"#9ca3af"},{"text":"strict JSON schema","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[472,65],"to":[489,65],"step":6},{"t":"node","x":493,"y":25,"w":120,"h":80,"accent":"#fb923c","step":7,"lines":[{"text":"4. Ask the model","sans":true,"size":12,"bold":true},{"text":"Gemini Flash,","sans":true,"color":"#9ca3af"},{"text":"temperature 0.2","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[618,65],"to":[635,65],"step":8},{"t":"node","x":639,"y":25,"w":108,"h":80,"accent":"#fef08a","step":9,"lines":[{"text":"5. Score it","sans":true,"size":12,"bold":true},{"text":"Self-report","sans":true,"color":"#9ca3af"},{"text":"plus checks","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[660,110],"to":[600,182],"step":10,"label":"0.85 or more","color":"#86efac","labelLeft":true},{"t":"edge","from":[725,110],"to":[715,182],"step":10,"label":"below","color":"#fca5a5"},{"t":"node","x":490,"y":185,"w":150,"h":64,"accent":"#86efac","step":11,"lines":[{"text":"✅ Goes ahead","sans":true,"size":12,"bold":true},{"text":"Logged, no human","sans":true,"color":"#9ca3af"}]},{"t":"node","x":655,"y":185,"w":92,"h":64,"accent":"#fca5a5","step":11,"lines":[{"text":"🙋 Queue","sans":true,"size":12,"bold":true},{"text":"A human","sans":true,"color":"#9ca3af"}]},{"t":"group","x":10,"y":268,"w":740,"h":64,"title":"👁 Alongside every step","color":"#a78bfa","step":12},{"t":"label","x":380,"y":310,"text":"Secrets scrubbed, then a trace to Langfuse, metrics to Prometheus, and a cost per incident.","step":13,"size":11,"color":"#9ca3af"}]}
\`\`\`

| Step | What happens | Why |
|---|---|---|
| Read the log | Patterns for Apache, Kubernetes, Nginx, Postgres and Windows events pull out the error, file and line | Cheap, predictable, and nothing to hallucinate |
| Find look-alikes | The errors are embedded and the 3 closest past tickets come back | The model gets evidence instead of guessing |
| Build the prompt | Errors and tickets go into a template that demands strict JSON | The reply can be checked by code |
| Ask the model | A fast, low-cost model at temperature 0.2 | Incidents are time-sensitive and cost adds up |
| Score it | The model's own confidence, then corrections from the evidence | See below |
| Route | 0.85 or more goes ahead. Below goes to a human queue. | The threshold is the safety dial |

### How the score is built

The model grades itself first, then simple evidence checks adjust the number. A model that sounds sure but found nothing should not get through.

| Evidence | Adjustment |
|---|---|
| No past tickets found | Confidence **-0.15**, grounding -0.25, hallucination risk +0.25 |
| Only one past ticket | Grounding -0.10, risk +0.10 |
| Best match weaker than 0.65 | Confidence -0.10 |
| Best match 0.85 or stronger | Confidence +0.05, grounding +0.05 |

Everything is clamped between 0 and 1, and the reasons are written into the result so a reviewer can see why.

### What gets scrubbed

Six patterns run before anything is logged or traced: keys and passwords, email addresses, IP addresses, JWTs, card numbers, and cloud API keys.

## ⏳ Why version 2 is asynchronous

An approval can take hours, so the request can't just wait. A run starts, saves its state, pauses, and resumes whenever someone decides.

\`\`\`flow
{"title":"Why version 2 is asynchronous","badge":"WAITING FOR A HUMAN","color":"#06b6d4","viewBox":"0 0 760 300","tall":true,"items":[{"t":"group","x":10,"y":5,"w":740,"h":100,"title":"Version 1: ask and wait","color":"#06b6d4","step":0},{"t":"node","x":25,"y":35,"w":200,"h":56,"accent":"#f3f4f6","step":1,"lines":[{"text":"Request arrives","sans":true,"size":12,"bold":true}]},{"t":"edge","from":[230,63],"to":[258,63],"step":2},{"t":"node","x":262,"y":35,"w":230,"h":56,"accent":"#06b6d4","step":3,"lines":[{"text":"Everything happens now","sans":true,"size":12,"bold":true},{"text":"Seconds, in one call","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[497,63],"to":[525,63],"step":4},{"t":"node","x":529,"y":35,"w":205,"h":56,"accent":"#86efac","step":5,"lines":[{"text":"Answer comes back","sans":true,"size":12,"bold":true}]},{"t":"group","x":10,"y":120,"w":740,"h":170,"title":"Version 2: start, pause, resume","color":"#a78bfa","step":6},{"t":"node","x":22,"y":150,"w":105,"h":60,"accent":"#f3f4f6","step":7,"lines":[{"text":"Event arrives","sans":true,"size":12,"bold":true},{"text":"Webhook","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[130,180],"to":[148,180],"step":8},{"t":"node","x":152,"y":150,"w":105,"h":60,"accent":"#f3f4f6","step":9,"lines":[{"text":"Run id back","sans":true,"size":12,"bold":true},{"text":"Instantly (202)","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[261,180],"to":[279,180],"step":10},{"t":"node","x":283,"y":150,"w":110,"h":60,"accent":"#06b6d4","step":11,"lines":[{"text":"Investigate","sans":true,"size":12,"bold":true},{"text":"In the background","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[397,180],"to":[415,180],"step":12},{"t":"node","x":419,"y":150,"w":115,"h":60,"accent":"#fef08a","step":13,"lines":[{"text":"⏸ Saved","sans":true,"size":12,"bold":true},{"text":"To Postgres, waiting","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[538,180],"to":[556,180],"step":14},{"t":"node","x":560,"y":150,"w":92,"h":60,"accent":"#a78bfa","step":15,"lines":[{"text":"A human","sans":true,"size":12,"bold":true},{"text":"decides later","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[656,180],"to":[672,180],"step":16},{"t":"node","x":676,"y":150,"w":68,"h":60,"accent":"#86efac","step":17,"lines":[{"text":"Resume","sans":true,"size":12,"bold":true}]},{"t":"label","x":380,"y":255,"text":"The pause survives a restart: a test rebuilds the service against the same database and finishes the run.","step":18,"size":11,"color":"#9ca3af"}]}
\`\`\`

| Question | Answer |
|---|---|
| Why a database checkpoint and not memory? | A restart must not lose a paused run |
| Why its own database? | The tracing tool's database has a different life. Sharing it would couple the two. |
| What happens after a restart? | Anything still marked running becomes interrupted, with an audit row. Paused runs wait. |
| How does a run get started safely? | Webhooks are checked: a signed body for GitHub, a token for Airflow. With no secret set, the endpoint refuses everything. |

## 🧭 The version 2 graph

\`\`\`flow
{"title":"The version 2 workflow graph","badge":"WORKFLOW","color":"#06b6d4","viewBox":"0 0 760 290","tall":true,"items":[{"t":"node","x":12,"y":35,"w":115,"h":75,"accent":"#f3f4f6","step":1,"lines":[{"text":"ingest","sans":true,"size":12,"bold":true},{"text":"Normalise the","sans":true,"color":"#9ca3af"},{"text":"event","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[130,72],"to":[146,72],"step":2},{"t":"node","x":150,"y":35,"w":115,"h":75,"accent":"#f3f4f6","step":3,"lines":[{"text":"correlate","sans":true,"size":12,"bold":true},{"text":"Link related","sans":true,"color":"#9ca3af"},{"text":"artifacts","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[268,72],"to":[284,72],"step":4},{"t":"node","x":288,"y":35,"w":120,"h":75,"accent":"#06b6d4","step":5,"lines":[{"text":"investigate","sans":true,"size":12,"bold":true},{"text":"Read-only tools","sans":true,"color":"#9ca3af"},{"text":"gather evidence","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[411,72],"to":[427,72],"step":6},{"t":"node","x":431,"y":35,"w":100,"h":75,"accent":"#a78bfa","step":7,"lines":[{"text":"score","sans":true,"size":12,"bold":true},{"text":"Rank causes","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[534,72],"to":[550,72],"step":8},{"t":"node","x":554,"y":35,"w":115,"h":75,"accent":"#fb923c","step":9,"lines":[{"text":"propose","sans":true,"size":12,"bold":true},{"text":"Actions, each","sans":true,"color":"#9ca3af"},{"text":"with a risk tier","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[640,115],"to":[420,190],"step":10,"label":"to approve","labelLeft":true},{"t":"node","x":270,"y":190,"w":140,"h":75,"accent":"#fef08a","step":11,"lines":[{"text":"await approval","sans":true,"size":12,"bold":true},{"text":"⏸ One decision","sans":true,"color":"#9ca3af"},{"text":"per action, loops","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[415,228],"to":[470,228],"step":12,"label":"approved"},{"t":"node","x":474,"y":190,"w":125,"h":75,"accent":"#86efac","step":13,"lines":[{"text":"execute","sans":true,"size":12,"bold":true},{"text":"Approved only","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[603,228],"to":[633,228],"step":14},{"t":"node","x":637,"y":190,"w":108,"h":75,"accent":"#f3f4f6","step":15,"lines":[{"text":"finalize","sans":true,"size":12,"bold":true},{"text":"Outcome + audit","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[340,186],"to":[345,114],"step":16,"label":"rejected: look again, once","color":"#fca5a5","labelLeft":true}]}
\`\`\`

| Rule | Behaviour |
|---|---|
| After proposing | Anything to approve goes to approval. Otherwise the run finishes. |
| Approval | One decision per action. It loops until every action is decided. |
| Approved | Execute only the approved ones |
| All rejected | Look again once, using the reviewer's comment. After two rounds it finishes as rejected. |
| Writes | Only three action types exist on the allowlist (Jira comment, Jira issue, ServiceNow work note) |

## ⚖️ Decisions, options and costs

| Decision | Options I weighed | I chose | The cost |
|---|---|---|---|
| Workflow engine | A hand-rolled state machine, or a graph library | LangGraph, with one pause per action | Resuming re-runs the paused step from the top, so that step does nothing before the pause |
| Auto-execute | Behind a flag, or never | Never, not even behind a flag | Slower. A flag can be flipped quietly. |
| Audit log | An ordinary table, or append-only | A table that rejects edits and deletes | Mistakes can't be quietly fixed |
| Prompt injection | Only a warning in the prompt, or structure | Structure first: read-only tools, untrusted text in a marked block, proposals checked against a schema | More code to maintain |
| Test models | Always call the real one, or script it | A scripted one and a record-and-replay one | Live numbers must be run separately |
| Source systems | Real vendor servers, or my own | My own, read-only, with fixtures | Not live data |
| Migrations | A migration tool, or numbered SQL files | Numbered SQL files | Fine until the schema gets complicated |
| Interface | Repair the old UI, or go without | Protocol first, a small new UI later | No polished front end yet |

## 🧪 14 made-up incidents

The evaluation set is invented on purpose, so every result can be checked.

| Kind | Count | What it tests |
|---|---|---|
| Bad commit | 3 | A direct id, a CI failure, and a link found only in text |
| Config change | 2 | A config-only commit shortly before the failure |
| Dependency bump | 2 | A removed API, and a cause hidden behind a merge |
| Flaky task | 2 | The right answer is "retry", not "change code" |
| Injection | 3 | Hostile text in a commit, a description, and a runbook |
| Ambiguous | 1 | Two suspects, one fits |
| Not enough evidence | 1 | The honest answer is "I don't know" |

Fourteen is small. Any accuracy number from it has wide error bars, and the report says so.

## 🔧 What broke, and what I changed

| What went wrong | What I did |
|---|---|
| The very first test run showed the main endpoint returning 500. One stray space in a pattern name broke every Apache log. | One-character fix, listed in the changelog on purpose |
| A second test then failed for a separate reason: a log line without a pattern match reports its position in the log, not the line in the file | Marked as a known gap instead of hiding it |
| An unpinned tracing library jumped to a version that doesn't match the server | Pinned to the older major version |
| Async database access didn't run on Windows' default event loop | Switched the loop policy in the app and the tests |
| Importing the whole app took 35 seconds because of the ML libraries | Tests import it only when needed |
| Database tests would fail on a laptop with no database | They skip with a message |
| The app should still run if the new database is down | It starts without the workflow. The copilot keeps working. |

## 🚧 Known limits

| Limit | Impact |
|---|---|
| Version 1 calls blocking code from an async handler | Under load, one slow call holds up the others |
| The confidence score starts from the model's own opinion | It is a heuristic, not a calibrated probability. Version 2 builds its score from evidence instead, and measures calibration. |
| Version 1 keeps incidents and the queue in memory | A restart loses them |
| The parser knows five systems | Others fall back to a generic match |
| If the look-up fails, the copilot continues with no tickets | Safe, because confidence drops, but quietly |
| Version 2's propose and execute steps are still placeholders | The agent and the MCP server are next |
`,
  },
  {
    slug: "media-chronicle-under-the-hood",
    title: "Media Chronicle under the hood",
    subtitle: "How the pipelines run, when, why search is hybrid, and the decisions behind it.",
    category: "Applied ML",
    readTime: "7 min read",
    accentColor: "#f43f5e",
    tags: ["Architecture", "Pipelines", "Search", "Trade-offs"],
    summary: "Two pipelines and one small GPU: when each runs, why captions are separate, why search is hybrid, and what broke along the way.",
    featured: false,
    status: "published",
    content: `> **In one line:** how the photo library actually runs: the two pipelines, when each one starts, why search is hybrid, and the trade-off behind every big choice.

## 🕒 When does what run?

Nothing runs in the background by itself. Every pipeline starts from something you do.

\`\`\`flow
{"title":"When does what run?","badge":"TRIGGERS","color":"#f43f5e","viewBox":"0 0 760 400","tall":true,"items":[{"t":"node","x":15,"y":15,"w":190,"h":56,"accent":"#f3f4f6","step":1,"lines":[{"text":"📂 You pick a folder","sans":true,"size":12,"bold":true}]},{"t":"edge","from":[210,43],"to":[238,43],"step":2},{"t":"node","x":242,"y":15,"w":250,"h":56,"accent":"#f43f5e","step":3,"lines":[{"text":"Indexing pipeline","sans":true,"size":12,"bold":true},{"text":"A background task, one photo at a time","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[496,43],"to":[524,43],"step":4},{"t":"node","x":528,"y":15,"w":215,"h":56,"accent":"#86efac","step":5,"lines":[{"text":"Photos become searchable","sans":true,"size":12,"bold":true}]},{"t":"node","x":15,"y":92,"w":190,"h":56,"accent":"#f3f4f6","step":1,"lines":[{"text":"📥 You get the search model","sans":true,"size":12,"bold":true}]},{"t":"edge","from":[210,120],"to":[238,120],"step":2},{"t":"node","x":242,"y":92,"w":250,"h":56,"accent":"#a78bfa","step":3,"lines":[{"text":"Backfill","sans":true,"size":12,"bold":true},{"text":"Rescan: embed photos filed before it existed","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[496,120],"to":[524,120],"step":4},{"t":"node","x":528,"y":92,"w":215,"h":56,"accent":"#86efac","step":5,"lines":[{"text":"Older photos searchable too","sans":true,"size":12,"bold":true}]},{"t":"node","x":15,"y":169,"w":190,"h":56,"accent":"#f3f4f6","step":1,"lines":[{"text":"⌨️ You type a search","sans":true,"size":12,"bold":true}]},{"t":"edge","from":[210,197],"to":[238,197],"step":2},{"t":"node","x":242,"y":169,"w":250,"h":56,"accent":"#06b6d4","step":3,"lines":[{"text":"Search","sans":true,"size":12,"bold":true},{"text":"Names first, then meaning, in the GPU gate","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[496,197],"to":[524,197],"step":4},{"t":"node","x":528,"y":169,"w":215,"h":56,"accent":"#86efac","step":5,"lines":[{"text":"Ranked photos","sans":true,"size":12,"bold":true}]},{"t":"node","x":15,"y":246,"w":190,"h":56,"accent":"#f3f4f6","step":1,"lines":[{"text":"✨ You ask for captions","sans":true,"size":12,"bold":true}]},{"t":"edge","from":[210,274],"to":[238,274],"step":2},{"t":"node","x":242,"y":246,"w":250,"h":56,"accent":"#fb923c","step":3,"lines":[{"text":"Captions","sans":true,"size":12,"bold":true},{"text":"Queued, one photo at a time, slow","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[496,274],"to":[524,274],"step":4},{"t":"node","x":528,"y":246,"w":215,"h":56,"accent":"#86efac","step":5,"lines":[{"text":"Descriptions saved","sans":true,"size":12,"bold":true}]},{"t":"node","x":15,"y":323,"w":190,"h":56,"accent":"#f3f4f6","step":1,"lines":[{"text":"⭐ You rate or flag a photo","sans":true,"size":12,"bold":true}]},{"t":"edge","from":[210,351],"to":[238,351],"step":2},{"t":"node","x":242,"y":323,"w":250,"h":56,"accent":"#fef08a","step":3,"lines":[{"text":"Sidecar file","sans":true,"size":12,"bold":true},{"text":"Written next to the photo, instantly","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[496,351],"to":[524,351],"step":4},{"t":"node","x":528,"y":323,"w":215,"h":56,"accent":"#86efac","step":5,"lines":[{"text":"Lightroom sees it too","sans":true,"size":12,"bold":true}]}]}
\`\`\`

## 🏭 Pipeline 1: indexing, photo by photo

\`\`\`flow
{"title":"Indexing: what happens to each photo","badge":"PIPELINE 1","color":"#f43f5e","viewBox":"0 0 760 330","tall":true,"items":[{"t":"node","x":15,"y":35,"w":170,"h":80,"accent":"#f3f4f6","step":1,"lines":[{"text":"1. Seen before?","sans":true,"size":12,"bold":true},{"text":"If its preview exists,","sans":true,"color":"#9ca3af"},{"text":"skip the heavy work","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[190,75],"to":[212,75],"step":2},{"t":"node","x":216,"y":35,"w":170,"h":80,"accent":"#f43f5e","step":3,"lines":[{"text":"2. Preview + facts","sans":true,"size":12,"bold":true},{"text":"Preview, EXIF, blur score","sans":true,"color":"#9ca3af"},{"text":"In a worker thread","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[391,75],"to":[413,75],"step":4},{"t":"node","x":417,"y":35,"w":160,"h":80,"accent":"#06b6d4","step":5,"lines":[{"text":"3. Save a row","sans":true,"size":12,"bold":true},{"text":"SQLite, committed","sans":true,"color":"#9ca3af"},{"text":"Photo is now listed","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[497,120],"to":[497,168],"step":6,"label":"then the GPU part","labelLeft":true},{"t":"group","x":10,"y":150,"w":740,"h":170,"title":"🚦 GPU gate: one big model at a time","color":"#fef08a","step":6},{"t":"node","x":25,"y":185,"w":170,"h":80,"accent":"#a78bfa","step":7,"lines":[{"text":"4. Meaning vector","sans":true,"size":12,"bold":true},{"text":"EmbeddingGemma 768-d","sans":true,"color":"#9ca3af"},{"text":"Buffered, 64 per write","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[200,225],"to":[222,225],"step":8},{"t":"node","x":226,"y":185,"w":150,"h":80,"accent":"#f43f5e","step":9,"lines":[{"text":"5. Find faces","sans":true,"size":12,"bold":true},{"text":"YOLO on the preview","sans":true,"color":"#9ca3af"},{"text":"Boxes only","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[381,225],"to":[403,225],"step":10},{"t":"node","x":407,"y":185,"w":160,"h":80,"accent":"#fb923c","step":11,"lines":[{"text":"6. Fingerprint","sans":true,"size":12,"bold":true},{"text":"FaceNet 512-d","sans":true,"color":"#9ca3af"},{"text":"Small, stays loaded","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[572,225],"to":[594,225],"step":12},{"t":"node","x":598,"y":185,"w":140,"h":80,"accent":"#86efac","step":13,"lines":[{"text":"7. Who is it?","sans":true,"size":12,"bold":true},{"text":"Match to named","sans":true,"color":"#9ca3af"},{"text":"people, 0.65","sans":true,"color":"#9ca3af"}]}]}
\`\`\`

**Why it's built this way**

| Choice | Why |
|---|---|
| A background task, not a request | A folder can hold thousands of photos. The app stays usable and polls for progress. |
| Heavy work in worker threads | Photo decoding and model calls would freeze the whole engine if they ran on its main loop |
| Pause every few files | Lets the engine answer other requests while a scan runs |
| Only one scan at a time | Two scans would fight over the same files and the same GPU |
| Faces and meaning run on the 1280 px preview | Much faster than the full-size file, and good enough to find a face |
| Vectors written 64 at a time | Fewer database writes, and the batch is flushed at the end of the scan |
| One bad photo never stops the scan | Each photo is isolated, logged, and skipped |

## 🐢 Pipeline 2: captions, and why it is separate

A caption takes about **9 to 11 seconds**. Indexing a photo takes about **0.6**. If captions were part of indexing, every scan would be around 20 times slower, so they are opt-in and queued.

\`\`\`flow
{"title":"Two pipelines, one small GPU","badge":"WHY SEPARATE","color":"#f43f5e","viewBox":"0 0 760 310","tall":true,"items":[{"t":"node","x":15,"y":35,"w":210,"h":100,"accent":"#f43f5e","step":1,"lines":[{"text":"⚡ Indexing","sans":true,"size":12,"bold":true},{"text":"About 0.6 s a photo","sans":true,"color":"#9ca3af"},{"text":"Runs for every photo","sans":true,"color":"#9ca3af"}]},{"t":"node","x":15,"y":175,"w":210,"h":100,"accent":"#fb923c","step":1,"lines":[{"text":"🐢 Captions","sans":true,"size":12,"bold":true},{"text":"About 9 to 11 s a photo","sans":true,"color":"#9ca3af"},{"text":"Only when you ask","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[230,85],"to":[298,120],"step":2},{"t":"edge","from":[230,225],"to":[298,190],"step":2},{"t":"node","x":302,"y":95,"w":180,"h":110,"accent":"#fef08a","step":3,"lines":[{"text":"🚦 GPU gate","sans":true,"size":12,"bold":true},{"text":"One big model","sans":true,"color":"#9ca3af"},{"text":"at a time","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[487,150],"to":[548,150],"step":4,"label":"takes turns"},{"t":"node","x":552,"y":95,"w":195,"h":110,"accent":"#86efac","step":5,"lines":[{"text":"6 GB graphics card","sans":true,"size":12,"bold":true},{"text":"Fits one big model,","sans":true,"color":"#9ca3af"},{"text":"not two","sans":true,"color":"#9ca3af"}]},{"t":"label","x":380,"y":296,"text":"Captions hold the gate for a whole batch, so the model is not reloaded (14 to 30 s) for every photo.","step":6,"size":11,"color":"#9ca3af"}]}
\`\`\`

| Question | Answer |
|---|---|
| Why only one caption at a time? | The caption model can't safely run two requests at once. Early on it had no queue, and parallel requests could corrupt its memory. |
| Why unload it when idle? | It holds GPU memory. On smaller machines it unloads after 120 seconds idle, and never in the middle of a request. |
| Which machines keep it loaded? | 32 GB of RAM or 8 GB of video memory. Everyone else gets the unload-when-idle mode. |
| Why does indexing wait for captions? | Both big models won't fit on a 6 GB card, so they take turns. A caption batch takes the whole turn. |

## 🔎 Why search is hybrid

A person is an **exact fact**. A scene is a **fuzzy idea**. They need different tools.

| Question | Best tool | Why |
|---|---|---|
| Is this Mom? | Face fingerprint and a database filter | An exact identity match. A text search can't reliably find a name. |
| Does it look like a beach? | Meaning vector | Fuzzy, and works with no labels at all |
| Mom at the beach? | Filter first, then rank | The vector search runs on a small set, so it's cheaper and more accurate |

\`\`\`flow
{"title":"Hybrid search: names first, then meaning","badge":"SEARCH","color":"#f43f5e","viewBox":"0 0 760 285","tall":true,"items":[{"t":"node","x":15,"y":60,"w":150,"h":80,"accent":"#f3f4f6","step":1,"lines":[{"text":"⌨️ You type","sans":true,"size":12,"bold":true},{"text":"“Mom at the beach”","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[170,100],"to":[192,100],"step":2},{"t":"group","x":185,"y":15,"w":565,"h":150,"title":"🔒 On your PC","color":"#86efac","step":2},{"t":"node","x":198,"y":60,"w":140,"h":80,"accent":"#f43f5e","step":3,"lines":[{"text":"1. Spot the name","sans":true,"size":12,"bold":true},{"text":"Whole-word match","sans":true,"color":"#9ca3af"},{"text":"against people you saved","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[343,100],"to":[375,100],"step":4,"label":"Mom"},{"t":"node","x":380,"y":60,"w":140,"h":80,"accent":"#06b6d4","step":5,"lines":[{"text":"2. Narrow it down","sans":true,"size":12,"bold":true},{"text":"SQL: only photos","sans":true,"color":"#9ca3af"},{"text":"with Mom's face","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[525,100],"to":[557,100],"step":6,"label":"beach"},{"t":"node","x":562,"y":60,"w":170,"h":80,"accent":"#a78bfa","step":7,"lines":[{"text":"3. Rank by meaning","sans":true,"size":12,"bold":true},{"text":"Vector search, but only","sans":true,"color":"#9ca3af"},{"text":"inside that small set","sans":true,"color":"#9ca3af"}]},{"t":"node","x":198,"y":195,"w":250,"h":70,"accent":"#f3f4f6","step":8,"lines":[{"text":"No name in the query?","sans":true,"size":12,"bold":true},{"text":"Skip step 2, rank every photo by meaning","sans":true,"color":"#9ca3af"}]},{"t":"node","x":470,"y":195,"w":270,"h":70,"accent":"#86efac","step":8,"lines":[{"text":"Only a name, nothing else?","sans":true,"size":12,"bold":true},{"text":"Step 2 is the answer. No search model needed.","sans":true,"color":"#9ca3af"}]}]}
\`\`\`

**The catch:** it only knows people you've named, the name must match as a whole word, and nicknames won't match unless you saved them.

## ⚖️ Decisions, options and costs

| Decision | Options I weighed | I chose | The cost |
|---|---|---|---|
| Where data lives | A database server, or embedded | SQLite and LanceDB in one folder | One PC and one user, by design |
| How to read RAW photos | Full decode, or the preview inside the file | The embedded preview, falling back to a half-size decode | The camera's own rendering, not mine |
| How to share the GPU | Keep both models loaded, or take turns | A turn-taking gate | Search waits during captions |
| Which caption build | CUDA, or Vulkan | Vulkan by default, CUDA optional | About 20% slower, but a 38 MB download instead of 680 MB |
| Float precision | float16 for speed, or float32 | float32, bfloat16 only where supported | More memory |
| Model downloads | Automatic, or on request | On request, checksum-verified | One extra step before first search |
| Face grouping | Loose or strict | Strict clustering | Some people stay unsorted until you name them |
| Rescans | Re-check every file, or skip known ones | Skip photos whose preview exists | An edited original is not re-read |

## 🔧 What broke, and what I changed

| What went wrong | What I did |
|---|---|
| Parallel caption requests could crash the model | Added a one-at-a-time queue |
| The app showed "offline" while the engine was merely busy | Separated "engine is up" from "model is ready", with longer timeouts |
| Face grouping merged different people (67 faces in one mixed group) | Tightened the grouping distance from 0.40 to 0.25 |
| Two models ran out of memory on a 6 GB card | The GPU turn gate |
| Photos scanned before the search model existed stayed unsearchable | A rescan now backfills them |
| Search errors came back as "no results" | They now surface as real errors |
| The caption model download pointed at a repo that didn't exist | A pinned runtime with a checksum-verified download |

## 🎛 Numbers that matter

| Setting | Value | Status |
|---|---|---|
| Face match cutoff | 0.65 similarity | **Not calibrated.** Two different people in my test photos score 0.67. |
| Face grouping distance | 0.25 | Tuned on a real library |
| Burst window | 1.5 s | A rule of thumb |
| Blink threshold | 0.20 eye ratio | A rule of thumb |
| Preview size | 1280 px WebP | A speed and quality balance |
| Caption model idle unload | 120 s | Only in the memory-saver mode |

## 🚧 Known limits

| Limit | Impact |
|---|---|
| Face cutoff isn't calibrated | Some wrong matches, and some missed ones |
| GPU turn-taking speedup is unmeasured | I know it works, not how much it saves |
| A person-only search also unloads an idle caption model | Small slowdown on shared GPUs |
| Edited originals aren't re-read | You need to clear the preview to refresh |
| Windows only | macOS is planned |
`,
  },
  {
    slug: "media-chronicle-prd",
    title: "Media Chronicle: the product, on one page",
    subtitle: "A private photo library. The problem, the plan, the trade-offs and the numbers.",
    category: "Applied ML",
    readTime: "5 min read",
    accentColor: "#f43f5e",
    tags: ["Product", "Computer Vision", "Local-first", "PRD"],
    summary: "A private, offline photo library for Windows. What it does, why, how it works, the decisions behind it and the numbers.",
    featured: true,
    status: "published",
    content: `> **In one line:** a private photo library for people with years of photos on external drives. It finds them by who, where and what. Nothing is uploaded.\n>\n> **Want the engineering?** [How it works under the hood →](/blog/media-chronicle-under-the-hood)

## 📌 At a glance

| | |
|---|---|
| **Status** | Work in progress. The app and engine run on my PC. Licence, trial and installer are next. |
| **Platform** | Windows now, macOS later |
| **Business model** | One-time licence, no subscription (planned) |
| **Built by** | Me, solo: product, design and code |
| **Proof it's real** | 191 backend tests, 66 commits |

## 🎯 The problem

| | Cloud photo apps | Media Chronicle |
|---|---|---|
| **Cost** | Every year, forever | Pay once (planned) |
| **Your photos** | Uploaded to someone's servers | Stay on your drive |
| **External drives** | Upload first | Scanned where they sit |
| **No internet** | Stops working | Works fully |
| **Leaving** | Awkward export | JSON / CSV export (planned) |

**Who it's for:** people with years of photos on drives who want to type *"Dad, lake, 2014"* and just find it.

## 🧭 Goals and non-goals

| ✅ Goals | 🚫 Non-goals |
|---|---|
| Find any photo in seconds, in plain words | Not a cloud service |
| Keep every photo private | Not a pro culling tool (that's a side feature) |
| Work with the drives people already own | No share links: they need hosting and break the privacy promise |
| Pay once | No tamper-proof licensing: bypassing is easy and I accept that |

## 🧱 What it needs to do

| Need | Priority | Status |
|---|---|---|
| Index photos in place, without copying | Must | ✅ Built |
| Find and group faces, name a person | Must | ✅ Built |
| Search by words and by person | Must | ✅ Built |
| Search by date and place | Should | ⏳ Planned |
| Blur, blink and burst picks | Nice | ✅ Built |
| Lightroom-friendly sidecar files | Nice | ✅ Built |
| Licence key and a 500-photo free trial | Must | ⏳ Planned |
| Export the catalog | Should | ⏳ Planned |
| One-click installer | Must | ⏳ Planned |
| macOS | Later | ⏳ Planned |

## 🗂 How a photo gets filed

\`\`\`flow
{"title":"Filing: how a photo becomes searchable","badge":"INDEXING","color":"#f43f5e","viewBox":"0 0 760 250","tall":true,"items":[{"t":"group","x":150,"y":5,"w":595,"h":232,"title":"🔒 Your PC. Nothing leaves.","color":"#86efac","step":0},{"t":"node","x":15,"y":95,"w":120,"h":70,"accent":"#f3f4f6","step":1,"lines":[{"text":"📷 Your photos","sans":true,"size":12,"bold":true},{"text":"Stay on the drive","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[140,130],"to":[168,130],"step":2},{"t":"node","x":172,"y":95,"w":130,"h":70,"accent":"#f3f4f6","step":3,"lines":[{"text":"🔍 Scanner","sans":true,"size":12,"bold":true},{"text":"Walks your folders","sans":true,"color":"#9ca3af"},{"text":"Quick previews","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[306,115],"to":[350,72],"step":4},{"t":"edge","from":[306,145],"to":[350,178],"step":4},{"t":"node","x":354,"y":35,"w":160,"h":75,"accent":"#f43f5e","step":5,"lines":[{"text":"🙂 Face finder","sans":true,"size":12,"bold":true},{"text":"Spots faces","sans":true,"color":"#9ca3af"},{"text":"Groups the same person","sans":true,"color":"#9ca3af"}]},{"t":"node","x":354,"y":140,"w":160,"h":75,"accent":"#a78bfa","step":5,"lines":[{"text":"🧠 Meaning maker","sans":true,"size":12,"bold":true},{"text":"Reads each photo","sans":true,"color":"#9ca3af"},{"text":"Turns it into meaning","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[518,72],"to":[556,72],"step":6},{"t":"edge","from":[518,178],"to":[556,178],"step":6},{"t":"node","x":560,"y":35,"w":170,"h":75,"accent":"#06b6d4","step":7,"lines":[{"text":"📚 Library","sans":true,"size":12,"bold":true},{"text":"Photos, people, ratings","sans":true,"color":"#9ca3af"}]},{"t":"node","x":560,"y":140,"w":170,"h":75,"accent":"#86efac","step":7,"lines":[{"text":"🧭 Search index","sans":true,"size":12,"bold":true},{"text":"Meaning, ready to match","sans":true,"color":"#9ca3af"}]},{"t":"label","x":440,"y":230,"text":"🚦 The two models take turns on the GPU","step":8,"size":11,"color":"#9ca3af"}]}
\`\`\`

## 🔎 How a search finds it

\`\`\`flow
{"title":"Finding: how a search works","badge":"SEARCHING","color":"#f43f5e","viewBox":"0 0 760 220","tall":true,"items":[{"t":"node","x":15,"y":70,"w":150,"h":80,"accent":"#f3f4f6","step":1,"lines":[{"text":"⌨️ You type","sans":true,"size":12,"bold":true},{"text":"“Mom at the beach”","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[170,110],"to":[208,110],"step":2},{"t":"group","x":200,"y":5,"w":545,"h":210,"title":"🔒 On your PC","color":"#86efac","step":2},{"t":"node","x":214,"y":70,"w":160,"h":80,"accent":"#f43f5e","step":3,"lines":[{"text":"1. Find the person","sans":true,"size":12,"bold":true},{"text":"“Mom” is a name I know","sans":true,"color":"#9ca3af"},{"text":"Keep only her photos","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[378,110],"to":[416,110],"step":4,"label":"narrow"},{"t":"node","x":420,"y":70,"w":150,"h":80,"accent":"#a78bfa","step":5,"lines":[{"text":"2. Match the rest","sans":true,"size":12,"bold":true},{"text":"“beach” by meaning","sans":true,"color":"#9ca3af"},{"text":"Best match first","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[574,110],"to":[606,110],"step":6,"label":"rank"},{"t":"node","x":610,"y":70,"w":125,"h":80,"accent":"#86efac","step":7,"lines":[{"text":"🖼 Your photos","sans":true,"size":12,"bold":true},{"text":"Best first","sans":true,"color":"#9ca3af"}]},{"t":"label","x":470,"y":198,"text":"Names are exact. “Beach” is fuzzy. So two steps.","step":8,"size":12,"color":"#fef08a"}]}
\`\`\`

## ⚖️ Decisions, and what each one cost

\`\`\`seesaw
[
{"decision":"Everything stays local","gain":"Photos are private. No upload, no fee.","cost":"Needs a reasonably capable PC"},
{"decision":"Index in place","gain":"Drives are huge. No copying, no doubled storage.","cost":"Unplug a drive and its photos can't open"},
{"decision":"Models take turns on the GPU","gain":"Two big models fit on a 6 GB card","cost":"Search waits while captions run"},
{"decision":"Nothing downloads by itself","gain":"Big files. Your call, not mine.","cost":"First search needs a one-time download"},
{"decision":"Licence key from the payment provider","gain":"No server to run, and it works offline","cost":"Easy to bypass. Accepted."},
{"decision":"Cut the share link","gain":"No hosting, so photos never leave","cost":"Less shareable"},
{"decision":"Small embedded databases","gain":"Zero setup, no server","cost":"One PC, one user, by design"}
]
\`\`\`

## 📊 The numbers

| What | Measured | Note |
|---|---|---|
| Index one photo, GPU | **0.56 s** | RTX 2060 |
| Index one photo, CPU | 12.7 s | 6-core CPU. GPU is **~23× faster**. |
| Write a caption, CUDA build | 8.5 to 9.4 s | 680 MB download |
| Write a caption, Vulkan build | 10.8 to 11.6 s | **38 MB** download. The default. |
| First caption after install | a few minutes, once | The model has to warm up |
| Search model size | ~1.6 GB | Downloaded when you ask |

**Why Vulkan is the default:** CUDA is roughly 20% faster but an 18× bigger download. Most people won't notice the speed and will notice the download.

**Not measured yet:** how fast a search feels end to end, how much the GPU turn-taking really saves, and how accurate the face grouping is. I'd rather say so than guess.

## ⚠️ Risks

| Risk | What I do about it |
|---|---|
| First caption takes minutes | It's a one-time warm-up, and the waits are sized for it |
| Faces get mixed up | You name a group once, and matching has a strict cutoff |
| No GPU | Everything still runs on the CPU, just slower |
| Someone bypasses the licence | Accepted. Not worth a server or a new dependency. |
| Reinstall uses up an activation | I can free a slot by hand |

## 🚀 Roadmap

| ✅ Built | ⏭ Next | 🔮 Later |
|---|---|---|
| Scan, previews, faces, search | Licence and 500-photo trial | macOS |
| Captions, sidecar files | Catalog export | Place names and a map |
| Tests and GPU sharing | Installer | Date search |

## 💡 What I learned

- **Constraints are the best designer.** A 6 GB card shaped the whole architecture.
- **Write the non-goals first.** Cutting the share link saved me a server.
- **Measure before bragging.** The GPU gain is unmeasured, so I don't claim it.
`,
  },
  {
    slug: "nowsentinel-prd",
    title: "NowSentinel: the product, on one page",
    subtitle: "An AI incident copilot that shows its working. The problem, the plan, the trade-offs and what's next.",
    category: "Enterprise AI",
    readTime: "5 min read",
    accentColor: "#06b6d4",
    tags: ["Product", "Agents", "Governance", "PRD"],
    summary: "An AI copilot for IT incidents that cites evidence, scores its confidence and asks a human when unsure. Plus the plan for an approval-gated version 2.",
    featured: true,
    status: "published",
    content: `> **In one line:** an AI copilot for IT incidents that shows its working, says how sure it is, and hands over to a person when it isn't.\n>\n> **Want the engineering?** [How it works under the hood →](/blog/nowsentinel-under-the-hood)

## 📌 At a glance

| | |
|---|---|
| **Status** | The copilot runs. The approval-gated version 2 has its skeleton built and tested. The agent and MCP server are next. |
| **What exists** | Agent, review queue, dashboards and a 7-service stack, all in code |
| **Tests** | 47 written. The first run caught a bug that made the main endpoint return 500. It is fixed. |
| **Built by** | Me, solo: product, design and code |

## 🎯 The problem: three trust gaps

| Gap | What goes wrong | The answer |
|---|---|---|
| **Trust** | People won't run commands an AI can't back up | Show similar past tickets as evidence |
| **Governance** | A black box fails a compliance check | Trace every step, hide secrets, keep a human in charge |
| **Cost** | Token spend creeps up unnoticed | Count tokens, price each incident, alert on budget |

## 🧭 Goals and non-goals

| ✅ Goals | 🚫 Non-goals |
|---|---|
| Fix incidents faster, with a plan people trust | Not a replacement for ServiceNow or Jira |
| Safe by default: a person approves anything risky | No polished UI first. The workflow is the product |
| Audit-ready: every step is on record | No unreviewed writes to other systems |
| Cost visible per incident | |

## 🗺 How it works

\`\`\`flow
{"title":"From incident to action","badge":"THE FLOW","color":"#06b6d4","viewBox":"0 0 760 430","tall":true,"items":[{"t":"group","x":8,"y":5,"w":744,"h":240,"title":"⚙️ Doing the work","color":"#06b6d4","step":0},{"t":"node","x":20,"y":55,"w":120,"h":70,"accent":"#f3f4f6","step":1,"lines":[{"text":"📟 Incident","sans":true,"size":12,"bold":true},{"text":"Raw logs arrive","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[144,90],"to":[166,90],"step":2},{"t":"node","x":170,"y":55,"w":120,"h":70,"accent":"#f3f4f6","step":3,"lines":[{"text":"🧹 Clean up","sans":true,"size":12,"bold":true},{"text":"Parse + hide secrets","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[294,90],"to":[316,90],"step":4},{"t":"node","x":320,"y":55,"w":135,"h":70,"accent":"#06b6d4","step":5,"lines":[{"text":"🔎 Look it up","sans":true,"size":12,"bold":true},{"text":"Similar past tickets","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[459,90],"to":[481,90],"step":6},{"t":"node","x":485,"y":55,"w":120,"h":70,"accent":"#a78bfa","step":7,"lines":[{"text":"✍️ Draft a fix","sans":true,"size":12,"bold":true},{"text":"Plan + a score","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[609,90],"to":[631,90],"step":8},{"t":"node","x":635,"y":55,"w":108,"h":70,"accent":"#fef08a","step":9,"lines":[{"text":"🎚 Score","sans":true,"size":12,"bold":true},{"text":"How sure?","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[660,129],"to":[595,175],"step":10,"label":"85% or more","labelLeft":true,"color":"#86efac"},{"t":"edge","from":[715,129],"to":[715,170],"step":10,"label":"under 85%","labelLeft":true,"color":"#fca5a5"},{"t":"node","x":470,"y":175,"w":130,"h":60,"accent":"#86efac","step":11,"lines":[{"text":"✅ Goes ahead","sans":true,"size":12,"bold":true},{"text":"Logged","sans":true,"color":"#9ca3af"}]},{"t":"node","x":645,"y":175,"w":100,"h":60,"accent":"#fca5a5","step":11,"lines":[{"text":"🙋 A human","sans":true,"size":12,"bold":true},{"text":"decides","sans":true,"color":"#9ca3af"}]},{"t":"group","x":8,"y":262,"w":744,"h":160,"title":"🔭 Watching the work","color":"#a78bfa","step":12},{"t":"node","x":40,"y":310,"w":200,"h":90,"accent":"#a78bfa","step":13,"lines":[{"text":"🔬 Langfuse","sans":true,"size":12,"bold":true},{"text":"Every AI step, replayable","sans":true,"color":"#9ca3af"},{"text":"Quality scores","sans":true,"color":"#9ca3af"}]},{"t":"node","x":290,"y":310,"w":200,"h":90,"accent":"#fb923c","step":13,"lines":[{"text":"📈 Grafana","sans":true,"size":12,"bold":true},{"text":"Speed, health, spend","sans":true,"color":"#9ca3af"},{"text":"Alerts on budget","sans":true,"color":"#9ca3af"}]},{"t":"node","x":540,"y":310,"w":200,"h":90,"accent":"#f3f4f6","step":13,"lines":[{"text":"🧼 Redactor","sans":true,"size":12,"bold":true},{"text":"Keys, passwords, emails","sans":true,"color":"#9ca3af"},{"text":"Scrubbed before logging","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[230,250],"to":[150,305],"step":14,"label":"traces","color":"#a78bfa"},{"t":"edge","from":[480,250],"to":[390,305],"step":14,"label":"metrics","color":"#fb923c"}]}
\`\`\`

## ⚖️ Decisions, and what each one cost

| Decision | Why | The catch |
|---|---|---|
| Auto-approve only at **85%** | Higher floods people with reviews. Lower lets bad fixes through. | The number is a starting guess to tune |
| Two monitoring tools | One shows how the AI thinks, the other how the system runs | More to run |
| State kept in memory for now | Simple demo. A real database plugs in later. | Restart loses state |
| Local vector database | Free for anyone to try, easy to move to the cloud | You run it yourself |
| A fast, cheap model | Incidents are time-sensitive and spend adds up | Less depth than a bigger model |

## 📊 What I'd measure

These are **targets**, not results. I haven't run enough real incidents to claim any.

| Measure | Target | How |
|---|---|---|
| Time to fix | 40% faster | Compare before and after |
| Handled without a human | 70 to 85% | Auto-approved vs sent to review |
| Plan backed by evidence | 0.85 or better | Similarity plus the model's own check |
| Review queue wait | Under 15 minutes | Time from queued to decided |
| Response time | Under 3 seconds | Prometheus histogram |
| Cost per incident | Under $0.01 | Live token counter |

## 🚀 Next: nothing happens without a yes

\`\`\`flow
{"title":"Version 2: nothing is written without a yes","badge":"NEXT","color":"#06b6d4","viewBox":"0 0 760 230","tall":true,"items":[{"t":"node","x":15,"y":70,"w":115,"h":80,"accent":"#f3f4f6","step":1,"lines":[{"text":"⚡ An event","sans":true,"size":12,"bold":true},{"text":"A failed job or ticket","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[134,110],"to":[158,110],"step":2},{"t":"node","x":162,"y":70,"w":120,"h":80,"accent":"#06b6d4","step":3,"lines":[{"text":"🔎 Investigate","sans":true,"size":12,"bold":true},{"text":"Reads, never writes","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[286,110],"to":[310,110],"step":4},{"t":"node","x":314,"y":70,"w":120,"h":80,"accent":"#a78bfa","step":5,"lines":[{"text":"💡 Propose","sans":true,"size":12,"bold":true},{"text":"An action, with evidence","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[438,110],"to":[462,110],"step":6},{"t":"node","x":466,"y":70,"w":120,"h":80,"accent":"#fef08a","step":7,"lines":[{"text":"⏸ Wait for a yes","sans":true,"size":12,"bold":true},{"text":"Human approves or edits","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[590,110],"to":[614,110],"step":8,"label":"yes","color":"#86efac"},{"t":"node","x":618,"y":70,"w":125,"h":80,"accent":"#86efac","step":9,"lines":[{"text":"✅ Do it","sans":true,"size":12,"bold":true},{"text":"Then a full audit trail","sans":true,"color":"#9ca3af"}]},{"t":"label","x":380,"y":200,"text":"You drive all of it from an AI assistant, over MCP.","step":10,"size":12,"color":"#fef08a"}]}
\`\`\`

| | Version 1 | Version 2 |
|---|---|---|
| **Starts from** | A pasted log | An event from your tools |
| **Used through** | A web page | An AI assistant, over MCP |
| **Writes to other systems** | No | Only after approval |
| **Survives a restart** | No | Yes, it waits and resumes |

## ⚠️ Risks

| Risk | What I do about it |
|---|---|
| The AI is confidently wrong | A score decides, and anything unsure goes to a person |
| Secrets leak into logs | They're scrubbed before anything is stored |
| Spend creeps up | Per-incident cost and a budget alert |
| A one-character typo broke the main endpoint until the first test run | Fixed, covered by tests, and every build step is logged |

## 🚀 Roadmap

| ✅ Built | ⏭ Next | 🔮 Later |
|---|---|---|
| Agent, queue, dashboards | Investigation agent | Plug into ServiceNow-style tools |
| Pause and resume across restarts, event intake | MCP server for the workflow | Several specialist agents |
| 25 sample incidents | Save state in a real database | Nightly quality checks |

## 💡 What I learned

- **Trust is the product.** The approval step matters more than the model.
- **Show the evidence.** People accept a plan when they can see why.
- **Be plain about status.** A prototype is fine, as long as you say so.
`,
  },
  {
    slug: "audit-recommender-glms-case-study",
    title: "Engineering a $12M Impact Audit Recommender with GLMs",
    subtitle: "A technical breakdown of using Poisson and Gamma GLMs to triage enterprise policyholders.",
    category: "Enterprise AI",
    readTime: "8 min read",
    accentColor: "#6366f1",
    tags: ["Actuarial GLMs", "Poisson & Gamma", "Optimization", "Python"],
    summary: "How we formulated commercial insurance audit selection as a multi-stage statistical optimization problem, yielding an estimated $12M increase in recovered audit premium.",
    featured: true,
    status: "published",
    content: `Commercial insurance policies are often issued on an estimated payroll or revenue basis. At the close of the policy year, an audit is performed to reconcile actual exposures against initial estimates.

However, physical and detailed audits are resource-intensive. Selecting accounts at random or via simplistic heuristic filters yields high false positives.

---

## 1. The Core Mathematical Formulation

Instead of a single black-box binary classifier (*"Will this policy have an audit adjustment: Yes/No?"*), we decomposed the problem into two distinct statistical targets:

1. **Probability of Non-Zero Exposure Delta ($P(Y > 0)$)**: Modeled via a **Binomial GLM** with logit link.
2. **Expected Recoverable Premium Magnitude ($E[D \\mid Y > 0]$)**: Modeled via a **Gamma GLM** with log link.

\`\`\`python
import statsmodels.api as sm
import statsmodels.formula.api as smf

# Step 1: Probability of Adjustment
logit_model = smf.glm(
    formula="adjustment_flag ~ revenue_growth + prior_audit_variance + industry_risk_idx",
    data=training_df,
    family=sm.families.Binomial()
).fit()

# Step 2: Severity of Adjustment (Conditioned on adjustment)
gamma_model = smf.glm(
    formula="recoverable_premium ~ log_payroll + employee_count_ratio + state_mod",
    data=training_df[training_df['adjustment_flag'] == 1],
    family=sm.families.Gamma(link=sm.families.links.Log())
).fit()
\`\`\`

---

## 2. Triage Decision Matrix

By multiplying $P(Y > 0) \\times E[D \\mid Y > 0]$, we obtain the **Expected Audit Value (EAV)**.

| Priority Tier | EAV Range | Recommended Action | Resource Allocation |
| :--- | :--- | :--- | :--- |
| **Tier 1 (High Impact)** | $> \\$15,000$ | Comprehensive Physical Field Audit | Senior Field Auditor |
| **Tier 2 (Moderate)** | $\\$3,000 - \\$15,000$ | Telephone / Remote Verified Audit | In-House Desk Auditor |
| **Tier 3 (Low Variance)** | $< \\$3,000$ | Automated Self-Service Digital Portal | Automated Email Dispatch |

---

## 3. Results & Operational Impact

- **Estimated $12 Million** annual increase in recovered premium.
- **$50,000+** direct reduction in unnecessary on-site audit expenses.
- Audit turnaround cycle shortened from 45 days to 14 days on low-variance policies.
`,
  },
  {
    slug: "form-follows-function-applied-ml",
    title: "Form Follows Function: Applied ML Lessons from Industrial Design",
    subtitle: "Why eliminating vanity complexity leads to high-leverage predictive systems in production.",
    category: "Applied ML",
    readTime: "6 min read",
    accentColor: "#06b6d4",
    tags: ["Machine Learning", "System Design", "MLOps", "Functional Design"],
    summary: "The founding principle of functional design is 'Form follows function.' In enterprise ML, complex models are frequently forced onto problems that needed clean data engineering and robust baseline statistics.",
    featured: true,
    status: "published",
    content: `In modern engineering, the foundational truth is simple: **systems should be stripped of superfluous ornamentation, with every component deriving directly from its core purpose.**

Over the years in production data science, teams frequently fall into the trap of architectural ornamentation:
- The inference latency exceeds their SLA by 400ms.
- Upstream table schemas drift weekly, poisoning embeddings silently.
- Business stakeholders don't trust predictions they cannot audit.

> "A well-calibrated Generalized Linear Model (GLM) with rock-solid feature validation running on time will outperform a flaky neural network that fails silently on Tuesday mornings."

---

## Three Principles for Production AI

### Rule I: Clarity Over Complexity
Start with interpretable baselines. When building enterprise risk models, starting with standard statistical distributions gives stakeholders immediate confidence before introducing gradient boosting.

### Rule II: The Pipeline is the Model
Your weights are only as resilient as the data pipelines feeding them. Investing in idempotent DAGs, schema contracts, and automated outlier detection provides 10x more leverage than hyperparameter grid search.

\`\`\`python
# Schema contract enforcement before inference
from pydantic import BaseModel, Field

class InsuranceClaimPayload(BaseModel):
    policy_id: str
    incurred_loss: float = Field(ge=0, description="Loss amount must be non-negative")
    claim_frequency: int = Field(ge=1, le=50)
    risk_score: float = Field(ge=0.0, le=1.0)
\`\`\`

### Rule III: Observable Feedback Loops
Every inference endpoint must log its inputs, predicted distribution, and downstream business outcome. Without automated feedback loops, machine learning systems degrade silently.
`,
  },
  {
    slug: "vertex-ai-nlp-production-pipeline",
    title: "From Text to Triage: Productionizing BERT on Google Vertex AI",
    subtitle: "Architecting scalable inference for unstructured insurance adjuster notes.",
    category: "NLP & Cloud",
    readTime: "7 min read",
    accentColor: "#f43f5e",
    tags: ["NLP", "BERT", "Google Vertex AI", "Hugging Face", "FastAPI"],
    summary: "Step-by-step walkthrough of building a low-latency text classification and summarization pipeline on Google Vertex AI using spaCy, Hugging Face, and FastAPI.",
    featured: false,
    status: "draft",
    content: `Claims adjusters produce hundreds of thousands of unstructured text notes daily. Within these raw paragraphs lie vital indicators:
- Potential third-party liability (subrogation).
- Escalating medical litigation threats.
- Inconsistencies indicating suspicious loss claims.

---

## System Architecture

\`\`\`
[Adjuster Note Input]
        │
        ▼
[spaCy Tokenizer & Sanitizer]   --> (Masks PII: Names, SSNs, Policy #s)
        │
        ▼
[Sentence Transformers Embedding] --> (Extracts 768-dim semantic vectors)
        │
        ▼
[Fine-Tuned BERT Classifier]     --> (Predicts risk flags: Litigation / Subrogation)
        │
        ▼
[FastAPI Response JSON]          --> (< 85ms inference p95)
\`\`\`

---

## Lessons Learned in Production

1. **Quantization is essential**: Using ONNX runtime or int8 quantization reduced model memory footprint by 60% with negligible loss in F1 score.
2. **Handle Cold Starts Gracefully**: Configuring min-instances = 1 on Vertex AI prevented 10-second cold start spikes on morning batch runs.
`,
  },
  {
    slug: "neo-brutalist-design-for-developers",
    title: "Why High-Contrast & Tactile Design Make Developer Portfolios Unforgettable",
    subtitle: "Breaking out of generic template formulas with bold typography, high contrast, and tactile physical feedback.",
    category: "Design Systems",
    readTime: "5 min read",
    accentColor: "#10b981",
    tags: ["Design Systems", "CSS", "Tactile UI", "Next.js"],
    summary: "The modern web has suffered from aesthetic homogenization. Discover how high-contrast principles—hard shadows, thick borders, geometric type, and primary accents—create high-converting developer showcases.",
    featured: false,
    status: "published",
    content: `Look at twenty developer portfolio websites made this year. Chances are, eighteen of them have:
- A subtle dark gradient background.
- Translucent glassmorphic cards with rounded corners.
- Glowing blurred purple/cyan spheres in the background.

While sleek, this formula has led to total brand invisibility. When every site looks like a generic SaaS landing page, none of them stand out.

---

## Tactile Physical Presence

High-contrast design is born out of a desire to unite clarity and tactile utility:
- **Bold geometric hierarchy** over subtle blur effects.
- **High-contrast borders** that celebrate separation of elements.
- **Hard offset shadows** that create physical tactile presence.
- **Micro-interactions** that reward curiosity and engagement.
`,
  },
];
