// Final audit, Dec 14: the live check missed a wrong deposit when only the
// call said the share ("Fifty percent deposit"), and missed "2 revision
// rounds" vs "three rounds of revisions".
const assert = require('assert');
const C = require('../assets/checker.js');
const call = 'Maya: Where we landed is four thousand eight hundred dollars for the whole brand refresh.\nDan: Fifty percent deposit up front, and the rest on delivery.\nMaya: Payment terms are net 30 on the final invoice.\nDan: You get three rounds of revisions on the logo.\nMaya: First drafts by January 15.';
const fl = d => C.check(call, d).flags.filter(f => f.draftIndex >= 0);
let pass = 0; const ok = (c, m) => { assert.ok(c, m); pass++; };
// wrong deposit, share said only on the call
let f = fl('I will invoice a deposit of $1,200 now and the rest on delivery.');
ok(f.length === 1 && f[0].type === 'Amount' && f[0].confidence === 'High', 'deposit carded High');
ok(f[0].gap && f[0].gap.amount === 1200, 'deposit gap is 1,200');
ok(/\$2,400/.test(f[0].fix || ''), 'fix asks for $2,400');
ok(/50% of \$4,800 is \$2,400/.test(f[0].calc || ''), 'calc line');
ok(f[0].component === true, 'deposit is a part payment (not in headline)');
// right deposit, no card
ok(fl('I will invoice a deposit of $2,400 now and the rest on delivery.').length === 0, 'right deposit is quiet');
ok(fl('The total is $4,800. I will invoice a deposit of $2,400 now.').length === 0, 'right total and deposit quiet');
// compound counts
f = fl('You get 2 revision rounds on the logo.');
ok(f.length === 1 && f[0].type === 'Quantity', '2 revision rounds vs three rounds of revisions');
ok(fl('You get 3 revision rounds on the logo.').length === 0, '3 revision rounds is right');
ok(fl('You get three rounds of revisions on the logo.').length === 0, 'same wording is right');
// no new false alarms from head nouns
const c2 = 'Lee: We agreed on three logo concepts and a twelve month contract.';
ok(C.check(c2, 'Confirming 3 logo concepts on a 12 month contract.').flags.filter(x => x.draftIndex >= 0).length === 0, 'logo concepts and 12 month contract quiet');
ok(C.check(c2, 'Confirming 2 logo concepts on a 12 month contract.').flags.filter(x => x.draftIndex >= 0 && x.type === 'Quantity').length === 1, 'logo concepts changed');
console.log(pass + ' passed, 0 failed');
