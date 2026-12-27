let ctx,channels=[],on=false,song=0,timer,step=0,next
let levels=[.6,.55,.65]
;['Keys','Bass','Pulse'].forEach((s,i)=>{let l=document.createElement('label');l.innerHTML=s+'<input type=range value='+levels[i]*100+'>';l.lastChild.oninput=e=>{levels[i]=+e.target.value/100;if(ctx)channels[i].gain.setTargetAtTime(levels[i],ctx.currentTime,.02)};$('#mixer').append(l)})
function note(c,m,t,d,v){
let o=ctx.createOscillator(),g=ctx.createGain(),a=g.gain
o.frequency.value=440*2**((m-69)/12)
if(c===2)o.frequency.exponentialRampToValueAtTime(42,t+.1)
a.setValueAtTime(0,t);a.linearRampToValueAtTime(v,t+(c===2?.006:.055));a.exponentialRampToValueAtTime(.0001,t+d)
o.connect(g).connect(channels[c]);o.start(t);o.stop(t+d+.03)
}
function tick(){
const dt=30/[74,96,62][song]
if(next<ctx.currentTime)next=ctx.currentTime+.03
while(next<ctx.currentTime+.18){
let p=step%8,r=[[48,45,41,43],[45,41,48,43],[50,46,41,48]][song][Math.floor(step/8)%4],ch=[0,[45,50].includes(r)?3:4,7,14]
if(!p){ch.forEach((m,i)=>note(0,r+m+12,next+i*.025,dt*11,.093));note(1,r-12,next,dt*9,.19)}
if(p%2===0&&song!==2||p===0)note(2,49,next,.34,.21)
if([2,5,7].includes(p))note(0,r+24+ch[(step+song)%4],next,dt*4,.06)
step++;next+=dt
}}
function toggle(){
if(!ctx){ctx=new AudioContext();bus=ctx.createStereoPanner();analyser=ctx.createAnalyser();analyser.fftSize=512;bus.connect(analyser);analyser.connect(ctx.destination);channels=levels.map(v=>{let g=ctx.createGain();g.gain.value=v;g.connect(bus);return g})}
on=!on
if(on){ctx.resume();next=ctx.currentTime+.035;tick();timer=setInterval(tick,65)}else{clearInterval(timer);ctx.suspend()}
sound.innerHTML=icon(on?7:6)+(on?'Sound on':'Sound off');play.innerHTML=icon(on?10:9)+(on?'Pause':'Play')+' · '+titles[song]
}
const titles=['Blue Hour','Night Drive','Slow Orbit']
titles.forEach((name,i)=>{let el=button('#tracks','0'+(i+1)+'　'+name,()=>{if(on)toggle();if(ctx){ctx.close();ctx=null}song=i;step=0;toggle();document.querySelectorAll('#tracks button').forEach(b=>b.classList.toggle('active',el===b))});el.dataset.style=['Chill','Electronic','Ambient'][i];if(!i)el.className='active'})
sound.innerHTML=icon(6)+'Sound off';play.innerHTML=icon(9)+'Play · Blue Hour';sound.onclick=play.onclick=toggle
