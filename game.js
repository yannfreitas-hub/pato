(() => {
const canvas=document.getElementById('screen'), ctx=canvas.getContext('2d');
const moneyEl=document.getElementById('money'), scoreEl=document.getElementById('score'), bikeNameEl=document.getElementById('bikeName');
const bikes=[
 {name:'Moto Street',color:'#f97316',speed:5.1,power:0.15},
 {name:'Moto Esportiva',color:'#38bdf8',speed:6.5,power:0.20},
 {name:'Moto Trilheira',color:'#a3e635',speed:4.7,power:0.28},
 {name:'Moto Roxa',color:'#c084fc',speed:5.7,power:0.23}
];
let bikeIndex=0, keys={}, player={x:170,y:0,vx:0,vy:0,angle:0,onGround:true}, camera=0;
let score=0,money=0,stunt=0,stuntTime=0,worldWidth=6500;
const groundY=()=>canvas.height*.78;
function resize(){const r=canvas.getBoundingClientRect();const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);ctx.setTransform(d,0,0,d,0,0);canvas._w=r.width;canvas._h=r.height;}
new ResizeObserver(resize).observe(canvas);resize();
const buildings=[];
for(let x=0;x<worldWidth;x+=180){buildings.push({x,w:100+Math.random()*55,h:90+Math.random()*210,c:['#64748b','#475569','#78716c','#526579'][Math.floor(Math.random()*4)]});}
const ramps=[{x:850,w:120,h:55},{x:1850,w:140,h:70},{x:3100,w:160,h:85},{x:4550,w:130,h:60},{x:5550,w:170,h:90}];
function bike(){return bikes[bikeIndex]}
function setBike(){bikeNameEl.textContent=bike().name}
document.getElementById('changeBike').onclick=()=>{bikeIndex=(bikeIndex+1)%bikes.length;setBike()};
setBike();
addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='KeyR')reset()});
addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-key]').forEach(b=>{
 const k=b.dataset.key;
 b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;b.setPointerCapture(e.pointerId)});
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false));
});
function reset(){player={x:170,y:groundY()-22,vx:0,vy:0,angle:0,onGround:true};camera=0;stunt=0;stuntTime=0}
function roundedRect(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function drawBackground(w,h,g){
 const sky=ctx.createLinearGradient(0,0,0,g);sky.addColorStop(0,'#75c9f5');sky.addColorStop(1,'#d7f1ff');ctx.fillStyle=sky;ctx.fillRect(0,0,w,g);
 // clouds
 ctx.fillStyle='rgba(255,255,255,.8)';
 for(let i=0;i<7;i++){let x=((i*230-camera*.18)%(w+260)+w+260)%(w+260)-80,y=45+(i%3)*35;ctx.beginPath();ctx.arc(x,y,18,0,Math.PI*2);ctx.arc(x+22,y-8,23,0,Math.PI*2);ctx.arc(x+45,y,17,0,Math.PI*2);ctx.fill()}
 // distant skyline
 ctx.fillStyle='#9bb8c4';for(let i=0;i<16;i++){let x=((i*100-camera*.35)%(w+100)+w+100)%(w+100)-40;let bh=55+(i*37%80);ctx.fillRect(x,g-bh-18,65,bh)}
}
function drawCity(w,g){
 // buildings repeat across world
 for(const b of buildings){let x=b.x-camera;if(x<-180||x>w+100)continue;ctx.fillStyle=b.c;ctx.fillRect(x,g-b.h-20,b.w,b.h);
 ctx.fillStyle='#fbbf24';for(let yy=g-b.h+8;yy<g-35;yy+=30)for(let xx=x+12;xx<x+b.w-8;xx+=25)ctx.fillRect(xx,yy,10,13);
 ctx.fillStyle='#334155';ctx.fillRect(x-5,g-b.h-25,b.w+10,7)}
 // street and sidewalk
 ctx.fillStyle='#cbd5e1';ctx.fillRect(0,g-24,w,24);
 ctx.fillStyle='#374151';ctx.fillRect(0,g,w,h-g);
 ctx.strokeStyle='#f8fafc';ctx.lineWidth=3;ctx.setLineDash([28,22]);ctx.beginPath();ctx.moveTo(0,g+40);ctx.lineTo(w,g+40);ctx.stroke();ctx.setLineDash([]);
 for(const r of ramps){let x=r.x-camera;if(x<-200||x>w+100)continue;ctx.fillStyle='#b45309';ctx.beginPath();ctx.moveTo(x,g);ctx.lineTo(x+r.w,g);ctx.lineTo(x+r.w,g-r.h);ctx.closePath();ctx.fill();ctx.fillStyle='#fbbf24';ctx.fillRect(x+r.w-5,g-r.h-4,8,8)}
}
function drawBike(){
 const sx=player.x-camera, sy=player.y;
 ctx.save();ctx.translate(sx,sy);ctx.rotate(player.angle);
 const col=bike().color;
 // wheels
 ctx.fillStyle='#111827';for(const x of [-27,27]){ctx.beginPath();ctx.arc(x,9,11,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#cbd5e1';ctx.lineWidth=2;ctx.stroke()}
 // frame
 ctx.strokeStyle=col;ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-25,4);ctx.lineTo(-5,-8);ctx.lineTo(20,4);ctx.lineTo(3,6);ctx.lineTo(-25,4);ctx.stroke();
 ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-10,-10);ctx.lineTo(13,-15);ctx.lineTo(25,-5);ctx.lineTo(4,-2);ctx.closePath();ctx.fill();
 // rider
 ctx.strokeStyle='#1e293b';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-2,-14);ctx.lineTo(-7,-29);ctx.lineTo(8,-36);ctx.stroke();
 ctx.fillStyle='#f5c99b';ctx.beginPath();ctx.arc(10,-39,7,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#0f172a';ctx.beginPath();ctx.arc(10,-42,8,Math.PI,Math.PI*2);ctx.fill();
 ctx.restore();
}
function draw(){
 const w=canvas._w||800,h=canvas._h||450,g=groundY();ctx.clearRect(0,0,w,h);
 drawBackground(w,h,g);drawCity(w,g);drawBike();
 // overlay tips
 roundedRect(12,12,210,34,9,'rgba(15,23,42,.75)');ctx.fillStyle='white';ctx.font='bold 13px system-ui';ctx.fillText('CIDADE ABERTA  •  EXPLORE!',24,34);
 if(stuntTime>0){ctx.fillStyle='#fbbf24';ctx.font='bold 18px system-ui';ctx.fillText('MANOBRA! +'+stunt, w/2-45,65)}
}
function update(){
 const g=groundY(), b=bike();
 if(keys.ArrowRight||keys.KeyD)player.vx=Math.min(player.vx+.16,b.speed);
 else if(keys.ArrowLeft||keys.KeyA)player.vx=Math.max(player.vx-.22,-2.5);
 else player.vx*=.985;
 if((keys.ArrowUp||keys.KeyW)&&player.onGround){player.angle=-.22-b.power;stuntTime=25}
 else if(player.onGround)player.angle*=.82;
 if((keys.Space||keys.ArrowDown)&&player.onGround){player.vy=-8.5;player.onGround=false}
 // gravity
 player.vy+=.38;player.y+=player.vy;player.x+=player.vx;
 if(player.y>=g-22){player.y=g-22;player.vy=0;player.onGround=true}
 // ramp launch
 for(const r of ramps){if(player.x>r.x&&player.x<r.x+r.w&&player.onGround&&player.vx>1){player.vy=-5.5-r.h*.025;player.onGround=false;player.angle=-.18}}
 if(player.x<40)player.x=40;if(player.x>worldWidth-80)player.x=worldWidth-80;
 camera=Math.max(0,Math.min(worldWidth-(canvas._w||800),player.x-(canvas._w||800)*.36));
 if(stuntTime>0){stuntTime--;if(stuntTime===1){score+=25;money+=5;scoreEl.textContent=score;moneyEl.textContent=money}}
}
function loop(){update();draw();requestAnimationFrame(loop)}
loop();
})();