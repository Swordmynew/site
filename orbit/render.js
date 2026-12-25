'use strict';
const canvas = document.querySelector('canvas');
const gl = canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true});
if (!gl) {
  document.querySelector('#error').hidden = false;
  throw new Error('WebGL 2 required');
}
const {sin,cos,PI}=Math;
const options=new URLSearchParams(location.search);
const timed=options.has('t');
let elapsed=Number(options.get('t')) || 0;
let stopped=timed || matchMedia('(prefers-reduced-motion: reduce)').matches;
let last=0;
let view;
let width,height;
function program(vertex,fragment) {
  const p=gl.createProgram();
  for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+src);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(p,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const locations=new Map();
  return values=>{
    gl.useProgram(p);
    for(const [name,value] of Object.entries({...view,...values})){
      if(!locations.has(name)) locations.set(name,gl.getUniformLocation(p,name));
      const loc=locations.get(name);
      if(loc===null) continue;
      if(typeof value==='number') gl.uniform1f(loc,value);
      else if(value instanceof WebGLTexture){
        const slot=name==='source'?0:name==='trail'?2:1;
        gl.activeTexture(gl.TEXTURE0+slot);
        gl.bindTexture(gl.TEXTURE_2D,value);
        gl.uniform1i(loc,slot);
      }else if(value.length===2) gl.uniform2fv(loc,value);
      else gl.uniform3fv(loc,value);
    }
  };
}
function mesh(data,sizes) {
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
  const stride=sizes.reduce((a,b)=>a+b);
  const count=data.length/stride;
  let offset=0;
  sizes.forEach((size,i)=>{
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,size,gl.FLOAT,false,4*stride,4*offset);
    offset+=size;
  });
  return (mode=gl.TRIANGLES)=>{
    gl.bindVertexArray(vao);
    gl.drawArrays(mode,0,count);
  };
}
const screenVertex=`
out vec2 uv;
void main(){
  uv=vec2(gl_VertexID==1?2.:0., gl_VertexID==2?2.:0.);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
function screen(shader) {
  const use=program(screenVertex,`in vec2 uv; out vec4 color;\n`+shader);
  return uniforms=>{
    gl.bindVertexArray(null);
    use(uniforms);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}
const sky=screen(cameraGLSL+`
void main(){
  vec2 v=vec2((uv.x-.5)*aspect,uv.y-.57);
  float haze=exp(-dot(v,v)*4.);
  color=vec4(vec3(.019,.021,.034)+vec3(.038,.043,.047)*haze,1.);
}`);

// The same moving curve drives the rock centres and the embedded light sources.
const currentGLSL=cameraGLSL+`
uniform vec3 knots[9];
vec3 spine(float t){
  float u=clamp(t,0.,.99999)*8.;
  int i=int(u);
  vec3 a=knots[max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[min(8,i+2)];
  u=fract(u);
  return b+.5*u*(c-a+u*(2.*a-5.*b+4.*c-d+u*(3.*(b-c)+d-a)));
}

// A travelling curl field lets nearby grains share a current. Different
// wavelengths split the outer strands without introducing frame-to-frame noise.
vec3 eddies(vec3 p,float t){
  vec3 a=p*5.4+vec3(1.43,-1.17,1.63)*t;
  vec3 b=p.zxy*11.7+vec3(-2.18,1.66,-1.28)*t;
  return vec3(sin(a.y)+cos(a.z),sin(a.z)+cos(a.x),sin(a.x)+cos(a.y))*.068
       + vec3(sin(b.x)-cos(b.z),sin(b.y)-cos(b.x),sin(b.z)-cos(b.y))*.034;
}
vec3 stream(vec4 data,vec3 jitter){
  // Let neighbouring strands overtake and fall behind one another.
  float seed=data.y+data.x*11.;
  float pulse=.5+.5*sin(2.48*time+seed+sin(time*.83+seed*.41));
  float surge=smoothstep(.42,1.,pulse);
  float slip=.043*sin(time*1.46+seed)+.022*sin(time*2.31-seed*1.73);
  // Slow counterflow along the spine keeps the tail feeding the core.
  float slipScale=1.-.52*reveal;
  float current=.082*sin(1.86*time+data.y*.65+data.x*6.3);
  float u=data.x+(slip+current)*slipScale*sin(3.14159*data.x);
  float p=u*7.3+time*1.08;
  float turn=1.7*sin(p)+u*24.+time+1.42*sin(time*1.71+seed);
  vec3 axis=normalize(spine(u+.004)-spine(u-.004)+vec3(.00001));
  vec3 n=normalize(cross(axis,vec3(.12,.74,.57))+vec3(.00001));
  vec3 b=cross(axis,n);
  float phase=data.y+turn;
  float radius=(.11+.055*sin(p*2.+data.y)+.042*cos(4.*p+2.*data.y))*(.6+.4*sin(3.14159*u));
  vec3 r=spine(u)+radius*data.z*(n*cos(phase)+b*sin(phase));
  r+=eddies(r,time)*(.71+surge*.62)*(1.-.35*reveal);
  r+=eddies(r*1.81,time*-1.27)*.41;
  r+=jitter*(.016+.05*data.z)*(1.-.31*reveal);
  float eddy=.127*sin(2.*p+data.y+time*.39);
  r+=eddy*vec3(cos(phase*2.),sin(phase*2.),sin(phase));
  // Eject only the perimeter on a surge. The core stays connected.
  float peel=surge*smoothstep(.49,1.,data.z);
  r+=peel*(.32-.15*reveal)*(n*cos(phase)+b*sin(phase)+axis*.54);
  r+=.032*sin(seed*3.4+time*3.1+jitter.z)*vec3(n.y,b.z,axis.x);
  // At the two close-up turns, lift the returning strands across the core.
  float crossflow=exp(-pow(abs(time-3.14)*1.35,2.))
                 +exp(-pow(abs(time-8.76)*1.18,2.));
  r+=crossflow*vec3(.137*sin(4.*time+r.y*6.),
                   .142*cos(3.6*time+r.x*4.),.115*sin(4.2*time+r.z*5.));
  float sweep=sin(2.14*time+4.*r.x+3.*r.z+sin(3.1*time));
  r+=vec3(.073*sweep,.085*cos(2.7*time+4.*r.z+5.*r.y),.12*sweep)*slipScale;
  r.xz=mat2(cos(.13*sin(time)),-sin(.13*sin(time)),sin(.13*sin(time)),cos(.13*sin(time)))*r.xz;
  if(data.x>.59 && data.x<.9)r.y+=.14*sin(time*1.73+data.x*19.)*sin(data.y*.8);
  float ribbon=exp(-pow(abs(time-20.93),2.))+.62*exp(-pow(abs(time-13.95),2.));
  r.x+=.125*reveal*ribbon*sin(6.28*data.x);
  r.y+=.16*reveal*ribbon*cos(5.82*data.x);
  float disperse=.5+.5*cos(2.87*time+.2);
  float open=exp(-time*time*2.);
  r.z+=open*.49*exp(-pow(abs(data.x-.19)*9.,2.));
  if(data.x>.56)r.x+=open*.33*sin((data.x-.56)*9.);
  float fork=exp(-pow(abs(time-2.33)*1.5,2.));
  r+=fork*vec3(.045,-.095,.22)*smoothstep(0.,.36,abs(data.x-.46));
  r+=vec3(jitter.xy,jitter.z*.35)*(.011+.009*disperse)*(1.-.69*reveal);
  float wide=exp(-pow((time-2.3)*(time-2.3),2.)*.19);
  r.x*=1.+wide*.1;
  // Keep the first two bends tight as the outer sheet peels away.
  r.x-=.068*open*smoothstep(.18,.74,data.x);
  r.y+=.13*wide*smoothstep(.74,1.,data.x);
  r.z+=.19*wide*(1.-smoothstep(.18,.37,data.x));
  r.x-=.23*ribbon*(1.-smoothstep(.37,.55,data.x));
  r*=1.+reveal*.53;
  float curl=.097*sin(4.7*r.x+1.2*time)+.058*cos(9.*r.y-.86*time);
  r.xy+=vec2(curl,sin(curl*13.+time)*.069)*(1.-.57*reveal);
  // Push the leading ribbon up into the beam during the wide orbit.
  float crest=exp(-pow(abs(time-18.6)*1.58,2.));
  r.y+=reveal*(.144+.33*crest);
  float fold=exp(-pow(abs(time-4.65)*1.45,2.));
  r.y+=fold*.12*(1.-smoothstep(.42,.7,data.x));
  r.y-=.16*exp(-pow(abs(time-6.98)*1.6,2.))*smoothstep(.58,.78,data.x);
  r.x+=fold*.13*(1.-smoothstep(.12,.38,data.x));
  r.x-=.17*exp(-pow(abs(time-9.63)*1.59,2.))*smoothstep(.16,.49,data.x);
  r.x+=.24*reveal*exp(-pow(abs(time-23.25)*1.54,2.));
  r.x-=.08*reveal+.061*(1.-reveal);
  return r+vec3(0.,4.54,0.);
}`;
// Point sprites are perspective impostors: intersect a rounded, chipped
// sphere per fragment and write its surface depth to the depth buffer.
const grainVertex=currentGLSL+`
layout(location=0) in vec4 attrs;
layout(location=1) in vec3 jitter;
uniform float height;
out float bright,light,defocus,salt,radius;
out vec3 incident;
void main(){
  vec3 pos=stream(attrs,jitter);
  vec4 clip=project(pos);
  gl_Position=clip;
  bright=step(.02,attrs.w);
  salt=attrs.y*139.7;
  radius=attrs.w*height*1.045/clip.w;
  // A few large foreground grains briefly cross the focus plane.
  if(attrs.w<.02)radius*=1.19-.02*reveal+.52*(1.-reveal)*smoothstep(.62,1.12,pos.z);
  radius*=1.-.145*exp(-pow(abs(time-9.63)*1.61,2.));
  if(attrs.w>=.02)radius*=1.-.11*reveal;
  defocus=(1.-reveal)*smoothstep(.33,.93,abs(pos.z-.08))*.71;
  gl_PointSize=clamp(2.*radius*(1.+defocus),1.3,110.);
  float energy=0.;
  incident=vec3(-.12,.46,.08);
  for(int i=1;i<8;i++){
    vec3 dir=knots[i]+vec3(0.,4.54,0.)-pos;
    float r=dot(dir,dir);
    float lum=.015/(.043+r);
    energy+=lum;
    incident+=dir*inversesqrt(.003+r)*lum;
  }
  float key=.7+.245*sin(8.*pos.x+time+pos.y*5.);
  float pulse=.5+.5*cos(3.79*time+pos.y*5.-pos.x*4.1);
  light=energy*key+min(beam,1.)*.53;
  light+=(.211+.109*pulse)*(1.-reveal)*key;
  // Keep the shadow side legible as the strands turn away from the key.
  light+=.057*(1.-reveal);
  light+=.105*(1.-reveal)*exp(-pow(abs(time-2.2)*.68,2.));
  light+=.085*(1.-reveal)*exp(-pow(abs(time-6.9)*.84,2.));
  light+=.28*exp(-dot(pos.xy-vec2(-.07,4.5),pos.xy-vec2(-.07,4.5))*11.);
}`;
const dots=program(grainVertex,`
uniform float time;
in float bright,light,defocus,salt,radius;
in vec3 incident;
out vec4 color;
void main(){
  vec2 q=(gl_PointCoord*2.-1.)*vec2(1.,-1.)*(1.+defocus);
  float angle=atan(q.y,q.x);
  float shape=.952+.024*sin(5.*angle+salt)+.021*cos(3.*angle-salt);
  float r=length(q)/shape;
  float edge=.12+defocus+.33/max(1.,radius);
  float alpha=1.-smoothstep(1.-edge,1.+edge,r);
  if(alpha<.02)discard;
  float z=sqrt(max(.0,1.-r*r));
  vec3 n=normalize(vec3(q,z)+.06*sin(vec3(q.yx*10.,r*7.)+salt));
  float diffuse=.46+.54*dot(n,normalize(incident));
  float l=(.064+.145*diffuse+light*(.31+.33*diffuse))*(.88+.12*cos(salt));
  vec3 ink=vec3(.91,.97,1.)*min(.82,l);
  ink=mix(ink,vec3(1.),bright*(.42+.4*sin(salt*1.17+time)));

  color=vec4(ink,alpha*(1.-defocus*.61));
  gl_FragDepth=gl_FragCoord.z-.000128*radius*z*gl_FragCoord.w;
}`);

// Additive scattering around the light-bearing grains and in the distant mist.
const glow=program(currentGLSL+`
uniform float height;
out float amount;
void main(){
  int i=gl_VertexID;
  vec3 pos=stream(vec4(.09+.051*float(i),float(i)*2.4,.75,.03),vec3(0));
  vec4 clip=project(pos);
  gl_Position=clip;
  gl_PointSize=height*(.54+.34*reveal)/clip.w;
  amount=(.33+.25*sin(time*3.+float(i)*4.))*(1.-.33*reveal);
}`,`
in float amount;out vec4 color;
void main(){
  vec2 q=gl_PointCoord*2.-1.;
  float a=max(0.,1.-length(q));
  color=vec4(vec3(.84,.975,1.)*amount*(.38*pow(a,3.)+.38*pow(a,12.)),1.);
}`);

// Fast foreground flakes: project both shutter endpoints to get the direction
// and amount of motion blur, rather than smearing the whole cloud equally.
const nearShader=program(cameraGLSL+`
uniform float height;
out vec2 axis;
out float elongation, intensity;
vec3 orbit(float id, float t){
  float a=id*.392+t*(.68+.24*sin(id));
  float ring=.52+.43*sin(id*8.5+t*.43);
  return vec3(cos(a)*ring,4.51+sin(a*1.76+id)*ring,.8+sin(a*2.2+id)*.62);
}
void main(){
  float id=float(gl_VertexID);
  vec3 p=orbit(id,time);
  vec4 a=project(p), b=project(orbit(id,time-.037));
  vec2 motion=(a.xy/a.w-b.xy/b.w)*vec2(aspect,1.);
  float speed=length(motion);
  axis=motion/max(.0001,speed);
  elongation=1.+min(3.,speed*13.);
  intensity=(.12+.099*sin(id*1.76))*(1.-reveal);
  gl_PointSize=clamp(height*.029*elongation/a.w,1.,134.);
  gl_Position=a;
}`,`
in vec2 axis;
in float elongation,intensity;
out vec4 color;
void main(){
  vec2 q=(gl_PointCoord-.5)*vec2(2.,-2.);
  float s=dot(q,axis);
  float h=dot(q,vec2(-axis.y,axis.x))*elongation;
  float d=s*s+h*h;
  if(d>1.)discard;
  color=vec4(vec3(.59,.68,.72),intensity*pow(1.-d,2.));
}`);
let seed=356;
function rand(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
}
function gaussian(){
  return Math.sqrt(-2*Math.log(1-rand()))*cos(2*PI*rand());
}
const particles=[];
for(let i=0;i<18500;i++){
  const u=.02+.96*((i*.61803398875)%1);
  const strand=(i%17)*2*PI/17;
  const scatter=rand()**4;
  const jitter=.22+scatter*3.1+(i%12===0?5:0);
  const size=.0021+rand()**2*.0113;
  particles.push(u,strand+gaussian()*.14,.4+.59*rand(),size,
    gaussian()*jitter,gaussian()*jitter,gaussian()*jitter);
}
for(let i=0;i<16;i++) particles.push(.09+.051*i,i*2.4,.75,.0205+rand()*.011,0,0,0);
const drawCloud=mesh(particles,[4,3]);

// Render linear depth-tested geometry to a colour attachment before bloom.
function target(depth=false){
  const fbo=gl.createFramebuffer(), tex=gl.createTexture();
  const rb=depth?gl.createRenderbuffer():null;
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  if(rb){
    gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
  }
  return {
    tex,
    bind(){gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)},
    resize(w,h){
      this.bind();
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      if(rb){
        gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
        gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
      }
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer incomplete');
    }
  };
}
const main=target(true), haze=target(), tmp=target();
const scatter=screen(`
uniform sampler2D source;
uniform vec2 axis;
uniform float threshold;
void main(){
  vec3 sum=vec3(0.);
  for(int i=-6;i<=6;i++){
    float x=float(i);
    vec3 tap=texture(source,uv+x*axis).rgb;
    sum+=max(vec3(0.),tap-threshold)*exp(-x*x*.085);
  }
  color=vec4(sum*.166,1.);
}`);

// Ping-pong an advected screen-space velocity field. Both the geometry and
// the scattered light are refracted, including in the valley after the dolly.
let field=target(), scratch=target();
const transport=screen(`
uniform sampler2D source;
uniform float dt, aspect, power;
uniform vec2 start,end;
void main(){
  vec2 ratio=vec2(aspect,1.);
  vec3 old=texture(source,uv).xyz;
  vec2 displacement=old.xy*2.-1.;
  vec2 back=uv-displacement*dt*.32/ratio;
  vec3 prev=texture(source,back).xyz;
  vec2 velocity=(prev.xy*2.-1.)*exp(-dt*2.85);
  float ink=prev.z*exp(-dt*1.43);
  vec2 dir=(end-start)*ratio;
  float size=max(.00001,length(dir));
  vec2 axis=dir/size;
  vec2 ortho=vec2(-axis.y,axis.x);
  vec2 delta=(uv-start)*ratio;
  float along=clamp(dot(delta,axis),0.,size);
  vec2 near=delta-axis*along;
  float radius=.014+.006*power;
  float f=dot(near,ortho)/radius;
  float strength=exp(-dot(near,near)/(radius*radius))*power;
  vec2 impulse=axis*(1.-3.*f*f)+ortho*.53*f;
  velocity=mix(velocity,impulse,min(.79,strength));
  ink=max(ink,strength);
  color=vec4(.5+.5*velocity,ink,1.);
}`);
let prev=[0,0],tip=[0,0],wake=0;
function flowStep(next,delta) {
  if(next) tip=next;
  const length=Math.hypot((tip[0]-prev[0])*width/height,tip[1]-prev[1]);
  const force=Math.min(1,length*13);
  wake=force>0?1:Math.max(0,wake-delta*.8);
  if(wake>0){
    scratch.bind();
    gl.viewport(0,0,Math.ceil(width/3),Math.ceil(height/3));
    transport({source:field.tex,start:prev,end:tip,dt:delta,power:force,aspect:width/height});
    [field,scratch]=[scratch,field];
  }
  prev=tip;
}
function clearTrail(){
  wake=0;
  for(const f of [field,scratch]){
    f.resize(Math.ceil(width/3),Math.ceil(height/3));
    gl.clearColor(.5,.5,0,1);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
}

const composite=screen(cameraGLSL+`
uniform sampler2D source, halo, trail;
uniform float wakeStrength;
void main(){
  vec3 flow=texture(trail,uv).xyz;
  float amount=flow.z*wakeStrength;
  vec2 push=(flow.xy*2.-1.)*vec2(1./aspect,1.)*amount;
  vec2 warped=uv-.073*push;
  warped.y+=.011*amount*sin(36.*uv.x+time*2.3);
  vec3 base=texture(source,warped).rgb;
  if(amount>.01){
    for(int i=1;i<6;i++) base+=texture(source,warped+push*(.014*float(i))).rgb;
    base/=6.;
    base*=1.-.96*amount*(1.-smoothstep(.05,.55,base.g));
    base+=.045*amount*smoothstep(.56,.76,amount);
  }
  vec3 glow=texture(halo,warped).rgb*(1.-.59*amount);
  float highlight=max(0.,base.g-.72);
  base+=vec3(.85,.9,1.)*min(highlight,.28)*.13;
  vec2 p=(uv-vec2(.5,.66))*vec2(aspect,1.);
  float mist=exp(-dot(p,p)*5.);
  float fog=exp(-65.*p.x*p.x-3.*p.y*p.y)*reveal*.043;
  float shaft=exp(-p.x*p.x*34.)*pow(uv.y,3.);
  vec3 light=vec3(.86,.945,1.)*(mist*(.031+.017*beam)+shaft*.29*beam);
  float haze=exp(-p.x*p.x*31.-(p.y-.055)*(p.y-.055)*22.);
  light+=vec3(.86,.945,1.)*haze*beam*.14;
  float core=exp(-p.x*p.x*44.-(p.y-.047)*(p.y-.047)*62.);
  light+=vec3(.87,.966,1.)*.13*core*reveal;
  float groundFog=exp(-6.*p.x*p.x-137.*(p.y+.185)*(p.y+.185));
  light+=vec3(.89,.961,1.)*groundFog*.066*reveal;
  light+=vec3(.019,.023,.026)*max(.0,beam-.88)*3.;
  light+=vec3(.87,.95,1.)*exp(-p.x*p.x*21.-(p.y+.19)*(p.y+.19)*140.)*beam*.07;
  float vignette=smoothstep(.46,1.05,length(p));
  // Low-energy dust and very bright cores scatter over different distances.
  vec3 lit=base+glow*(.48+reveal*.93)+light+vec3(.9,.965,1.)*fog;
  lit+=vec3(.025,.029,.033)*smoothstep(.95,1.28,beam);
  lit+=vec3(.006,.009,.011)*(1.-reveal)*mist;
  lit*=1.-.206*reveal*exp(-dot(vec2(p.x,p.y+.565),vec2(p.x,p.y+.565))*22.);
  // Roll off bright cores before converting to the display buffer.
  vec3 high=max(vec3(0.),lit-.74);
  lit=min(lit,vec3(.74))+.26*(1.-exp(-high*4.8));
  color=vec4(lit*(1.-.26*vignette),1.);
}`);
function finish(){
  const w=Math.ceil(width/4),h=Math.ceil(height/4);
  gl.viewport(0,0,w,h);
  tmp.bind();
  scatter({source:main.tex,axis:[1/w,0],threshold:.14+.74*view.reveal});
  haze.bind();
  scatter({source:tmp.tex,axis:[0,1/h],threshold:0});
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.viewport(0,0,width,height);
  composite({source:main.tex,halo:haze.tex,trail:field.tex,wakeStrength:smooth(wake*3)});
}
const particleSpeed=.7;
function render(t,cameraTime=t){
  main.bind();
  const particleTime=t*particleSpeed;
  view={...sceneTime(cameraTime,particleTime),time:t,height,aspect:width/height};
  gl.viewport(0,0,width,height);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);
  sky();
  gl.enable(gl.DEPTH_TEST);
  if(view.reveal>.001) drawWorld();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  dots({time:particleTime});
  drawCloud(gl.POINTS);
  gl.disable(gl.DEPTH_TEST);
  if(view.reveal<.98){
    nearShader({time:particleTime});
    gl.drawArrays(gl.POINTS,0,172);
  }
  gl.blendFunc(gl.ONE,gl.ONE);
  glow({time:particleTime});
  gl.drawArrays(gl.POINTS,0,16);
  gl.disable(gl.BLEND);
  finish();
}
function resize(){
  const ratio=Math.min(2,devicePixelRatio,1920/innerWidth,1440/innerHeight);
  width=canvas.width=Math.round(innerWidth*ratio);
  height=canvas.height=Math.round(innerHeight*ratio);
  clearTrail();
  main.resize(width,height);
  tmp.resize(Math.ceil(width/4),Math.ceil(height/4));
  haze.resize(Math.ceil(width/4),Math.ceil(height/4));

}

