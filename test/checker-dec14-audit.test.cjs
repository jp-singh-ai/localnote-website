/* Final launch audit (2026-12-14): realistic emails the checker got wrong.
   - a deposit given as a percent of the total was carded against the total
     ("$1,500 vs $6,000", $4,500 at stake, Copy fix asked for a $6,000 deposit);
   - a correct invoice total (sum of its lines) was carded as an amount the
     meeting never mentioned;
   - a wrong unit rate on a quantity line had a broken Copy fix and a gap of
     one unit instead of the whole line;
   - "net 15" vs "payment is due within 30 days" was missed;
   - a wrong deposit beside a wrong total counted twice in "would have cost you".
   Run: node test/checker-dec14-audit.test.cjs -> exit 0 only if all pass. */
'use strict';
const path = require('path');
const C = require(path.join(__dirname, '..', 'assets', 'checker.js'));
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log('PASS  ' + name); } else { fail++; console.log('FAIL  ' + name + (extra ? '  -- ' + extra : '')); } }
const fl = (a, b) => C.check(a, b).flags.filter((f) => f.draftIndex >= 0);
const show = (x) => JSON.stringify(x.map((f) => f.type + '/' + f.confidence + ':' + f.draftFactText + (f.gap ? ' gap=' + f.gap.amount : '') + (f.fix ? ' fix=' + f.fix : '')));

const DEP = "Client: Total is $6,000, and we'll pay a 30% deposit to start.";
let r = fl(DEP, 'Confirming the $6,000 total. Please send the 30% deposit of $1,500 to get started.');
ok('wrong 30% deposit: one card, gap is the share', r.length === 1 && r[0].gap && r[0].gap.amount === 300, show(r));
ok('wrong 30% deposit: fix asks for the share', r[0] && r[0].fix === 'Please send the 30% deposit of $1,800 to get started.', show(r));
ok('wrong 30% deposit: card shows the sum', r[0] && r[0].calc === '30% of $6,000 is $1,800.', r[0] && r[0].calc);
r = fl(DEP, 'Confirming the $6,000 total. Please send the 30% deposit of $1,800 to get started.');
ok('right 30% deposit: no card', r.length === 0, show(r));
r = fl(DEP, 'Please send the 30% deposit of $1,500 to get started.');
ok('wrong 30% deposit, total not restated: still the share', r.length === 1 && r[0].gap && r[0].gap.amount === 300, show(r));

const BRAND = 'Maya: Where we landed is four thousand eight hundred dollars for the whole project.\nDan: Fifty percent deposit up front, so two thousand four hundred, and the rest on delivery.';
r = fl(BRAND, 'The brand refresh is $4,000 for the whole project. We will take a 50% deposit of $1,200 up front and the rest on delivery.');
ok('deposit said as an amount: carded against that amount', r.some((f) => f.draftFactText === '$1,200' && f.meetingFactText === 'two thousand four hundred'), show(r));
ok('deposit said as an amount: tagged as a part payment', r.some((f) => f.draftFactText === '$1,200' && f.component) && r.some((f) => f.draftFactText === '$4,000' && !f.component), show(r));
r = fl(BRAND, 'The brand refresh is $4,800 for the whole project. We will take a 50% deposit of $2,400 up front and the rest on delivery.');
ok('right brand email: no card', r.length === 0, show(r));

const INV = "Ana: So it's 12 product photos at $85 each, plus a $150 styling fee. Due net 30.";
r = fl(INV, 'INVOICE #1042\n12 product photos x $85 = $1,020\nStyling fee: $150\nTotal due: $1,170\nTerms: Net 30');
ok('correct invoice: no card', r.length === 0, show(r));
r = fl(INV, 'INVOICE #1042\n12 product photos x $75 = $900\nStyling fee: $150\nTotal due: $1,050\nTerms: Net 45');
const rate = r.filter((f) => f.draftFactText === '$75')[0];
ok('wrong rate: carded once, gap is the whole line', rate && rate.gap && rate.gap.amount === 120, show(r));
ok('wrong rate: fix corrects rate and line total', rate && rate.fix === '12 product photos x $85 = $1,020', show(r));
ok('wrong rate: no extra cards for the line total or the invoice total', !r.some((f) => f.draftFactText === '$900' || f.draftFactText === '$1,050'), show(r));
ok('wrong terms on invoice: carded', r.some((f) => f.type === 'Date' && /45/.test(f.draftFactText)), show(r));

r = fl('Me: Our terms are net 15.', 'As discussed, payment is due within 30 days of the invoice.');
ok('net 15 vs due within 30 days: carded', r.length === 1 && r[0].confidence === 'High' && r[0].fix === 'As discussed, payment is due within 15 days of the invoice.', show(r));
r = fl('Me: Our terms are net 30.', 'As discussed, payment is due within 30 days of the invoice.');
ok('net 30 vs due within 30 days: no card', r.length === 0, show(r));
r = fl('Me: Our terms are net 30. We deliver the files in two weeks.', 'The files will be delivered within 30 days.');
ok('a delivery window is not payment terms', !r.some((f) => f.type === 'Date' && /within 30 days/.test(f.draftFactText)), show(r));

console.log('==== Dec 14 audit: ' + pass + ' passed, ' + fail + ' failed ====');
process.exit(fail ? 1 : 0);
