(()=>{
 const canvas=document.getElementById('monogram'),motion=document.getElementById('motion'),shape=document.getElementById('shape');
 let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,drag=null,x=-.25,y=.2,t=0,visible=true,draw,resize;
 const parts=[[[3,4],[10,4],[10,18],[24,4],[34,4],[18,20],[28,31],[24,36],[21,36],[10,23],[10,36],[3,36]],[[26,36],[41,4],[48,4],[62,36],[54,36],[44,13],[34,36]]];
 function label(){motion.textContent=playing?'Ⅱ':'▶';motion.setAttribute('aria-label',playing?'Pause animations':'Start animations')}
 const sin=Math.sin;
 try{
 const T=THREE,renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'}),scene=new T.Scene(),cam=new T.OrthographicCamera(-3.35,3.35,3.35,-3.35,.1,40);
 cam.position.z=10;renderer.setPixelRatio(Math.min(2,devicePixelRatio));
 const shader=new T.ShaderMaterial({
 uniforms:{time:{value:0}},vertexShader:`
 varying vec2 vUv;varying vec3 vN;varying vec3 vP;
 void main(){vUv=position.xy*.016;vN=normalMatrix*normal;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec2 vUv;varying vec3 vN;varying vec3 vP;uniform float time;
 float wire(float x){float d=abs(fract(x+.5)-.5);float fw=max(.001,fwidth(x));return (1.-smoothstep(.015,.015+fw,d))*(1.-smoothstep(.55,1.6,fw));}
 void main(){
 vec3 n=normalize(vN);float rim=pow(1.-abs(n.z),2.1);
 float l=clamp(.46+.54*dot(n,normalize(vec3(-.45,.76,.62))),.0,1.);
 float flare=pow(max(0.,dot(n,normalize(vec3(-.3,.52,.8)))),10.);
 float band=.5+.5*cos(vUv.x*8.+vUv.y*3.+time*.34);
 vec3 hue=mix(vec3(.235,.32,1.),vec3(.76,.43,1.),band);
 vec3 base=mix(vec3(.038,.029,.106),hue,.055+.44*l*l+.09*flare);
 float u=vP.x*.94+vP.z*.44,v=vP.y*.94+vP.z*.61;
 float mesh=max(wire(u)*.83,wire(v)*.77);
 float pulse=pow(.5+.5*cos((vUv.x*3.-time*.15)*6.283185),24.);
 vec3 filament=mix(hue,vec3(.98,.91,1.),.13+.52*l+.2*pulse);
 vec3 col=base+mesh*filament*(.24+.58*l+.25*pulse)+hue*rim*.52+vec3(.14,.13,.21)*flare;
 gl_FragColor=vec4(col,1.);
 }`});
 const mark=new T.Group();scene.add(mark);
 const paths=parts.map(coords=>new T.Shape(coords.map(([a,b])=>new T.Vector2(a-32,20-b))));
 const dot=new T.Shape();dot.absarc(12,-11,3.5,0,Math.PI*2,false);paths.push(dot);
 for(const path of paths){
  const geo=new T.ExtrudeGeometry(path,{depth:8,bevelThickness:.65,bevelSize:.42,bevelSegments:5,curveSegments:32});
  geo.translate(0,0,-4);mark.add(new T.Mesh(geo,shader));
 }
 mark.scale.setScalar(.093);
 resize=()=>renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
 draw=()=>{mark.rotation.set(x+.12*sin(t*.7),y+.52*sin(t*.54),.075+.06*sin(t*.42));mark.position.y=.12*sin(t*.9);shader.uniforms.time.value=t;renderer.render(scene,cam)}
 }catch(e){
 canvas.style.background='center / 80% auto no-repeat url(mark.svg)';draw=resize=()=>{};
 }
 label();resize();draw();
 new ResizeObserver(()=>{resize();draw()}).observe(canvas);
 new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(canvas);
 motion.onclick=()=>{playing=!playing;label()};
 shape.onclick=()=>{x=-.25;y=.2;t=0;draw()};
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag)return;y+=(e.clientX-drag[0])*.009;x+=(e.clientY-drag[1])*.009;drag=[e.clientX,e.clientY];draw()};
 canvas.onlostpointercapture=()=>drag=null;
 canvas.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();x+=(e.key==='ArrowDown')*.2-(e.key==='ArrowUp')*.2;y+=(e.key==='ArrowRight')*.2-(e.key==='ArrowLeft')*.2;draw()};
 let last=0;function tick(now){if(now-last>31){if(playing&&visible&&!drag){t+=Math.min(.05,(now-last)/1000);draw()}last=now}requestAnimationFrame(tick)}requestAnimationFrame(tick)
})();

// Draw in viewport coordinates independently of the knot and scroll position.
;(()=>{
 const surface=document.getElementById('current'),pen=surface.getContext('2d');
 let w,h,time=0,last=0,active=!quiet,frame;
 function fit(){
   const scale=Math.min(devicePixelRatio,2);
   w=innerWidth;h=innerHeight;
   surface.width=w*scale;surface.height=h*scale;
   pen.setTransform(scale,0,0,scale,0,0);
   paint();
 }
 function paint(){
   pen.clearRect(0,0,w,h);
   for(let i=10;i>=0;i--){
     const t=time-i*.085;
     pen.beginPath();
     for(let x=-4;x<w+6;x+=4){
       const u=x/w, a=u*6.28;
       const y=h*(.75+.115*Math.sin(a-t)+.075*Math.sin(2*a+t*.68)-.38*Math.exp(-Math.pow((u-.79-.1*Math.sin(t*.65))/.2,2))+.035*Math.sin(a*3-t*1.4));
       pen.lineTo(x,y);
     }
     pen.strokeStyle='rgba(255,255,255,'+(i===0?.83:.18-i*.015)+')';
     pen.lineWidth=i===0?1.35:.75;pen.stroke();
   }
   const shade=pen.createRadialGradient(w*.23,h*.5,0,w*.23,h*.5,w*.43);
   shade.addColorStop(0,'rgba(9,9,11,.94)');shade.addColorStop(.58,'rgba(9,9,11,.72)');shade.addColorStop(1,'rgba(9,9,11,0)');
   pen.fillStyle=shade;pen.fillRect(0,0,w,h);
 }
 function tick(now){
   if(now-last>=24){time+=Math.min(now-last,65)*.0011;last=now;paint()}
   frame=requestAnimationFrame(tick);
 }
 document.getElementById('motion').addEventListener('click',()=>{
   active=!active;cancelAnimationFrame(frame);if(active)tick(performance.now());
 });
 addEventListener('resize',fit);fit();if(active)tick(performance.now());
})();
