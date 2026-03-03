const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let input = false;
let scroll = 0;
let speed = 7;
let delta = 0;
let lastTime = 0;
let shake = 0;

const wave = {
  x: 200,
  y: canvas.height/2,
  size: 8,
  vel: 0,
  mini:false
};

const obstacles = [];
const saws = [];
const stars = [];
const particles = [];

/* INPUT */
window.addEventListener("keydown", e=>{
  if(e.code==="Space"||e.code==="ArrowUp") input=true;
});
window.addEventListener("keyup", e=>{
  if(e.code==="Space"||e.code==="ArrowUp") input=false;
});
window.addEventListener("mousedown",()=>input=true);
window.addEventListener("mouseup",()=>input=false);
window.addEventListener("touchstart",()=>input=true);
window.addEventListener("touchend",()=>input=false);

/* STARFIELD */
for(let i=0;i<120;i++){
  stars.push({
    x:Math.random()*canvas.width,
    y:Math.random()*canvas.height,
    s:Math.random()*2+1
  });
}

/* TRIANGLE SPIKE */
function triangle(x,y,up){
  ctx.beginPath();
  if(up){
    ctx.moveTo(x,y);
    ctx.lineTo(x+30,y);
    ctx.lineTo(x+15,y-30);
  }else{
    ctx.moveTo(x,y);
    ctx.lineTo(x+30,y);
    ctx.lineTo(x+15,y+30);
  }
  ctx.closePath();
  ctx.fill();
}

/* STRUCTURED HANDCRAFTED LEVEL */
function buildSection(xStart,type){
  for(let i=0;i<20;i++){
    let x=xStart+i*70;
    let center=canvas.height/2;

    if(type===0){ // intro medium
      obstacles.push({x,y:center-120,up:false});
      obstacles.push({x,y:center+120,up:true});
    }

    if(type===1){ // tight spam
      obstacles.push({x,y:center-70,up:false});
      obstacles.push({x,y:center+70,up:true});
    }

    if(type===2){ // breathing gap
      obstacles.push({x,y:center-180,up:false});
      obstacles.push({x,y:center+180,up:true});
    }

    if(type===3){ // zig tunnel
      let offset=Math.sin(i*0.8)*120;
      obstacles.push({x,y:center-100+offset,up:false});
      obstacles.push({x,y:center+100+offset,up:true});
    }

    if(type===4){ // brutal micro
      obstacles.push({x,y:center-55,up:false});
      obstacles.push({x,y:center+55,up:true});
    }
  }
}

/* BUILD PROGRESSION */
let len=0;
buildSection(len,0); len+=1400;
buildSection(len,1); len+=1400;
buildSection(len,2); len+=1400;
buildSection(len,3); len+=1400;
buildSection(len,4); len+=1400;

/* SAWS */
for(let i=0;i<10;i++){
  saws.push({
    x:1000+i*800,
    y:canvas.height/2,
    r:40,
    rot:0
  });
}

/* COLLISION */
function collideSpike(px,py,size,spike){
  let sx=spike.x-scroll;
  if(px+size>sx && px<sx+30){
    if(spike.up){
      if(py+size>spike.y-30) return true;
    }else{
      if(py<spike.y+30) return true;
    }
  }
  return false;
}

/* RESET */
function reset(){
  scroll=0;
  wave.y=canvas.height/2;
  shake=20;
}

/* LOOP */
function loop(timestamp){
  requestAnimationFrame(loop);
  delta=(timestamp-lastTime)/16;
  lastTime=timestamp;

  ctx.clearRect(0,0,canvas.width,canvas.height);

  scroll+=speed*delta;

  if(scroll>2000) speed=9;
  if(scroll>4000) speed=7;
  if(scroll>6000) speed=10;

  /* Mini section */
  if(scroll>5500 && scroll<6500){
    wave.mini=true;
    wave.size=5;
  }else{
    wave.mini=false;
    wave.size=8;
  }

  /* Movement */
  wave.vel=input?-8:8;
  wave.y+=wave.vel*delta;

  /* Screen shake */
  if(shake>0){
    ctx.translate(Math.random()*shake-shake/2,Math.random()*shake-shake/2);
    shake*=0.9;
  }

  /* Starfield */
  ctx.fillStyle="#ffffff";
  stars.forEach(s=>{
    s.x-=speed*0.3*delta;
    if(s.x<0) s.x=canvas.width;
    ctx.fillRect(s.x,s.y,s.s,s.s);
  });

  /* Glow */
  ctx.shadowBlur=20;
  ctx.shadowColor="#ff00cc";
  ctx.fillStyle="#ff00cc";

  /* Spikes */
  obstacles.forEach(o=>{
    let drawX=o.x-scroll;
    if(drawX<-50||drawX>canvas.width+50) return;
    o.x=o.x;
    ctx.save();
    ctx.translate(drawX,0);
    triangle(0,o.y,o.up);
    ctx.restore();

    if(collideSpike(wave.x,wave.y,wave.size,o)) reset();
  });

  ctx.shadowBlur=0;

  /* Saws */
  saws.forEach(s=>{
    let dx=s.x-scroll;
    if(dx<-100||dx>canvas.width+100) return;
    s.rot+=0.1;
    ctx.save();
    ctx.translate(dx,s.y);
    ctx.rotate(s.rot);
    ctx.strokeStyle="#ff00cc";
    ctx.beginPath();
    ctx.arc(0,0,s.r,0,Math.PI*2);
    ctx.stroke();
    ctx.restore();

    let dist=Math.hypot(wave.x-dx,wave.y-s.y);
    if(dist<s.r) reset();
  });

  /* Fake dual */
  ctx.fillStyle="rgba(255,0,200,0.3)";
  ctx.fillRect(wave.x,canvas.height-wave.y,wave.size,wave.size);

  /* Wave */
  ctx.fillStyle="#ffffff";
  ctx.shadowBlur=15;
  ctx.shadowColor="#ff00cc";
  ctx.fillRect(wave.x,wave.y,wave.size,wave.size);
  ctx.shadowBlur=0;

  /* Progress */
  let percent=Math.min(scroll/7000*100,100);
  document.getElementById("progress").style.width=percent+"%";

  /* End burst */
  if(percent>=100){
    ctx.fillStyle="white";
    ctx.font="60px Arial";
    ctx.fillText("COMPLETE",canvas.width/2-150,canvas.height/2);
  }
}

requestAnimationFrame(loop);
