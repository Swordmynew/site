'use strict';
const cover=document.getElementById('cover');
const opening=document.getElementById('opening');
let inView=!cover;
const title=document.querySelector('#intro'),about=document.querySelector('#about');
const promptText=document.querySelector('#scroll'),track=document.querySelector('#track');
const orbitBar=document.querySelector('.orbit-bottom');
function coverLabels(t){
  const p=clamp((t-10.28)/3.67);
  const leave=smooth((p-.09)/.4);
  const enter=smooth((p-.39)/.34);
  opening.style.opacity=1-leave;
  opening.style.transform='translateY('+(-leave*12)+'%) scale('+(1-.14*leave)+')';
  about.style.opacity=enter;
  about.style.transform='translateY('+((1-enter)*32)+'px)';
  const far=p>=.445;
  if(opening.inert!==far){
    opening.inert=far;
    about.inert=!far;
    promptText.lastElementChild.textContent=far?'浏览学习路线':'向下探索';
  }
}
function labels(t){
  if(cover)return coverLabels(t);
  const phase=smooth((t-11.34)/.61);
  const foreground=opening || title;
  foreground.style.opacity=1-smooth((phase-.56)/.38);
  for(let i=0;i<title.children.length;i++){
    const bend=smooth((t-11.19-i*.044)/.54);
    const weight=Math.sin(PI*bend);
    const squash=.89+.08*sin(i*1.91);
    const stretch=1+weight**3*(1.1+.71*i);
    const slide=-bend*(14+i*7);
    title.children[i].style.transform=
      'translate('+slide+'%,'+(-weight*11)+'%) skewX('+(-weight*weight*64)+'deg) scale('+stretch+','+(1-weight*weight*squash)+')';
    title.children[i].style.opacity=1-smooth((bend-.61)/.36);
  }
  promptText.style.opacity=1-smooth((t-10.3)/.53);
  about.style.opacity=smooth((t-11.31)/.44);
  const paragraphs=about.children;
  for(let i=0;i<paragraphs.length;i++){
    const shift=1-smooth((t-11.33-i*.033)/.56);
    paragraphs[i].style.transform='translateX('+((i?1:-1)*shift*9)+'%) skewX('+(-shift*19)+'deg)';
  }
}

// In free exploration the wheel controls the dolly, while the swarm remains
// autonomous. Replay uses the observed shot timing, with live input enabled.
const motion=document.querySelector('#motion'),replay=document.querySelector('#replay');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let replaying=false;
let camera=timed?elapsed:0;
let destination=camera;
let pointer=null;
let pending=true;
let frame;
function updateMotion(){
  if(cover){
    motion.setAttribute('aria-pressed', String(stopped));
    motion.title=stopped?'播放动画':'暂停动画';
    motion.setAttribute('aria-label',motion.title);
    replay.title=replaying?'退出回放':'回放完整场景';
    replay.setAttribute('aria-label',replay.title);
    return;
  }
  motion.textContent=stopped?'▶':'−';
  motion.setAttribute('aria-label',stopped?'播放':'暂停');
  replay.textContent=replaying?'EXPLORE  •':'REPLAY  •';
}
function frameAt(t,shot,pt,dt){
  flowStep(pt,dt);
  render(t,shot);
  labels(shot);
  track.style.top=(40+smooth((shot-10.28)/3.67)*8)+'%';
}
function tick(now){
  if(!inView)return;
  const dt=Math.min(.1,(now-last)/1000);
  last=now;
  if(!stopped)elapsed+=dt;
  if(replaying){
    camera=Math.min(25.58,elapsed);
    if(camera>=25.58) {
      replaying=false;
      destination=25.58;
      updateMotion();
    }
  }else if(!stopped || pending){
    const lag=destination-camera;
    camera=stopped?destination:camera+lag*(1-Math.exp(-dt*(7+Math.abs(lag)*4)));
  }
  if(!stopped || pending)frameAt(elapsed,camera,pointer,dt);
  pending=false;
  frame=requestAnimationFrame(tick);
}
function scrub(p){
  if(replaying){
    replaying=false;
    updateMotion();
  }
  destination=10.28+clamp(p)*3.67;
  pending=true;
}
canvas.onpointermove=e=>{
  if(stopped)return;
  const pt=[e.clientX/innerWidth,1-e.clientY/innerHeight];
  if(!pointer)prev=pt;
  pointer=pt;
};
canvas.onpointerleave=canvas.onpointercancel=()=>{pointer=null};
motion.onclick=()=>{
  stopped=!stopped;
  updateMotion();
};
replay.onclick=()=>{
  if(replaying){
    destination=camera;
    replaying=false;
  }else{
    elapsed=0;
    camera=0;
    replaying=true;
    pointer=null;
    stopped=false;
    clearTrail();
    window.scrollTo({top:0,behavior:'instant'});
  }
  updateMotion();
};
reduce.onchange=()=>{
  stopped=reduce.matches;
  updateMotion();
};
window.addEventListener('scroll',()=>{
  if(cover && cover.hidden)return;
  if(!replaying || scrollY>1) scrub(scrollPosition());
},{passive:true});
window.addEventListener('keydown',e=>{
  if(!inView || e.target.closest('input,textarea,select,[contenteditable]'))return;
  if(e.code==='Space' && !e.target.closest('button,a,summary')){
    e.preventDefault();
    motion.click();
  }
});
function scrollPosition(){
  if(!cover)return scrollY/innerHeight;
  const p=scrollY/canvas.clientHeight;
  const fade=smooth((p-1)/.19);
  orbitBar.style.opacity=1-fade;
  orbitBar.inert=fade>.9;
  return p;
}
let viewWidth,viewHeight;
function layout(){
  if(!cover) document.body.style.height='200vh';
  if(cover && cover.hidden)return;
  viewWidth=canvas.clientWidth;
  viewHeight=canvas.clientHeight;
  resize();
  render(elapsed,camera);
  labels(camera);
}
window.addEventListener('resize',layout);
layout();
updateMotion();
if(cover){
  // The same canvas survives course navigation. Only draw while it is on screen.
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    cancelAnimationFrame(frame);
    if(inView){
      if(canvas.clientWidth!==viewWidth || canvas.clientHeight!==viewHeight) layout();
      if(!replaying)scrub(scrollPosition());
      camera=destination;
      last=performance.now();
      frame=requestAnimationFrame(tick);
    }else{
      replaying=false;
      pointer=null;
    }
  }).observe(cover);
}else requestAnimationFrame(tick);
