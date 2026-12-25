'use strict';
// Periodic value noise for the rock strata, torn edges and fine mineral grain.
const noiseSize=256;
const octaves=Float32Array.from({length:noiseSize*noiseSize},()=>rand());
function noise(x,y) {
  const i=Math.floor(x), j=Math.floor(y);
  const u=smooth(x-i),v=smooth(y-j);
  const a=(j&255)*256, b=((j+1)&255)*256;
  const l=i&255,r=(i+1)&255;
  return ((1-u)*octaves[a+l]+u*octaves[a+r])*(1-v)+((1-u)*octaves[b+l]+u*octaves[b+r])*v;
}
const strata=gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D,strata);
gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,Uint8Array.from(octaves,x=>x*255));
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
gl.generateMipmap(gl.TEXTURE_2D);

function altitude(x,z){
  const wall=Math.abs(x)+.28*sin(1.6*z+x)+.8*sin(.6*z)-4.8+.21*z;
  const side=x>0?.91:.78;
  let ridge=0,amp=.64;
  for(let i=0,f=.37;i<7;i++,f*=2.09){
    ridge+=amp*(1-Math.abs(2*noise((x+.43*z)*f,z*f*.77)-1));
    amp*=.51;
  }
  const ridgeLine=Math.min(5,Math.max(0,wall))*(.21+.41*ridge)*side;
  const peak=(x>0?1.1:1.)*Math.exp(-((z+5)**2)/18)*smooth(wall*.48);
  const ridgeNoise=smooth((wall+1.6)*.48)*(.24*noise(x*.7,z*.42)+.26*ridge);
  const spur=smooth((wall+1.65)*.77)*Math.exp(-((z+.68)**2)/1.87)*(.18+ridge*.62);
  const bankRise=smooth((wall+1.46)*.67)*Math.exp(-((z+2.78)**2)/4.8)*(.22+ridge*.31);
  const upper=x>0 ? smooth((x-6.8)*.16)*smooth((-z-3.5)/4.5)*4.5 : 0;
  const shelf=x<0 ? smooth((wall+1.05)*.96)*Math.exp(-((z+3.82)**2)/2.8)*(.61+.32*ridge) : 0;
  return shelf+upper+bankRise+ridgeNoise+spur+(ridgeLine+peak)*smooth((z+19)/12)*(.79+.26*noise(x*.39,z*.42))*(.65+.35*smooth((-z-1)/4))+.13*ridge*smooth(Math.abs(x)/5)+.016*noise(x*4,z*4);
}
const ground=[];
const nx=416,nz=300;
const points=[];
for(let j=0;j<=nz;j++){
  const z=5.9-33*(j/nz)**1.28;
  for(let i=0;i<=nx;i++){
    const x=19*(2*i/nx-1);
    points.push([x,altitude(x,z),z]);
  }
}
for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const a=j*(nx+1)+i,b=a+nx+1;
  ground.push(...points[a],...points[a+1],...points[b],...points[b],...points[a+1],...points[b+1]);
}
const terrain=mesh(ground,[3]);
ground.length=points.length=0;
const noiseGLSL=`
uniform sampler2D source;
float noise(vec2 uv){return texture(source,uv/256.).r;}
float rock(vec2 p) {
  return noise(p)*.51+noise(p*2.1)*.26+noise(p*4.5)*.15+noise(p*9.)*.08;
}`;
const groundShader=program(cameraGLSL+`
layout(location=0) in vec3 pos;
out vec3 world;
void main(){world=pos;gl_Position=project(pos);}`,cameraGLSL+noiseGLSL+`
in vec3 world;
uniform float height;
out vec4 color;
void main(){
  vec3 p=world;
  vec3 normal=normalize(cross(dFdx(p),dFdy(p)));
  float bank=smoothstep(2.9,5.9,abs(p.x)-p.z*.26+rock(p.xz*1.6));
  bank*=smoothstep(-.03,.57,p.y+rock(p.xz*1.4)*.25);
  vec2 coords=vec2(p.x+p.z*.62,p.z-p.y*.9);
  vec2 q=vec2(p.x*.64+p.y+p.z*.42,p.z-p.y*.4)*vec2(12.,2.4)+rock(coords*.91)*4.;
  float mineral=rock(q)*.64+rock(q*6.)*.36;
  vec3 normalMap=normalize(normal+bank*vec3(rock(q*3.)-.5,rock(q*6.+2.)-.5,rock(q.yx)-.5)*2.1);
  vec3 toLight=vec3(0.,5.,0.)-p;
  vec3 L=normalize(toLight);
  vec3 V=normalize(eye-p);
  float distance2=dot(toLight,toLight);
  float diffuse=max(0.,dot(normalMap,L));
  float specular=pow(max(0.,dot(normalMap,normalize(L+V))),15.);
  float pool=exp(-dot(p.xz,p.xz)*.036);
  float sand=rock(p.xz*3.)*.24+.94;
  float grit=noise(p.xz*26.+.8*noise(p.xz*6.));
  sand*=1.-smoothstep(.93,.99,grit)*.53;
  float shade=1.-exp(-max(0.,length(p.xz-vec2(.074,-.04))-.08)*6.);
  float shadow=1.-.52*exp(-dot(p.xz*vec2(2.3,4.2),p.xz*vec2(2.3,4.2)));
  float floorLight=(.103+(.602+beam*.18)*pool+.047*diffuse)*sand*shadow*mix(.55,1.,shade);
  float mountain=(.074+(diffuse*.32+specular*.49)*min(1.,44./distance2))*pow(mineral*1.77,2.3);
  mountain*=.55+.45*noise(p.xz*.7);
  mountain*=mix(1.,.62,smoothstep(2.,5.,p.x));
  float rim=smoothstep(.6,1.4,p.y)*max(0.,normalMap.y);
  mountain+=rim*(.04+.19*pow(mineral*1.8,3.));
  float value=mix(floorLight,mountain,bank);
  float fog=smoothstep(4.,12.,-p.z);
  float cloud=rock(p.xz*vec2(.84,1.1)+vec2(time*.21,0.));
  value+=smoothstep(-1.,7.,-p.z)*.29*cloud;
  value+=.048*smoothstep(-.88,.1,p.z)*smoothstep(.28,.73,cloud)*exp(-abs(p.x)*.42);
  value+=.068*exp(-abs(p.z+.27)*.98)*smoothstep(1.,2.5,abs(p.x))*(1.-bank);
  value+=.245*smoothstep(.62,.75,mineral)*smoothstep(.36,.72,bank);
  value*=1.-smoothstep(.6,1.,bank)*.34;
  value*=.94+.06*smoothstep(-2.,2.,p.z);
  value*=1.-smoothstep(.92,2.7,p.z)*.49;
  value*=1.-.17*smoothstep(1.6,3.2,p.z);
  value*=1.-.45*smoothstep(3.,7.,abs(p.x))*(1.-bank);
  value+=.04*(1.-bank)*smoothstep(1.,2.,abs(p.x))*step(.33,rock(p.xz*11.));
  float rubble=rock(p.xz*1.7)-.5;
  value*=1.-smoothstep(.04,.29,rubble)*smoothstep(.012,.055,abs(p.y))*.77;
  vec3 rgb=mix(vec3(.89,.95,.97)*value,vec3(.053,.061,.078),fog);
  float nearView=smoothstep(.0,.216,reveal);
  vec3 night;
  float extinction=smoothstep(13.5,27.,length(p-eye));
  vec2 v=(gl_FragCoord.xy/vec2(aspect*height,height)-vec2(.5,.57))*vec2(aspect,1.);
  night=vec3(.019,.021,.034)+vec3(.038,.043,.047)*exp(-dot(v,v)*4.);
  extinction=max(extinction,smoothstep(7.,14.,-p.z));
  extinction=max(extinction,.8*smoothstep(1.9,3.7,p.y)*(1.-smoothstep(5.,9.,abs(p.x))));
  // Mist follows the bottom of the ravine. Sample along the eye ray so
  // the same low clouds drift in front of both the ground and distant ridges.
  float vapour=0.;
  if(p.y<1.4){
    for(int i=0;i<7;i++){
      vec3 v=mix(p,eye,float(i)*.055);
      float density=rock(v.xz*.71+vec2(time*.23,v.y*1.7));
      vapour+=smoothstep(.28,.78,density)*exp(-5.*(v.y-.44)*(v.y-.44));
    }
  }
  float dust=smoothstep(.9,4.,-p.z)*min(.6,vapour*.18);
  rgb=mix(rgb,vec3(.39,.42,.45),dust);
  float slope=clamp(.35+mineral*.91,.2,1.);
  rgb+=vec3(.042,.051,.057)*slope*smoothstep(1.,3.,p.y);
  rgb*=mix(1.,.68,smoothstep(2.2,4.4,p.z)*smoothstep(2.,5.,abs(p.x)));
  color=vec4(mix(mix(night,rgb,nearView),night,extinction),1.);
}`);

