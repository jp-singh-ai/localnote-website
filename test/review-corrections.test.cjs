const test = require('node:test');
const assert = require('node:assert/strict');
const {check} = require('../assets/checker.js');
for (const price of [1200,2500,4800,9200,15000]) {
  for (const period of ['week','month','quarter','year']) {
    for (const draft of ['week','month','quarter','year']) {
      test(price+' '+period+' to '+draft, ()=>{
        const flags = check('We agreed on $'+price+' per '+period+'.','Confirming $'+price+' per '+draft+'.').flags;
        assert.equal(flags.some(f=>!!f.periodWarning),period!==draft);
      });
    }
  }
  for(const delta of [-300,-100,0,100,300]){
    test(price+' with difference '+delta,()=>{
      const flags=check('The project price is $'+price+'.','The project price is $'+(price+delta)+'.').flags;
      assert.equal(flags.some(f=>f.type==='Amount'),delta!==0);
    });
  }
}
test('Monthly and annual equivalents need no billing alert',()=>{
  assert.equal(check('We agreed on $2,000 per month.','Confirming $24,000 per year.').flags.some(f=>f.periodWarning),false);
});
test('Three separate edits and one combined sentence',()=>{
  const {flags}=check('We agreed on $4,800 for the project, due March 6, net 30.','Confirming $4,000 for the project, due March 9, net 45.');
  assert.equal(flags.length,3);
  assert.equal(flags.filter(f=>f.firstFix).length,1);
  assert.deepEqual(flags.map(f=>f.singleFix).sort(),[
    'Confirming $4,800 for the project, due March 9, net 45.',
    'Confirming $4,000 for the project, due March 6, net 45.',
    'Confirming $4,000 for the project, due March 9, net 30.'
  ].sort());
  for(const f of flags)assert.equal(f.fix,'Confirming $4,800 for the project, due March 6, net 30.');
});
test('Final quote stays verbatim',()=>{
  assert.equal(check('Our original quote was $4,000. The final agreed price is $4,800.','Confirming the final price of $4,000.').flags[0].meetingSentence,'The final agreed price is $4,800.');
});
