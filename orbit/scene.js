'use strict';

// Guide curves in world space. Keys describe the observed changes of
// silhouette, with Catmull-Rom interpolation between the observation times.
const poses = [
  [0, [-.88,1,.34, -.98,.24,.32, -.56,-.39,.1, -.1,-.04,.08, .08,.28,.28, .38,.2,.42, .15,-.09,-.12, -.13,-.48,-.4, .58,-.43,-.3]],
  [1.08, [-1.1,.5,.38, -.61,.35,.5, -.33,-.12,.26, -.08,.02,.16, .16,.54,.12, .46,.22,.04, .48,-.06,.23, .02,-.41,-.14, -.73,-.81,-.2]],
  [2.33, [-1.31,-.74,.48, -.83,-.24,.37, -.28,.04,.16, .09,.51,.23, .03,.85,.02, -.08,.07,-.22, .36,-.13,.15, .73,.12,.25, 1.45,.63,-.05]],
  [3.58, [-.7,-.76,-.35, -.24,-.42,-.09, .2,.26,.16, .16,.66,.26, -.1,.2,.22, .02,-.22,-.24, .36,-.25,-.15, .45,.18,.21, .74,.56,.42]],
  [4.65, [-.46,-.61,-.25, -.13,-.44,.14, -.43,-.05,.25, -.13,.28,.09, .26,.59,.32, .48,.35,.4, .46,-.04,.1, .02,.06,-.3, .39,-.02,-.34]],
  [6.04, [-.32,.97,-.22, -.07,.41,.11, -.3,.18,.16, -.32,-.15,.24, -.01,-.21,.33, .33,-.33,.19, .61,-.02,-.22, .32,.3,-.05, .77,.7,.15]],
  [6.98, [-.95,.62,.2, -.35,.36,.25, -.35,-.04,.21, .27,-.31,.15, .03,-.76,.36, .01,-.12,.19, .32,.27,-.26, .68,.18,.19, .92,.8,.35]],
  [8.21, [-1.16,-.14,.15, -.33,.26,.32, -.08,.45,.07, .32,.06,.03, -.16,-.3,.19, -.23,-.01,.36, .01,.49,-.16, .37,.42,-.21, .77,.06,.04]],
  [9.3, [-.24,.88,.11, -.43,.49,.32, .05,.03,.28, .18,.3,.34, -.1,-.11,-.21, .12,-.44,-.34, .36,-.21,.08, .56,-.06,.31, .89,-.37,.09]],
  [10.6, [-.56,.79,.16, -.34,.28,.32, .07,.4,.17, -.26,-.12,.15, .06,-.44,-.02, .18,.01,.35, .43,.32,.03, .49,-.15,-.32, .91,-.55,.14]],
  [11.6, [-.38,-.99,.08, -.21,-.35,.32, -.39,.09,-.1, .22,.63,.16, -.12,.23,.32, .26,-.23,.29, .22,.03,-.22, .46,.18,.22, .58,.77,-.01]],
  [13.95, [-.68,.28,.32, -.51,.66,.18, -.19,.23,.2, -.42,-.28,.04, -.16,-.45,.2, .19,-.13,.33, .54,.11,-.23, .22,.49,.02, .42,.89,.11]],
  [16.28, [-.64,.29,-.25, .16,.36,-.18, -.32,.64,.13, -.29,.09,.05, .24,.01,.38, .36,-.18,.17, -.19,-.34,.19, -.44,-.55,.11, .48,-.33,-.25]],
  [18.6, [-1,-.22,.24, -.55,.05,.26, .23,.48,-.19, .34,.19,.15, -.15,.14,.32, -.34,-.19,.21, .14,-.55,.05, .38,-.22,.18, .12,.84,-.32]],
  [20.93, [-.83,.06,.14, -.43,.54,.3, .03,.65,.1, .48,.33,-.2, .13,-.12,.27, -.46,.08,.09, -.31,-.31,-.1, .12,-.51,.16, .62,-.23,.11]],
  [23.25, [-.16,.88,.02, .06,.19,-.08, -.22,.05,.22, -.16,.39,.11, .36,.25,.01, -.07,-.26,-.26, .18,-.48,.31, .41,-.26,.24, -.5,-.21,-.18]],
  [25.58, [-1,.07,.12, -.43,.18,.33, -.01,.12,-.27, .11,.52,.04, .65,.41,-.13, .28,-.03,.3, -.16,-.33,.04, .12,-.49,-.06, .41,.77,.09]]
];
const clamp = x => Math.min(1, Math.max(0, x));
function smooth(x) {
  x = clamp(x);
  return x * x * (3 - 2 * x);
}
function curve(keys, t) {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = keys[Math.max(0,i-1)][1], b = keys[i][1];
  const c = keys[i+1][1], d = keys[Math.min(keys.length-1,i+2)][1];
  const u = clamp((t - keys[i][0]) / (keys[i+1][0] - keys[i][0]));
  return b.map((v,k) => v + .5*u*(c[k]-a[k]+u*(2*a[k]-5*v+4*c[k]-d[k]+u*(3*(v-c[k])+d[k]-a[k]))));
}
const shots = [
  // Time, camera distance, pitch, horizontal offset, overhead beam
  [0,[2.24,.151,0,0]], [10.28,[2.24,.151,0,0]], [10.6,[3.25,.161,0,.08]],
  [10.93,[4.5,.17,0,.17]], [11.27,[6.52,.145,.075,.28]], [11.6,[7.15,.104,.13,.36]],
  [11.93,[7.65,.134,.14,.52]], [13.95,[8.42,.17,.23,.66]], [16.28,[7.62,.156,-.54,.56]],
  [18.6,[7.27,.161,.34,.82]], [20.93,[7.34,.162,.34,.91]], [23.25,[7.48,.16,-.16,.63]],
  [25.58,[9.46,.16,-.02,1.28]]
];
function guideAt(t) {
  if (t <= 25.58) return curve(poses,t);
  const points = poses[poses.length-1][1];
  const dt = t-25.58;
  return points.map((v,i) => v*cos(dt*.64) + points[(i+9)%points.length]*sin(dt*.64) + .16*sin(dt*(1+i*.03)));
}
// Rotate the guide and its light anchors together. Unequal periods prevent
// a rigid back-and-forth loop when the page is left idle.
function tumble(points, t, reveal) {
  const strength=1-.44*reveal;
  const roll=strength*(.51*sin(2.31*t)+.29*sin(3.78*t)+.22*sin(4.69*t));
  const yaw=strength*(.59*sin(1.87*t)+.27*sin(3.31*t)+.19*sin(2.56*t+.14));
  const lift=strength*(.32*sin(2.83*t)-.22*sin(1.39*t));
  const a=cos(roll), b=sin(roll), c=cos(yaw), d=sin(yaw);
  for(let i=0;i<points.length;i+=3){
    const x=points[i], y=points[i+1], z=points[i+2];
    const sway=.112*strength*sin(t*3.15+i*.37);
    const side=x*c+z*d;
    points[i]=side*a-y*b+sway;
    points[i+1]=side*b+y*a+.34*lift;
    points[i+2]=z*c-x*d+lift*.56;
  }
  return points;
}
const cameraGLSL = `
uniform float time, aspect, reveal, beam;
uniform vec3 eye;
uniform vec2 pitch;
uniform float yaw;
vec4 project(vec3 p){
  vec3 v = p-eye;
  v.xz = mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*v.xz;
  float depth = -v.z*pitch.x-v.y*pitch.y;
  return vec4(v.x*2.09/aspect, (v.y*pitch.x-v.z*pitch.y)*2.09,depth*1.0003-.05,depth);
}
`;
function sceneTime(t,particleTime=t) {
  const shot = curve(shots,t);
  const eye = [shot[2],4.54-.21*smooth((shot[0]-2.24)/6),shot[0]];
  const reveal=smooth((shot[0]-2.24)/4.25);
  return { eye, pitch:[Math.cos(shot[1]),Math.sin(shot[1])], yaw:.54*Math.atan(shot[2]/shot[0]),
    beam:shot[3],reveal, knots:tumble(guideAt(particleTime),particleTime,reveal) };
}
