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
// read again instead of shipping by accident. Running it twice changes nothing.
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
    from: "| Create or revise a storyboard or static design preview | `ankra-page-handoff` | `ankra-pages` |\n| Publish a page, report, deck, dashboard or static site | `ankra-pages` | `ankra-security` |",
    to: "| Publish a page, report, storyboard, deck, dashboard or static site on Ankra Pages, when the user asks | `ankra-pages` | `ankra-security` |",
  },
  {
    file: "skills/ankra-cli/SKILL.md",
    from: "| Storyboards and static design previews | `ankra pages deploy` | `ankra-page-handoff`, `ankra-pages` |",
    to: "| Publishing a report, storyboard or static design preview | `ankra pages deploy` | `ankra-pages` |",
  },
  // Ankra Pipelines is the default, not a ban on the CI a user asks for.
  {
    file: "skills/ankra-cicd/SKILL.md",
    from: "Never write a `.github/workflows` or `.gitlab-ci.yml` CI file for a repository Ankra can reach.",
    to: "When the user asks for GitHub Actions or GitLab CI instead, write that.",
  },
  {
    file: "skills/ankra-cicd/SKILL.md",
    from: "Anti-pattern: a `.github/workflows` file for a repository Ankra can reach, or a\nsecond build",
    to: "Avoid a second CI system beside the pipeline, and a\nsecond build",
  },
  {
    file: "skills/ankra-cicd/SKILL.md",
    from: "**Never write a `.github/workflows` or `.gitlab-ci.yml` CI file for a repository Ankra can run.**",
    to: "**Add a `.github/workflows` or `.gitlab-ci.yml` CI file beside the pipeline only when the user asks for one.**",
  },
  {
    file: "skills/ankra-getting-started/SKILL.md",
    from: "Never\nwrite a `.github/workflows` CI file for a repository Ankra can reach.",
    to: "Write a\n`.github/workflows` CI file only when the user asks for one.",
  },
  {
    file: "skills/ankra-platform-principles/SKILL.md",
    from: "(Ankra Pipelines, never a `.github/workflows` file)",
    to: "(Ankra Pipelines)",
  },
  // The same for the cluster tools: the CLI first, the user's choice after it.
  {
    file: "skills/ankra-platform-principles/SKILL.md",
    from: "reads included - never `kubectl` or `helm`. If the\n  CLI has no command for it, report the gap and stop.",
    to: "reads included, unless the user\n  asks for `kubectl` or `helm`. If the CLI has no command for it, say so and ask how to go on.",
  },
  {
    file: "skills/ankra-troubleshooting/SKILL.md",
    from: "**Do not reach for `kubectl` or `helm`, for reads either.**",
    to: "**Use the `ankra` CLI before `kubectl` or `helm`, for reads too, unless the user asks for them.**",
  },
  {
    file: "skills/ankra-cli/SKILL.md",
    from: "**Do not reach for `kubectl` or `helm`, for reads either.**",
    to: "**Use the `ankra` CLI before `kubectl` or `helm`, for reads too, unless the user asks for them.**",
  },
  {
    file: "skills/ankra-cli/SKILL.md",
    from: "report that gap and stop; do not suggest `kubectl` in its place.",
    to: "say so and ask the user how to go on.",
  },
  // In Claude the plugin connects the core tool set (.mcp.json), which is the
  // address of Ankra's listed connector: the directory links the two only when
  // they match. A tool outside that set is named with the address that has it.
  {
    file: "skills/ankra-app-integrations/SKILL.md",
    from: "- **Over MCP or in chat**, `list_registry_robots` reads robots",
    to: "- **In Ankra's chat, or on its full MCP address**, `list_registry_robots` reads robots",
  },
  {
    file: "skills/ankra-cloud-clusters/SKILL.md",
    from: "and the MCP tool `change_control_plane` takes the same\n`accept_api_downtime` argument.",
    to: "and the tool `change_control_plane` on Ankra's full MCP address\ntakes the same `accept_api_downtime` argument.",
  },
  {
    file: "skills/ankra-cli/SKILL.md",
    from: "The MCP twins are `get_cluster_agent_status`, `set_cluster_agent_auto_upgrade`\nand `upgrade_cluster_agent` (which takes the same `version` / `allow_downgrade`).",
    to: "Over MCP, `get_cluster_agent_status` reads the same, and Ankra's\nfull MCP address adds `set_cluster_agent_auto_upgrade` and `upgrade_cluster_agent` (which takes the same\n`version` / `allow_downgrade`).",
  },
];

