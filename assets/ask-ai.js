/* "Summarize with ChatGPT / Claude" links on the home page: count presses in GoatCounter (no cookies, no personal data). */
(function(){
  document.querySelectorAll('[data-ask]').forEach(function(a){
    a.addEventListener('click',function(){
      try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:'events/ask_ai/'+a.getAttribute('data-ask'),title:'ask_ai',event:true});}catch(e){}
    });
  });
})();
