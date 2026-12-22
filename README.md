# @linesight/kit

LineSight's design kit: tokens, primitives and screen patterns shared by every LineSight React app
(platform, ERP, catalog, Carbon). **Read `KIT.md`** — it is the contract for building any screen.

```bash
npm install
npm run dev            # catalog on http://127.0.0.1:5190
npm run check          # types, lint, new UI, tests and catalog docs
npm run check:ui       # compare new JSX with HEAD, including untracked source
npm run test:visual:docker   # Playwright snapshots, in the same image CI uses
```

Consumers vendor this repo at `packages/kit` with `node packages/kit/scripts/sync.mjs pull|push|check`.
Design spec: `docs/superpowers/specs/2026-10-16-design-kit-design.md`. Code conventions: `docs/CONVENTIONS.md`.

## New UI in a consuming app

Add `node packages/kit/scripts/check-new-ui.mjs src` to the app's lint job. Pass additional
source directories as positional arguments. TypeScript is resolved from the host project.
A previous copy of sync.mjs may only know the old list of files. In that case run the pinned
pull a second time to install the new checker, then run `sync.mjs check`.

The default exits with 1 on new findings. During adoption, `--warn` emits annotations without
blocking the build. Exit 2 means the comparison failed, even in warning mode. To review a
branch locally against its starting point, run the command with `--base "$(git merge-base HEAD origin/main)"`.
In GitHub Actions check out the PR merge commit with its parents or allow checkout to fetch its base.
Push jobs need the prior tip. Scheduled and manually dispatched full suites skip this check unless
given an explicit range. A missing base never turns into a scan of the whole repository.
See [the new UI check](KIT.md#checking-new-ui) for the rules.
