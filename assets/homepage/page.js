const option={sub:'The easiest way to add AI employees to your business.',demo:'site', topic:'Website redesign', label:'Jony Ive designs the Ares Hotel homepage with a link to the waitlist.', follow:'Show me how that works on a phone.', end:'Jony shares the phone layout with the signup button below the headline.',platform:'One place to build your AI team, <br>work together and review the results', features:[
 ['Give everyone a role','Rebecca manages the launch with three AI agents. Jony designs the website, Spielberg writes the story and MrBeast plans the campaign.'],
 ['People and AI in one chat','Give feedback alongside your colleagues. Ask your AI designer for a wider shot and your AI writer for a new opening line. Everyone can see the same draft and reply in the same Task.'],
 ['Teach the team your rules','Ares Hotel has a waitlist, but no opening date. Save that rule once in Guidance. When the draft promises a 2028 stay, the team can catch it and change the button before you publish.'],
 ['See what needs your approval','Check which Tasks are in progress and which need you. Read the draft email, ask for a change and decide when it can go out.']
 ]}
document.body.dataset.demo=option.demo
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
 return '<div class="demo" data-name="'+name+'"><button class="view" aria-label="Enlarge '+title+' example"'+(name==='agents'?' aria-description="'+description+'"':'')+'>'+frame(0)+frame(1)+'</button><button class="play" aria-label="Pause demo"></button></div>'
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
  enlarge(false);wrap.scrollTop=0;image.src='assets/homepage/media/'+sources[current]+'.webp';image.alt=descs[current]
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
 function switchState(){clearType();el.classList.toggle('next');time=0}
 function update(){icon(toggle,running?'pause':'play');toggle.setAttribute('aria-label',(running?'Pause ':'Play ')+titles[i]+' demo')}
 update();demoObs.observe(el)
 toggle.onclick=()=>{running=!running;if(running&&$('.two',el).naturalWidth)switchState();update()}
 motion.addEventListener('change',()=>{running=!motion.matches;clearType();time=0;update()})
 setInterval(()=>{if(!running||!film.paused||!el.inViewport||document.hidden||modal.open)return;time+=200;if(typing&&!el.classList.contains('next')&&time>=3200){
 el.classList.add('composing')
 typing.textContent=follow.slice(0,Math.ceil(follow.length*(time-3000)/2650))
 el.classList.toggle('sending',time>=6600)
 }
 if(time>=interval&&$('.two',el).naturalWidth)switchState()},200)
 $('.view',el).onclick=()=>player(titles[i],[name+'0',name+'1'],i?labels[i-1].slice(1):[option.label,option.end],+el.classList.contains('next'))
})
const stories=[
 ['Lark House','A hotel builds a booking page and checks which weekends still need guests.',[[2,'Jony Ive','Web design'],[7,'Spielberg','Copywriting']],['booking0','campaign0','weekly0'],['Jony builds a booking page around the view from the cabins.','Spielberg drafts an email for guests about the three-night offer.','MrBeast checks which dates still need bookings.']],
 ['Folio Studio','A fashion label turns one lookbook into five days of social posts.',[[7,'Spielberg','Copywriting'],[2,'Jony Ive','Design']],['s1','social0','social1'],['Folio wants a week of posts for the launch of a new jacket.','Spielberg plans five posts, each with a different story.','Jony pairs the opening line with the campaign photograph.']],
 ['Hedge & Firth','A landscape team finds architects to partner with and drafts an introduction.',[[0,'Rebecca','Project Manager'],[8,'MrBeast','Partnerships']],['s2','partners0','partners1'],['The team wants to work with architects who design small courtyards.','MrBeast identifies three local studios and a recent project for each one.','MrBeast drafts a note about the Brick Lane courtyard for the team to review.']],
 ['Fieldwork Agency','An agency spots a drop in mobile enquiries and drafts a client update.',[[1,'MrBeast','Growth'],[0,'Rebecca','Project Manager']],['s3','client0','client1'],['The agency asks for a weekly check across client projects.','MrBeast checks three client accounts for changes.','MrBeast prepares a short client update and flags the decision.']]
]
stories.unshift(stories.pop())
const track=$('.track'),[back,next]=all('.arrows button')
function castMember([id,name,role]){
 const manager=id===0
 const photo=manager?'assets/homepage/assets/rebecca.webp':'assets/homepage/media/p'+id+'.webp'
 const tag=manager?'':'<span class="agent-tag">AI agent</span>'
 return '<div><img loading="lazy" class="portrait-'+id+'" src="'+photo+'" alt=""><span>'+name+tag+'<small>'+role+'</small></span></div>'
}
track.innerHTML=stories.map(([name,headline,cast],i)=>'<article class="story" aria-label="'+name+', '+(i+1)+' of 4"><button class="cover" aria-label="Play '+name+' example"><img loading="lazy" src="assets/homepage/media/s'+((i+3)%4)+'.webp" alt=""><span>'+svg.play+'</span></button><div class="story-detail"><div><h3>'+headline+'</h3><p>'+name+'</p></div><div class="cast">'+cast.map(castMember).join('')+'</div></div></article>').join('')
const items=all('.story')
let at=0
function setCurrent(i){
 at=i;back.disabled=i===0;next.disabled=i===items.length-1
 items.forEach((s,j)=>{s.classList.toggle('current',i===j)})
 $('#announce').textContent=stories[i][0]+', '+(i+1)+' of 4'
}
function distance(){return items[1].offsetLeft-items[0].offsetLeft}
function select(i,now=false){
 i=Math.min(items.length-1,Math.max(0,i));setCurrent(i)
 track.scrollTo({left:distance()*i,behavior:now||motion.matches?'instant':'smooth'})
}
let wait
track.addEventListener('scroll',()=>{clearTimeout(wait);wait=setTimeout(()=>setCurrent(Math.max(0,Math.min(3,Math.round(track.scrollLeft/distance())))),110)},{passive:true})
items.forEach((item,i)=>{
 const b=$('.cover',item)
 b.onclick=()=>{if(at!==i){select(i);return}const [name,,,srcs,desc]=stories[i];player(name,srcs,desc,0,true)}
 b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))select(i,true)})
})
$('#stories').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();select(at+(e.key==='ArrowRight'?1:-1));$('.cover',items[at]).focus({preventScroll:true})})
back.onclick=()=>select(at-1);next.onclick=()=>select(at+1);setCurrent(0)

window.addEventListener('resize',()=>select(at,true))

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
