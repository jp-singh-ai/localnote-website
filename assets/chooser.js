/* "Who are you?" chooser on the home page checker (Dec 12, JP: "Draft the chooser").
   Each choice loads a short sample call and a draft with one mistake the checker
   really catches, then runs the check. Pinned by test/checker-chooser-dec12.test.cjs.
   Analytics: one GoatCounter event per press, events/chooser/<choice>. Nothing typed
   is sent; GoatCounter sets no cookies. */
(function(){
var SAMPLES={
 company:{said:"Dana: Our procurement team approved the vendor agreement with payment terms of net 30.",
  wrote:"Hi Dana, confirming the vendor agreement with payment terms of net 60."},
 consultant:{said:"Ari: The advisory fee is $3,500 per month.",
  wrote:"Hi Ari, confirming the advisory fee of $3,000 per month."},
 freelancer:{said:"Dana: So the full website redesign comes to four thousand eight hundred dollars.\nYou: That works. Three rounds of revisions are included, and I'll have the first design to you by March 6.\nDana: Perfect. Invoice us when the first design is in.",
  wrote:"Hi Dana,\n\nThanks for the call. Confirming the website redesign at $4,000, with three rounds of revisions included. You'll have the first design by March 6, and I'll send the invoice then.\n\nThanks"},
 agency:{said:"Priya: We're happy with the plan. The campaign launches on April 14, and the retainer is six thousand dollars a month.\nYou: Great. And billing stays net 30, invoiced monthly.\nPriya: Yes, net 30 works for our finance team.",
  wrote:"Hi Priya,\n\nGreat speaking today. To confirm: the campaign launches on April 14, the retainer is $6,000 a month, and payment is net 45, invoiced monthly.\n\nBest"},
 sales:{said:"Marco: We'd like twenty-five seats, at forty dollars a seat per month.\nYou: Twenty-five seats at forty dollars, starting January 12, with onboarding included.\nMarco: Agreed. Send the order form over by Friday.",
  wrote:"Hi Marco,\n\nThanks for your time today. Confirming 20 seats at $40 a seat per month, starting January 12, with onboarding included. I'll send the order form by Friday.\n\nBest"}
};
if(typeof module!=='undefined'&&module.exports){module.exports=SAMPLES;return;}
var said=document.getElementById('saidBox'),wrote=document.getElementById('wroteBox'),btn=document.getElementById('checkBtn');
var picks=document.querySelectorAll('[data-who]');
if(!said||!wrote||!btn||!picks.length)return;
picks.forEach(function(p){p.addEventListener('click',function(){
 var k=p.getAttribute('data-who'),s=SAMPLES[k];if(!s)return;
 picks.forEach(function(o){o.setAttribute('aria-pressed',o===p?'true':'false');});
 said.value=s.said;wrote.value=s.wrote;
 try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:'events/chooser/'+k,title:'chooser',event:true});}catch(e){}
 btn.disabled=false;said.setAttribute('data-src','example');btn.click();said.removeAttribute('data-src');
});});
})();
