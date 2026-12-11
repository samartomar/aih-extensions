// What the aih-extensions add-on takes from upstream, and every edit applied on top.
// It sits on top of Matt Pocock's official plugin (`mattpocock-skills`), which
// is installed as-is and never vendored here. This file is the only place to
// change vendored content: `npm run vendor` regenerates skills/, agents/,
// commands/, references/ and licenses/ from it. A patch whose `find` text is
// missing (or appears a different number of times than `count`) aborts the run
// before anything in the repo is touched.

export const upstreams = {
  addy: {
    repo: 'https://github.com/addyosmani/agent-skills.git',
    sha: '57d90c8b288b6d87787e6451f24af6e095ef4488',
  },
  matt: {
    repo: 'https://github.com/mattpocock/skills.git',
    sha: 'de544d8daf3a6da0c6e55fee8b0c136bef0b1b8e',
  },
};

const addy = (name) => ({ from: 'addy', src: `skills/${name}`, dest: `skills/${name}` });

export const copies = [
  // Addy Osmani: specialist lanes Matt's plugin does not cover.
  addy('security-and-hardening'),
  addy('performance-optimization'),
  addy('observability-and-instrumentation'),
  addy('ci-cd-and-automation'),
  addy('deprecation-and-migration'),
  addy('frontend-ui-engineering'),
  addy('shipping-and-launch'),
  addy('code-simplification'),
  addy('api-and-interface-design'),
  addy('documentation-and-adrs'),
  addy('doubt-driven-development'),
  addy('source-driven-development'),
  addy('constraint-driven-development'),
  addy('git-workflow-and-versioning'),
  addy('idea-refine'),
  addy('browser-testing-with-devtools'),
  { from: 'addy', src: 'agents/code-reviewer.md', dest: 'agents/code-reviewer.md' },
  { from: 'addy', src: 'agents/security-auditor.md', dest: 'agents/security-auditor.md' },
  { from: 'addy', src: 'agents/test-engineer.md', dest: 'agents/test-engineer.md' },
  { from: 'addy', src: 'agents/web-performance-auditor.md', dest: 'agents/web-performance-auditor.md' },
  { from: 'addy', src: '.claude/commands/ship.md', dest: 'commands/ship.md' },
  { from: 'addy', src: '.claude/commands/webperf.md', dest: 'commands/webperf.md' },
  { from: 'addy', src: 'references', dest: 'references' },

  // Matt Pocock: in his repo's misc/ bucket, so not part of his plugin.
  { from: 'matt', src: 'skills/misc/setup-pre-commit', dest: 'skills/setup-pre-commit' },

  { from: 'addy', src: 'LICENSE', dest: 'licenses/addyosmani-agent-skills.LICENSE' },
  { from: 'matt', src: 'LICENSE', dest: 'licenses/mattpocock-skills.LICENSE' },
];

// Codex UI metadata; this is a Claude Code plugin.
export const exclude = [/[\\/]agents[\\/]openai\.yaml$/];

// Reachable by typing /name, never fired by the model on its own.
// Eval run 2026-09-27 (evals/, Sonnet, 2 runs per arm, with vs without the add-on):
// routing was right (11/12 fired when they should, 4/4 quiet when they should),
// but only observability-and-instrumentation scored higher than plain Claude.
// Skills without a measured gain stay typed-only until an eval shows one;
// promote a skill by deleting its line here.
export const userInvoked = [
  'skills/security-and-hardening/SKILL.md', // eval: 1.0 vs 1.0, plain Claude already covers the checklist
  'skills/performance-optimization/SKILL.md', // eval: 0 vs 0, fired but did not measure first or set a budget
  'skills/api-and-interface-design/SKILL.md', // eval: 1.0 vs 1.0
  'skills/documentation-and-adrs/SKILL.md', // eval: 0 vs 0.5, but the case was flawed (no write tool); re-test
  'skills/code-simplification/SKILL.md', // eval: 0 vs 0
  'skills/ci-cd-and-automation/SKILL.md', // not evaluated yet
  'skills/deprecation-and-migration/SKILL.md', // not evaluated yet
  'skills/frontend-ui-engineering/SKILL.md', // not evaluated yet
  'skills/setup-pre-commit/SKILL.md', // a one-off setup task
  'skills/doubt-driven-development/SKILL.md', // its "non-trivial decision" trigger is ordinary programming; expensive per run
  'skills/source-driven-development/SKILL.md', // a global "verify every framework call" posture that overlaps Matt's research
  'skills/constraint-driven-development/SKILL.md', // run once per repo; the commit gate enforces its floor
  'skills/git-workflow-and-versioning/SKILL.md', // its "any code change" trigger would race every other skill
  'skills/idea-refine/SKILL.md', // divergent ideation; Matt's grilling owns "stress-test"
  'skills/browser-testing-with-devtools/SKILL.md', // needs the chrome-devtools MCP server; type it once that is installed
];

