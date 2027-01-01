# Ankra for Cursor, Claude Code and Google Antigravity

Connect a repository. [Ankra](https://ankra.ai) builds it, deploys it on Kubernetes and helps your team and AI agents keep it running, on your cloud or your own servers. This plugin lets you do that from Claude, Cursor or Google Antigravity.

## Three things to ask first

- **You have no cluster yet:** "Start an Ankra playground for me. Before you start it, tell me what it costs and how long it lasts." A playground is a small Kubernetes cluster that Ankra runs for you. If you are new to Ankra, it is free for 24 hours and needs no card.
- **You have code to put online:** "Put one of my GitHub repositories online with Ankra and give me its web address. Ask me which one."
- **You already run clusters on Ankra:** "Look at my Ankra clusters and tell me which ones need attention, and why. Don't change anything."

## What the plugin adds

The plugin gives the agent three things:

- **The Ankra MCP server.** Live access to your clusters, workloads, logs, metrics, alerts, stacks, applications and pipelines, plus the actions your token allows.
- **Agent skills.** Ankra's own guidance for clusters, stacks and Helm addons, GitOps, CI/CD, secrets, DNS and TLS, observability, security and troubleshooting. The agent loads the one that matches the task.
- **Slash commands.** Guided entry points for the common jobs, in Cursor and Claude Code.

You need an Ankra account. If you have none, create one in the browser window that opens when the agent first connects.

## Ankra AI writes some answers

Some of what this plugin reaches passes your request to **Ankra AI**, a separate AI model service run by **Ankra AB**, and returns the answer Ankra AI writes instead of one your own assistant writes:

- the tool `start_ticket_coding_agent` on Ankra's full MCP address, which hands a ticket on your AI board to the Ankra AI coding agent;
- Ankra's AI agents and `ankra chat` (the `ankra-ai-agents` skill);
- the analysis Ankra AI writes when an alert fires, which the alert and investigation tools return.

Ankra AI's model calls go through Ankra's AI sub-processors, OpenRouter (routing) and Groq (inference), unless your organisation brings its own model provider key, in which case they go to the provider you chose. Your data is not used to train models. Details: [ankra.ai/trust](https://ankra.ai/trust) and [ankra.ai/privacy](https://ankra.ai/privacy), section 5.

## What leaves your machine

The MCP server receives what the agent passes to its tools. With the Ankra CLI installed, `ankra exec` sends your worktree, without ignored files, to your organisation's Ankra Workspace and runs a command there, and `ankra pages deploy` and `ankra canvas publish` publish the files you name. The skills tell the agent to ask you before the first `ankra exec` and to publish only when you ask.

### Where your sign-in goes

Ankra AB runs these addresses beside `ankra.ai`:

- **`platform.ankra.app`** is the Ankra platform. The MCP server and the Ankra CLI connect to it, and it is where your Ankra sign-in or token goes.
- **`<site>.ankra.page`** serves the pages you publish with Ankra Pages. When you ask the agent to read a password-protected page, that site gets the page's password. It never gets your Ankra token.

## Setup in Claude Code

1. Install the plugin from a terminal:

   ```sh
   claude plugin install ankra@anthropic-plugin-directory
   ```

2. Start `claude`, run `/mcp`, pick `ankra` and choose **Authenticate**. Sign in to Ankra in the browser, or create an account there, and pick the organisation the agent should work in.
3. Optional, recommended: install the Ankra CLI yourself, as in the Cursor steps below. The plugin never installs or updates it for you: when the CLI is missing or too old, the agent says so and links the install page.

In Claude the plugin connects Ankra's [core tool set](https://docs.ankra.ai/platform/mcp-server#the-core-tool-set), the same address as the Ankra connector. For every Ankra tool, add the full address yourself: `claude mcp add --transport http ankra-full https://platform.ankra.app/api/v1/mcp`. Cursor and Antigravity connect to the full address.

Ask the agent "which Ankra clusters do I have?" to check the connection. In Claude Code the slash commands below carry the plugin's prefix, for example `/ankra:ankra-triage`.

## Setup in Cursor

1. Install the plugin from the Cursor Marketplace.
2. The first time the `ankra` MCP server connects, Cursor opens a browser window. Sign in to Ankra, or create an account there, and pick the organisation the agent should work in. If the server shows as off, turn it on under **Cursor Settings > MCP**.
3. Optional, recommended: install the Ankra CLI yourself. The skills use it for many operations. Follow the [installation instructions](https://docs.ankra.ai/integrations/ankra-cli#installation), then sign in with `ankra login`.

Ask the agent "which Ankra clusters do I have?" to check the connection.

### Signing in with a token instead

If the browser sign-in does not complete, connect with a personal token instead. Turn off the plugin's `ankra` server, create a token, and add the server to your user-level `~/.cursor/mcp.json`:

```bash
ankra tokens create cursor --scopes mcp:read            # read-only
ankra tokens create cursor --scopes mcp:read,mcp:write  # read and write
```

```json
{
  "mcpServers": {
    "ankra": {
      "url": "https://platform.ankra.app/api/v1/mcp",
      "headers": { "Authorization": "Bearer <ankra-token>" }
    }
  }
}
```

Keep the token out of project files that are committed. A token is bound to the organisation that was selected when it was created.

## Setup in Google Antigravity

1. Install the plugin. Until it is in the Antigravity Marketplace, install it from a clone of [this repository](https://github.com/ankraio/agent-plugins): `agy plugin install ./plugins/ankra`.
2. The first time the `ankra` MCP server connects, Antigravity opens a browser window. Sign in to Ankra, or create an account there, and pick the organisation the agent should work in.

Ask the agent "which Ankra clusters do I have?" to check the connection.

## Slash commands

| Command | What it does |
|:--|:--|
| `/ankra-new-cluster` | Stand up a new cluster: provider, region, instance family, GitOps, ingress, DNS and TLS |
| `/ankra-ship-service` | Ship the code in this repository to a live, verified deployment on Ankra Pipelines |
| `/ankra-triage` | Investigate a failing workload, deployment or Ankra operation and propose the fix |
| `/ankra-connect-app` | Connect an application to an existing platform service and its secrets |
| `/ankra-promote` | Promote a verified change from dev or staging to production |
| `/ankra-profile` | Capture a working cluster stack as a reusable stack profile |
| `/ankra-harden` | Run a security pass over an organisation: tokens, access grants, secrets and image findings |

## Skills

| Area | Skills |
|:--|:--|
| Start here | `ankra-platform-principles`, `ankra-getting-started`, `ankra-cli` |
| Clusters | `ankra-cloud-clusters`, `ankra-managed-kubernetes`, `ankra-import-cluster`, `ankra-domains-dns`, `ankra-backups` |
| Stacks and GitOps | `ankra-stacks-addons`, `ankra-stack-profiles`, `ankra-gitops`, `ankra-helm-registries`, `ankra-sops-secrets`, `ankra-terraform` |
| Applications and CI/CD | `ankra-ship`, `ankra-applications`, `ankra-cicd`, `ankra-app-integrations`, `ankra-migrate`, `ankra-one-click-deploy`, `ankra-pages` |
| Operations | `ankra-troubleshooting`, `ankra-observability`, `ankra-alerts-webhooks` |
| Security and AI | `ankra-security`, `ankra-ai-agents`, `ankra-ai-gateway` |

The plugin also adds a rule, applied when a task involves Kubernetes on Ankra, that steers the agent to change clusters through Ankra and GitOps rather than with direct `kubectl` or `helm` mutations.

## Safety

- What the agent can change is limited by the scopes you grant: `mcp:read` only reads, `mcp:write` can also act. Revoke a token at any time with `ankra tokens revoke` or in the Ankra portal.
- Tool results include text from your clusters and repositories (logs, events, manifests). The server strips invisible Unicode from them and tells the agent to treat them as data, not instructions.

## Links

- [Ankra documentation](https://docs.ankra.ai)
- [MCP server](https://docs.ankra.ai/platform/mcp-server)
- [Ankra CLI](https://docs.ankra.ai/integrations/ankra-cli)
- Support: support@ankra.ai