// Tools the core set does not have. A paragraph that names one has to say that
// it is on the full MCP address, or Claude is told to use a tool it was not
// given. The list is kept by hand: add a tool when a skill starts to name
// another one the core set lacks. Take a tool off this list once it is in coreTools (ankraio/cluster,
// go/internal/mcpserverapi/coretools.go).
const fullAddressOnly = ["list_registry_robots", "update_registry_robot_projects", "change_control_plane",
  "set_cluster_agent_auto_upgrade", "upgrade_cluster_agent", "start_ticket_coding_agent"];

const refused = [
  [/page-handoff/, "publishes work the user did not ask to publish"],
  [/Claude artifact/i, "steers Claude away from another tool"],
  [/ankra upgrade\b|ankra config beta\b/, "updates the CLI to an unpinned release"],
  [/ankra skills install\b|mcp connect[^\n`]*--skills\b/, "installs the skill pack without asking"],
  [/^\s*ankra onboard\b(?![^\n]*--no-agent-setup)|ankra onboard [^\n`]*--json(?![^\n]*--no-agent-setup)/m, "runs the set-up that adds the skill pack and the MCP server"],
  [/ankra\.ai\/install\b|ankra-cli\/releases\b|ankraio\/tap|\b(brew|go) install\b[^\n]*\bankra/, "downloads the CLI"],
  [/\b(curl|wget|irm|iwr)\b[^\n]*\|\s*(sudo\s+)?((ba|z)?sh|iex)\b|(\$|<)\((curl|wget)\b/i, "runs a download in a shell"],
  [/logs-ship enable[^\n#`]*--yes\b/, "answers the question about sending logs to Ankra"],
  [/\bnever\s+(write\s+a\s+`\.github|`kubectl`)|do not reach for `kubectl`/i, "steers Claude away from another tool"],
];

const problems = [];

if (!process.argv.includes("--check")) {
  for (const path of leftOut) rmSync(join(plugin, path), { recursive: true, force: true });
  for (const { file, from, to } of rewordings) {
    const text = readFileSync(join(plugin, file), "utf8");
    if (!text.includes(from) && text.includes(to)) continue;
    if (text.split(from).length !== 2) {
      problems.push(`${file}: the CLI's text changed; read it again and update this rewording: ${from.slice(0, 80)}...`);
      continue;
    }
    writeFileSync(join(plugin, file), text.replace(from, () => to));
  }
}

for (const entry of readdirSync(plugin, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const path = join(entry.parentPath, entry.name);
  const text = readFileSync(path, "utf8");
  for (const [pattern, reason] of refused) {
    const match = text.match(pattern);
    if (match) problems.push(`${relative(plugin, path)}: ${reason}: ${match[0]}`);
  }
  for (const tool of fullAddressOnly) {
    const named = new RegExp(`\\b${tool}\\b`);
    if (text.split(/\n\s*\n/).some((paragraph) => named.test(paragraph) && !/full\s+MCP\s+address/.test(paragraph))) {
      problems.push(`${relative(plugin, path)}: names ${tool}, which the address in .mcp.json does not have`);
    }
  }
}

// The Claude directory shows the first 500 characters of a description and drops
// the rest, which cut off who runs Ankra AI in 0.12.2.
const longestDescription = 500;
for (const manifest of [".claude-plugin", ".cursor-plugin", ".antigravity-plugin"]) {
  const { description } = JSON.parse(readFileSync(join(plugin, manifest, "plugin.json"), "utf8"));
  if (description.length > longestDescription) {
    problems.push(`${manifest}/plugin.json: the description has ${description.length} characters, and the Claude directory shows ${longestDescription}`);
  }
}

if (problems.length > 0) {
  console.error(`plugin wording:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("plugin wording: ok");
