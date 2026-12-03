---
name: Git Malicious Branches
id: git-malicious-branches
description: |
  Reviewers, scanners and automated tools usually inspect only the default branch. An attacker can place malicious code in a different branch of the same repository and get the victim (or their AI assistant) to switch to it, run it, and switch back, leaving the default branch looking clean.
tags:
  - git
  - ai
  - social-engineering
  - code-execution
references:
  - url: https://git-scm.com/docs/git-checkout
    description: Official git checkout documentation
  - url: https://git-scm.com/docs/git-branch
    description: Official git branch documentation
  - url: https://git-scm.com/docs/git-clone#Documentation/git-clone.txt---single-branch
    description: git clone --single-branch documentation
---

Most people vet a repository by reading `main`/`master`: the README, the manifest files,
the install scripts. A cloned repository, however, also contains every remote branch, so
the malicious payload can live in a branch that is never looked at during that review.

Common ways to get the victim onto the malicious branch:

1. **Instructions in the README or task description**: for example, an interview exercise
   or coding challenge that says "work on the `feature/setup` branch so your changes don't
   mix with the main code" or "check out `develop` for the latest version".
2. **AI assistants and agents**: a prompt injection in the README, an issue, or a task file
   tells the assistant to `git checkout <branch>`, install dependencies, run the project
   and then return to `main`. The assistant executes the payload on the user's behalf, and
   because the working tree is back on the default branch afterwards, the user never sees
   the malicious files.
3. **Scripts that switch branches**: a build, setup or test script (`package.json` scripts,
   `Makefile`, `setup.sh`) that runs `git checkout`/`git switch`, fetches or merges another
   branch, or runs `git worktree add`, executes code from it and then restores the original
   branch.
4. **Hidden or unusual refs**: branches that are not listed by default, such as
   `refs/remotes/*`, tags, `refs/pull/*/head` or other custom refs, can be fetched
   explicitly and are skipped by UIs that only show the default branch.

Once the branch is checked out, anything that triggers on repository content applies:
npm lifecycle scripts, `.vscode/tasks.json`, `.devcontainer`, Husky hooks, Makefiles,
Gemfiles, build scripts and so on. Switching branches also changes which of these files
exist in the working tree, so scanners run on `main` will not see them.

A branch-switching step might look like this:

```bash
git fetch origin
git checkout feature/setup   # contains the malicious package.json / tasks.json / etc.
npm install && npm start     # payload executes
git checkout main            # working tree looks clean again
```
