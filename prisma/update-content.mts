// Brings the wording and facts stored in the database in line with lib/data. Uses DATABASE_URL, like the site.
//   node prisma/update-content.mts          shows what would change, and changes nothing
//   node prisma/update-content.mts --save   keeps a copy of the old values in prisma/backups, then saves
import { mkdirSync, writeFileSync } from "node:fs";
import { Prisma, PrismaClient } from "@prisma/client";
import { initialBlogs } from "../lib/data/initialBlogs.ts";
import { initialExperiences } from "../lib/data/experience.ts";
import { initialProjects } from "../lib/data/projects.ts";

const prisma = new PrismaClient();
const save = process.argv.includes("--save");

const PROJECT_FIELDS = ["title", "subtitle", "category", "role", "period", "metricValue", "metricLabel", "summary", "context", "learntThat", "architecture", "techStack", "tradeoffs", "artifactMetadata"];
const BLOG_FIELDS = ["title", "subtitle", "summary"];
const EXPERIENCE_FIELDS = ["company", "role", "location", "period", "current", "description", "highlights", "skills", "displayOrder", "featured"];
const JSON_FIELDS = ["tradeoffs", "artifactMetadata"];
// Posts whose text changed too. Any other post keeps the text it has
const BLOGS_WITH_NEW_TEXT = ["audit-recommender-glms-case-study", "nowsentinel-under-the-hood"];
const REMOVED_EXPERIENCES = ["WashQueue", "Media Chronicle", "NowSentinel"]; // projects, already on the Work page
const SETTINGS = {
  headline: "Data scientist, moving into AI product management",
  bio: "Data scientist with 5+ years in insurance and FMCG analytics, moving into AI product management.",
  locationPill: "Gurugram, India",
  educationBadge: "PGP at Masters' Union",
};

type Row = Record<string, unknown>;

/** The same text for the same value, whatever order the database keeps its keys in. */
const text = (value: unknown): string => {
  if (value === undefined || value === null) return "(empty)";
  if (Array.isArray(value)) return value.map(text).join("\n");
  if (typeof value === "object") return Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}: ${text(v)}`).join("\n");
  return String(value).replace(/\r\n/g, "\n");
};

const backup: Row[] = [];
const writes: Prisma.PrismaPromise<unknown>[] = [];

/** Prints what differs and returns only that, or null when nothing does. */
function changes(what: string, now: Row, next: Row, fields: string[]) {
  const changed = fields.filter((f) => text(now[f]) !== text(next[f]));
  if (!changed.length) return null;
  console.log(`\n${what}`);
  for (const f of changed) {
    const [before, after] = [text(now[f]).split("\n"), text(next[f]).split("\n")];
    console.log(`  ${f}`);
    before.filter((line) => !after.includes(line)).forEach((line) => console.log(`    - ${line}`));
    after.filter((line) => !before.includes(line)).forEach((line) => console.log(`    + ${line}`));
  }
  backup.push({ what, before: Object.fromEntries(changed.map((f) => [f, now[f] ?? null])) });
  return Object.fromEntries(changed.map((f) => [f, next[f] ?? (JSON_FIELDS.includes(f) ? Prisma.DbNull : null)]));
}

async function main() {
  const { hostname, port, pathname } = new URL(process.env.DATABASE_URL!);
  console.log(`Database: ${pathname.slice(1)} on ${hostname}${port && `:${port}`}`);

  if (!(await prisma.project.count({ where: { slug: { in: initialProjects.map((p) => p.slug) } } }))) {
    throw new Error("None of the site's projects are in this database, so it is probably the wrong one. Nothing was changed.");
  }

  for (const project of initialProjects) {
    const now = await prisma.project.findUnique({ where: { slug: project.slug } });
    if (!now) { console.log(`\nProject ${project.slug} is not in the database: left alone`); continue; }
    const data = changes(`Project: ${now.title}`, now, project as unknown as Row, PROJECT_FIELDS);
    if (data) writes.push(prisma.project.update({ where: { slug: project.slug }, data }));
  }

  for (const blog of initialBlogs) {
    const now = await prisma.blog.findUnique({ where: { slug: blog.slug } });
    if (!now) { console.log(`\nPost ${blog.slug} is not in the database: left alone`); continue; }
    const fields = BLOGS_WITH_NEW_TEXT.includes(blog.slug) ? [...BLOG_FIELDS, "content"] : BLOG_FIELDS;
    const data = changes(`Post: ${now.title}`, now, blog as unknown as Row, fields);
    if (data) writes.push(prisma.blog.update({ where: { slug: blog.slug }, data }));
  }

  const stored = await prisma.experience.findMany();
  const name = (company: string) => company.split(" · ")[0];
  const matched = new Set<string>();
  for (const { id, ...experience } of initialExperiences) {
    const now = stored.find((e) => e.id === id) ?? stored.find((e) => name(e.company) === name(experience.company));
    if (!now) {
      console.log(`\nNew experience: ${experience.role}, ${experience.company} (${experience.period})`);
      backup.push({ what: "New experience", id });
      writes.push(prisma.experience.create({ data: { id, ...experience } }));
      continue;
    }
    matched.add(now.id);
    const data = changes(`Experience: ${now.role}, ${now.company}`, now, experience as unknown as Row, EXPERIENCE_FIELDS);
    if (data) writes.push(prisma.experience.update({ where: { id: now.id }, data }));
  }
  for (const old of stored.filter((e) => !matched.has(e.id))) {
    const remove = REMOVED_EXPERIENCES.some((project) => old.company.startsWith(project));
    console.log(`\n${remove ? "Remove experience" : "Not in lib/data, left alone"}: ${old.role}, ${old.company}`);
    if (!remove) continue;
    backup.push({ what: "Removed experience", before: old });
    writes.push(prisma.experience.delete({ where: { id: old.id } }));
  }

  // Only these four settings are read out or changed: the same record holds passcodes and tokens
  const record = await prisma.setting.findUnique({ where: { key: "workspace_settings" } });
  if (record) {
    const all = JSON.parse(record.value);
    if (changes("Settings", all, SETTINGS, Object.keys(SETTINGS))) {
      writes.push(prisma.setting.update({ where: { key: "workspace_settings" }, data: { value: JSON.stringify({ ...all, ...SETTINGS }) } }));
    }
  }

  if (!writes.length) return console.log("\nNothing to change.");
  if (!save) return console.log(`\n${writes.length} entries would change. Nothing was saved. Add --save to save them.`);

  mkdirSync("prisma/backups", { recursive: true });
  const file = `prisma/backups/content-${new Date().toISOString().replace(/\W/g, "-")}.json`;
  writeFileSync(file, JSON.stringify(backup, null, 2));
  await prisma.$transaction(writes); // all of them, or none
  console.log(`\nSaved ${writes.length} entries. The old values are in ${file}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
