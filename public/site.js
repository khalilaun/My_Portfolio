const $=s=>document.querySelector(s), intro=$('#intro'), quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
let timers=[];
function done(){
 timers.forEach(clearTimeout);timers=[];intro.classList.add('exit');document.body.classList.add('enter');
 timers.push(setTimeout(()=>{intro.hidden=true;document.body.classList.remove('enter')},quiet?0:850))
}
function type(){
 intro.hidden=false;intro.classList.remove('exit');const word='Khalil Aun';$('.type span').textContent='';
 [...word].forEach((c,i)=>timers.push(setTimeout(()=>$('.type span').textContent+=c,140+85*i)));
 timers.push(setTimeout(done,1350))
}
if(!intro.hidden)type();
$('#intro button').onclick=done;
$('#again').onclick=()=>{window.scrollTo({top:0,behavior:'instant'});type()};
const toggle=$('#toggle');toggle.onclick=()=>toggle.setAttribute('aria-expanded',$('#links').classList.toggle('open'));
$('#links').onclick=()=>{$('#links').classList.remove('open');toggle.setAttribute('aria-expanded',false)};

const notes=[
 ['Turning a wall into the floor','I track the runner’s position along all four sides of the tunnel. Near a corner, I start rolling the camera before the runner turns. That gives you time to see where you’ll land. Move the runner to see the target camera angle.','Flight.cs','roll = Lerp(roll, Angle(x, 2.8f),\n    1 - Exp(-17 * dt));','Runner position',43],
 ['Why the car slides','I track where the car points and where it’s actually going. The handbrake slows how quickly those directions line up. The wider the angle between them, the more points a drift can earn.','Midnight.cs','float slip = DeltaAngle(travel, angle);\ntravel += dt * slip * (hand ? 2.1f : 7.7f);','Steering angle',78],
 ['How a defender reads the court','Each computer defender tracks a particular opponent. I set a target 1.14 units from that player toward the hoop. Move the attacker across the court and watch the defender cut off the direct route.','Hoops.cs','goal = V.MoveTowards(aim, hoop, 1.14f);','Attacker position',25]
];
const choose=[...document.querySelectorAll('.switches button')],range=$('#adjust'),diagram=$('#diagram');
let selected=0;
function diagramUpdate(){
 const v=range.value/100, violet='#bc9aff',ice='#8ce9ff';
 const line=(a,b,c,d,color)=>'<path d="M'+a+' '+b+' L'+c+' '+d+'" stroke="'+color+'" stroke-width="2" stroke-dasharray="5 5"/>';
 const dot=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
 const caption=(x,y,s,c)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="15" fill="'+c+'">'+s+'</text>';
 let svg='',value='';
 if(!selected){
  let u=Math.min(1,Math.max(0,(v*7.8-1.1)/5.6)),a=90*u*u*(3-2*u);
  let x=220+Math.min(.5,v)*164,y=202-Math.max(0,v-.5)*164;
  value=Math.round(a)+'° roll';
  svg='<g transform="rotate('+a+' 220 120) translate(220 120) scale(.86) translate(-220 -120)"><rect x="128" y="28" width="184" height="184" rx="5" stroke="'+violet+'" stroke-width="3" fill="#201a37"/>';
  for(let i=1;i<6;i++){let p=184*i/6;svg+=line(128+p,28,128+p,212,'#383150')+line(128,28+p,312,28+p,'#383150')}
  svg+=dot(x,y,10,ice)+line(x,y,220,120,ice)+'</g>'+caption(220,125,'CAMERA',violet)+caption(57,125,'0°','#ddd')+caption(383,125,'90°','#ddd')
 }else if(selected===1){
  let a=(v-.5)*96,r=a*Math.PI/180;value=Math.round(a)+'° slip';
  svg='<path d="M100 0V240M340 0V240" stroke="#565168" stroke-width="3"/>'+line(220,194,220,38,ice)+caption(220,24,'Travel',ice);
  svg+='<g transform="rotate('+a+' 220 164)"><rect x="193" y="112" width="54" height="105" rx="12" fill="'+violet+'"/><path d="M198 139H242L238 156H202ZM202 181H238L242 195H198Z" fill="#32284e"/><path d="M220 129V60M211 69L220 60L229 69" stroke="white" fill="none" stroke-width="3"/></g>'+caption(220+(a<0?-1:1)*137,74,'Heading','white')
 }else{
  const x=69+302*v,dist=Math.hypot(x-220,155),dx=x+(220-x)*41.04/dist,dy=193-155*41.04/dist;
  value=Math.round((x-220)/36*10)/10+' units';
  svg='<path d="M20 20H420V229H20ZM160 20V115H280V20M20 63Q220 315 420 63" stroke="#48435f" stroke-width="2" fill="none"/>'+line(x,193,220,38,'#a49fba')+dot(220,38,12,'#ff9b67')+dot(220,38,8,'#10101a')+dot(x,193,12,ice)+dot(dx,dy,12,violet)+caption(x,224,'Attacker',ice)+caption(dx+(dx>220?-60:60),dy-8,'Defender',violet)
 }
 diagram.innerHTML=svg;$('output').textContent=value;range.setAttribute('aria-valuetext',value);diagram.setAttribute('aria-label',notes[selected][0]+', '+value)
}
function selectNote(i){
 selected=i;choose.forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
 const [heading,p,file,source,label,pos]=notes[i];
 $('#mechanic').textContent=heading;$('#explain').textContent=p;$('figcaption').textContent=file;$('#code code').textContent=source;
 $('#code label').textContent=label;range.value=pos;$('#tryGame').textContent='Play '+choose[i].textContent+' ↗';
 $('#tryGame').href=document.querySelectorAll('.games .play')[i].getAttribute('href');diagramUpdate()
}
choose.forEach((el,i)=>el.onclick=()=>selectNote(i));range.oninput=diagramUpdate;selectNote(0)
