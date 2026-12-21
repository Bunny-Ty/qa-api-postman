// Builds report/index.html from the Newman JSON results in <outDir>/data.
// Usage: node scripts/build-report-index.js report
const fs = require('fs');
const path = require('path');

const outDir = process.argv[2] || 'report';
const dataDir = path.join(outDir, 'data');

const runs = [
  { id: 'requests', title: 'Requests', description: 'All endpoints, one request per test case.', html: 'requests.html' },
  { id: 'auth-invalid', title: 'Auth: invalid credentials', description: 'POST /auth with six invalid logins (data-driven).', html: 'auth-invalid.html' },
  { id: 'create-body-variations', title: 'Create booking: body variations', description: 'POST /booking with 14 body variations (data-driven).', html: 'create-body-variations.html' },
  { id: 'update-body-variations', title: 'Update booking: body variations', description: 'PUT /booking/{id} with 4 body variations (data-driven).', html: 'update-body-variations.html' },
];

const esc = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

function summarize(file) {
  const run = JSON.parse(fs.readFileSync(file, 'utf8')).run;
  const executions = run.executions || [];
  const result = { requests: executions.length, passed: 0, failed: 0, skipped: 0, known: [], durationMs: 0 };
  const seen = new Set();
  for (const execution of executions) {
    for (const item of execution.assertions || []) {
      const key = [
        execution.cursor && execution.cursor.iteration,
        execution.item && execution.item.name,
        item.assertion,
      ].join('|');
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      if (item.skipped) {
        result.skipped += 1;
        const match = /^\[Known issue (FND-\d+)\] (.*?) \| (.*)$/.exec(item.assertion);
        if (match) {
          result.known.push({ fnd: match[1], title: match[2], detail: match[3] });
        }
      } else if (item.error) {
        result.failed += 1;
      } else {
        result.passed += 1;
      }
    }
  }
  if (run.timings && run.timings.completed && run.timings.started) {
    result.durationMs = run.timings.completed - run.timings.started;
  }
  return result;
}

const rows = [];
const total = { requests: 0, passed: 0, failed: 0, skipped: 0 };
let known = [];

for (const run of runs) {
  const file = path.join(dataDir, run.id + '.json');
  if (!fs.existsSync(file)) {
    continue;
  }
  const summary = summarize(file);
  rows.push({ run, summary });
  total.requests += summary.requests;
  total.passed += summary.passed;
  total.failed += summary.failed;
  total.skipped += summary.skipped;
  known = known.concat(summary.known);
}

known.sort((a, b) => a.fnd.localeCompare(b.fnd) || a.title.localeCompare(b.title));

const sha = (process.env.GITHUB_SHA || '').slice(0, 7);
const repo = process.env.GITHUB_REPOSITORY || '';
const server = process.env.GITHUB_SERVER_URL || 'https://github.com';
const runId = process.env.GITHUB_RUN_ID || '';
const runUrl = repo && runId ? `${server}/${repo}/actions/runs/${runId}` : '';
const generated = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
const ok = total.failed === 0;

const card = (label, value, cls) =>
  `<div class="card ${cls}"><div class="value">${value}</div><div class="label">${label}</div></div>`;

const runRows = rows.map(({ run, summary }) => `
      <tr>
        <td><a href="${esc(run.html)}">${esc(run.title)}</a><div class="muted">${esc(run.description)}</div></td>
        <td class="num">${summary.requests}</td>
        <td class="num pass">${summary.passed}</td>
        <td class="num ${summary.failed ? 'fail' : ''}">${summary.failed}</td>
        <td class="num skip">${summary.skipped}</td>
      </tr>`).join('');

const knownRows = known.map((item) => `
      <tr>
        <td><span class="tag">${esc(item.fnd)}</span></td>
        <td>${esc(item.title)}</td>
        <td class="muted">${esc(item.detail)}</td>
      </tr>`).join('');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Restful-Booker API test report</title>
