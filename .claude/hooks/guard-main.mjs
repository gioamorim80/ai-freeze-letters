#!/usr/bin/env node
/**
 * Claude Code PreToolUse hook: stops a coding agent from merging PRs or writing to main.
 * Merges happen only in GitHub, by the project owner, after the `check` status passes
 * (enforced by the repository rulesets). Exit code 2 blocks the tool call and shows the reason.
 */
let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let cmd = "";
  try {
    cmd = JSON.parse(raw)?.tool_input?.command ?? "";
  } catch {
    process.exit(0);
  }
  const rules = [
    [/\bgh\s+pr\s+merge\b/, "Merging PRs is the owner's call. Open the PR and ask for approval."],
    [/\bgh\s+api\b.*\/merge\b/, "Merging PRs through the API is not allowed. Ask the owner."],
    [/\bgit\s+push\b[^;&|]*\s(origin\s+)?(main|HEAD:main|master)\b/, "Never push to main. Push a branch and open a PR."],
    [/\bgit\s+push\b[^;&|]*(--force|\s-f\b|--force-with-lease)/, "Force pushes are not allowed. Ask the owner first."],
  ];
  for (const [pattern, reason] of rules) {
    if (pattern.test(cmd)) {
      console.error(`Blocked by .claude/hooks/guard-main.mjs: ${reason}`);
      process.exit(2);
    }
  }
  process.exit(0);
});
