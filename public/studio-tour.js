const photo=$('#photo'),screenEl=$('#screen'),glow=$('#glow'),info=$('#info'),walk=$('#walk'),turn=$('#turn'),canvas=$('canvas'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,embedded='embed' in document.documentElement.dataset
const projects=[
['Park"r','Parking · Live on iOS','Where did I park?','I built Park"r to help drivers see available parking and find their car again. Scan the QR code at your floor, tap “I just parked,” and save your floor and spot.','Tap “I’m leaving” on your way out to update the live count for other drivers.'],
['That’s My Fit','Personal styling · iOS & AI','What can I wear today?','I’m building a stylist around the clothes you already own. Quick Scan identifies several items at once and lets you correct the results before saving them.','Choose an occasion or start with one favorite piece. The app makes outfit suggestions and explains why the pieces work together.'],
['TeamFlow','Team scheduling · Product concept','Who’s away next week?','I designed a self-service alternative to a shared vacation spreadsheet. A team calendar shows absences while personal leave balances stay private.','The design lets people schedule time off directly, warns them if they go over their balance, and includes plans for calendar sync and reminders.']]
let view='Room',section='',width,height,left,topPos,drag,center=.5,yaw=0,tilt=.04,px=0,pz=0,dirty=true,pins=[],last=0
const pi=Math.PI,tau=pi*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),keys=new Set()
const locations={Room:[['Lighting',.5,.302],['Desk',.473,.65],['Career',.152,.48],['Music',.295,.56],['Music',.701,.56],['Gallery',.844,.46],['Lounge',.831,.704]],Lounge:[['Desk',.207,.46],['About',.534,.456],['Music',.82,.7],['Lighting',.5,.15]],Desk:[],'360°':[['Desk',.508,.592],['Lounge',.75,.614],['Gallery',.755,.5],['Career',.26,.515],['Music',.37,.523],['Music',.622,.523],['Lighting',.5,.344],['Room',.095,.55],['Room',.914,.55]]}
const shots={Room:'studio-room.webp',Desk:'studio-desk.webp',Lounge:'studio-couch.webp'}
Object.values(shots).forEach(src=>{let im=new Image();im.src=src})
// Keep the right speaker anchored to the same wall coordinates during pans.
const rightSpeaker=document.createElement('div')
rightSpeaker.setAttribute('aria-hidden','true')
rightSpeaker.style.cssText='position:absolute;inset:0;pointer-events:none;background:url(studio-room.webp) center/100% 100%;transform:translateX(-.47847%) scaleX(-1);clip-path:inset(51.18% 68.65% 39.51% 27.57% round .2%);filter:hue-rotate(var(--tone,0deg)) brightness(var(--light,1));transition:filter .55s'
photo.after(rightSpeaker)
const icons=['studio-parkr.jpg','studio-tmf.webp']
const art=i=>i<2?'<img class="appIcon" src="'+icons[i]+'" alt="">':'<div class="art" style="--pos:100%"></div>'
projects.forEach(([name],i)=>button('.cards',art(i)+'<span>'+name+'</span>',()=>openPanel('Project',i)))
function action(name,fn){return button('#info',name,fn)}
function openPanel(s='',idx=0){
section=s;panel.hidden=!s;info.innerHTML='';$('#heading').textContent=({Menu:'Explore the studio',About:'About Fabrice',Career:'My journey',Gallery:'Project gallery',Music:'Listening room',Lighting:'Room lighting',Project:projects[idx][0]})[s]||s
$('#music').hidden=s!=='Music';$('#lights').hidden=s!=='Lighting';info.hidden=!s||s==='Lighting'||s==='Music'
if(s==='Menu'){for(let [a,b] of [['Gallery','Project gallery'],['Career','Apple to IBM'],['About','About me'],['Lighting','Lighting'],['Music','Music & mixer']])action(b,()=>openPanel(a))}
if(s==='Gallery')projects.forEach(([name],i)=>{let el=action(art(i)+name,()=>openPanel('Project',i));el.className='tile';el.firstChild.classList.add('thumbnail')})
if(s==='Project'){
let [name,tag,q,d,e]=projects[idx];info.innerHTML=art(idx)+'<small>'+tag.toUpperCase()+'</small><h3>'+q+'</h3><p>'+d+'</p><p>'+e+'</p>'
if(idx===0)info.insertAdjacentHTML('beforeend','<a class="storeLink" href="https://apps.apple.com/us/app/park-r/id6795870269" target="_blank" rel="noopener noreferrer">View Park"r on the App Store ↗</a>')
action('Next · '+projects[(idx+1)%3][0],()=>openPanel('Project',(idx+1)%3));action('All projects',()=>openPanel('Gallery'))
}
if(s==='Career'){
info.innerHTML='<small>01　/　APPLE</small><h3>From retail to enterprise</h3><p>I started as a Family Room Specialist and became a Genius. A year with the French Joint Venture team led me to enterprise engineering, education and business server support.</p><small>02　/　MAC@IBM</small><h3>Apple at scale</h3><p>I helped teams deploy and manage Apple devices around the world, from enrollment and compliance to onboarding and coaching.</p><small>03　/　IBM</small><h3>Engineering and mentorship</h3><p>My work has included Apple services, a global phone migration for roughly 76 engineers across three countries, and mentoring the next generation of support engineers.</p>';action('See what I build',()=>openPanel('Gallery'))}
if(s==='About'){info.innerHTML='<small>AUSTIN, TEXAS</small><h3>Hi, I’m Fabrice.</h3><p>My path from Apple to IBM taught me to pay attention to the workarounds people invent. That’s often where I find a good product idea.</p><p>When I’m away from the keyboard, I’m usually experimenting with smart home automations, designing something for my 3D printer, or following football.</p><a href="/" target="_top">Build with Fabrice ↗</a>';action('My career journey',()=>openPanel('Career'));action('Listen to music',()=>openPanel('Music'))}
if(s==='Lounge'){info.innerHTML='<p>Take a seat. Get to know me or put on a track and adjust the mix.</p>';action('About me',()=>openPanel('About'));action('Music & mixer',()=>openPanel('Music'));action('Just enjoy the view',()=>openPanel())}
if(['Career','About','Gallery'].includes(s))action('Explore the studio',()=>openPanel('Menu'))
panel.scrollTop=0;document.querySelectorAll('nav button').forEach(el=>el.classList.toggle('active',el.textContent===(s==='Menu'?'More':view)))
$('#markers').hidden=!!s;walk.hidden=turn.hidden=view!=='360°'||!!s;hint.hidden=!!s;dirty=true;layout()
}
function visit(v){
if(v==='More'){openPanel(section==='Menu'?'':'Menu');return}
rightSpeaker.hidden=v!=='Room';view=v;document.body.dataset.view=v;center=v==='Lounge'?.62:.5;drag=null;keys.clear();px=pz=0;yaw=v==='360°'?-.0266:0;tilt=.04
const pano=v==='360°';scene.hidden=pano;canvas.hidden=!pano;$('#bg').hidden=pano
if(!pano){photo.src=shots[v];photo.alt={Desk:'View from the chair facing the Apple Studio Display',Room:'Studio 01 from the entrance',Lounge:'Seated view from the sofa next to a pair of headphones'}[v];$('#bg').style.backgroundImage='url('+shots[v]+')'}
glow.style.left='50%';glow.style.top=({Desk:'.10',Room:'.30',Lounge:'.15'}[v]*100)+'%';screenEl.hidden=v!=='Desk'
$('#markers').replaceChildren()
pins=locations[v].map(([name,u,vv])=>{let el=button('#markers',icon(4)+'<span>'+name+'</span>',()=>name in locations?visit(name):openPanel(name));el.className='pin';el.setAttribute('aria-label',name);return {el,u,v:vv}})
hint.innerHTML=icon(11)+({Room:'Drag to explore · Tap + to interact',Desk:'Select a project on the display',Lounge:'Drag to explore · Tap + to interact','360°':'Drag to turn · Use arrows to move'})[v]
openPanel(v==='Lounge'?'Lounge':'')
if(!reduce)$('main').animate([{opacity:.3,transform:'scale(1.05)'},{opacity:1,transform:'scale(1)'}],{duration:500,easing:'ease-out'})
}
function layout(){
dirty=true
let w=innerWidth,h=innerHeight
if(view==='360°'){let dpr=Math.min(devicePixelRatio,1.6);canvas.width=w*dpr;canvas.height=h*dpr;return}
width=Math.max(w,h*16/9);height=width*9/16
if(view==='Desk'){width=Math.min(w*2.28,Math.max(w,h*1.78));height=width*9/16}
if(view==='Desk')center=.5;let desktop=innerWidth>900,offset=section&&view==='Desk'&&desktop?w*-.145:0
left=clamp(w/2-center*width+offset,w-width,0);topPos=(h-height)/2
if(view==='Desk'&&section&&!desktop)topPos=h*.266-height*.5
if(view==='Desk'&&desktop&&section)left=w*.355-width*.5
if(view==='Desk'&&h>height)photo.style.maskImage='linear-gradient(transparent,black 13%,black 86%,transparent)';else photo.style.maskImage=''
Object.assign(scene.style,{width:width+'px',height:height+'px',transform:'translate('+left+'px,'+topPos+'px)'})
if(view!=='Desk')center=(w/2-left+offset)/width
for(let {el,u,v} of pins){let x=left+u*width,y=topPos+v*height;el.hidden=x<16||x>w-16||y<65||y>h-100;el.style.left=x+'px';el.style.top=y+'px'}
}
;[['Room',0],['360°',12],['Desk',13],['Lounge',14],['More',15]].forEach(([n,i])=>button('nav',icon(i)+n,()=>visit(n)))
$('#close').innerHTML=icon(5);$('#close').onclick=()=>openPanel()
$('#bulb').innerHTML=icon(1);$('#bulb').onclick=()=>openPanel(section==='Lighting'?'':'Lighting')
full.innerHTML=icon(8);full.hidden=!document.fullscreenEnabled;full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('#mixToggle').onclick=()=>{let el=$('#mixer');el.hidden=!el.hidden;$('#mixToggle').textContent=el.hidden?'Show mixer':'Hide mixer';panel.scrollTop=panel.scrollHeight}
;['Ice','Violet','Rose','Amber','Mint'].forEach((n,i)=>{let el=button('#swatches','<i style="--c:'+['#9adaff','#bb99ff','#ff97c2','#ffbe7a','#87ffe0'][i]+'"></i>'+n,()=>{document.body.style.setProperty('--tone',[0,55,115,175,-60][i]+'deg');document.querySelectorAll('#swatches button').forEach(b=>b.setAttribute('aria-pressed',b===el))});if(!i)el.click()})
$('#brightness').oninput=e=>document.body.style.setProperty('--light',e.target.value/100)
// Project a panoramic photograph onto the inside of a cylinder.
// Horizontal viewer movement is limited to keep the photograph in proportion.
const panorama=new Image();panorama.src='studio-pano.webp'
let gl=canvas.getContext('webgl',{alpha:false,antialias:false}),program,ready=false
function textureReady(){
// Mirror the cabinet across the back wall before panoramic projection.
const layer=document.createElement('canvas')
layer.width=panorama.naturalWidth;layer.height=panorama.naturalHeight
const paint=layer.getContext('2d')
paint.drawImage(panorama,0,0)
paint.setTransform(-1,0,0,1,1759,0)
paint.drawImage(panorama,634,434,42,57,634,434,42,57)
if(!gl){canvas.style.background='url('+layer.toDataURL()+') repeat-x';ready=dirty=true;return}
function shader(type,source){let sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
program=gl.createProgram()
gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 pt;void main(){gl_Position=vec4(pt,0.,1.);}'))
gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision highp float;
uniform sampler2D image;
uniform vec2 viewport,pos;
uniform float heading,elevation,focal,beat;
void main(){
 vec2 d=(gl_FragCoord.xy-viewport*.5)/focal;
 float a=heading+atan(d.x);
 vec2 ray=vec2(sin(a),cos(a));
 float b=dot(pos,ray);
 float t=sqrt(b*b+1.-dot(pos,pos))-b;
 vec2 p=pos+t*ray;
 vec2 uv=vec2(fract(.5+atan(p.x,p.y)/6.283185),.5-(d.y+elevation)*t*.312/sqrt(1.+d.x*d.x));
 vec3 color=texture2D(image,uv).rgb;
 vec2 delta=(uv-vec2(.5,.346))*vec2(9.,19.);
 color+=beat*exp(-dot(delta,delta))*vec3(.85,.46,.27);
 gl_FragColor=vec4(color,1.);
}`))
gl.linkProgram(program);gl.useProgram(program)
let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
let pt=gl.getAttribLocation(program,'pt');gl.enableVertexAttribArray(pt);gl.vertexAttribPointer(pt,2,gl.FLOAT,false,0,0)
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
for(let arg of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,arg,gl.CLAMP_TO_EDGE)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,layer);ready=dirty=true
}
if(panorama.complete&&panorama.naturalWidth)textureReady();else panorama.onload=textureReady
function draw(beat){
if(!ready)return
let w=innerWidth,h=innerHeight,f=Math.max(w*.415,h*.56)
if(gl){
let loc=n=>gl.getUniformLocation(program,n)
gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(loc('viewport'),canvas.width,canvas.height);gl.uniform2f(loc('pos'),px,pz)
for(let [k,v] of Object.entries({heading:yaw,elevation:tilt,focal:f*canvas.width/w,beat}))gl.uniform1f(loc(k),v)
gl.drawArrays(gl.TRIANGLES,0,3)
}else{canvas.style.backgroundSize=(h*2.3)+'px '+h*1.15+'px';canvas.style.backgroundPosition=(w*.5-(.5+yaw/tau)*h*2.3)+'px center'}
turn.textContent='360°　·　'+['Desk','Lounge','Entrance','Career'][((Math.round(yaw/(pi/2))%4)+4)%4]
for(let {el,u,v} of pins){
let dx=Math.sin((u-.5)*tau)-px,dz=Math.cos((u-.5)*tau)-pz,front=dx*Math.sin(yaw)+dz*Math.cos(yaw)
let x=w/2+f*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/front,y=h/2+f*(tilt+(v-.5)/(.312*front))
if(!gl){x=w/2+Math.atan2(Math.sin((u-.5)*tau-yaw),Math.cos((u-.5)*tau-yaw))/tau*h*2.3;y=h/2+(v-.5)*h*1.15}
el.hidden=(gl&&front<.05)||x<20||x>w-20||y<114||y>h-148
el.style.left=x+'px';el.style.top=y+'px'
}}
function move(k,d){
if(k==='arrowleft')yaw-=d*1.48
if(k==='arrowright')yaw+=d*1.48
let forward=(k==='arrowup'||k==='w')?1:(k==='arrowdown'||k==='s')?-1:0,side=k==='a'?-1:k==='d'?1:0
if(forward||side){
px+=d*.34*(forward*Math.sin(yaw)+side*Math.cos(yaw));pz+=d*.34*(forward*Math.cos(yaw)-side*Math.sin(yaw))
let m=Math.max(1,Math.hypot(px,pz)/.39);px/=m;pz/=m
if(!gl)yaw+=d*(forward+side)
}
dirty=true
}
;['arrowup','arrowleft','arrowdown','arrowright'].forEach((k,i)=>{
let el=button('#walk',['↑','←','↓','→'][i],e=>{if(!e.detail)move(k,.2)})
el.setAttribute('aria-label',['Step forward','Turn left','Step back','Turn right'][i]);el.className='glass'
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);move(k,.085);keys.add(k)}
el.onlostpointercapture=()=>keys.delete(k)
})
const main=$('main')
function parentScroll(dy){if(!embedded||document.fullscreenElement||!dy)return;try{parent.scrollBy(0,dy)}catch{}}
main.onpointerdown=e=>{if(e.target.closest('button,#screen'))return;const wait=embedded&&e.pointerType!=='mouse'&&!document.fullscreenElement;drag=[e.clientX,e.clientY,center,yaw,tilt,wait?'pending':'drag'];if(!wait){main.setPointerCapture(e.pointerId);scene.style.transition='none'}}
main.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1]
if(drag[5]==='pending'){if(Math.hypot(dx,dy)<10)return;drag[5]=Math.abs(dy)>Math.abs(dx)?'scroll':'drag';main.setPointerCapture(e.pointerId);if(drag[5]==='drag')scene.style.transition='none';else {parentScroll(-dy);drag[0]=e.clientX;drag[1]=e.clientY}return}
if(drag[5]==='scroll'){parentScroll(-dy);drag[0]=e.clientX;drag[1]=e.clientY;return}
if(view==='360°'){yaw=drag[3]-dx/Math.max(260,innerWidth*.48);tilt=clamp(drag[4]+dy/innerHeight,-.35,.48);dirty=true}
else if(view!=='Desk'){center=drag[2]-dx/width;layout()}}
main.onlostpointercapture=()=>{drag=null;scene.style.transition=''}
main.onpointerup=main.onpointercancel=()=>{if(drag&&drag[5]!=='drag'){drag=null;scene.style.transition=''}}
if(embedded)addEventListener('wheel',e=>{if(document.fullscreenElement||e.target.closest&&e.target.closest('aside'))return;let dy=e.deltaY;if(e.deltaMode===1)dy*=16;if(e.deltaMode===2)dy*=innerHeight;e.preventDefault();parentScroll(dy)},{passive:false})
onkeydown=e=>{if(e.key==='Escape'){if(section)openPanel();else visit('Room');return}
if(e.target.tagName==='INPUT'||section)return
let k=e.key.toLowerCase()
if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return
e.preventDefault();if(view!=='360°')visit('360°');if(!keys.has(k))move(k,.075);keys.add(k)}
onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=()=>keys.clear();onresize=layout
const data=new Uint8Array(512)
let strength=0,prevBeat=0
function frame(t){
requestAnimationFrame(frame);let dt=Math.min((t-last)*.001,.075);last=t
let amplitude=0
if(on&&analyser&&$('#react').checked&&!reduce){
analyser.getByteTimeDomainData(data);let energy=0
for(let v of data)energy+=(v-128)**2
amplitude=Math.min(.88,Math.sqrt(energy/data.length)*.073)}
strength=amplitude>strength?amplitude:Math.max(amplitude,strength-dt*1.65)
if(Math.abs(prevBeat-strength)>.012||(!strength&&prevBeat)){glow.style.opacity=.07+strength;prevBeat=strength;dirty=true}
if(view==='360°'){
if(!section)for(let k of keys)move(k,dt)
if(dirty){draw(strength);dirty=false}
}
}
visit('Room');requestAnimationFrame(frame)
