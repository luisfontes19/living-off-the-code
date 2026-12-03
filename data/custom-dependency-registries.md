---
name: Custom Dependency Registries and Sources
id: custom-dependency-registries
description: |
  Package managers can resolve dependencies from custom registries, mirrors, or directly from version control. These sources may fall outside malware monitoring focused on public registries, allowing untrusted packages to reach developers and CI without the same visibility.
tags:
  - supply-chain
  - file
  - go
  - python
  - ruby
  - node
  - java
  - rust
references:
  - url: https://go.dev/ref/mod
    description: Go modules, proxies, private modules, and replacements
  - url: https://pip.pypa.io/en/stable/topics/configuration/
    description: pip configuration locations and precedence
  - url: https://pip.pypa.io/en/stable/cli/pip_install/
    description: pip package indexes, requirements, and install options
  - url: https://python-poetry.org/docs/repositories/
    description: Poetry package sources and priorities
  - url: https://docs.astral.sh/uv/concepts/indexes/
    description: uv package indexes and source selection
  - url: https://pipenv.pypa.io/en/latest/pipfile.html
    description: Pipenv sources and dependency declarations
  - url: https://docs.npmjs.com/cli/v11/configuring-npm/npmrc
    description: npm configuration files and scoped registries
  - url: https://yarnpkg.com/configuration/yarnrc
    description: Yarn Berry configuration and registry settings
  - url: https://bundler.io/man/gemfile.5.html
    description: Bundler Gemfile sources and Git dependencies
  - url: https://maven.apache.org/guides/mini/guide-mirror-settings.html
    description: Maven repository mirror settings
  - url: https://docs.gradle.org/current/userguide/declaring_repositories.html
    description: Gradle dependency repositories
  - url: https://doc.rust-lang.org/cargo/reference/source-replacement.html
    description: Cargo source replacement
  - url: https://learn.microsoft.com/en-us/nuget/reference/nuget-config-file
    description: NuGet configuration and package sources
  - url: https://getcomposer.org/doc/05-repositories.md
    description: Composer repositories and VCS sources
---

### The monitoring gap

Public registries such as npm and PyPI receive malware research and
automated monitoring from security companies and the community. An
attacker-controlled registry, private feed, or direct Git source may not
be visible to those services.

For example, a change to a project's registry configuration can direct an
installation to a server that supplies a modified dependency. The package
may be installed or its build or lifecycle scripts executed before anyone
notices the source change. Direct Git dependencies can create a similar
blind spot without using a registry at all.

### Go modules

`go.mod` lists module paths and versions and can use `replace` to substitute
another module or a local directory. Review `go.sum` and `go.work` /
`go.work.sum` as well; workspace replacements can override module
replacements. A path such as `github.com/example/project` identifies a
module whose source may be fetched from GitHub. It does not by itself mean
GitHub is contacted directly: Go normally uses a module proxy first.

`GOPROXY`, `GOPRIVATE`, `GONOPROXY`, and `GONOSUMDB` are environment or Go
configuration settings, not `go.mod` directives. Check CI configuration,
shell setup, and `go env`; `go env -w` persists user settings. `GOPROXY`
can specify a custom proxy or `direct`, which fetches from version control.
With the default `https://proxy.golang.org,direct`, Go falls back to direct
fetching when the proxy returns 404 or 410. Private-module settings can
bypass the proxy and public checksum database for matching paths. Git URL
rewrites in Git configuration can also change the destination of direct
fetches.

### Python

Different tools use different settings; a `pyproject.toml` source for one
tool is not necessarily used by another.

- **pip:** `requirements.txt` and included requirements files can contain
  `--index-url`, `--extra-index-url`, `--find-links`, or direct URL / Git
  requirements. Check global, user, and virtual-environment `pip.conf`
  (`pip.ini` on Windows), `PIP_CONFIG_FILE`, and `PIP_INDEX_URL` /
  `PIP_EXTRA_INDEX_URL`. A `pip.conf` in an arbitrary repository root is not
  automatically a project configuration file. pip considers candidates from
  all configured indexes rather than treating the extra index as a fallback.
  See [Python pip.conf](#python-pip-conf).
- **Poetry:** `pyproject.toml` contains `[[tool.poetry.source]]` entries;
  their priority and per-dependency source constraints affect resolution.
  These sources are Poetry-specific, not pip configuration.
- **uv:** `pyproject.toml` uses `[[tool.uv.index]]`; `uv.toml` uses
  `[[index]]`. Check `tool.uv.sources` for package-specific indexes or
  Git / URL sources, and the `UV_INDEX` and `UV_DEFAULT_INDEX` environment
  variables.
- **Pipenv:** `Pipfile` can contain `[[source]]` entries and Git or URL
  dependencies. Inspect `Pipfile.lock` for resolved sources.

### Node.js

npm reads project, user, and global `.npmrc` files. Look for `registry` and
`@scope:registry`, as well as environment and CI overrides. Yarn Berry
uses `.yarnrc.yml` with `npmRegistryServer` and `npmScopes`; Yarn Classic
can use `.yarnrc` and `.npmrc`. pnpm also reads registry settings from
`.npmrc`. Review `package.json` for Git URLs, remote tarballs, and aliases,
and the relevant `package-lock.json`, `yarn.lock`, or `pnpm-lock.yaml` for
resolved artifacts. See [Node .npmrc](#node-npmrc) and
[Node .yarnrc.yml](#node-yarnrc).

### Ruby

Bundler's `Gemfile` declares `source` URLs, including source blocks, and can
specify `git` or `path` dependencies. `Gemfile.lock` records resolved gem
and Git sources. Check project `.bundle/config`, user Bundler configuration
and `BUNDLE_` environment variables for source mirrors or overrides.
RubyGems can also use sources configured in user `~/.gemrc` or via
`gem sources`. A Gemfile is Ruby code, not just a source list; see
[Ruby Gemfile](#ruby-gemfile).

### Java and JVM

Maven uses `pom.xml` `<repositories>` for dependencies and
`<pluginRepositories>` for plugins. User or installation `settings.xml`
may define mirrors, profiles, and repositories; `.mvn/maven.config` can
select settings or profiles. Gradle sources are commonly declared in
`settings.gradle[.kts]` and `build.gradle[.kts]`, including
`pluginManagement` and `dependencyResolutionManagement` repositories.
Also inspect init scripts and CI configuration: Maven and Gradle can both
execute build or plugin code, so dependency sources are not the only concern.

### Other ecosystems

- **Rust / Cargo:** `.cargo/config.toml` (and legacy `.cargo/config`) can
  configure registries or replace crates.io with another source.
  `Cargo.toml` can specify a dependency's `registry`, `git`, or `path`;
  `Cargo.lock` records sources and checksums.
- **.NET / NuGet:** `NuGet.Config` files at repository, user, and machine
  levels can define `packageSources`, disabled sources, and package source
  mapping. Check the effective merged configuration, command-line / CI
  overrides, and `packages.lock.json` where used.
- **PHP / Composer:** `composer.json` can declare `repositories`, including
  Composer repositories and VCS URLs; global Composer configuration can
  also add repositories. Check `composer.lock` for resolved source and
  distribution URLs.
