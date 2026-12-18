const games={
 starwake:['Starwake','Starwake.jpg','A / D to move · Space to jump · R to retry · P to pause'],
 midnight:['Midnight Drift','Midnight-Race.jpg','W / S to drive and brake · A / D to steer · Space to drift · R to reset'],
 skyline:['Skyline Hoops','Skyline-3v3.jpg','WASD to move · Space to shoot or block · E to pass or switch · Q to steal · Shift to sprint']
};
const key=new URLSearchParams(location.search).get('game');
if(!Object.hasOwn(games,key)){location.replace('index.html#arcade');throw Error('Unknown game')}
const [title,image,keys]=games[key],canvas=document.querySelector('canvas'),button=document.querySelector('button'),overlay=document.querySelector('#load');
document.title=title+' · Khalil Aun';
document.querySelector('strong').textContent=title;
document.querySelector('footer').textContent=keys;
canvas.setAttribute('aria-label',title);
overlay.style.backgroundImage='linear-gradient(#080714bc,#080714e6),url('+image+')';
function failed(e){
 console.error(e);overlay.hidden=false;
 overlay.querySelector('span').textContent='Couldn’t load '+title+'. Check WebGL 2 support and reload.';
 overlay.querySelector('progress').hidden=true
}
function load(url){return new Promise((resolve,reject)=>{
 const script=document.createElement('script');script.src=url;script.onload=resolve;script.onerror=reject;document.body.append(script)
})}
async function boot(){
 const path='Arcade';
 await load(path+'.loader.js');
 const config={companyName:'Khalil Aun',productName:title,productVersion:'1.0',devicePixelRatio:1};
 const files={dataUrl:'data',frameworkUrl:'framework.js',codeUrl:'wasm'};
 for(const [field,ext] of Object.entries(files))config[field]=path+'.'+ext+'.unityweb';
 if(location.protocol==='file:'){
   await load('Build/local.js');
   for(const field of Object.keys(files)){
     const bytes=Uint8Array.from(atob(window.localData[field]),c=>c.charCodeAt(0));
     const raw=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
     config[field]=URL.createObjectURL(new Blob([raw],{type:field==='codeUrl'?'application/wasm':field==='frameworkUrl'?'text/javascript':'application/octet-stream'}));
   }
   window.localData=null;
 }
 const game=await createUnityInstance(canvas,config,n=>{
   document.querySelector('progress').value=n;
   overlay.querySelector('span').textContent='Loading '+title+' · '+Math.round(n*100)+'%'
 });
 overlay.hidden=true;canvas.focus();button.disabled=false;
 button.onclick=()=>game.SetFullscreen(1);
}
boot().catch(failed)
