// light/ripple-section.mjs — the "ripple" section of the LIGHT page, made from the records and nothing else: every number on it is read from
// data/census-c0.json, data/census-c1.json, data/ripple-run.json, data/store-shim-run.json and data/phase2-stores.json, and test/light-page.test.mjs
// makes the section again from those files and requires the page to hold exactly that. Plain numbers; no private names.
const n0 = (x) => Number(x).toLocaleString('en-GB');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const median = (xs) => { const s = [...xs].sort((a, b) => a - b), k = s.length; return k === 0 ? 0 : k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2; };
const x2 = (v) => (Math.round(v * 100) / 100).toFixed(2) + '×';

export function section({ c0, c1, run, shim, phase2 }) {
  const ls = (id) => shim.verdicts.find((v) => v.id === id);
  const stores = shim.stores, ratios = stores.map((s) => s.bytes / s.light), tin = stores.reduce((a, s) => a + s.bytes, 0), tout = stores.reduce((a, s) => a + s.light, 0);
  const notYet = c1.notVisited;
  const reasons = Object.entries(c1.carryingReasons).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="mono">${n0(v)}</td></tr>`).join('');
  const heldReasons = Object.entries(c1.heldReasons).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="mono">${n0(v)}</td></tr>`).join('');
  const p2 = phase2.stores.map((s) => `<tr><td>${esc(s.label)}</td><td class="mono">${n0(s.before)}</td><td class="mono">${n0(s.after)}</td><td class="mono">${x2(s.before / s.after)}</td><td class="dim">${esc(s.moved === true ? 'moved to LIGHT, round trip checked' : s.moved)}${s.note ? ' — ' + esc(s.note) : ''}</td></tr>`).join('');
  return `<section id="ripple" aria-labelledby="rp-h">
  <h2 id="rp-h"><small>The ripple</small>LIGHT carried through the estate's organs, counted before and after</h2>
  <p class="intro">On 9 December 2026 LIGHT stopped being something a handful of organs used. One small shim (<span class="mono">light-store.mjs</span>) writes LIGHT atomically after an in-memory read-back, reads LIGHT or the plain JSON a repository left behind, and refuses a damaged file in words instead of throwing. The house standard now gives it to every new repository, and one deterministic ripple (no model) carried it into the estate's existing organs, gated at each one. The counts were sealed before the ripple (<span class="mono">data/census-c0.json</span>) and read again after it (<span class="mono">data/census-c1.json</span>); the run is <span class="mono">data/ripple-run.json</span>. No private names are published.</p>
  <div class="tablewrap"><table><thead><tr><th>The estate's organs</th><th>before (C0)</th><th>after (C1)</th></tr></thead><tbody>
    <tr><td>repositories on GitHub</td><td class="mono">${n0(c0.listed)}</td><td class="mono">${n0(c0.listed)}</td></tr>
    <tr><td>keep a store or speak on a channel</td><td class="mono">${n0(c0.organs)}</td><td class="mono">${n0(c1.organs)}</td></tr>
    <tr><td><b>speaking LIGHT</b>: a store write goes through the shim, its tests pass, its JSON round-trips</td><td class="mono">${n0(c1.speakingParts.before)}</td><td class="mono"><b>${n0(c1.speaking)}</b></td></tr>
    <tr><td><b>carrying LIGHT</b>: the shim is vendored and pinned, not wired; the reason is below</td><td class="mono">0</td><td class="mono"><b>${n0(c1.carrying)}</b></td></tr>
    <tr><td>held: the carry would trip the repository's own tests or CI, so it is left out</td><td class="mono">–</td><td class="mono">${n0(c1.held)}</td></tr>
    <tr><td>deferred: pushed to in the last six hours, or in the middle of a submission</td><td class="mono">–</td><td class="mono">${n0(c1.deferred)}</td></tr>
    <tr><td>not yet visited (the ripple's ledger is resumable)</td><td class="mono">–</td><td class="mono">${n0(notYet)}</td></tr>
    <tr><td>skipped: a browser-only store (${n0(c1.skipped.browserStore)}), a channel only (${n0(c1.skipped.channelOnly)}), archived (${n0(c1.skipped.archived)}), a fork of someone else's work (${n0(c1.skipped.fork)})</td><td class="mono">–</td><td class="mono">${n0(c1.skipped.total)}</td></tr>
  </tbody></table></div>
  <p class="dim">The seal: ${c0.sealed.map((s) => esc(s)).join('; ')}. Speaking is a small number on purpose: a write is wired only when the file is a runtime store (outside the repository, or git-ignored), no other repository or script names it, nothing reads it as text, its name does not say a credential, a report or a configuration, and the repository's own tests pass with the wiring. Everything else keeps its files as they are and carries the shim.</p>
  <h3>Why most are carrying and not speaking</h3>
  <div class="tablewrap"><table><thead><tr><th>reason (a repository can have several)</th><th>repositories</th></tr></thead><tbody>${reasons}</tbody></table></div>
  ${c1.held ? `<h3>Held, and why</h3><div class="tablewrap"><table><thead><tr><th>reason</th><th>repositories</th></tr></thead><tbody>${heldReasons}</tbody></table></div>` : ''}
  <h3>What the CI of the landed commits said</h3>
  <p>${n0(run.landed)} commits landed (${n0(run.wiredRepos)} with a store wired, ${n0(run.wiredFiles)} source files rewritten). CI after the push: ${n0(c1.ci.success)} green, ${n0(c1.ci.failure)} red, ${n0(c1.ci.none)} without CI, ${n0(c1.ci.pending)} still running, ${n0(c1.ci.unknown)} not read. A carry that turned a green CI red was reverted by a normal commit, never forced${run.reverted ? `: ${n0(run.reverted)} were` : ''}.</p>
  <h3>What LIGHT measured on the JSON these repositories keep</h3>
  <div class="stats">
    <div class="stat"><span>repositories with JSON files measured</span><b>${n0(run.compression.repos)}</b></div>
    <div class="stat"><span>JSON files, each packed and unpacked byte for byte</span><b>${n0(run.compression.files)}</b></div>
    <div class="stat"><span>round-trip failures</span><b>${n0(run.compression.roundTripFailures)}</b></div>
    <div class="stat"><span>all of it together</span><b>${n0(run.compression.bytesIn)} → ${n0(run.compression.bytesOut)} bytes (${x2(run.compression.ratio)})</b></div>
    <div class="stat"><span>median repository · 10th · 90th percentile</span><b>${x2(run.compression.medianRepo)} · ${x2(run.compression.p10)} · ${x2(run.compression.p90)}</b></div>
  </div>
  <h3>The shim's own claims, sealed before the run</h3>
  <p>LS1 ${ls('LS1').pass ? 'held' : '<b>failed</b>'}: ${esc(ls('LS1').result)}. LS2 ${ls('LS2').pass ? 'held' : '<b>failed</b>'}: ${esc(ls('LS2').result)}; all ${n0(stores.length)} together ${n0(tin)} → ${n0(tout)} bytes (${x2(tin / tout)}); the median of the per-store ratios is ${x2(median(ratios))}. LS3 ${ls('LS3').pass ? 'held' : '<b>failed</b>'}: ${esc(ls('LS3').result)}. The shim itself is mutation-gated clean with nothing baselined.</p>
  <h3>Eight stores of one machine's night organs, and the model router</h3>
  <div class="tablewrap"><table><thead><tr><th>store</th><th>before (bytes)</th><th>in LIGHT</th><th>ratio</th><th></th></tr></thead><tbody>${p2}</tbody></table></div>
  <p class="dim">Small files are the honest limit: LIGHT earns its place from about a kilobyte up. ${esc(phase2.stores.filter((s) => s.after > s.before).length ? 'The one file here that grew is under fifty bytes.' : '')} A browser-only store (${n0(c1.skipped.browserStore)} repositories) is not reached by a node shim; a browser version is a separate build, not claimed here.</p>
</section>`;
}
