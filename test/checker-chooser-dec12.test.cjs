/* "Who are you?" chooser (Dec 12): each sample must show exactly one confirmed
   mismatch, the one it is meant to show, so a press always ends in a catch.
   Run: node test/checker-chooser-dec12.test.cjs -> exit 0 only if all pass. */
'use strict';
const path=require('path');
const C=require(path.join(__dirname,'..','assets','checker.js'));
const S=require(path.join(__dirname,'..','assets','chooser.js'));
let pass=0,fail=0;
const want={freelancer:'Amount:$4,000',agency:'Date:net 45',sales:'Quantity:20 seats'};
for(const k of Object.keys(want)){
 const fl=C.check(S[k].said,S[k].wrote).flags.filter(f=>f.draftIndex>=0);
 const got=fl.map(f=>(f.confidence==='High'?'':'low/')+f.type+':'+f.draftFactText);
 if(got.length===1&&got[0]===want[k]){pass++;console.log('PASS  '+k+' catches '+want[k]);}
 else{fail++;console.log('FAIL  '+k+' -- '+JSON.stringify(got));}
}
console.log('checker-chooser-dec12: '+pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
