const photo=$('#photo'),screenEl=$('#screen'),glow=$('#glow'),info=$('#info'),walk=$('#walk'),turn=$('#turn'),canvas=$('canvas'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,embedded='embed' in document.documentElement.dataset
const projects=[
['Park"r','Parking · Live on iOS','Where did I park?','I built Park"r to help drivers see available parking and find their car again. Park"r uses your location to recognize when you arrive. Select and mark your floor, and the live occupancy surface updates for everyone.','Tap “I’m leaving” on your way out so the count drops for the next driver. QR scanning was the first phase of the product.'],
['That’s My Fit','Personal styling · iOS & AI','What can I wear today?','I’m building a stylist around the clothes you already own. Quick Scan identifies several items at once and lets you correct the results before saving them.','Choose an occasion or start with one favorite piece. The app makes outfit suggestions and explains why the pieces work together.'],
['TeamFlow','Team scheduling · Product concept','Who’s away next week?','I designed a self-service alternative to a shared vacation spreadsheet. A team calendar shows absences while personal leave balances stay private.','The design lets people schedule time off directly, warns them if they go over their balance, and includes plans for calendar sync and reminders.']]
let view='Room',section='',width,height,left,topPos,drag,pageDrag=false,center=.5,yaw=0,tilt=.04,px=0,pz=0,dirty=true,pins=[],last=0
const pi=Math.PI,tau=pi*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),keys=new Set()
// Anchor music controls to the inner cabinet edges. Keep the 48px target
// and a 12px gap on bare wall regardless of image size or camera zoom.
const locations={Room:[['Lighting',.5,.302],['Desk',.544,.652],['Career',.152,.48],['Music',.313,.56,36],['Music',.683,.56,-36],['Gallery',.844,.46],['Lounge',.831,.704]],Lounge:[['Desk',.234,.512],['About',.534,.456],['Music',.82,.7],['Lighting',.5,.15]],Desk:[],'360°':[['Desk',.527,.59],['Lounge',.75,.614],['Gallery',.755,.5],['Career',.26,.515],['Music',.382,.523,36],['Music',.609,.523,-36],['Lighting',.5,.344],['Room',.095,.55],['Room',.914,.55]]}
// Hardware details use the supplied 556 x 428 rear and 328 x 935 side elevations.
const hardware=document.createElement('canvas')
hardware.setAttribute('aria-hidden','true')
hardware.style.pointerEvents='none'
photo.after(hardware)
function metal(c,x,y,w,h,colors){
 const fill=c.createLinearGradient(x,y,x+w,y+h)
 colors.forEach((color,i)=>fill.addColorStop(i/(colors.length-1),color))
 return fill
}
function part(c,x,y,w,h,r,fill){
 c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function backDetails(c,x,y,w,h){
 c.save();c.translate(x,y);c.scale(w/556,h/428)
 for(let i=0;i<4;i++){
  part(c,81+i*13,293,6,13,3,'#c6cee0')
  part(c,81+i*13,293,5,12,2.5,'#151b2c')
 }
 const silver=metal(c,0,218,0,207,['#7d8194','#ebedf9','#c9c9d6','#a7adbf','#848ca6'])
 part(c,210,218,136,205,4,silver)
 part(c,211,222,134,3,1,'#f6f6ff')
 part(c,210,418,136,7,2,'#636c80')
 part(c,211,419,134,3,1,'#e0deed')
 part(c,258,277,40,58,20,'#dbddeb')
 part(c,260,278,36,54,18,metal(c,0,278,0,54,['#494c59','#68697a','#9492a1','#ffe5db']))
 part(c,265,285,26,26,13,'#242536')
 c.restore()
}
function sideDisplay(c){
 // Desk contact shadow, foot, angled support and the pivot at 3/4 panel height.
 c.save();c.translate(258,316);c.scale(.217,.217)
 c.shadowColor='#101831a0';c.shadowBlur=8;c.shadowOffsetY=3
 part(c,-8,923,351,11,5,'#253048');c.restore()
 c.save();c.translate(258,316);c.scale(.217,.217)
 const silver=metal(c,0,0,0,935,['#f5f6ff','#b1bed7','#9daacd','#b4b8c8','#716e80'])
 part(c,0,917,328,16,6,metal(c,0,917,0,17,['#f2e3db','#afadc1','#464758']))
 c.fillStyle='#59657e';c.fill(new Path2D('M46 921L141 526L171 527L78 917Z'))
 c.fillStyle=metal(c,40,550,65,370,['#eff3ff','#99abc9','#777e96','#c8c3d1'])
 c.fill(new Path2D('M25 922Q40 921 43 906L134 526H165L75 905Q73 916 89 919Z'))
 part(c,136,517,46,30,7,'#5f677f')
 part(c,135,509,44,44,22,'#5a617a')
 part(c,138,512,38,38,19,metal(c,140,515,33,30,['#fbfcff','#8494af','#e1e4f7','#788298']))
 part(c,180,0,38,707,6,silver)
 part(c,180,4,3,698,1,'#d7e1fa')
 part(c,215,3,4,702,1,'#101526')
 part(c,181,3,33,5,2,'#fff5ed')
 part(c,181,699,33,5,2,'#656e85')
 c.restore()
}
// The trackpad is on the seated visitor's right. Perspective makes it
// appear left of the keyboard from the back, and nearer in the side view.
function trackpad(c,x,y,w,h,skew,edge){
 c.save()
 c.translate(x,y)
 const glass=new Path2D()
 glass.moveTo(4,0)
 glass.lineTo(w-4,0)
 glass.quadraticCurveTo(w,0,w+skew*.13,h*.13)
 glass.lineTo(w+skew*.87,h*.87)
 glass.quadraticCurveTo(w+skew,h,w+skew-4,h)
 glass.lineTo(skew+3,h)
 glass.quadraticCurveTo(skew-1,h,skew+.13*(-skew),h*.87)
 glass.lineTo(skew*.13,h*.13)
 glass.quadraticCurveTo(0,0,4,0)
 glass.closePath()
 c.translate(0,edge)
 c.shadowColor='#17183299';c.shadowBlur=edge*1.7;c.shadowOffsetY=edge*.65
 c.fillStyle=metal(c,0,0,0,h,['#9797ad','#babaca','#57586e'])
 c.fill(glass)
 c.shadowColor='transparent'
 c.translate(0,-edge)
 c.fillStyle=metal(c,0,0,w,h,['#c6cfe7','#eaeafa','#fff4f2'])
 c.fill(glass)
 c.lineWidth=.65;c.strokeStyle='#ffffffdc';c.stroke(glass)
 c.restore()
}
function displayLayer(v){
 hardware.hidden=v==='360°'
 if(hardware.hidden)return
 const [x,y,w,h]=v==='Room'?[584,490,340,149]:v==='Desk'?[730,670,212,150]:[230,300,230,250]
 Object.assign(hardware.style,{left:x/1672*100+'%',top:y/941*100+'%',width:w/1672*100+'%',height:h/941*100+'%'})
 hardware.width=w*3;hardware.height=h*3
 const c=hardware.getContext('2d')
 c.scale(3,3);c.translate(-x,-y)
 if(v==='Room'){backDetails(c,751,497,157,126);trackpad(c,624,602,89,16,-14,2.6)}
 else if(v==='Lounge'){sideDisplay(c);trackpad(c,345,520,76,5,17,1.7)}
 else {
  c.save();c.beginPath();c.rect(790,676,90,30);c.clip()
  part(c,811,643,50,50,25,'#dadbe6')
  part(c,813,642,46,48,23,metal(c,0,675,0,16,['#4f5166','#bbbfd6','#e4e5fa']))
  c.restore()
 }
}

const shots={Room:'studio-room.webp?v=009a57d3',Desk:'studio-trackpad.webp?v=a982b7dd',Lounge:'studio-max.webp?v=2bec63db'}
Object.values(shots).forEach(src=>{let im=new Image();im.src=src})
// Keep the right speaker anchored to the same wall coordinates during pans.
const rightSpeaker=document.createElement('div')
rightSpeaker.setAttribute('aria-hidden','true')
rightSpeaker.style.cssText='position:absolute;inset:0;pointer-events:none;background:url(studio-room.webp?v=009a57d3) center/100% 100%;transform:translateX(-.47847%) scaleX(-1);clip-path:inset(51.18% 68.65% 39.51% 27.57% round .2%);filter:hue-rotate(var(--tone,0deg)) brightness(var(--light,1));transition:filter .55s'
photo.after(rightSpeaker)
const icons=['studio-parkr.webp?v=d89c0709','studio-tmf.webp?v=aef0db75']
const art=i=>i<2?'<img class="appIcon" src="'+icons[i]+'" alt="">':'<div class="art" style="--pos:100%"></div>'
projects.forEach(([name],i)=>button('.cards',art(i)+'<span>'+name+'</span>',()=>openPanel('Project',i)))
function action(name,fn){return button('#info',name,fn)}
function openPanel(s='',idx=0,quiet=false){
if(!quiet){keys.clear();touches.clear();drag=null;pageDrag=false}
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
if(s==='About'){info.innerHTML='<small>AUSTIN, TEXAS</small><h3>Hi, I’m Fabrice.</h3><p>Make yourself at home.</p><p>I love trying out new products, and I can’t stop making things even when I step away from the screens. Give me some free time and I’ll probably make a track, teach my house a new trick, or design something for my 3D printer that I definitely didn’t need yesterday.</p><p>Live music, fashion, and travel keep the ideas coming. And if a design catches my eye, fair warning: it’s about to get a full review.</p><p>When I’m hungry, my bot Primo finds a great chef’s spot, and my Tesla drives me there with Full Self-Driving. I’m contributing to the future of autonomous driving, one great meal at a time.</p><p>Otherwise, I’m playing sports or watching football. The real kind, with a round ball and no helmets.</p><a href="/" target="_top">Build with Fabrice ↗</a>';action('My career journey',()=>openPanel('Career'));action('Listen to music',()=>openPanel('Music'))}
if(s==='Lounge'){info.innerHTML='<p>Take a seat. Get to know me or put on a track and adjust the mix.</p>';action('About me',()=>openPanel('About'));action('Music & mixer',()=>openPanel('Music'));action('Just enjoy the view',()=>openPanel())}
if(['Career','About','Gallery'].includes(s))action('Explore the studio',()=>openPanel('Menu'))
panel.classList.toggle('copy',['About','Career','Project'].includes(s))
panel.scrollTop=0;document.querySelectorAll('nav button').forEach(el=>el.classList.toggle('active',el.textContent===(s==='Menu'?'More':view)))
$('#markers').hidden=!!s;hint.hidden=!!s;syncPads();dirty=true;layout()
}
function visit(v,opts){
if(v==='More'){openPanel(section==='Menu'?'':'Menu');return}
opts=opts||{}
const keep=!!opts.keep
rightSpeaker.hidden=v!=='Room';view=v;document.body.dataset.view=v
if(!keep){center=v==='Lounge'&&innerWidth<innerHeight?.62:.5;drag=null;pageDrag=false;keys.clear();px=pz=0;tilt=.04}
const pano=v==='360°'
if(pano){resetView();if(opts.yaw!=null)yaw=opts.yaw}
else yaw=0
scene.hidden=pano;canvas.hidden=!pano;$('#bg').hidden=pano
displayLayer(v);prepareWave();if(!pano){photo.src=shots[v];photo.alt={Desk:'View from the chair facing the Apple Studio Display with a white Magic Trackpad',Room:'Studio 01 from the entrance with a Magic Trackpad beside the keyboard',Lounge:'Seated view with midnight AirPods Max and a Magic Trackpad on the desk'}[v];$('#bg').style.backgroundImage='url('+shots[v]+')'}
glow.style.left='50%';glow.style.top=({Desk:'.10',Room:'.30',Lounge:'.15'}[v]*100)+'%';screenEl.hidden=v!=='Desk'
$('#markers').replaceChildren()
pins=locations[v].map(([name,u,vv,offsetX=0])=>{let el=button('#markers',icon(4)+'<span>'+name+'</span>',()=>name in locations?visit(name):openPanel(name));el.className='pin';el.setAttribute('aria-label',name);return {el,u,v:vv,offsetX}})
hint.innerHTML=icon(11)+({Room:'Drag to look around · Tap + to interact',Desk:'Select a project on the display',Lounge:'Drag to look around · Tap + to interact','360°':'Drag to turn · Scroll or pinch to zoom'})[v]
openPanel(keep?'':(v==='Lounge'?'Lounge':''),0,keep)
if(!keep&&!reduce)$('main').animate([{opacity:.3,transform:'scale(1.05)'},{opacity:1,transform:'scale(1)'}],{duration:500,easing:'ease-out'})
}
// Still Room/Lounge photos are only a few dozen pixels wider than the viewport
// (layout uses width=max(w,h*16/9)), so panning them looks frozen. Dragging
// those views continues in the existing panorama instead.
function lookAround(from){
if(view==='360°')return
visit('360°',{keep:true,yaw:from==='Lounge'?(.75-.5)*tau:-.0266})
if(!reduce)canvas.animate([{opacity:.35},{opacity:1}],{duration:280,easing:'ease-out'})
}
function layout(){
dirty=true
let w=innerWidth,h=innerHeight
if(view==='360°'){let dpr=Math.min(devicePixelRatio,3,Math.sqrt(8500000/(w*h)),4096/Math.max(w,h))
let cw=Math.round(w*dpr),ch=Math.round(h*dpr)
if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}return}
// Cover the viewport; leftover width is too small to pan, so Room/Lounge drag uses lookAround().
width=Math.max(w,h*16/9);height=width*9/16
if(view==='Desk'){width=Math.min(w*2.28,Math.max(w,h*1.78));height=width*9/16}
if(view==='Desk')center=.5;let desktop=innerWidth>900,offset=section&&view==='Desk'&&desktop?w*-.145:0
left=clamp(w/2-center*width+offset,w-width,0);topPos=(h-height)/2
if(view==='Desk'&&section&&!desktop)topPos=h*.266-height*.5
if(view==='Desk'&&desktop&&section)left=w*.355-width*.5
if(view==='Desk'&&h>height)photo.style.maskImage='linear-gradient(transparent,black 13%,black 86%,transparent)';else photo.style.maskImage=''
Object.assign(scene.style,{width:width+'px',height:height+'px',transform:'translate('+Math.round(left*devicePixelRatio)/devicePixelRatio+'px,'+Math.round(topPos*devicePixelRatio)/devicePixelRatio+'px)'})
if(view!=='Desk')center=(w/2-left+offset)/width
for(let {el,u,v,offsetX} of pins){let x=left+u*width+offsetX,y=topPos+v*height;el.hidden=x<16||x>w-16||y<65||y>h-100;el.style.left=x+'px';el.style.top=y+'px'}
}
const padsQuery=matchMedia('(pointer: coarse), (max-width: 900px), (max-height: 500px)')
function hidePads(){return padsQuery.matches}
function syncPads(){
const off=view!=='360°'||!!section||hidePads()
$('#zoom').hidden=walk.hidden=off
turn.hidden=view!=='360°'||!!section
}
if(padsQuery.addEventListener)padsQuery.addEventListener('change',syncPads)
else if(padsQuery.addListener)padsQuery.addListener(syncPads)
;[['Room',0],['360°',12],['Desk',13],['Lounge',14],['More',15]].forEach(([n,i])=>button('nav',icon(i)+n,()=>visit(n)))
$('#close').innerHTML=icon(5);$('#close').onclick=()=>openPanel()
$('#bulb').innerHTML=icon(1);$('#bulb').onclick=()=>openPanel(section==='Lighting'?'':'Lighting')
full.innerHTML=icon(8);full.hidden=!document.fullscreenEnabled;full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('#mixToggle').onclick=()=>{let el=$('#mixer');el.hidden=!el.hidden;$('#mixToggle').textContent=el.hidden?'Show mixer':'Hide mixer';panel.scrollTop=panel.scrollHeight}
;['Ice','Violet','Rose','Amber','Mint'].forEach((n,i)=>{let el=button('#swatches','<i style="--c:'+['#9adaff','#bb99ff','#ff97c2','#ffbe7a','#87ffe0'][i]+'"></i>'+n,()=>{document.body.style.setProperty('--tone',[0,55,115,175,-60][i]+'deg');document.querySelectorAll('#swatches button').forEach(b=>b.setAttribute('aria-pressed',b===el))});if(!i)el.click()})
$('#brightness').oninput=e=>document.body.style.setProperty('--light',e.target.value/100)
// Project a panoramic photograph onto the inside of a cylinder.
// Horizontal viewer movement is limited to keep the photograph in proportion.
const panorama=new Image();panorama.src='studio-pano.webp?v=27699e04'
let gl=canvas.getContext('webgl',{alpha:false,antialias:false}),program,ready=false
function textureReady(){
// Mirror the cabinet across the back wall before panoramic projection.
const layer=document.createElement('canvas')
layer.width=panorama.naturalWidth;layer.height=panorama.naturalHeight
const paint=layer.getContext('2d')
paint.drawImage(panorama,0,0)
backDetails(paint,828,443,105,88)
trackpad(paint,717,513,70,13,-11,2)
paint.setTransform(-1,0,0,1,1759,0)
paint.drawImage(panorama,634,434,42,57,634,434,42,57)
if(!gl){canvas.style.background='url('+layer.toDataURL()+') no-repeat';ready=dirty=true;return}
function shader(type,source){let sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
program=gl.createProgram()
gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 pt;void main(){gl_Position=vec4(pt,0.,1.);}'))
gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision highp float;
uniform sampler2D image;
uniform vec2 viewport,pos;
uniform float heading,elevation,focal,beat;
void main(){
 vec2 d=(gl_FragCoord.xy-viewport*.5)/focal;
 float a=heading+d.x;
 vec2 ray=vec2(sin(a),cos(a));
 float b=dot(pos,ray);
 float t=sqrt(b*b+1.-dot(pos,pos))-b;
 vec2 p=pos+t*ray;
 float scale=max(.312*t,0.001);
 float depth=min(scale,focal/viewport.y*.995);
 float offset=clamp(elevation*depth,-.5+.5*viewport.y*depth/focal,.5-.5*viewport.y*depth/focal);
 vec2 uv=vec2(.5+atan(p.x,p.y)/6.283185,.5-d.y*depth-offset);
 vec3 color=texture2D(image,uv).rgb;
 vec2 texel=1./vec2(1774.,887.);
 vec3 nearby=texture2D(image,uv+texel.xy).rgb+texture2D(image,uv-texel.xy).rgb
            +texture2D(image,uv+vec2(texel.x,-texel.y)).rgb+texture2D(image,uv+vec2(-texel.x,texel.y)).rgb;
 color+=clamp((color-nearby*.25)*.46,vec3(-.06),vec3(.06));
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
let w=innerWidth,h=innerHeight,f=focal(),fallbackH=Math.max(h,f/.312)
// Keep both viewport edges inside one copy of the photograph.
// Walking sideways shifts the direction of the join behind the viewer.
let origin=gl?Math.atan2(px,1+pz):0
let limit=pi-w/(2*f)-.003
yaw=clamp(yaw,origin-limit,origin+limit)
if(gl){
let loc=n=>gl.getUniformLocation(program,n)
gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(loc('viewport'),canvas.width,canvas.height);gl.uniform2f(loc('pos'),px,pz)
for(let [k,v] of Object.entries({heading:yaw,elevation:tilt,focal:f*canvas.width/w,beat}))gl.uniform1f(loc(k),v)
gl.drawArrays(gl.TRIANGLES,0,3)
}else{canvas.style.backgroundSize=f*tau+'px '+fallbackH+'px';canvas.style.backgroundPosition=(w*.5-(.5+yaw/tau)*f*tau)+'px center'}
turn.textContent='360°　·　'+['Desk','Lounge','Entrance','Career'][((Math.round(yaw/(pi/2))%4)+4)%4]
for(let {el,u,v,offsetX} of pins){
let dx=Math.sin((u-.5)*tau)-px,dz=Math.cos((u-.5)*tau)-pz,front=dx*Math.sin(yaw)+dz*Math.cos(yaw)
let depth=Math.min(.312*Math.hypot(dx,dz),f/h*.995)
let margin=.5-.5*h*depth/f
let x=w/2+f*Math.atan2(dx*Math.cos(yaw)-dz*Math.sin(yaw),front)
let y=h/2+f*(clamp(tilt*depth,-margin,margin)+v-.5)/depth
if(!gl){x=w/2+Math.atan2(Math.sin((u-.5)*tau-yaw),Math.cos((u-.5)*tau-yaw))*f;y=h/2+(v-.5)*fallbackH}
x+=offsetX
el.hidden=x<20||x>w-20||y<80||y>h-125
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

let zoom=1,targetZoom=1,pinch=0,pinchBase=1
const touches=new Map(),zoomLabel=$('#resetZoom')
function focal(){return Math.max(innerWidth*.32,innerHeight*.413)*zoom}
function setZoom(v,instant=false){
 targetZoom=clamp(v,.75,1.8)
 if(reduce||instant)zoom=targetZoom
 let text=Math.round(targetZoom*100)+'%'
 zoomLabel.textContent=text
 zoomLabel.setAttribute('aria-label','Reset view, current zoom '+text)
 $('#zoomOut').disabled=targetZoom<=.75001
 $('#zoomIn').disabled=targetZoom>=1.79999
 dirty=true
}
function resetView(){yaw=-.0266;tilt=.04;px=pz=0;setZoom(1)}
$('#zoomOut').onclick=()=>setZoom(targetZoom-.125)
$('#zoomIn').onclick=()=>setZoom(targetZoom+.125)
zoomLabel.onclick=resetView
function parentScroll(dy){if(!embedded||document.fullscreenElement||!dy)return;try{parent.scrollBy(0,dy)}catch{}}
function wheelPixels(e){return e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)}
addEventListener('wheel',e=>{
 if(e.target.closest&&e.target.closest('aside'))return
 let pixels=wheelPixels(e)
 if(view==='360°'&&!section&&e.deltaY){
  let next=targetZoom*Math.exp(-clamp(pixels*(e.ctrlKey?.009:.0016),-.28,.28))
  let pass=embedded&&!document.fullscreenElement&&((targetZoom<=.75001&&pixels>0)||(targetZoom>=1.79999&&pixels<0))
  if(pass){e.preventDefault();parentScroll(pixels);return}
  e.preventDefault()
  setZoom(next)
  return
 }
 if(embedded){e.preventDefault();parentScroll(pixels)}
},{passive:false})
function distance(){let [a,b]=touches.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
function beginDrag(point){drag=[point.x,point.y,center,tilt];pageDrag=false}
function turnLook(dx,dy,x){
 yaw-=dx/Math.max(focal(),innerWidth*.48,260)
 drag[0]=x
 tilt=clamp(drag[3]+dy/focal(),-.59,.59)
 dirty=true
}
function onPointerDown(e){
 if(e.target.closest('button,#screen,aside'))return
 if(e.cancelable)e.preventDefault()
 let p={x:e.clientX,y:e.clientY}
 touches.set(e.pointerId,p)
 try{main.setPointerCapture(e.pointerId)}catch{}
 if(touches.size===1){beginDrag(p);scene.style.transition='none'}
 else if(touches.size===2){
  if(view==='Room'||view==='Lounge')lookAround(view)
  if(view==='360°'){pinch=distance();pinchBase=zoom;drag=null;pageDrag=false}
 }
}
function onPointerMove(e){
 if(!touches.has(e.pointerId))return
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(touches.size>=2&&view==='360°'){if(pinch)setZoom(pinchBase*distance()/pinch,true);return}
 if(!drag)return
 let dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 if(view==='360°'){turnLook(dx,dy,e.clientX);return}
 let dist=Math.hypot(dx,dy)
 if(dist<10&&!pageDrag)return
 let vertical=Math.abs(dy)>Math.abs(dx)*1.2
 if(embedded&&!document.fullscreenElement&&(pageDrag||vertical||view==='Desk')){
  pageDrag=true
  parentScroll(-dy)
  drag[0]=e.clientX;drag[1]=e.clientY
  return
 }
 if(view==='Room'||view==='Lounge'){lookAround(view);turnLook(dx,dy,e.clientX)}
}
function onPointerEnd(e){
 if(!touches.delete(e.pointerId))return
 if(touches.size===1)beginDrag(touches.values().next().value)
 else if(!touches.size){drag=null;pinch=0;pageDrag=false;scene.style.transition=''}
}
main.addEventListener('pointerdown',onPointerDown,{passive:false})
addEventListener('pointermove',onPointerMove,{passive:true})
addEventListener('pointerup',onPointerEnd)
addEventListener('pointercancel',onPointerEnd)
main.addEventListener('lostpointercapture',onPointerEnd)
onkeydown=e=>{if(e.key==='Escape'){if(section)openPanel();else visit('Room');return}
if(e.target.tagName==='INPUT'||section)return
let k=e.key.toLowerCase()
if(view==='360°'&&!e.ctrlKey&&!e.metaKey&&['+','=','-','_','0'].includes(k)){
 e.preventDefault()
 if(k==='0')resetView();else setZoom(targetZoom+(['-','_'].includes(k)?-.125:.125))
 return
}
if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return
e.preventDefault();if(view!=='360°')visit('360°');if(!keys.has(k))move(k,.075);keys.add(k)}
onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=()=>keys.clear();onresize=()=>{layout();prepareWave();syncPads()}
// Trace the illuminated wall in each photograph (600px reference width).
// A moving ribbon of light follows these anchors in wall coordinates.
const wavePaths={
 Room:[[446,190],[456,189],[467,184],[481,191],[501,178],[523,195],[540,183],[561,175],[577,182],[595,194],[600,193]],
 Desk:[[0,154],[15,148],[34,133],[48,138],[62,154],[71,151],[81,142],[94,151]],
 '360°':[[390,156],[397,155],[406,152],[417,156],[431,149],[450,159],[466,152],[480,146],[497,151],[512,157],[525,149]]
}
const ribbon=document.createElement('canvas'),ink=ribbon.getContext('2d')
ribbon.setAttribute('aria-hidden','true')
ribbon.style.cssText='pointer-events:none;inset:auto;border:none;outline:none;box-shadow:none;filter:none;transition:none'
let samples=[],nextLight=0
function prepareWave(){
 ribbon.hidden=true;samples=[]
 const path=wavePaths[view]
 if(!path||reduce)return
 const pano=view==='360°',start=path[0][0],end=path[path.length-1][0]
 // Keep all compositing boundaries outside the photo, even at fractional zoom.
 // The wall path uses the same 600 x 337.5 coordinate system as the full scene.
 const host=pano?canvas:photo
 host.after(ribbon)
 const w=pano?innerWidth:600,h=pano?innerHeight:337.5
 const scale=pano?Math.min(2,devicePixelRatio,2400/w,2400/h):3
 ribbon.width=Math.ceil(w*scale*1.04)
 ribbon.height=Math.ceil(h*scale*1.04)
 Object.assign(ribbon.style,{left:'-2%',top:'-2%',width:'104%',height:'104%'})
 ink.scale(ribbon.width/(w*1.04),ribbon.height/(h*1.04))
 ink.translate(.02*w,.02*h)
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[x,y]=path[i]
  for(let j=0;j<18;j++){
   const t=j/18,u=a+(x-a)*t
   samples.push({u,v:b+(y-b)*t*t*(3-2*t),s:(u-start)/(end-start)})
  }
 }
 nextLight=0
}
function animateWave(now,level,changed){
 if(!samples.length||(!changed&&now<nextLight))return
 nextLight=now+32
 const pano=view==='360°',time=now*.001,f=focal(),w=innerWidth,h=innerHeight
 if(pano&&!ready)return
 if(pano&&Math.abs(yaw-1.65)>w/(2*f)+1.26){ribbon.hidden=true;return}
 ribbon.hidden=false
 ink.save()
 ink.resetTransform()
 ink.clearRect(0,0,ribbon.width,ribbon.height)
 ink.restore()
 const tone=document.body.style.getPropertyValue('--tone')||'0deg'
 const brightness=document.body.style.getPropertyValue('--light')||'1'
 const lighting=tone==='0deg'&&brightness==='1'?'none':'hue-rotate('+tone+') brightness('+brightness+')'
 if(ribbon.style.filter!==lighting)ribbon.style.filter=lighting
 const points=samples.map(({u,v,s})=>{
  let x=u,y=v,k=1
  if(pano){
   const a=(u/600-.5)*tau,dx=Math.sin(a)-(gl?px:0),dz=Math.cos(a)-(gl?pz:0)
   const depth=Math.min(.312*Math.hypot(dx,dz),f/h*.995),m=.5-.5*h*depth/f
   x=w/2+f*(Math.atan2(dx,dz)-yaw)
   k=(gl?f/depth:Math.max(h,f/.312))/300
   y=h/2+k*(v-150+(gl?300*clamp(tilt*depth,-m,m):0))
  }
  const envelope=(view==='Desk'?1.7:1)*Math.min(1,(view==='Desk'?1:s*9),(view==='Room'?1:(1-s)*9))
  const phase=s*12-time*2.3,amp=envelope*(pano?2.5:3.6)*(1+level*.6)
  return {x,y,k,s,amp,phase}
 })
 if(pano&&(points[0].x>w||points[points.length-1].x<0)){ribbon.hidden=true;return}
 ink.lineCap='round'
 const unit=points[Math.floor(points.length/2)].k
 for(let j=-6;j<=6;j++){
  ink.beginPath()
  for(const {x,y,k,amp,phase} of points){
   ink.lineTo(x,y+k*amp*(Math.sin(phase+j*.18)+.6*Math.cos(phase*.62+j*.24)+j*.13))
  }
  ink.lineWidth=unit*(j===0?1:.38)
  ink.strokeStyle=j===0?'#e2fbff':'#96e7ff'
  ink.globalAlpha=(j===0?.74:.25)+level*.18
  ink.stroke()
 }
 for(const {x,y,k,s,amp,phase} of points){
  const p=(s-time*.16+10000)%1
  if(p>.12&&p<.88)continue
  const radius=k*(5+level*3),cy=y+k*amp*(Math.sin(phase)+.6*Math.cos(phase*.62))
  const light=ink.createRadialGradient(x,cy,0,x,cy,radius)
  light.addColorStop(0,'#92efff');light.addColorStop(1,'#238bff00')
  ink.globalAlpha=.14*Math.exp(-Math.pow(Math.min(p,1-p)*18,2))*Math.min(1,s*14,(1-s)*14)
  ink.fillStyle=light;ink.fillRect(x-radius,cy-radius,2*radius,2*radius)
 }
}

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
if(zoom!==targetZoom){
 zoom+=(targetZoom-zoom)*(1-Math.exp(-dt*18))
 if(Math.abs(zoom-targetZoom)<.001)zoom=targetZoom
 dirty=true
}
if(!section)for(let k of keys)move(k,dt)
if(dirty)draw(strength)
}
animateWave(t,strength,dirty);dirty=false
}
visit('Room');requestAnimationFrame(frame)