<style>
  :root { --bg:#f6f8fa; --panel:#fff; --text:#1f2328; --muted:#656d76; --line:#d0d7de; --pass:#1a7f37; --fail:#cf222e; --skip:#9a6700; --accent:#0969da; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--text); font:15px/1.5 -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  header { background:#24292f; color:#fff; padding:28px 0; }
  .wrap { max-width:1000px; margin:0 auto; padding:0 20px; }
  h1 { margin:0 0 6px; font-size:26px; }
  header p { margin:0; color:#c9d1d9; }
  .badge { display:inline-block; margin-top:12px; padding:3px 12px; border-radius:999px; font-weight:600; font-size:13px; background:${ok ? 'var(--pass)' : 'var(--fail)'}; }
  main { padding:24px 0 48px; }
  .cards { display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:14px; margin:24px 0; }
  .card { background:var(--panel); border:1px solid var(--line); border-radius:8px; padding:16px; border-top:4px solid var(--line); }
  .card .value { font-size:32px; font-weight:700; }
  .card .label { color:var(--muted); font-size:13px; }
  .card.pass { border-top-color:var(--pass); } .card.pass .value { color:var(--pass); }
  .card.fail { border-top-color:var(--fail); } .card.fail .value { color:${total.failed ? 'var(--fail)' : 'var(--text)'}; }
  .card.skip { border-top-color:var(--skip); } .card.skip .value { color:var(--skip); }
  h2 { font-size:18px; margin:28px 0 10px; }
  table { width:100%; border-collapse:collapse; background:var(--panel); border:1px solid var(--line); border-radius:8px; overflow:hidden; }
  th, td { padding:10px 14px; text-align:left; border-bottom:1px solid var(--line); vertical-align:top; }
  th { background:#f0f3f6; font-size:13px; color:var(--muted); text-transform:uppercase; letter-spacing:.03em; }
  tr:last-child td { border-bottom:none; }
  td.num, th.num { text-align:right; white-space:nowrap; }
  .pass { color:var(--pass); } .fail { color:var(--fail); font-weight:600; } .skip { color:var(--skip); }
  .muted { color:var(--muted); font-size:13px; }
  .tag { display:inline-block; padding:1px 8px; border-radius:6px; background:#fff8c5; color:var(--skip); font-weight:600; font-size:13px; white-space:nowrap; }
  a { color:var(--accent); text-decoration:none; } a:hover { text-decoration:underline; }
  footer { color:var(--muted); font-size:13px; margin-top:28px; }
</style>
</head>
<body>
<header>
  <div class="wrap">
    <h1>Restful-Booker API test report</h1>
    <p>Postman collection run with Newman against Restful-Booker (Docker, pinned commit 619d031).</p>
    <span class="badge">${ok ? 'No failing tests' : total.failed + ' failing test(s)'}</span>
  </div>
</header>
<main class="wrap">
  <div class="cards">
    ${card('Requests sent', total.requests, '')}
    ${card('Assertions passed', total.passed, 'pass')}
    ${card('Assertions failed', total.failed, 'fail')}
    ${card('Known issues (skipped)', total.skipped, 'skip')}
  </div>

  <h2>Test runs</h2>
  <table>
    <thead><tr><th>Run</th><th class="num">Requests</th><th class="num">Passed</th><th class="num">Failed</th><th class="num">Skipped</th></tr></thead>
    <tbody>${runRows}
    </tbody>
  </table>

  <h2>Known issues</h2>
  <p class="muted">The API does not behave as expected in these cases. The tests are written for the expected behaviour and shown as skipped, tagged with the finding code. A known issue that stops reproducing turns into a failed test, so the tag gets removed.</p>
  <table>
    <thead><tr><th>Finding</th><th>Test case</th><th>Observed</th></tr></thead>
    <tbody>${knownRows}
    </tbody>
  </table>

  <footer>
    Generated ${esc(generated)}${sha ? ' &middot; commit ' + esc(sha) : ''}${runUrl ? ' &middot; <a href="' + esc(runUrl) + '">workflow run</a>' : ''}
  </footer>
</main>
</body>
</html>
`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), html);
console.log(`Wrote ${path.join(outDir, 'index.html')} (${rows.length} run(s), ${known.length} known issue(s))`);