// Revolved suit sections. Rings store elevation, lateral and fore-aft radii,
// then offsets. The small change of stance is driven in the vertex shader.
const suit=[];
function part(type,baseX,baseZ,rings,side=0){
  const ring=(i,j)=>{
    const [y,r,depth=r,ox=0,oz=0]=rings[i];
    const theta=j*PI/10;
    return [baseX+ox+r*cos(theta),y,baseZ+oz+depth*sin(theta),type,side];
  };
  for(let i=1;i<rings.length;i++)for(let j=0;j<20;j++){
    const a=ring(i-1,j),b=ring(i,j),c=ring(i-1,j+1),e=ring(i,j+1);
    suit.push(...a,...b,...c,...c,...b,...e);
  }
}
function ellipsoid(mat,x,y,z,rx,ry,rz){
  const rings=[];
  for(let i=-7;i<=7;i++){
    const a=i*PI/14;
    rings.push([y+ry*sin(a),rx*cos(a),rz*cos(a)]);
  }
  part(mat,x,z,rings);
}
for(const s of [-1,1]){
  const foot=.137*s;
  part(1,foot,0,[[.009,0],[.01,.062,.107,0,-.021],[.062,.062,.103,0,-.019],[.109,.051,.058],[.114,0]],s);
  part(0,foot,0,[[.074,.051],[.103,.066],[.16,.06],[.21,.076],[.302,.071],[.348,.058],[.36,.072],
    [.386,.077],[.4,.065],[.427,.082],[.51,.088,.085,-s*.012],[.61,.091,.089,-s*.044],[.66,.065,.073,-s*.05]],s);
  part(2,foot,0,[[.096,.068],[.13,.067]],s);
  const arm=.185*s;
  part(0,arm,0,[[.539,.04,.04,s*.05],[.585,.048,.048,s*.05],[.692,.057,.061,s*.044],
    [.715,.052,.05,s*.043],[.78,.067,.065,s*.029],[.88,.064,.066,0],[.937,.051],[.95,0]],s);
  part(1,arm,0,[[.59,.052,.05,s*.05],[.657,.057,.055,s*.044]],s);
  ellipsoid(2,.236*s,.497,0,.042,.073,.042);
  ellipsoid(1,.211*s,.523,-.03,.021,.05,.019);
  ellipsoid(2,.118*s,1.118,0,.029,.058,.049);
  part(1,0,.116,[[.573,.015,.017,s*.044],[.657,.018,.02,s*.087],[.814,.02,.026,s*.134],[.939,.02,.029,s*.131]]);
}
part(0,0,0,[[.527,.085,.09],[.62,.158,.108],[.67,.151,.118],[.714,.131,.105],[.787,.143,.12],[.922,.168,.111],[.973,.125,.1],[.995,0]]);
part(1,0,0,[[.65,.151,.122],[.691,.152,.128],[.705,.13,.104]]);
part(1,0,0,[[.965,.13,.112],[1.006,.125,.112],[1.02,.09,.08]]);
part(1,0,.124,[[.646,.091,.044],[.71,.122,.068],[.94,.119,.068],[.973,.099,.035],[.975,0]]);
part(0,0,.149,[[.7,0],[.754,.093,.055],[.93,.099,.05],[.938,0]]);
ellipsoid(0,0,1.123,0,.128,.139,.137);
ellipsoid(3,0,1.116,-.049,.125,.112,.113);
const astronaut=mesh(suit,[3,1,1]);
const suitShader=program(cameraGLSL+`
layout(location=0) in vec3 pos;
layout(location=1) in float type;
layout(location=2) in float side;
out vec3 local;
flat out float material;
void main(){
  vec3 p=pos;
  float stride=smoothstep(11.7,13.5,time);
  p.x+=.015*sin(time*1.8)*smoothstep(.45,1.,p.y);
  p.z+=side*(1.-smoothstep(.0,.62,p.y))*(.116-.095*stride);
  p.xz=mat2(.985,-.17,.17,.985)*p.xz;
  local=p;
  material=type;
  gl_Position=project(p*.954+vec3(0.,.012,0.));
}`,cameraGLSL+`
in vec3 local;
flat in float material;
out vec4 color;
void main(){
  vec3 n=normalize(cross(dFdx(local),dFdy(local)));
  float l=.31+.55*max(0.,dot(n,normalize(vec3(-.28,1.,.17))))+.29*local.y;
  l+=.044*sin(128.*local.y+5.*sin(40.*local.x+local.z*52.));
  if(material==1.) l*=.29;
  if(material==2.) l*=.56;
  if(material==3.) l=.12+.45*pow(abs(n.y),3.);
  l+=.34*smoothstep(1.06,1.17,local.y);
  if(local.y>.7)l+=.19*pow(1.-abs(n.z),2.);
  if(local.y>1.15)l+=.42;
  color=vec4(vec3(.93,.975,1.)*min(l,1.04),1.);
}`);

