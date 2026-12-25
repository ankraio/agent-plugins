# Ankra plugin for Cursor and Claude Code

The [Ankra](https://ankra.ai) plugin for [Cursor](https://cursor.com/marketplace) and [Claude Code](https://code.claude.com). It connects the agent to the hosted Ankra MCP server and adds Ankra's agent skills and slash commands for building, shipping and operating Kubernetes through Ankra.

For Claude Code, run this in a terminal:

```sh
claude plugin install ankra@anthropic-plugin-directory
```

Using the plugin: see [plugins/ankra/README.md](plugins/ankra/README.md).

## Layout

```text
.cursor-plugin/marketplace.json   Cursor marketplace manifest
.claude-plugin/marketplace.json   Claude Code marketplace manifest
plugins/ankra/
  .cursor-plugin/plugin.json      Cursor plugin manifest
  .claude-plugin/plugin.json      Claude Code plugin manifest
  .antigravity-plugin/plugin.json Google Antigravity plugin manifest
  mcp.json                        the hosted Ankra MCP server for Cursor (browser sign-in)
  .mcp.json                       the same server for Claude Code
  mcp_config.json                 the same server for Antigravity
  rules/ankra.md                  when and how to work through Ankra (Cursor and Antigravity)
  skills/                         generated from ankra-cli, do not edit here
  commands/                       generated from ankra-cli, do not edit here
  assets/logo.svg                 the logo, used by Cursor
  assets/icon.png                 the same logo as a 1024x1024 PNG, used by the Claude directory
  assets/logo-padded.svg          the logo with a transparent margin, used by Antigravity
  SOURCE.txt                      the ankra-cli release the skills and commands came from
openai/ankra/                     the package for the ChatGPT and Codex plugin directory, see below
scripts/
  sync-from-cli.sh                regenerate skills and commands
  sync-latest-release.sh          download, verify and sync a release (used by the scheduled workflow)
  validate-template.mjs           Cursor's plugin validator, from cursor/plugin-template
```

## Updating the skills and commands

The skills and commands are maintained in [ankraio/ankra-cli](https://github.com/ankraio/ankra-cli) (`internal/skills`) and also ship through `ankra skills install`. Change them there, cut a CLI release, then regenerate this plugin from that release:

```bash
brew upgrade ankra            # the installed CLI must match the release
scripts/sync-from-cli.sh      # defaults to the installed CLI's version
node scripts/validate-template.mjs
```

Bump `version` in the `.cursor-plugin`, `.claude-plugin` and `.antigravity-plugin` manifests under `plugins/ankra/` when the plugin content changes. The three stay equal; CI checks it. Claude Code users stay on a version until it changes, so a content change without a bump never reaches them.

The sync ends with `scripts/plugin-wording.mjs`. It leaves out or rewords the few passages a plugin may not carry (publishing without being asked, installing or updating the CLI, adding the skill pack) and fails when the CLI's text has changed under it, so read the new passage and update the script. **Validate** runs its `--check` on every pull request.

This also runs on its own: the **Sync from ankra-cli release** workflow (`.github/workflows/sync-from-cli.yml`) checks ankra-cli's latest stable release every morning. When it is newer than `plugins/ankra/SOURCE.txt`, `scripts/sync-latest-release.sh` downloads that release's binary, verifies its checksum, regenerates the skills and commands, bumps the minor version and validates, and the workflow opens (or updates) a pull request from `sync/ankra-cli-release`. It uses only the repository's `GITHUB_TOKEN`. Run it by hand from the Actions tab, optionally with a `tag` or as a `dry_run`. The same script works locally without an installed `ankra`:

```bash
scripts/sync-latest-release.sh            # latest stable release
scripts/sync-latest-release.sh v0.30.0    # a specific release
```

## The ChatGPT and Codex package

`openai/ankra/` is a plugin of its own, uploaded by hand as a ZIP at [platform.openai.com/plugins](https://platform.openai.com/plugins). It names the smaller core tool set (`https://platform.ankra.app/api/v1/mcp/core`) because OpenAI reviews every tool, and it carries one skill instead of the generated ones, which are written around the CLI. Its version is its own. `plugin.json` holds the listing text and the review cases; raise `version` and upload a new ZIP to change them:

```bash
(cd openai/ankra && zip -qr ../../ankra-openai.zip . -x '.*')
```

Never put reviewer credentials in the package. They go into the dashboard form.

## Testing locally

Claude Code:

```bash
claude plugin validate --strict plugins/ankra
claude plugin validate .
claude --plugin-dir plugins/ankra
```

Cursor:

```bash
mkdir -p ~/.cursor/plugins/local
cp -R plugins/ankra ~/.cursor/plugins/local/ankra-marketplace
```

Reload Cursor (**Developer: Reload Window**) and check that the rule, skills, commands and the `ankra` MCP server appear. If `ankra skills install` already wrote a local `ankra` plugin, move it aside while testing so the two do not overlap.

## License

[Apache-2.0](LICENSE)