// Names that must not appear in generated files: Addy skills this add-on
// leaves out because Matt's plugin owns the job. The vendor run fails if any
// generated file still points at one.
export const forbiddenRefs = [
  'interview-me', 'spec-driven-development', 'planning-and-task-breakdown', 'incremental-implementation',
  'test-driven-development', 'debugging-and-error-recovery', 'code-review-and-quality',
  'context-engineering', 'using-agent-skills', 'agent-skills:',
];

export const patches = [
  // --- Narrow two Addy skills to the part Matt's plugin does not cover.
  {
    file: 'skills/api-and-interface-design/SKILL.md',
    find: 'description: Guides stable API and interface design. Use when designing APIs, module boundaries, or any public interface. Use when creating REST or GraphQL endpoints, defining type contracts between modules, or establishing boundaries between frontend and backend.',
    replace: 'description: "Design stable REST, GraphQL and RPC contracts, compatibility and versioning. In-codebase module design belongs to codebase-design."',
  },
  {
    file: 'skills/documentation-and-adrs/SKILL.md',
    find: 'description: Records decisions and documentation, and detects when documentation has drifted from the code it describes. Use when you need to document an architecture decision (ADR) or the reasoning behind a design choice, when changing public APIs, shipping features, when docs may be stale or out of sync with the code they describe, when working out which module docs are still accurate, or when setting up a check so docs cannot silently go out of date again.',
    replace: 'description: "Write READMEs, API references, OpenAPI docs, changelogs and explanatory comments, and check documentation for drift from code. ADRs belong to domain-modeling."',
  },
  {
    "file": "skills/documentation-and-adrs/SKILL.md",
    "find": "## When to Use\n\n- Making a significant architectural decision\n- Choosing between competing approaches\n- Adding or changing a public API\n- Shipping a feature that changes user-facing behavior\n- Onboarding new team members (or agents) to the project\n- When you find yourself explaining the same thing repeatedly\n\n**When NOT to use:** Don't document obvious code. Don't add comments that restate what the code already says. Don't write docs for throwaway prototypes.\n\n",
    "replace": "## When to Use\n\nWrite or update public API documentation, user guides, READMEs, changelogs and\ncomments explaining a non-obvious choice. Route ADR work to `domain-modeling`;\nfollow the repository's existing documentation format.\n\n"
  },
  {
    "file": "skills/documentation-and-adrs/SKILL.md",
    "find": "## Architecture Decision Records (ADRs)\n\nADRs capture the reasoning behind significant technical decisions. They're the highest-value documentation you can write.\n\n### When to Write an ADR\n\n- Choosing a framework, library, or major dependency\n- Designing a data model or database schema\n- Selecting an authentication strategy\n- Deciding on an API architecture (REST vs. GraphQL vs. tRPC)\n- Choosing between build tools, hosting platforms, or infrastructure\n- Any decision that would be expensive to reverse\n\n### Match the existing convention first\n\nBefore creating an ADR, inspect the available repository context for an established convention — existing ADRs, project instructions, and ADR-related configuration or tooling (e.g. an `.adr-dir` file). An established convention overrides the defaults below. Match:\n\n- **Location and format** — e.g. `docs/adr/*.md`, `Documentation/Decisions/*.rst`, a MADR layout, or an `adr-tools` setup. Match the existing directory, file extension, and markup (Markdown vs reStructuredText).\n- **Numbering and naming** — continue the existing sequence and filename pattern (`ADR-004-Title.rst`, `0004-title.md`, …); don't restart at 001 or introduce a second scheme.\n- **Section headings** — reuse the project's heading set rather than imposing this template's.\n\nIf the available evidence conflicts, surface the conflict rather than silently introducing another scheme. Only when no convention can be established do you apply the default below.\n\n### ADR Template\n\nStore ADRs in `docs/decisions/` with sequential numbering (unless the project already uses another location — see above):\n\n```markdown\n# ADR-001: Use PostgreSQL for primary database\n\n## Status\nProposed | Accepted | Superseded by ADR-XXX | Deprecated\n\n## Date\n2025-01-15\n\n## Context\nWe need a primary database for the task management application. Key requirements:\n- Relational data model (users, tasks, teams with relationships)\n- ACID transactions for task state changes\n- Support for full-text search on task content\n- Managed hosting available (for small team, limited ops capacity)\n\n## Decision\nUse PostgreSQL with Prisma ORM.\n\n## Alternatives Considered\n\n### MongoDB\n- Pros: Flexible schema, easy to start with\n- Cons: Our data is inherently relational; would need to manage relationships manually\n- Rejected: Relational data in a document store leads to complex joins or data duplication\n\n### SQLite\n- Pros: Zero configuration, embedded, fast for reads\n- Cons: Limited concurrent write support, no managed hosting for production\n- Rejected: Not suitable for multi-user web application in production\n\n### MySQL\n- Pros: Mature, widely supported\n- Cons: PostgreSQL has better JSON support, full-text search, and ecosystem tooling\n- Rejected: PostgreSQL is the better fit for our feature requirements\n\n## Consequences\n- Prisma provides type-safe database access and migration management\n- We can use PostgreSQL's full-text search instead of adding Elasticsearch\n- Team needs PostgreSQL knowledge (standard skill, low risk)\n- Hosting on managed service (Supabase, Neon, or RDS)\n```\n\n### ADR Lifecycle\n\n```\nPROPOSED → ACCEPTED → (SUPERSEDED or DEPRECATED)\n```\n\n- **Don't delete old ADRs.** They capture historical context.\n- When a decision changes, write a new ADR that references and supersedes the old one.\n\n",
    "replace": "## Architecture Decision Records (ADRs)\n\nUse `domain-modeling` for ADRs, including repositories with an established\nlong-form format. Continue here for user and developer documentation.\n\n"
  },

  {
    file: 'skills/documentation-and-adrs/SKILL.md',
    find: `code=$(git log -1 --format=%H -- src/rate-limiter.js)
doc=$(git log -1 --format=%H -- docs/rate-limiter.md)
shallow=$(git rev-parse --git-path shallow)
if [ -z "$code" ] || [ -z "$doc" ]; then echo "can't tell: no commit touches one of the paths"
elif [ -f "$shallow" ] && grep -qx -e "$code" -e "$doc" "$shallow"; then
  echo "can't tell: shallow boundary commit, older history was not fetched"
elif [ "$code" = "$doc" ]; then echo "current: changed together"
elif git merge-base --is-ancestor "$doc" "$code"; then echo "stale: code changed after the doc"
elif git merge-base --is-ancestor "$code" "$doc"; then echo "current: doc changed after the code"
else echo "can't tell"; fi
\`\`\`

Unordered history (divergent branches, a rebase, a pair cut apart by a shallow boundary) means "can't tell". Say that; never report it as current. A shallow clone fails at its boundary, where git treats the oldest fetched commit as a root: every path last changed below the cut resolves to that commit, so two such paths compare equal and the check reports "current: changed together" for files that never moved together. With \`--depth 1\` that boundary is the tip, which is why every path resolves to it. When both commits are newer than the boundary, nothing the check reads was cut off and the normal answer stands, so don't bail out on the clone merely being shallow. CI checkouts are shallow by default, so ask for history (\`git fetch --unshallow\`) before answering when the answer matters. Two empty answers — a path that was renamed, a typo, an untracked file — are no evidence of a shared change either.`,
    replace: `# Commit order prioritizes review. Verify the doc against the code to confirm.
code_path=src/rate-limiter.js
doc_path=docs/rate-limiter.md

above_shallow_boundary() {
  local shallow_file
  shallow_file=$(git rev-parse --git-path shallow) || return 1
  [ -e "$shallow_file" ] || return 0
  grep -qx -e "$1" -e "$2" "$shallow_file"
  [ "$?" -eq 1 ] # Neither commit matches. A read error is also uncertain.
}

if [ ! -f "$code_path" ] || [ ! -f "$doc_path" ] ||
   ! git ls-files --error-unmatch -- "$code_path" "$doc_path" >/dev/null 2>&1 ||
   ! changes=$(git status --porcelain=v1 --untracked-files=no -- "$code_path" "$doc_path") ||
   [ -n "$changes" ] ||
   ! code=$(git log -1 --format=%H -- "$code_path") || [ -z "$code" ] ||
   ! doc=$(git log -1 --format=%H -- "$doc_path") || [ -z "$doc" ] ||
   ! above_shallow_boundary "$code" "$doc"; then
  echo "can't tell"
elif [ "$code" = "$doc" ]; then
  echo "current by commit order: changed together"
elif git merge-base --is-ancestor "$doc" "$code"; then
  echo "potential drift: code changed after the doc"
elif git merge-base --is-ancestor "$code" "$doc"; then
  echo "current by commit order: doc changed after the code"
else
  echo "can't tell"
fi
\`\`\`

A shallow boundary makes Git treat a fetched commit as a root. Git can report it as the last change to a path whose real last change predates the checkout. If either result is a boundary commit, the example reports "can't tell". A depth-one checkout puts the boundary at the tip. When both path commits are above the boundary, use the observed order if Git can establish it. For a result limited by shallow history, fetch more history (for example, \`git fetch --unshallow\`) and rerun the check. A missing, untracked or locally changed file also makes commit order insufficient.`,
  },

  // --- Correct upstream examples before publishing them.
  {
    file: 'skills/shipping-and-launch/SKILL.md',
    find: "  if (err.status && err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: { code: 'CLIENT_ERROR', message: err.message } });",
    replace: `  if (err.status && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({
      error: { code: 'CLIENT_ERROR', message: 'The request could not be processed' },
    });
  }`,
  },
  {
    file: 'agents/web-performance-auditor.md',
    find: `- **Lighthouse JSON report**: parse directly. Sources include \`npx lighthouse <url> --output json\`, \`npx -p chrome-devtools-mcp chrome-devtools navigate_page 1 --url <url> && npx -p chrome-devtools-mcp chrome-devtools lighthouse_audit 1 --output-format=json\` (Chrome DevTools MCP CLI, no install required), or the \`lighthouseResult\` object from a PageSpeed Insights API response (paste the full JSON).`,
    replace: `- **Lighthouse JSON report**: parse the file from \`npx lighthouse <url> --only-categories=performance --output=json --output-path=./report.json\` or the \`lighthouseResult\` object from PageSpeed Insights.`,
  },
  {
    file: 'agents/web-performance-auditor.md',
    find: `- **Live capture via Chrome DevTools MCP server**: when the MCP server is configured in the harness, capture metrics directly using \`lighthouse_audit\`, \`performance_start_trace\` / \`performance_stop_trace\`, and \`performance_analyze_insight\` instead of asking the user to paste artifacts.
- **Chrome DevTools MCP CLI** (\`chrome-devtools\` command): when there's no MCP server in the harness, ask the user to invoke the CLI directly. It can be run on demand with \`npx -p chrome-devtools-mcp chrome-devtools <tool>\` (no install) or after \`npm i -g chrome-devtools-mcp\`. Example: \`chrome-devtools navigate_page 1 --url <url> && chrome-devtools lighthouse_audit 1 --output-format=json > report.json\`.`,
    replace: `- **Live capture via Chrome DevTools MCP server**: record a trace with \`performance_start_trace\` and \`performance_stop_trace\`, then use \`performance_analyze_insight\` for attribution.
- **Manual trace via Chrome DevTools CLI**: when the MCP server is unavailable, ask the user for a trace file recorded with the CLI's \`performance_start_trace\` and \`performance_stop_trace\` tools.`,
  },
  {
    file: 'agents/web-performance-auditor.md',
    find: `| Live trace, LCP attribution, INP attribution, layout shift attribution | Chrome DevTools MCP server (\`performance_*\`, \`lighthouse_audit\`) | \`chrome-devtools\` MCP server configured in the harness (see \`skills/browser-testing-with-devtools\`) |
| Manual terminal capture (Lighthouse, trace, screenshot) | Chrome DevTools MCP CLI (e.g. \`chrome-devtools navigate_page 1 --url <url> && chrome-devtools lighthouse_audit 1 --output-format=json\`) | \`npx -p chrome-devtools-mcp chrome-devtools <tool>\` or \`npm i -g chrome-devtools-mcp\` (CLI is independent of the harness) |`,
    replace: `| Live trace, LCP attribution, INP attribution, layout shift attribution | Chrome DevTools MCP server (\`performance_*\`) | \`chrome-devtools\` MCP server configured in the harness (see \`skills/browser-testing-with-devtools\`) |
| Manual trace capture | Chrome DevTools CLI (\`performance_start_trace\`, \`performance_stop_trace\`) | \`npx -p chrome-devtools-mcp chrome-devtools <tool>\` |`,
  },
  {
    file: 'commands/webperf.md',
    find: `- A Lighthouse JSON report file (e.g. \`npx lighthouse <url> --output json --output-path ./report.json\`, or \`npx -p chrome-devtools-mcp chrome-devtools navigate_page 1 --url <url> && npx -p chrome-devtools-mcp chrome-devtools lighthouse_audit 1 --output-format=json\` from the Chrome DevTools MCP CLI)`,
    replace: `- A Lighthouse JSON report file from \`npx lighthouse <url> --only-categories=performance --output=json --output-path=./report.json\``,
  },
  {
    file: 'commands/webperf.md',
    find: `- A DevTools performance trace
- A live URL plus the \`chrome-devtools\` MCP server configured in the harness (the agent can capture metrics directly via \`lighthouse_audit\` and \`performance_*\` tools)
- The Chrome DevTools MCP CLI invoked locally (via \`npx -p chrome-devtools-mcp chrome-devtools <tool>\` or after \`npm i -g chrome-devtools-mcp\`) — the user runs commands like \`chrome-devtools navigate_page 1 --url <url> && chrome-devtools lighthouse_audit 1 --output-format=json\` and passes the JSON output to the agent`,
    replace: `- A DevTools performance trace, including a trace file recorded with the Chrome DevTools CLI's \`performance_start_trace\` and \`performance_stop_trace\` tools
- A live URL and the \`chrome-devtools\` MCP server configured in the harness, so the agent can record a trace and inspect it with the \`performance_*\` tools`,
  },

  // --- Cross-references to skills Matt's plugin owns.
  { file: 'skills/security-and-hardening/SKILL.md', find: 'run the postmortem with the `debugging-and-error-recovery` skill.', replace: 'reproduce and fix the cause with the `diagnosing-bugs` skill, then write up the incident.' },
  { file: 'skills/observability-and-instrumentation/SKILL.md', find: 'use the `debugging-and-error-recovery` skill', replace: 'use the `diagnosing-bugs` skill' },
  { file: 'skills/ci-cd-and-automation/SKILL.md', find: 'Test failure → Agent follows debugging-and-error-recovery skill', replace: 'Test failure → Agent follows diagnosing-bugs skill' },
  {
    file: 'skills/deprecation-and-migration/SKILL.md',
    find: 'Treat each phase as a thin vertical slice — see the `incremental-implementation` skill.',
    replace: 'Sequence the phases as expand–contract tickets, each blocked by the one before — see `/to-tickets`.',
  },
  {
    file: 'skills/doubt-driven-development/SKILL.md',
    find: '- **`code-review-and-quality` / `/review`**: complementary. `/review` is post-hoc PR verdict; doubt-driven is in-flight per-decision. Use both.',
    replace: '- **`code-review`**: complementary. `code-review` is a post-hoc verdict on a diff; doubt-driven is in-flight per-decision. Use both.',
  },
  { file: 'skills/doubt-driven-development/SKILL.md', find: '`/review`', replace: '`code-review`', count: 5 },
  { file: 'skills/doubt-driven-development/SKILL.md', find: '- **`test-driven-development`**: TDD', replace: '- **`tdd`**: TDD' },
  { file: 'skills/doubt-driven-development/SKILL.md', find: '- **`debugging-and-error-recovery`**: when the reviewer', replace: '- **`diagnosing-bugs`**: when the reviewer' },
  {
    file: 'skills/doubt-driven-development/SKILL.md',
    find: "A persona that follows Step 3 would spawn another persona — the orchestration anti-pattern explicitly forbidden by `references/shared/orchestration-patterns.md` (\"personas do not invoke other personas\").",
    replace: "Step 3 delegates to a fresh-context reviewer. This workflow reserves that step for the main session, as described in `references/shared/orchestration-patterns.md`.",
  },
  {
    file: 'skills/doubt-driven-development/SKILL.md',
    find: '**If you find yourself applying this skill from inside a subagent context** (where Claude Code prevents nested subagent spawn): the preferred path is to surface to the user that doubt-driven cannot run nested and let the main session handle it.',
    replace: '**If you are applying this skill from inside a subagent:** report the artifact and contract to the main session so it can run the fresh-context review.',
  },
  {
    file: 'skills/setup-pre-commit/SKILL.md',
    find: '`bun.lockb` (bun)',
    replace: '`bun.lock` or `bun.lockb` (bun)',
  },
  {
    file: 'skills/constraint-driven-development/SKILL.md',
    find: '`code-review-and-quality` gives you five axes. `test-driven-development` gives you a cycle.',
    replace: '`code-review` gives you two axes (Standards and Spec). `tdd` gives you a cycle.',
  },
  { file: 'skills/constraint-driven-development/SKILL.md', find: 'a code review right now (`code-review-and-quality`)', replace: 'a code review right now (`code-review`)' },
  {
    file: 'skills/constraint-driven-development/SKILL.md',
    find: 'Follow the one-question-at-a-time discipline from `interview-me`, with one change:',
    replace: 'Follow the `grilling` discipline (numbered rounds, a recommended answer on every question), with one change:',
  },
  { file: 'skills/constraint-driven-development/SKILL.md', find: "- `interview-me` — the one-question-at-a-time discipline this skill's intake borrows", replace: "- `grilling` — the interview discipline this skill's intake borrows" },
  { file: 'skills/constraint-driven-development/SKILL.md', find: '- `code-review-and-quality` — how to review;', replace: '- `code-review` — how to review;' },
  { file: 'skills/constraint-driven-development/SKILL.md', find: '- `test-driven-development` — the suite', replace: '- `tdd` — the suite' },
  {
    file: 'skills/constraint-driven-development/SKILL.md',
    find: 'Then add one line to `AGENTS.md` and `CLAUDE.md`:',
    replace: "Then add one line to the repository's maintained agent entry point, following its existing source-of-truth or import convention:",
  },
  { file: 'skills/constraint-driven-development/SKILL.md', find: "You're about to run `/build auto` or any autonomous loop", replace: "You're about to run `/implement` across a batch of tickets or any autonomous loop" },
  { file: 'skills/constraint-driven-development/SKILL.md', find: '| BUILD | `/build` |', replace: '| BUILD | post-edit hook |' },
  { file: 'skills/constraint-driven-development/SKILL.md', find: '| VERIFY | `/test` |', replace: '| VERIFY | `tdd` loop |' },
  { file: 'skills/constraint-driven-development/SKILL.md', find: '| REVIEW | `/review` |', replace: '| REVIEW | `code-review` + commit gate |' },
  {
    file: 'skills/code-simplification/SKILL.md',
    find: '| Long functions (50+ lines) | Multiple responsibilities | Split into focused functions with descriptive names |',
    replace: '| Long functions (50+ lines) | Multiple responsibilities | Split by responsibility, but keep the module deep: extracting helpers that only pass through makes it shallow (apply the deletion test from `codebase-design`) |',
  },
  {
    file: 'skills/git-workflow-and-versioning/SKILL.md',
    find: 'If an agent goes off the rails, `git reset --hard HEAD` takes you back to the last successful state.',
    replace: 'Before undoing work, inspect the diff and preserve unrelated changes. Reverse only the task-owned edits, or use git revert for the selected bad commit. Check enabled guards separately; a hook is not a substitute for scoped recovery.',
  },
  {
    file: 'skills/git-workflow-and-versioning/SKILL.md',
    find: '- Delete branches after merge',
    replace: '- Apply the cleanup rules below before retiring a branch, including after merge.',
  },
  {
    file: 'skills/git-workflow-and-versioning/SKILL.md',
    find: `For parallel AI agent work, use git worktrees to run multiple branches simultaneously:

\`\`\`bash
# Create worktrees on new feature branches
git worktree add -b feature/task-creation ../project-feature-a
git worktree add -b feature/user-settings ../project-feature-b

# For an existing branch, pass the path first:
# git worktree add ../project-feature-a feature/task-creation

# Each worktree is a separate directory with its own branch
# Agents can work in parallel without interfering
ls ../
  project/              ← main branch
  project-feature-a/    ← task-creation branch
  project-feature-b/    ← user-settings branch

# When done, merge and clean up
git worktree remove ../project-feature-a
\`\`\`

Benefits:
- Multiple agents can work on different features simultaneously
- No branch switching needed (each directory has its own branch)
- If one experiment fails, delete the worktree — nothing is lost
- Changes are isolated until explicitly merged`,
    replace: `Use the assigned checkout by default. Create a worktree only when the task needs
a separate checkout and the project and user instructions allow it. Check
\`git worktree list\` and use the required location, branch and base. Follow any
session-root rules. Ask and wait if worktree creation requires approval.

### Worktree and branch cleanup

1. Inspect tracked, untracked and ignored files and check for commits unique to
   the branch. Confirm that the worktree and branch belong to the task and that no
   other session or process uses them. Preserve needed files and commits in a
   durable location, including after a failed experiment.
2. Report any worktree or branch left behind. If cleanup lacks authorization or
   the project or user requires confirmation, offer to remove them and wait for
   approval before removing anything.
3. After confirming authorization and preservation, use the tool that manages the
   worktree, or \`git worktree remove\` without force for a manually created
   worktree. Remove only the authorized branch. If removal fails, preserve the
   checkout and investigate.`,
  },
  {
    file: 'skills/git-workflow-and-versioning/SKILL.md',
    find: 'See the splitting strategies in `code-review-and-quality` for how to break down large changes.',
    replace: 'Break large changes into tracer-bullet slices with `/to-tickets`.',
  },

  // --- Agents and commands: no /review or /test here, and the five-axis
  //     reviewer belongs to /ship, not to everyday pre-merge review.
  {
    file: 'agents/code-reviewer.md',
    find: 'description: Senior code reviewer that evaluates changes across five dimensions — correctness, readability, architecture, security, and performance. Use for thorough code review before merge.',
    replace: 'description: "Senior code reviewer for the /ship pre-launch fan-out: evaluates a production-bound change across correctness, readability, architecture, security and performance. Everyday pre-merge review belongs to the code-review skill."',
  },
  { file: 'agents/code-reviewer.md', find: 'using the same severity labels as the `code-review-and-quality` skill:', replace: 'using these severity labels:' },
  { file: 'agents/code-reviewer.md', find: '`/review` runs the `code-review-and-quality` skill in the main session and does not spawn this persona.', replace: 'Everyday pre-merge review belongs to the `code-review` skill; this persona serves the `/ship` pre-launch fan-out.' },
  { file: 'agents/test-engineer.md', find: '`/test` runs the `test-driven-development` skill in the main session and does not spawn this persona.', replace: 'The `tdd` skill handles the TDD workflow in the main session and does not spawn this persona.' },
  ...['code-reviewer', 'security-auditor', 'test-engineer', 'web-performance-auditor'].map((name) => ({
    file: `agents/${name}.md`,
    find: ' See [docs/agents.md](../docs/agents.md).',
    replace: '',
  })),
  { file: 'commands/ship.md', find: 'Invoke the agent-skills:shipping-and-launch skill.', replace: 'Invoke the shipping-and-launch skill.' },
  {
    file: 'commands/ship.md',
    find: "Constraints (from Claude Code's subagent model):\n- Subagents cannot spawn other subagents — do not let one persona delegate to another.",
    replace: '### Orchestration rules\n\n- The main session delegates directly to each persona. Personas do not delegate to one another.',
  },
  {
    file: 'commands/ship.md',
    find: "In Claude Code, each call passes `subagent_type` matching the persona's `name` field:",
    replace: 'In Claude Code, pass the registered persona identifier as `subagent_type`:',
  },
  {
    file: 'commands/ship.md',
    find: `**Persona resolution.** If you've defined your own \`code-reviewer\`, \`security-auditor\`, or \`test-engineer\` in \`.claude/agents/\` or \`~/.claude/agents/\`, those take precedence over this plugin's versions — \`/ship\` picks up your customizations automatically. This is intentional: plugin subagents sit at the bottom of Claude Code's scope priority table, so user-level definitions win by design.`,
    replace: `**Persona resolution.** Use the identifiers exposed by the current client.
A direct installation can expose a bare name such as \`code-reviewer\`, and a
plugin installation can expose a namespaced name such as
\`aih-extensions:code-reviewer\`.`,
  },
  {
    file: 'commands/ship.md',
    find: "1. **Code Quality** — Aggregate Critical/Required findings from `code-reviewer` and any failing tests, lint, or build output. Resolve duplicates between reviewers.",
    replace: "1. **Code Quality** — Treat Critical and Required findings from `code-reviewer` and any failed test, lint, or build checks as launch blockers. Resolve duplicates between reviewers.",
  },
  {
    file: 'commands/ship.md',
    find: '6. **Documentation** — README, ADRs, changelog. Verify directly.',
    replace: `6. **Documentation** — README, ADRs, changelog. Verify directly.
7. **Test coverage** — Treat Critical test gaps from \`test-engineer\` as launch blockers.

List actionable non-blocking findings under **Recommended fixes**. Keep the
source and original severity or priority of each finding, and the status of
each failed check.`,
  },
  {
    file: 'commands/ship.md',
    find: '### Blockers (must fix before ship)\n- [Source persona: Critical finding + file:line]',
    replace: '### Blockers (must fix or explicitly accept before ship)\n- [Source persona and original severity/priority, or failed check and status + issue + location or evidence]',
  },
  {
    file: 'commands/ship.md',
    find: '- [Source persona: Important finding + file:line]',
    replace: '- [Source persona and original severity/priority, when available + non-blocking finding + location]',
  },
  {
    file: 'commands/ship.md',
    find: '- [Risk + mitigation]',
    replace: '- [Risk + mitigation. For an explicitly accepted blocker, include its original source and severity/priority or check status.]',
  },
  {
    file: 'commands/ship.md',
    find: '4. If any persona returns a Critical finding, the default verdict is NO-GO unless the user explicitly accepts the risk.',
    replace: '4. The verdict is NO-GO if any Phase B blocker remains unresolved without explicit risk acceptance from the user. Move each explicitly accepted blocker to **Acknowledged risks** and record its mitigation.',
  },
  {
    file: 'skills/idea-refine/SKILL.md',
    find: '- Not for: a user who is unsure what they want at all (use `interview-me`), or a direction already chosen that needs a spec (use `spec-driven-development`)',
    replace: '- Not for: a user who is unsure what they want at all (use `grilling`), or a direction already chosen that needs a spec (use `/to-spec`)',
  },

  // --- Shared checklists.
  ...[
    'references/accessibility-checklist.md',
    'skills/frontend-ui-engineering/references/shared/accessibility-checklist.md',
    'skills/shipping-and-launch/references/shared/accessibility-checklist.md',
  ].map((file) => ({
    file,
    find: 'Quick reference for WCAG 2.2 AA conformance. Use `frontend-ui-engineering` while building interfaces and `accessibility-engineering` when auditing and remediating them.',
    replace: 'Quick reference for WCAG 2.2 AA conformance. Use alongside `frontend-ui-engineering` when building or reviewing interfaces.',
  })),
  ...[
    'references/definition-of-done.md',
    'skills/shipping-and-launch/references/shared/definition-of-done.md',
  ].flatMap((file) => [
    {
      file,
      find: 'The depth behind these items lives in `code-review-and-quality` (the five-axis review) and `code-simplification` (reducing complexity without changing behavior).',
      replace: 'The depth behind these items lives in `code-review` (the two-axis review) and `code-simplification` (reducing complexity without changing behavior).',
    },
    { file, find: '(see `documentation-and-adrs`)', replace: '(see `domain-modeling`)' },
    {
      file,
      find: 'Use it as the final gate in `planning-and-task-breakdown`, `incremental-implementation`, and `shipping-and-launch`.',
      replace: 'Use it as the final gate in `/to-tickets` acceptance criteria, `/implement`, and `shipping-and-launch`.',
    },
  ]),
  { file: 'references/testing-patterns.md', find: 'illustrating the universal principles from the `test-driven-development` skill.', replace: 'illustrating the universal principles from the `tdd` skill.' },
  ...[
    'references/orchestration-patterns.md',
    'skills/doubt-driven-development/references/shared/orchestration-patterns.md',
  ].flatMap((file) => [
    {
      file,
      find: '/review → code-reviewer (with code-review-and-quality skill) → report',
      replace: 'code-reviewer (invoked directly) → report',
    },
    {
      file,
      find: "This catalog is harness-agnostic, but most readers will run it on Claude Code. Here's how each pattern maps onto Claude Code's primitives — and where the platform enforces our rules for us.",
      replace: "This catalog is harness-agnostic. The following sections show how the patterns map onto Claude Code's subagents and Agent Teams.",
    },
    {
      file,
      find: `### Platform-enforced rules

Two rules in this catalog aren't just convention — Claude Code enforces them:

- **"Subagents cannot spawn other subagents"** (verbatim from the docs). Anti-pattern B (persona-calls-persona) and Anti-pattern D (deep persona trees) cannot exist on Claude Code by construction.
- **"No nested teams"** — teammates cannot spawn their own teams. Same anti-patterns blocked at the team level.

This means you can adopt the patterns in this catalog without worrying about contributors accidentally building the anti-patterns. They'll just fail to load.`,
      replace: `### Delegation rules

The main session invokes personas directly and synthesizes their reports.
Personas flag follow-up work in their reports and leave any further delegation
to the main session. Keep a single layer of personas as described in
anti-patterns B and D.

Claude Code supports [nested subagents](https://code.claude.com/docs/en/sub-agents#let-subagents-spawn-their-own-subagents).
Claude Code [Agent Teams](https://code.claude.com/docs/en/agent-teams#limitations)
prohibit nested teams.`,
    },
  ]),
  ...[
    [
      '**Examples in this repo:** `/review`, `/test`, `/code-simplify`.',
      '**For routine work:** use Matt’s `code-review` for PR review and `tdd` for implementation tests. Use `code-simplification` when a change calls for a dedicated simplification pass.',
    ],
    [
      '**Examples in this repo:** `/ship`.',
      '**Launch review:** use `/ship` in Claude Code or OpenCode, or invoke `shipping-and-launch` in Codex.',
    ],
    [
      'user runs:  /spec  →  /plan  →  /build  →  /test  →  /review  →  /ship',
      'user runs:  /to-spec  →  /to-tickets  →  /implement with tests  →  code-review  →  launch review',
    ],
    [
      'For a routine PR review, stick with `/ship`.',
      'For a routine PR review, use Matt’s `code-review`.',
    ],
    [
      '- Production-bound verdict on a known diff → use `/ship` (subagents).',
      '- Production-bound verdict on a known diff → use `/ship` in Claude Code or OpenCode, or invoke `shipping-and-launch` in Codex.',
    ],
    [
      '- The user already knew they wanted a review; they could have called `/review` directly',
      '- The user already knew they wanted a review and could have invoked `code-review` directly',
    ],
    [
      "An agent that calls `/spec`, then `/plan`, then `/build`, etc. on the user's behalf.",
      "An agent that calls `/to-spec`, `/to-tickets` and `/implement` in sequence on the user's behalf.",
    ],
  ].map(([find, replace]) => ({
    file: 'skills/doubt-driven-development/references/shared/orchestration-patterns.md',
    find,
    replace,
  })),
];