// Broken basalt chips, with a common faceted hull and distinct spin axes.
const fragments=[];
for(let i=0;i<3200;i++){
  const floating=i<122;
  const x=floating?(rand()-.5)*13:gaussian()*4;
  const z=floating?(rand()-.5)*9:rand()*11-7;
  const y=floating?.8+rand()*6:altitude(x,z);
  const size=floating ? .009+.045*rand()**3 : .002+.014*rand()**5;
  fragments.push(x,y,z,size,rand()*PI*2,Number(floating));
}
const chips=mesh(fragments,[3,3]);
const rubbleShader=program(cameraGLSL+`
layout(location=0) in vec3 pos;
layout(location=1) in vec3 data;
uniform float height;
out float tone,tilt,focus;
void main(){
  vec3 p=pos;
  tilt=data.y+time*data.z*.78;
  p+=data.z*vec3(.36*sin(tilt),.33*cos(tilt*1.1),.52*cos(tilt*.5));
  vec4 clip=project(p);
  gl_Position=clip;
  float s=2.09*height*data.x/clip.w;
  gl_PointSize=clamp(s*1.5,1.,82.);
  focus=smoothstep(16.,60.,s);
  tone=mix(.42,.88+.25*sin(tilt*3.),data.z)*smoothstep(.06,.82,reveal);
}`,`
in float tone,tilt,focus;
out vec4 color;
void main(){
  vec2 q=gl_PointCoord*2.-1.;
  vec2 p=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*q;
  float r=max(abs(p.y)*1.45,max(abs(p.x+p.y*.48),abs(p.x-p.y*.74)));
  if(r>.88)discard;
  float lit=.14+.8*step(.09,p.x-p.y*.73)+.18*step(.4,p.x+p.y);
  color=vec4(vec3(.88,.94,.98)*tone*lit,(1.-smoothstep(.78-focus*.48,.9,r))*.91);
}`);
function drawWorld(){
  groundShader({source:strata});
  terrain();
  suitShader();
  astronaut();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  rubbleShader();
  chips(gl.POINTS);
  gl.disable(gl.BLEND);
}
