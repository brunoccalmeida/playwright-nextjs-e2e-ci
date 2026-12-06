// Lists open Dependabot alerts that no open issue tracks.
//
// GitHub notifies by web and email only for new critical and high alerts
// (https://docs.github.com/en/code-security/dependabot/dependabot-alerts/configuring-notifications-for-dependabot-alerts),
// and the audit job prints only high and above
// (https://github.com/pnpm/pnpm.io/blob/main/versioned_docs/version-11.x/cli/audit.md),
// so a moderate or low alert can stay open with nothing naming it (#88). This runs at the start of each
// mission, next to `gh issue list`; it is not part of `pnpm check` or CI,
// because the alert list changes without any commit and must not fail an
// unrelated PR.
//
// An alert is tracked when its GHSA ID appears in the title or body of an
// open issue. Exit codes: 0 all tracked, 1 untracked alerts listed, 2 the
// alerts or issues could not be read (unknown is never reported as clean).
//
// Uses the gh CLI login. The endpoint needs the security_events scope, or
// public_repo for a public repository:
// https://docs.github.com/en/rest/dependabot/alerts?apiVersion=2022-11-28
import { execFileSync } from 'node:child_process'

type Alert = {
  number: number
  ghsa: string
  severity: string
  name: string
  scope: string | null
  url: string
}

// gh --paginate applies --jq to each page, so each page prints one JSON value
// per line and the pages join into one list of lines.
function ghLines(path: string, jq: string): string[] {
  const output = execFileSync('gh', ['api', '--paginate', path, '--jq', jq], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  return output.split('\n').filter((line) => line.trim() !== '')
}

let alerts: Alert[]
let issueText: string
try {
  alerts = ghLines(
    'repos/{owner}/{repo}/dependabot/alerts?state=open&per_page=100',
    '.[] | {number, ghsa: .security_advisory.ghsa_id, severity: .security_advisory.severity, name: .dependency.package.name, scope: .dependency.scope, url: .html_url} | tojson',
  ).map((line) => JSON.parse(line) as Alert)
  // The issues endpoint also returns pull requests; only issues track alerts.
  issueText = ghLines(
    'repos/{owner}/{repo}/issues?state=open&per_page=100',
    '.[] | select(.pull_request == null) | (.title + "\\n" + (.body // "")) | tojson',
  )
    .map((line) => JSON.parse(line) as string)
    .join('\n')
} catch (error) {
  const stderr = (error as { stderr?: string }).stderr?.trim()
  console.error(`Could not read Dependabot alerts or issues: ${stderr || String(error)}`)
  process.exit(2)
}

const untracked = alerts.filter((alert) => !issueText.includes(alert.ghsa))
if (untracked.length === 0) {
  console.log(`${String(alerts.length)} open Dependabot alert(s), all tracked by an open issue.`)
} else {
  console.log(
    `${String(untracked.length)} of ${String(alerts.length)} open Dependabot alert(s) have no open issue:`,
  )
  // "alert N", never "#N": GitHub autolinks #N to the issue or PR with that
  // number in issues and PRs
  // (https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/autolinked-references-and-urls#issues-and-pull-requests)
  // and, as seen in 1ff8007, in commit messages. Alert numbers are a separate
  // sequence, so a quoted output line would point to an unrelated item (#91).
  for (const alert of untracked) {
    console.log(
      `  alert ${String(alert.number)} ${alert.severity} ${alert.name} (${alert.scope ?? 'unknown scope'}) ${alert.ghsa} ${alert.url}`,
    )
  }
  process.exitCode = 1
}
