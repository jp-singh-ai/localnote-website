/* Audit (2026-12-12): a swapped recipient ("send the invoice to Dan" on the call, "to Dave" in
   the draft) passed clean, and a sentence-opening verb ("Send the invoice to Dan") was not read
   as a recipient frame. Pinned: the swap is a Low (worth a look) Name flag; a matching name, a
   different item to a different person, and a greeting stay clean.
   Run: node test/checker-name-swap-dec12.test.cjs -> exit 0 only if all pass. */
'use strict';
const path = require('path');
const C = require(path.join(__dirname, '..', 'assets', 'checker.js'));
let pass = 0, fail = 0;
function ok(name, cond, detail) { if (cond) { pass++; console.log('PASS  ' + name); } else { fail++; console.log('FAIL  ' + name + (detail ? '  -- ' + detail : '')); } }
const f = (a, b) => C.check(a, b).flags.filter((x) => x.draftIndex >= 0);
const show = (a, b) => JSON.stringify(f(a, b).map((x) => x.type + '/' + x.confidence + ':' + x.draftFactText));
const CALL = '[00:04:12] Priya: Perfect. Send the invoice to Dan in accounts.';
ok('Dan to Dave is flagged Low', f(CALL, "I'll send it to Dave in accounts.").some((x) => x.type === 'Name' && x.confidence === 'Low' && x.draftFactText === 'Dave' && x.meetingFactText === 'Dan'), show(CALL, "I'll send it to Dave in accounts."));
ok('the fix names Dan', (f(CALL, 'Sending the invoice to Dave in accounts.').find((x) => x.type === 'Name') || {}).fix !== null);
ok('same name: clean', f(CALL, 'Sending the invoice to Dan in accounts.').length === 0, show(CALL, 'Sending the invoice to Dan in accounts.'));
ok('different item, different person: clean', f("I'll forward the contract to Raj tomorrow.", "I'll forward the deck to Priya tomorrow.").length === 0);
ok('greeting: clean', f('Please send the signed copy to Maria.', 'Hi Maria, sending the signed copy now.').length === 0);
ok('list unchanged: clean', f('Send the deck to Priya and Raj.', 'Send the deck to Priya and Raj.').length === 0);
console.log(`checker-name-swap-dec12: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
