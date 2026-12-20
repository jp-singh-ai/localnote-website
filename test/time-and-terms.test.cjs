const test=require('node:test');
const assert=require('node:assert/strict');
const {check}=require('../assets/checker.js');
const fee='The project fee is $4,800. ';
const compare=(a,b)=>check(fee+a,fee+b).flags;
test('Missing net term is a review prompt with source and no insertion',()=>{
 const f=compare('Payment terms are net 30.','').find(x=>x.type==='PaymentTerms');
 assert.equal(f.meetingFactText,'net 30');assert.equal(f.confidence,'Low');assert.ok(f.dropped);assert.equal(f.fix,null);
});
for(const s of ['Payment terms are net 30.','Payment is due within 30 days.','Payment terms are net 45.']){
 test('No extra omission warning for '+s,()=>assert.ok(!compare('Payment terms are net 30.',s).some(f=>f.dropped)));
}
test('Nonfinancial thank-you email',()=>assert.ok(!check('Payment terms are net 30.','Thank you for joining.').flags.some(f=>f.type==='PaymentTerms')));
for(const [a,b,level] of [['3 PM Pacific','4 PM Pacific','High'],['3:45 PM','3:15 PM','High'],['15:30','3:30 PM',null],['3 PM PT','3 PM Pacific',null],['12 AM','00:00',null],['12 PM','12:00',null],['3 PM Pacific','6 PM Eastern','Low'],['3 PM','4 PM PT','Low'],['3 PM','3 AM','High']]){
 test(a+' vs '+b,()=>{
 const f=compare('The meeting starts at '+a+'.','The meeting starts at '+b+'.').find(f=>f.type==='Time');
 assert.equal(f?.confidence||null,level);
 if(level==='High')assert.equal(f.fix,'The meeting starts at '+a+'.');
 if(level==='Low')assert.equal(f.fix,null);
 });
}
test('Do not auto-correct multiple time options',()=>assert.ok(!compare('Meet at 3 PM or 5 PM.','Meet at 4 PM.').some(f=>f.type==='Time'&&f.fix)));
