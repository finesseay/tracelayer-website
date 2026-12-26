function chatMarkup(){
 const photo=(id)=>'<span class="avatar av-'+id+'" aria-hidden="true"></span>'
 return `<div class="demo team-chat" data-name="chat">
   <div class="thread-screen">
    <div class="thread-heading">
     <strong>Launch campaign</strong>
     <div class="chat-info"><span>Task chat</span><span>1 person · 2 AI agents</span></div>
    </div>
    <div class="chat-body">
     <div class="line us">${photo('pm')}<div><div class="byline"><b>Rebecca (You)</b><span>Project Manager</span><time>10:16 am</time></div><div class="bubble">Let’s show the view from the hotel.</div></div></div>
     <div class="line">${photo('writer')}<div><div class="byline"><b>Spielberg</b><span class="ai">AI agent</span><span>Writer</span></div><div class="bubble">I’d open with “First light. Another world.”</div></div></div>
     <div class="line last">${photo('designer')}<div><div class="byline"><b>Jony Ive</b><span class="ai">AI agent</span><span>Designer</span></div><div class="bubble"><span class="reply">Here’s a first look.</span><span class="thinking" aria-hidden="true"><i></i><i></i><i></i></span></div></div></div>
    </div>
    <div class="chat-art">
     <div class="creative"><span>ARES</span><b>First light.<br>Another world.</b></div>
     <div class="art-caption"><span>Launch post</span><span class="revision">Version 1</span></div>
    </div>
    <div class="composer"><span class="draft">Message the team…</span><span class="send-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></span></div>
   </div>
   <button class="view" aria-label="Enlarge the chat between Rebecca and two AI agents"></button>
   <button class="play" aria-label="Pause chat"></button>
 </div>`
}
function initChat(){
 const host=$('.team-chat'),toggle=$('.play',host)
 const view=$('.thread-screen',host)
 let running=!motion.matches, elapsed=motion.matches?9000:0,stamp=0,expanded=false
 const feedback='Jony, show more of the canyon.'
 function show(t){
  const revision=t>=7650
  const composing=t>=2450&&t<5500
  const working=t>=5500&&!revision
  view.classList.toggle('editing',composing)
  view.classList.toggle('updated',t>=5500)
  view.classList.toggle('answering',working)
  view.classList.toggle('revised',revision)
  $('.reply',view).textContent=revision?'Here’s the wider view.':'Here’s a first look.'
  $('.revision',view).textContent=revision?'Version 2':'Version 1'
  $('.us .bubble',view).textContent=t<5500?'Let’s show the view from the hotel.':feedback
  $('.us time',view).textContent=t<5500?'10:16 am':'10:20 am'
  $('.draft',view).textContent=composing?feedback.slice(0,Math.ceil(feedback.length*(t-2450)/2320)):'Message the team…'
 }
 function sync(){
  icon(toggle,running?'pause':'play');toggle.setAttribute('aria-label',(running?'Pause':'Play')+' chat')
  view.classList.toggle('held',!running)
 }
 function update(){
  if(!running||document.hidden||!(expanded||host.inViewport)||modal.open&&!expanded||!film.paused)return
  const now=performance.now()
  elapsed=(elapsed+Math.min(120,(now-stamp)||80))%13200;stamp=now
  show(elapsed)
 }
 toggle.onclick=()=>{running=!running;sync()}
 motion.addEventListener('change',()=>{running=!motion.matches;elapsed=running?0:9000;show(elapsed);sync()})
 $('.view',host).onclick=()=>{
  openDialog('player live-dialog','Rebecca and two AI agents','<div class="live-stage"></div><div class="playerbar"><p>1 person · 2 AI agents</p><button class="zoom" aria-label="Replay chat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg>Replay</button></div>')
  expanded=true
  $('.live-stage').append(view);$('.playerbar',body).append(toggle)
  $('.zoom',body).onclick=()=>{elapsed=0;show(elapsed);running=true;sync()}
  clearPlayer=()=>{host.prepend(view);host.append(toggle);expanded=false}
 }
 demoObs.observe(host);show(elapsed);sync();setInterval(update,80)
}
