/* the offline helper, and the line that says whether every game is saved on this device */
(function(){
  var el=document.getElementById('offline'),sw=navigator.serviceWorker,ua=navigator.userAgent;
  var ios=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),home=navigator.standalone===true;
  function say(t){el.hidden=false;if(el.textContent!==t)el.textContent=t}
  if(!sw){say('This browser can’t save the games for offline play.');return}
  var icon=ios&&!home?' That is for this browser only: a Home Screen icon keeps its own copy, so open CHG from its icon once while online.':'',ready=false;
  function ask(){
    if(!sw.controller)return;
    var ch=new MessageChannel();
    ch.port1.onmessage=function(e){var r=e.data;ready=r.all;
      say(r.all?'✓ Ready offline: all '+r.games+' games are saved on this device.'+icon:'Not ready offline yet: '+r.saved+' of '+r.games+' games are saved. Connect to the internet and open CHG again.')};
    sw.controller.postMessage({ask:'offline'},[ch.port2]);
  }
  function failed(){if(!sw.controller&&!ready)say('Not ready offline yet: the games didn’t finish saving. Connect to the internet and open CHG again.')}
  sw.addEventListener('controllerchange',ask);
  if(sw.controller)ask();else say('Saving every game for offline play. Keep this page open…');
  sw.register('sw.js').then(function(r){var w=r.installing;if(w)w.addEventListener('statechange',function(){if(w.state==='redundant')failed()})},failed);
  window.addEventListener('online',function(){sw.register('sw.js').then(ask,function(){})});
  /* ask the browser not to clear the saved copies when the device runs low on room */
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
})();
