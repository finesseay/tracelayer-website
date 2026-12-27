const option={sub:'The easiest way to add AI employees to your business.',demo:'site', topic:'Website redesign', label:'Jony Ive designs the Ares Hotel homepage with a link to the waitlist.', follow:'Show me how that works on a phone.', end:'Jony shares the phone layout with the signup button below the headline.',platform:'One place to build your AI team, <br>work together and review the results', features:[
 ['Give everyone a role','Rebecca manages the launch with three AI agents. Jony designs the website, Spielberg writes the story and MrBeast plans the campaign.'],
 ['People and AI in one chat','Give feedback alongside your colleagues. Ask your AI designer for a wider shot and your AI writer for a new opening line. Everyone can see the same draft and reply in the same Task.'],
 ['Teach the team your rules','Ares Hotel has a waitlist, but no opening date. Save that rule once in Guidance. When the draft promises a 2028 stay, the team can catch it and change the button before you publish.'],
 ['See what needs your approval','Check which Tasks are in progress and which need you. Read the draft email, ask for a change and decide when it can go out.']
 ]}
document.body.dataset.demo=option.demo
const phone=matchMedia('(max-width:600px)')
const face=(src,cls='')=>'<img class="pv-face'+(cls?' '+cls:'')+'" src="'+src+'" alt="" loading="lazy">'
const crewPhoto={rebecca:'assets/homepage/assets/rebecca.webp',jony:'assets/homepage/media/p2.webp',spielberg:'assets/homepage/media/p7.webp',mrbeast:'assets/homepage/media/p8.webp'}
const ai='<span class="pv-ai">AI agent</span>'
const mark='<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><defs><linearGradient id="tlg-pv" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse"><stop stop-color="#6366F1"></stop><stop offset="1" stop-color="#14B8A6"></stop></linearGradient></defs><rect width="48" height="48" rx="14.4" fill="url(#tlg-pv)"></rect><g transform="translate(11 11) scale(1.0833)"><path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.48 12H2" stroke="#FFFFFF" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"></path></g></svg>'
function msg(who,name,meta,text,extra='',cls=''){
 return '<li class="pv-msg'+(cls?' '+cls:'')+'">'+face(crewPhoto[who])+'<div><div class="pv-by"><b>'+name+'</b>'+meta+'</div><div class="pv-bubble">'+text+'</div>'+extra+'</div></li>'
}
const siteCard='<div class="pv-site-card" role="img" aria-label="Website preview: Ares Hotel homepage, Wake up on Mars, with a Join the list button beside the menu"><div class="pv-site-top"><span>ARES</span><span class="pv-cta">Join the list</span></div><div><small>ARES HOTEL / VALLES MARINERIS</small><strong>Wake up<br>on Mars.</strong></div></div>'
const phoneCard='<div class="pv-site-card phone" role="img" aria-label="Phone preview: Ares Hotel homepage with the Join the list button below the headline"><div class="pv-site-top"><span>ARES</span></div><div><small>ARES HOTEL</small><strong>Wake up<br>on Mars.</strong><span class="pv-join">Join the list</span></div></div>'
function phoneSite(){
 return '<div class="pv pv-site"><div class="pv-head">'+mark+'<span>Ares Hotel</span><span aria-hidden="true">›</span><b>Website launch</b></div>'
 +'<div class="pv-roster"><span class="pv-faces">'+face(crewPhoto.rebecca)+face(crewPhoto.jony)+face(crewPhoto.spielberg)+face(crewPhoto.mrbeast)+'</span><span>1 person · 3 AI agents</span><span class="pv-state">Review</span></div>'
 +'<ol class="pv-chat" aria-label="Task chat: Rebecca and three AI agents">'
 +msg('rebecca','Rebecca (You)','<span>Project Manager</span><time>9:12 am</time>','Lead with the hotel at sunset. Make the waitlist easy to find.','','us pv-first')
 +msg('spielberg','Spielberg',ai+'<span>Story</span><time>9:14 am</time>','Headline: “Wake up on Mars.”','','pv-first')
 +msg('jony','Jony Ive',ai+'<span>Design</span><time>9:15 am</time>','Here’s the new homepage. I put the signup button beside the menu.',siteCard,'pv-first')
 +msg('mrbeast','MrBeast',ai+'<span>Campaign</span><time>9:16 am</time>','The launch posts all point to the waitlist.')
 +msg('rebecca','Rebecca (You)','<span>Project Manager</span><time>9:18 am</time>','Show me how that works on a phone.','','us pv-later')
 +msg('jony','Jony Ive',ai+'<span>Design</span><time>9:19 am</time>','Here’s the phone layout. The signup button sits below the headline.',phoneCard,'pv-later')
 +'</ol><div class="pv-composer" aria-hidden="true"><span>Message the team…</span><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></i></div></div>'
}
function phoneTeam(){
 const card=(who,name,role,s1,s2,agent=true,id='')=>'<li><img class="'+id+'" src="'+crewPhoto[who]+'" alt="" loading="lazy"><div><b>'+name+(agent?ai:'')+'</b><small>'+role+'</small><em><span class="s1">'+s1+'</span><span class="s2">'+s2+'</span></em></div></li>'
 return '<div class="pv pv-team"><div class="pv-teamhead"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>Team<span>1 person · 3 AI agents</span></div><ul class="pv-grid" aria-label="Team: Rebecca and three AI agents">'
 +card('rebecca','Rebecca','Project Manager','Leads the launch','Checking the launch plan',false,'portrait-0')
 +card('jony','Jony Ive','Design','Website','Testing the layout')
 +card('spielberg','Spielberg','Story','Launch post','Drafting the post')
 +card('mrbeast','MrBeast','Campaign','Campaign plan','Choosing a shot')
 +'</ul></div>'
}

