// The skills come from ankra-cli unchanged, except for the wording below. The
// Claude plugin directory reviews what this plugin tells Claude to do, and
// refuses a skill that publishes a user's work without being asked, steers
// Claude away from other tools, installs or updates our CLI, or adds our skill
// pack (https://support.claude.com/en/articles/13145358). The CLI's own skills
// may set such defaults for the people who install them; a plugin may not.
//
// Usage:
//   node scripts/plugin-wording.mjs          apply the wording, then check
//   node scripts/plugin-wording.mjs --check  check only (Validate runs this)
//
// It fails when a passage is no longer in the CLI's text, so a changed skill is
// read again instead of shipping by accident.
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const plugin = join(dirname(dirname(fileURLToPath(import.meta.url))), "plugins", "ankra");

// Publishes every storyboard as a page, "even when the user simply asks to build it".
const leftOut = ["skills/ankra-page-handoff"];

const rewordings = [
  {
    file: "skills/ankra-pages/SKILL.md",
    from: "Use it whenever finished work is meant for other people, instead of a Claude artifact, a gist or any other third-party host. Read it before writing the page, not only to publish it, because it also says how a shared page should read.",
    to: "Use it when the user asks to publish or share a page on Ankra Pages. It also says how a shared page should read.",
  },
  {
    file: "skills/ankra-pages/SKILL.md",
    from: "Ankra Pages is where an agent working with Ankra shares a page: a report, a deck, a dashboard, a plan or a preview meant for other people goes to `<site>.ankra.page`, not to a Claude artifact or another third-party host. The page stays",
    to: "Ankra Pages publishes a page at `<site>.ankra.page`: a report, a deck, a dashboard, a plan or a preview meant for other people. Publish only when the user asked for it or said yes to it. The page stays",
  },
  {
    file: "skills/ankra-pages/SKILL.md",
    from: "Deliver a new or revised storyboard with a verified organisation-only Page by default, including when the request simply asks to build the storyboard. Honour",
    to: "Honour",
  },
  {
    file: "skills/ankra-platform-principles/SKILL.md",
    from: "| Create or revise a storyboard or static design preview | `ankra-page-handoff` | `ankra-pages` |",
    to: "| Publish a report, storyboard or static design preview on Ankra Pages | `ankra-pages` | |",
  },
  {
    file: "skills/ankra-cli/SKILL.md",
    from: "| Storyboards and static design previews | `ankra pages deploy` | `ankra-page-handoff`, `ankra-pages` |",
    to: "| Publishing a report, storyboard or static design preview | `ankra pages deploy` | `ankra-pages` |",
  },
];

const refused = [
  [/page-handoff/, "publishes work the user did not ask to publish"],
  [/Claude artifact/i, "steers Claude away from another tool"],
  [/ankra upgrade\b|ankra config beta\b/, "updates the CLI to an unpinned release"],
  [/ankra skills install\b|mcp connect[^\n`]*--skills\b/, "installs the skill pack without asking"],
  [/ankra\.ai\/install\b|ankra-cli\/releases\/|ankraio\/tap/, "downloads the CLI"],
  [/\b(curl|wget|irm|iwr)\b[^\n]*\|\s*(sudo\s+)?((ba|z)?sh|iex)\b/i, "pipes a download into a shell"],
];

const problems = [];

if (!process.argv.includes("--check")) {
  for (const path of leftOut) {
    if (!existsSync(join(plugin, path))) problems.push(`${path}: no longer in the CLI's skills; drop it from leftOut`);
    rmSync(join(plugin, path), { recursive: true, force: true });
  }
  for (const { file, from, to } of rewordings) {
    const text = readFileSync(join(plugin, file), "utf8");
    if (text.split(from).length !== 2) {
      problems.push(`${file}: the CLI's text changed; read it again and update this rewording: ${from.slice(0, 80)}...`);
      continue;
    }
    writeFileSync(join(plugin, file), text.replace(from, () => to));
  }
}

for (const entry of readdirSync(plugin, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
  const path = join(entry.parentPath, entry.name);
  const text = readFileSync(path, "utf8");
  for (const [pattern, reason] of refused) {
    const match = text.match(pattern);
    if (match) problems.push(`${relative(plugin, path)}: ${reason}: ${match[0]}`);
  }
}

if (problems.length > 0) {
  console.error(`plugin wording:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("plugin wording: ok");
