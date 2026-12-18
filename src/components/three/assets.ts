import * as THREE from "three";

/* ---------- Canvas текстурууд ---------- */

function canvasTexture(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function makeGlowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.15, "rgba(255,255,255,0.85)");
  grd.addColorStop(0.45, "rgba(255,255,255,0.18)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return canvasTexture(c);
}

/** Одны дөрвөн цацраг (lens flare) */
export function makeFlareTexture() {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.globalCompositeOperation = "lighter";
  const ray = (horizontal: boolean) => {
    const grd = horizontal
      ? g.createLinearGradient(0, 0, S, 0)
      : g.createLinearGradient(0, 0, 0, S);
    grd.addColorStop(0, "rgba(255,255,255,0)");
    grd.addColorStop(0.5, "rgba(255,255,255,0.9)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    if (horizontal) g.fillRect(0, S / 2 - 1.5, S, 3);
    else g.fillRect(S / 2 - 1.5, 0, 3, S);
  };
  ray(true);
  ray(false);
  const core = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 6);
  core.addColorStop(0, "rgba(255,255,255,0.9)");
  core.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = core;
  g.fillRect(0, 0, S, S);
  return canvasTexture(c);
}

export function makeRingTexture() {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grd.addColorStop(0, "rgba(255,255,255,0)");
  grd.addColorStop(0.72, "rgba(255,255,255,0)");
  grd.addColorStop(0.86, "rgba(255,255,255,0.9)");
  grd.addColorStop(0.92, "rgba(255,255,255,0.25)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, S, S);
  return canvasTexture(c);
}

/** Харвах одны сүүл: зүүн тал нь бүдэг, баруун тал нь тод толгой */
export function makeStreakTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 16;
  const g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, 256, 0);
  grd.addColorStop(0, "rgba(255,255,255,0)");
  grd.addColorStop(0.75, "rgba(255,220,240,0.5)");
  grd.addColorStop(0.97, "rgba(255,255,255,1)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  const v = g.createLinearGradient(0, 0, 0, 16);
  g.fillRect(0, 6, 256, 4);
  v.addColorStop(0, "rgba(255,255,255,0)");
  v.addColorStop(0.5, "rgba(255,255,255,0.35)");
  v.addColorStop(1, "rgba(255,255,255,0)");
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = v;
  g.fillRect(0, 0, 256, 16);
  return canvasTexture(c);
}

/* ---------- GLSL ---------- */

export const NOISE_GLSL = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
#ifndef OCTAVES
#define OCTAVES 5
#endif
float fbm(vec3 p){
  float f=0.0; float a=0.5;
  for(int i=0;i<OCTAVES;i++){ f+=a*snoise(p); p*=2.03; a*=0.5; }
  return f*0.5+0.5;
}
`;

export const damp = (dt: number, speed: number) => 1 - Math.exp(-dt * speed);

/* Анивчдаг цэгүүдийн дундын shader (одод, галактик) */
export const TWINKLE_VERT = /* glsl */ `
attribute vec3 aColor; attribute float aSize; attribute float aPhase; attribute float aSpeed;
uniform float uTime; uniform float uPR;
varying vec3 vColor; varying float vTw; varying float vBig;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float tw = 0.5 + 0.5 * sin(uTime * aSpeed + aPhase);
  tw = 0.35 + 0.65 * tw * tw;
  vTw = tw;
  vBig = smoothstep(1.2, 3.0, aSize);
  gl_PointSize = min(aSize * uPR * (0.75 + 0.5 * tw) * (260.0 / -mv.z), 48.0);
  vColor = aColor;
}`;

export const TWINKLE_FRAG = /* glsl */ `
uniform float uAlpha;
varying vec3 vColor; varying float vTw; varying float vBig;
void main(){
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float core = pow(smoothstep(0.5, 0.0, d), 3.0);
  float rays = (max(0.0, 1.0 - abs(uv.x) * 30.0) + max(0.0, 1.0 - abs(uv.y) * 30.0))
             * smoothstep(0.5, 0.0, d) * vBig * 0.6;
  float a = (core + rays) * vTw * uAlpha;
  gl_FragColor = vec4(vColor * (0.7 + vTw * 1.1), a);
}`;
