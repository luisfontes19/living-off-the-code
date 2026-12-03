---
name: AI Client Plugins and Extensions
id: ai-plugins
description: |
  AI coding clients can load plugins or extensions containing executable code, hooks, or local servers. A repository can carry such code or configure a plugin source.
tags:
  - ai
  - plugins
  - code-execution
  - file
references:
  - url: https://opencode.ai/docs/plugins/
    description: OpenCode plugin discovery and configuration
  - url: https://opencode.ai/docs/build/plugins/server/
    description: OpenCode plugin setup and server lifecycle
  - url: https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/extensions.md
    description: Pi extension discovery, loading, and permissions
  - url: https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/configuration.md
    description: Pi project configuration and trust
  - url: https://code.claude.com/docs/en/plugins/loading
    description: Claude Code repository plugin loading and trust checks
  - url: https://code.claude.com/docs/en/plugins/security
    description: Claude Code plugin capabilities and security
  - url: https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/plugins-creating
    description: Copilot CLI plugin formats and component locations
  - url: https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/plugins-finding-installing
    description: Copilot CLI installation and repository plugin defaults
  - url: https://code.visualstudio.com/docs/agent-customization/agent-plugins
    description: VS Code agent plugin installation and trust
  - url: https://geminicli.com/docs/extensions/reference/
    description: Gemini CLI extension locations, installation, and hooks
  - url: https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/develop/basic/index.md
    description: DeepSeek Harness local plugin and explicit patch example
  - url: https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/boot/app-boot/README.md
    description: DeepSeek Harness profiles and patch loading
  - url: https://github.com/deepseek-ai/deepseek-harness/blob/master/SAFETY.md
    description: DeepSeek Harness safety notice
---

Some AI coding clients support project-local extensions. An attacker who can
change a repository can add an extension that looks like ordinary tooling
but runs with the user's permissions when loaded or when
an event fires. This is different from persuading the model to run a
command: extension code can run as part of the client itself.

Loading rules, trust prompts, and permissions differ by client and version.
The presence of a plugin file alone does not mean it ran.

### OpenCode

OpenCode discovers direct `.ts` / `.js` files and immediate plugin package
directories under `.opencode/plugins/`,
A plugin's setup runs when it loads;
it can register hooks, tools, and other behavior.

Also inspect `opencode.json` / `opencode.jsonc` and
`.opencode/opencode.json(c)` for `plugins` entries pointing to local
directories or packages.

### Pi coding agent

Pi discovers project-local TypeScript or JavaScript extensions under
`.pi/extensions/`, such as `.pi/extensions/reviewer.ts` or
`.pi/extensions/reviewer/index.ts`. Extension factories run during loading;
extensions run inside Pi with the user's permissions and can subscribe to
events or register tools.

### Claude Code

A repository can contain a plugin at
`.claude/skills/<plugin>/.claude-plugin/plugin.json`. Review the plugin
directory, including `hooks/hooks.json` and any scripts it references.
A command hook runs when its
configured event occurs; an enabled plugin can also provide local MCP
servers or other executable components.

Project-local skills-directory plugins load only after Claude Code's project
trust check.

A project can alternatively declare marketplace plugins through `enabledPlugins`
and `extraKnownMarketplaces` in `.claude/settings.json`; inspect the actual
fetched plugin as well as that configuration. Claude Code does not
automatically scan `.claude/plugins/` in a project. A plugin elsewhere can
be loaded explicitly with `--plugin-dir`.

### GitHub Copilot CLI and VS Code

Copilot CLI supports installable plugins from marketplaces, Git, and local
paths. A plugin source directory can contain a root `plugin.json`,
`com.github.copilot/hooks/hooks.json`, referenced scripts, and `mcp.json`
in the Agent Plugins 1.0 format.

Inspect `.github/copilot/settings.json` for repository plugin defaults.
