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
    content: `> **In one line:** a private photo library for people with years of photos on external drives. It finds them by who, where and what. Nothing is uploaded.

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

| Decision | Why | The catch |
|---|---|---|
| Everything stays local | Photos are private. No upload, no fee. | Needs a reasonably capable PC |
| Index in place | Drives are huge. Copying doubles the storage. | Unplug a drive and its photos can't open |
| Two big models take turns on the GPU | A 6 GB card can't hold both at once | Search waits while captions run |
| Nothing downloads by itself | Big files. Your call, not mine. | First search needs a one-time download |
| Licence key from the payment provider | No server to run, and it works offline | Easy to bypass. Accepted. |
| Cut the share link | Needs hosting, breaks "photos never leave" | Less shareable |
| Small embedded databases, no server | Zero setup | One PC, one user, by design |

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
    content: `> **In one line:** an AI copilot for IT incidents that shows its working, says how sure it is, and hands over to a person when it isn't.

## 📌 At a glance

| | |
|---|---|
| **Status** | Prototype written. Being rebuilt as an approval-gated workflow. |
| **What exists** | Agent, review queue, dashboards and a 7-service stack, all in code |
| **Honest caveat** | The first full end-to-end run and test pass are the start of the rebuild |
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
{"title":"From incident to action","badge":"THE FLOW","color":"#06b6d4","viewBox":"0 0 760 430","tall":true,"items":[{"t":"group","x":8,"y":5,"w":744,"h":240,"title":"⚙️ Doing the work","color":"#06b6d4","step":0},{"t":"node","x":20,"y":55,"w":120,"h":70,"accent":"#f3f4f6","step":1,"lines":[{"text":"📟 Incident","sans":true,"size":12,"bold":true},{"text":"Raw logs arrive","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[144,90],"to":[166,90],"step":2},{"t":"node","x":170,"y":55,"w":120,"h":70,"accent":"#f3f4f6","step":3,"lines":[{"text":"🧹 Clean up","sans":true,"size":12,"bold":true},{"text":"Read the log","sans":true,"color":"#9ca3af"},{"text":"Hide secrets","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[294,90],"to":[316,90],"step":4},{"t":"node","x":320,"y":55,"w":135,"h":70,"accent":"#06b6d4","step":5,"lines":[{"text":"🔎 Look it up","sans":true,"size":12,"bold":true},{"text":"Similar past tickets","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[459,90],"to":[481,90],"step":6},{"t":"node","x":485,"y":55,"w":120,"h":70,"accent":"#a78bfa","step":7,"lines":[{"text":"✍️ Draft a fix","sans":true,"size":12,"bold":true},{"text":"Plan + a score","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[609,90],"to":[631,90],"step":8},{"t":"node","x":635,"y":55,"w":108,"h":70,"accent":"#fef08a","step":9,"lines":[{"text":"🎚 Score","sans":true,"size":12,"bold":true},{"text":"How sure?","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[660,129],"to":[595,175],"step":10,"label":"85% or more","color":"#86efac"},{"t":"edge","from":[715,129],"to":[715,170],"step":10,"label":"under 85%","color":"#fca5a5"},{"t":"node","x":470,"y":175,"w":130,"h":60,"accent":"#86efac","step":11,"lines":[{"text":"✅ Goes ahead","sans":true,"size":12,"bold":true},{"text":"Logged","sans":true,"color":"#9ca3af"}]},{"t":"node","x":645,"y":175,"w":100,"h":60,"accent":"#fca5a5","step":11,"lines":[{"text":"🙋 A human","sans":true,"size":12,"bold":true},{"text":"decides","sans":true,"color":"#9ca3af"}]},{"t":"group","x":8,"y":262,"w":744,"h":160,"title":"🔭 Watching the work","color":"#a78bfa","step":12},{"t":"node","x":40,"y":310,"w":200,"h":90,"accent":"#a78bfa","step":13,"lines":[{"text":"🔬 Langfuse","sans":true,"size":12,"bold":true},{"text":"Every AI step, replayable","sans":true,"color":"#9ca3af"},{"text":"Quality scores","sans":true,"color":"#9ca3af"}]},{"t":"node","x":290,"y":310,"w":200,"h":90,"accent":"#fb923c","step":13,"lines":[{"text":"📈 Grafana","sans":true,"size":12,"bold":true},{"text":"Speed, health, spend","sans":true,"color":"#9ca3af"},{"text":"Alerts on budget","sans":true,"color":"#9ca3af"}]},{"t":"node","x":540,"y":310,"w":200,"h":90,"accent":"#f3f4f6","step":13,"lines":[{"text":"🧼 Redactor","sans":true,"size":12,"bold":true},{"text":"Keys, passwords, emails","sans":true,"color":"#9ca3af"},{"text":"Scrubbed before logging","sans":true,"color":"#9ca3af"}]},{"t":"edge","from":[230,250],"to":[150,305],"step":14,"label":"traces","color":"#a78bfa"},{"t":"edge","from":[480,250],"to":[390,305],"step":14,"label":"metrics","color":"#fb923c"}]}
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
| It's only been run in demos | The rebuild starts by getting every test green |

## 🚀 Roadmap

| ✅ Built | ⏭ Next | 🔮 Later |
|---|---|---|
| Agent, queue, dashboards | Run and test it end to end | Plug into ServiceNow-style tools |
| Secret scrubbing, cost tracking | Approval-gated workflow over MCP | Several specialist agents |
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
