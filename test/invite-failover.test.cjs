/* Invite-form failover wiring check (Dec 8; order swapped Dec 14:
   Formspree is now the main service, FormSubmit the backup).
   Extracts the REAL endpoint + wireInviteForm scripts from three pages
   and runs them in a vm with a fake DOM and a scenario-driven fetch stub:
     A  Formspree OK                -> FormSubmit never called, invite_submit only
     B  Formspree HTTP 500          -> FormSubmit called with plain payload, body success -> backup counts
     C  both fail                   -> no invite_submit, mailto fallback shown
     D  Formspree hangs             -> abort timeout fails over to FormSubmit
     E  Formspree fails, FormSubmit 200 success:"false" -> NOT a signup, mailto shown
     F  Formspree fails, FormSubmit 200 unparseable     -> NOT a signup, mailto shown
   Plus static checks: the privacy sentence is present, and every
   CSP page with a form allows formspree.io in connect-src.
   Run: node test/invite-failover.test.cjs -> exit 0 only if all pass. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const FORMSUBMIT = 'https://formsubmit.co/ajax/df25c6b83a284d12469f08ade02fac2b';
const FORMSPREE = 'https://formspree.io/f/xbgylbkv';
const PAGES = ['index.html', 'agencies.html', path.join('addin', 'index.html')];

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log('PASS  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (detail ? '  -- ' + detail : '')); }
}

function scriptsOf(file) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const blocks = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) { if (!/\bsrc\s*=/.test(m[1])) blocks.push(m[2]); }
  return {
    endpoint: blocks.find(b => b.includes('PROOFARO_INVITE_ENDPOINT')),
    wire: blocks.find(b => b.includes('function wireInviteForm')),
  };
}

function makeEl() {
  return {
    value: '', checked: false, hidden: false, textContent: '', children: [],
    dataset: {}, style: {}, _listeners: {},
    addEventListener(t, f) { (this._listeners[t] = this._listeners[t] || []).push(f); },
    focus() {},
    appendChild(c) { this.children.push(c); return c; },
  };
}

function abortErr() { const e = new Error('The operation was aborted'); e.name = 'AbortError'; return e; }

function res(ok, status, body) { return { ok, status, json: () => Promise.resolve(body) }; }
function badJsonRes() {
  return { ok: true, status: 200, json: () => Promise.reject(new SyntaxError('Unexpected token < in JSON at position 0')) };
}

function makeFetch(scenario, calls) {
  return (url, opts = {}) => {
    calls.push({ url, opts, payload: JSON.parse(opts.body || '{}') });
    const isBackup = url.includes('formsubmit.co');
    if (scenario === 'A') return Promise.resolve(res(true, 200, { ok: true }));
    if (scenario === 'B') return isBackup ? Promise.resolve(res(true, 200, { success: 'true' })) : Promise.resolve(res(false, 500, {}));
    if (scenario === 'C') return isBackup ? Promise.reject(new Error('network down')) : Promise.resolve(res(false, 500, { errors: [{ message: 'boom' }] }));
    if (scenario === 'E') return isBackup ? Promise.resolve(res(true, 200, { success: 'false', message: 'This form needs Activation.' })) : Promise.resolve(res(false, 500, {}));
    if (scenario === 'F') return isBackup ? Promise.resolve(badJsonRes()) : Promise.resolve(res(false, 500, {}));
    // D: primary hangs until its AbortSignal fires; backup succeeds
    if (!isBackup) return new Promise((_, reject) => {
      const s = opts.signal;
      if (!s) return;
      if (s.aborted) reject(abortErr()); else s.addEventListener('abort', () => reject(abortErr()));
    });
    return Promise.resolve(res(true, 200, { success: 'true' }));
  };
}

async function runScenario(page, scenario) {
  const { endpoint, wire } = scriptsOf(page);
  const events = [], calls = [];
  const byId = {};
  const form = makeEl();
  const submitBtn = makeEl();
  form.elements = {
    email: Object.assign(makeEl(), { value: 'dana@example.com' }),
    operating_system: Object.assign(makeEl(), { value: 'macOS' }),
    _honey: Object.assign(makeEl(), { value: '' }),
    source: Object.assign(makeEl(), { value: '' }),
  };
  form.reportValidity = () => true;
  form.reset = () => { form.resetCalled = (form.resetCalled || 0) + 1; };
  form.querySelector = () => submitBtn;
  byId['invite-form'] = form;
  const msg = makeEl();
  byId['invite-message'] = msg;
  const documentStub = {
    getElementById(id) { return byId[id] || (byId[id] = makeEl()); },
    createElement() { return makeEl(); },
    createTextNode(t) { return { textContent: t, isText: true }; },
  };
  const sandbox = {
    document: documentStub,
    sessionStorage: { getItem: () => null },
    fetch: makeFetch(scenario, calls),
    // scale timers down (15s -> 15ms) so the timeout scenario stays fast
    setTimeout: (fn, ms, ...a) => setTimeout(fn, Math.min((ms || 0) * 0.001, 25), ...a),
    clearTimeout,
    AbortController,
    console,
  };
  sandbox.window = sandbox;
  sandbox.goatcounter = { count: o => events.push(o.path) };
  vm.createContext(sandbox);
  vm.runInContext(endpoint, sandbox);
  vm.runInContext(wire, sandbox);
  sandbox.wireInviteForm();
  const handler = (form._listeners.submit || [])[0];
  if (!handler) throw new Error('no submit handler wired');
  await handler({ preventDefault() {} });
  return { events, calls, msg, form };
}

(async () => {
  for (const page of PAGES) {
    const tag = page.replace(/[/.]/g, '_');
    const isMail = m => !!m.msg.children.find(ch => ch.textContent === 'Email us instead' && String(ch.href || '').startsWith('mailto:invites@proofaro.ai'));

    const a = await runScenario(page, 'A');
    ok(`${tag} A: Formspree OK -> exactly one call, to Formspree`,
      a.calls.length === 1 && a.calls[0].url === FORMSPREE, JSON.stringify(a.calls.map(c => c.url)));
    const ap = a.calls[0] ? a.calls[0].payload : {};
    ok(`${tag} A: _replyto set, _honey mapped to _gotcha, JSON Accept header`,
      ap.email === 'dana@example.com' && ap.operating_system === 'macOS' && ap._replyto === 'dana@example.com' &&
      ap._gotcha === '' && !('_honey' in ap) && a.calls[0].opts.headers.Accept === 'application/json', JSON.stringify(ap));
    ok(`${tag} A: invite_submit fired, invite_submit_backup NOT fired, success + reset`,
      a.events.includes('events/invite_submit') && !a.events.includes('events/invite_submit_backup') &&
      a.msg.textContent.startsWith('You’re on the list') && a.form.resetCalled === 1, JSON.stringify(a.events));

    const b = await runScenario(page, 'B');
    ok(`${tag} B: Formspree 500 -> failover call to FormSubmit`,
      b.calls.length === 2 && b.calls[0].url === FORMSPREE && b.calls[1].url === FORMSUBMIT, JSON.stringify(b.calls.map(c => c.url)));
    const bp = b.calls[1] ? b.calls[1].payload : {};
    ok(`${tag} B: FormSubmit payload is the plain request (_honey kept, no _replyto)`,
      bp.email === 'dana@example.com' && bp._honey === '' && !('_replyto' in bp) && !('_gotcha' in bp), JSON.stringify(bp));
    ok(`${tag} B: invite_submit + invite_submit_backup fired, success shown`,
      b.events.includes('events/invite_submit') && b.events.includes('events/invite_submit_backup') &&
      b.msg.textContent.startsWith('You’re on the list'), JSON.stringify(b.events));

    const c = await runScenario(page, 'C');
    ok(`${tag} C: both fail -> no invite_submit, mailto fallback shown`,
      c.calls.length === 2 && !c.events.includes('events/invite_submit') && isMail(c), JSON.stringify(c.events));

    const d = await runScenario(page, 'D');
    ok(`${tag} D: Formspree hang -> abort timeout fails over to FormSubmit`,
      d.calls.length === 2 && d.calls[1].url === FORMSUBMIT &&
      d.events.includes('events/invite_submit_backup') && d.msg.textContent.startsWith('You’re on the list'),
      JSON.stringify(d.calls.map(x => x.url)) + ' ' + JSON.stringify(d.events));

    const e = await runScenario(page, 'E');
    ok(`${tag} E: FormSubmit 200 success:"false" is NOT a signup -> mailto shown`,
      e.calls.length === 2 && !e.events.includes('events/invite_submit') && isMail(e), JSON.stringify(e.events));

    const f = await runScenario(page, 'F');
    ok(`${tag} F: FormSubmit 200 unparseable is NOT a signup -> mailto shown`,
      f.calls.length === 2 && !f.events.includes('events/invite_submit') && isMail(f), JSON.stringify(f.events));
  }

  // static checks
  const privacy = fs.readFileSync(path.join(ROOT, 'privacy.html'), 'utf8');
  ok('privacy: Formspree-first sentence present verbatim',
    privacy.includes('If Formspree is unavailable, the form sends through FormSubmit instead, so your request still reaches us.'));
  let cspPages = 0, cspOk = 0;
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === '.git' || e.name === 'node_modules') continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name.endsWith('.html')) {
        const html = fs.readFileSync(full, 'utf8');
        const meta = html.match(/<meta[^>]+Content-Security-Policy[^>]*>/i);
        if (meta && /<form/i.test(html)) { cspPages++; if (/connect-src[^;]*https:\/\/formspree\.io/.test(meta[0])) cspOk++; }
      }
    }
  })(ROOT);
  ok(`static: every CSP page with a form allows formspree.io in connect-src (${cspOk}/${cspPages})`, cspPages > 0 && cspOk === cspPages);

  console.log(`\n==== invite failover: ${pass} passed, ${fail} failed ====`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('ERROR', e); process.exit(1); });