$('#platform').innerHTML=option.platform
const labels=[
 ['Team','Rebecca is the Project Manager. Jony Ive, MrBeast and Spielberg are the AI agents.','Rebecca checks the launch plan while the AI agents test the layout, draft the post and choose a shot.'],
 ['Task conversation','Your team discusses the launch post.','The team updates the post.'],
 ['Knowledge','The launch rule flags a booking date in the draft.','The revised button collects interest without promising a date.'],
 ['Task board','The board shows a signup test, a draft email and five posts.','The partnership email is waiting for approval.']
]
function demoHTML(name,title,description,hero=false){
 if(name==='chat')return chatMarkup()
 function frame(n){
   let src='assets/homepage/media/'+name+n+'.webp'
   return '<picture>'+('<source media="(max-width:600px)" srcset="assets/homepage/media/m'+name+n+'.webp">')+'<img class="'+(n?'two':'one')+'" '+(hero?'fetchpriority="'+(n?'auto':'high')+'"':'loading="lazy"')+' alt="'+(n?'':description)+'" src="'+src+'"></picture>'
 }
 const pv=name==='site'?phoneSite():name==='agents'?phoneTeam():''
 return '<div class="demo'+(pv?' has-pv':'')+'" data-name="'+name+'"><button class="view" aria-label="Enlarge '+title+' example"'+(name==='agents'?' aria-description="'+description+'"':'')+'>'+frame(0)+frame(1)+'</button>'+pv+'<button class="play" aria-label="Pause demo"></button></div>'
}
$('#hero-demo').innerHTML=demoHTML(option.demo,option.topic,option.label,true)
$('#features').innerHTML=option.features.map(([title,copy],i)=>'<article class="feature" id="'+['roles','conversation','knowledge','management'][i]+'"><div class="copy"><h3>'+title+'</h3><p>'+copy+'</p></div>'+demoHTML(['agents','chat','knowledge','board'][i],labels[i][0],labels[i][1])+'</article>').join('')
function player(title,sources,descs,current=0,autoplay=false){
 openDialog('player'+(autoplay?' story-player':''),title,'<div class="viewport"><img alt=""></div><div class="playerbar"><p aria-live="polite"></p><button class="zoom" aria-label="Zoom in">'+svg.plus+'</button><button class="frame-change prev" aria-label="Previous screen">'+svg.left+'</button>'+(autoplay?'<button class="frame-change play-story"></button>':'')+'<button class="frame-change nextframe" aria-label="Next screen">'+svg.right+'</button></div>')
 const wrap=$('.viewport',body),image=$('img',wrap),zoom=$('.zoom',body),play=$('.play-story',body)
 let running=autoplay&&!motion.matches, timer=0
 function enlarge(on){
    wrap.classList.toggle('zoomed',on);icon(zoom,on?'minus':'plus');zoom.setAttribute('aria-label',on?'Zoom out':'Zoom in');if(on){running=false;wrap.scrollLeft=Math.max(0,wrap.scrollWidth*(/^(site|research|report|booking|campaign|weekly)/.test(sources[current]) ? .365 : .5)-wrap.clientWidth/2);refresh()}
 }
 zoom.onclick=()=>enlarge(!wrap.classList.contains('zoomed'));image.onclick=()=>enlarge(false)
 function refresh(){
   clearTimeout(timer)
   if(!play)return
   icon(play,running?'pause':'play');play.setAttribute('aria-label',running?'Pause story':'Play story')
   if(running)timer=setTimeout(()=>{if(current===sources.length-1){running=false;refresh()}else{current++;draw()}},4800)
 }
 function draw(){
  enlarge(false);wrap.scrollTop=0;image.src='assets/homepage/media/'+(phone.matches&&/^(agents|board|knowledge|site)[01]$/.test(sources[current])?'m':'')+sources[current]+'.webp';image.alt=descs[current]
  $('.playerbar p').textContent=(current+1)+' / '+sources.length+' · '+descs[current];refresh()
 }
 function change(d){running=false;current=(current+sources.length+d)%sources.length;draw()}
 if(play)play.onclick=()=>{running=!running;if(running&&current===sources.length-1){current=0;draw()}refresh()}
 $('.prev',body).onclick=()=>change(-1);$('.nextframe',body).onclick=()=>change(1)
 keys=e=>{if(wrap.classList.contains('zoomed'))return;if(e.key==='ArrowRight')change(1);if(e.key==='ArrowLeft')change(-1)}
 clearPlayer=()=>clearTimeout(timer);draw()
}
const demoObs=new IntersectionObserver(entries=>entries.forEach(e=>{e.target.inViewport=e.isIntersecting&&e.intersectionRatio>.25}),{threshold:[0,.25,.5]})
all('.demo:not(.team-chat)').forEach((el,i)=>{
 const toggle=$('.play',el),name=el.dataset.name,titles=[option.topic,...labels.map(a=>a[0])];i=['site','research','report'].includes(name)?0:['','agents','chat','knowledge','board'].indexOf(name)
 let running=!motion.matches, time=0
 if(!i)$('.lead-demo figcaption').prepend(toggle)
 const interval=i?(name==='knowledge'?4800:5900):7200
 const follow=option.follow
 if(!i)el.insertAdjacentHTML('beforeend','<span class="typing" aria-hidden="true"></span><span class="press" aria-hidden="true"></span>')
 const typing=$('.typing',el)
 function clearType(){el.classList.remove('sending','composing');if(typing)typing.textContent=''}
 function switchState(){clearType();el.classList.toggle('next');time=0;all('.pv-later',el).forEach(x=>{x.classList.remove('pv-in');void x.offsetWidth;x.classList.add('pv-in')})}
 const ready=()=>(phone.matches&&el.classList.contains('has-pv'))||$('.two',el).naturalWidth
 function update(){icon(toggle,running?'pause':'play');toggle.setAttribute('aria-label',(running?'Pause ':'Play ')+titles[i]+' demo')}
 update();demoObs.observe(el)
 toggle.onclick=()=>{running=!running;if(running&&ready())switchState();update()}
 motion.addEventListener('change',()=>{running=!motion.matches;clearType();time=0;update()})
 setInterval(()=>{if(!running||!film.paused||!el.inViewport||document.hidden||modal.open)return;time+=200;if(typing&&!el.classList.contains('next')&&time>=3200){
 el.classList.add('composing')
 typing.textContent=follow.slice(0,Math.ceil(follow.length*(time-3000)/2650))
 el.classList.toggle('sending',time>=6600)
 }
 if(time>=interval&&ready())switchState()},200)
 $('.view',el).onclick=()=>player(titles[i],[name+'0',name+'1'],i?labels[i-1].slice(1):[option.label,option.end],+el.classList.contains('next'))
})
const useCases=[
 {who:'Marketing agencies',name:'One AI team for every client',for:'For an agency that runs many client brands with a small staff. Example: Fieldwork Agency.',
  crew:[['rebecca','Rebecca','Account lead',false],['mrbeast','MrBeast','Performance'],['spielberg','Spielberg','Copy'],['jony','Jony Ive','Design']],
  how:['The agency saves its rules once in Guidance: tone, approval steps and the report format. Every client follows them.','Each client gets its own channel with its brand rules and files.','Every Monday, MrBeast checks each client’s results. Spielberg and Jony draft the posts and pages. Rebecca approves them in Review.'],
  scale:'A new client is a new channel. The agency rules already apply, so the same team takes on the work without a new hire.'},
 {who:'Online shops',name:'Product launches on a schedule',for:'For a brand that sells online and adds new products often. Example: Folio Studio.',
  crew:[['rebecca','Rebecca','Founder',false],['jony','Jony Ive','Product pages'],['spielberg','Spielberg','Product copy'],['mrbeast','MrBeast','Launch campaign']],
  how:['Rebecca adds the product photos and notes to a Task.','Jony builds the product page. Spielberg writes the description and the launch email. MrBeast plans the posts.','Rebecca reviews the page, email and posts together, asks for changes in the same chat and approves them.'],
  scale:'Each new product or market is one more Task on the board. Rules on sizing, returns and tone are saved once and checked every time.'},
 {who:'Estate agencies',name:'Full marketing for every listing',for:'For an office where several brokers share one marketing team. Example: Quayside Homes.',
  crew:[['rebecca','Rebecca','Office lead',false],['jony','Jony Ive','Listing pages'],['spielberg','Spielberg','Descriptions'],['mrbeast','MrBeast','Buyer outreach']],
  how:['A broker starts a listing Task with the photos and floor plan.','Jony lays out the listing page. Spielberg writes the description. MrBeast drafts the posts and the email to matching buyers.','The office’s required wording is saved once, so the team checks every listing before the broker approves it.'],
  scale:'A new broker joins the Space and works with the same AI team. More listings mean more Tasks, not more marketing hires.'}
]
const crewPhotoOf=w=>crewPhoto[w]
$('.usecases').innerHTML=useCases.map(c=>'<li class="usecase"><div><p class="who">'+c.who+'</p><h3>'+c.name+'</h3><p class="for">'+c.for+'</p></div>'
 +'<ul class="crew" aria-label="The team">'+c.crew.map(([w,n,r,agent=true])=>'<li><img src="'+crewPhotoOf(w)+'" alt="" loading="lazy"><span><b>'+n+'</b>'+(agent?'<span class="agent-tag">AI agent</span>':'')+'<small>'+r+'</small></span></li>').join('')+'</ul>'
 +'<div class="how"><h4>How the team works</h4><ol>'+c.how.map(x=>'<li>'+x+'</li>').join('')+'</ol></div>'
 +'<div class="scale"><h4>How it scales</h4><p>'+c.scale+'</p></div></li>').join('')

const film=$('#explainer-video'),filmPoster=$('.film-poster')
function playMovie(){
 filmPoster.hidden=true
 film.focus({preventScroll:true})
 film.play().catch(()=>{$('.film-error').hidden=false;filmPoster.hidden=false})
}
filmPoster.addEventListener('click',playMovie)
film.addEventListener('ended',()=>{filmPoster.hidden=false})
film.addEventListener('play',()=>{filmPoster.hidden=true;$('.film-error').hidden=true})
$('.movie-jump').addEventListener('click',()=>filmPoster.hidden?film.focus({preventScroll:true}):filmPoster.focus({preventScroll:true}))
initChat()
