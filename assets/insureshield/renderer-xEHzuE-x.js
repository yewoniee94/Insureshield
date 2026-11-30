import{T as e,c as t}from"./index-UfCqhPTV.js";import{C as n,S as r,b as i,f as a,h as o,k as s,l as c,m as l,p as u,r as d,s as f,t as p}from"./three.module-TzkBVh8C.js";var m=`
attribute float aFace;
attribute vec3 aOffset;
attribute vec3 aScale;
attribute vec4 aState;
attribute vec4 aMisc;
uniform float uLiftClip;
varying vec2 vUv;
varying float vFace;
varying float vY;
varying vec4 vState;
varying vec4 vMisc;
void main() {
  vec3 p = position * aScale * vec3(1.0, aState.w, 1.0) + aOffset;
  vec4 clip = projectionMatrix * viewMatrix * vec4(p, 1.0);
  clip.y += aState.z * uLiftClip;
  gl_Position = clip;
  vUv = uv;
  vFace = aFace;
  vY = position.y;
  vState = aState;
  vMisc = aMisc;
}`,h=`
uniform vec3 uFaces[3];
uniform vec3 uLine;
uniform vec3 uPlate;
uniform vec3 uPlateLine;
uniform vec3 uTone[12];
uniform float uLineW;
uniform float uHighlight;
varying vec2 vUv;
varying float vFace;
varying float vY;
varying vec4 vState;
varying vec4 vMisc;

float hair(float distPx, float w) {
  return 1.0 - smoothstep(w - 0.5, w + 0.5, distPx);
}

void main() {
  float fill = vState.x;
  float alpha = vState.y;
  float lift = vState.z;
  int tone = int(vMisc.x + 0.5);
  float band = vMisc.y;
  float kind = vMisc.z;
  int face = int(vFace + 0.5);
  // Each edge is drawn by exactly one face, a full hairline wide inside it, so shared and outline
  // edges are the same 1 CSS px (before, shared edges were drawn twice and outlines half as wide).
  // Top: all four edges. Left (+z): its outer and front verticals and its base. Right (+x): its outer vertical and base.
  vec2 fw = max(fwidth(vUv), vec2(1e-5));
  vec2 lo = vUv / fw;
  vec2 hi = (1.0 - vUv) / fw;
  float dEdge = min(lo.x, lo.y);
  if (face == 0) dEdge = min(dEdge, min(hi.x, hi.y));
  else if (face == 1) dEdge = min(dEdge, hi.x);
  float edge = hair(dEdge, uLineW);

  if (kind > 0.5) {
    if (face != 0) discard;
    gl_FragColor = vec4(mix(uPlate, uPlateLine, edge), alpha);
    return;
  }

  vec3 neutral = uFaces[face];
  vec3 strong = uTone[tone * 4];
  vec3 tint = uTone[tone * 4 + 3];
  vec3 filled = uTone[tone * 4 + face];
  bool isFilled = false;
  bool inBand = false;
  float bandLine = 0.0;
  if (face == 0) {
    isFilled = fill > 0.999;
  } else {
    float level = band + fill * (1.0 - band);
    inBand = band > 0.001 && vY < band;
    isFilled = fill > 0.001 && !inBand && vY < level;
    if (band > 0.001) {
      float fy = max(fwidth(vY), 1e-5);
      bandLine = hair(abs(vY - band) / fy, uLineW);
    }
  }

  // Highlight from the legend: 1 covered (outline the cubes), 2 deductible (tint and outline the band).
  vec3 line = mix(uLine, strong, max(lift, step(0.5, uHighlight) * step(uHighlight, 1.5)));
  vec3 bandLineC = mix(uLine, strong, step(1.5, uHighlight));
  vec3 base = isFilled ? filled : neutral;
  if (inBand && uHighlight > 1.5) base = tint;
  vec3 c = base;
  // Filled cubes keep a quiet construction edge in their own shade (Line: solids keep a visible edge).
  if (isFilled && lift < 0.01 && uHighlight < 0.5) c = mix(c, uTone[tone * 4 + 1], edge * 0.5);
  else c = mix(c, line, edge);
  c = mix(c, bandLineC, bandLine);
  gl_FragColor = vec4(c, alpha);
}`;function g(){let e=[[0,1,0],[1,1,0],[1,1,1],[0,1,1],[0,0,1],[1,0,1],[1,1,1],[0,1,1],[1,0,0],[1,0,1],[1,1,1],[1,1,0]],t=[[0,0],[1,0],[1,1],[0,1],[0,0],[1,0],[1,1],[0,1],[0,0],[1,0],[1,1],[0,1]],n=[0,0,0,0,1,1,1,1,2,2,2,2],r=[];for(let e=0;e<3;e++)r.push(e*4,e*4+1,e*4+2,e*4,e*4+2,e*4+3);let i=new d;return i.setAttribute(`position`,new c(e.flat(),3)),i.setAttribute(`uv`,new c(t.flat(),2)),i.setAttribute(`aFace`,new c(n,1)),i.setIndex(r),i}var _=Math.SQRT1_2,v=Math.sin(e),y=Math.cos(e),b=class{renderer;scene=new r;camera=new i(-1,1,1,-1,-500,500);base=g();geo;mesh;material;capacity=0;offset;scale;state;misc;cssH=1;highlight=0;constructor(e){this.renderer=new p({canvas:e,antialias:!0,alpha:!0,premultipliedAlpha:!0,powerPreference:`low-power`}),this.renderer.outputColorSpace=l,this.renderer.setClearColor(0,0);let t=()=>new s;this.material=new n({vertexShader:m,fragmentShader:h,transparent:!0,side:2,depthTest:!1,depthWrite:!1,uniforms:{uFaces:{value:[t(),t(),t()]},uLine:{value:t()},uPlate:{value:t()},uPlateLine:{value:t()},uTone:{value:Array.from({length:12},t)},uLineW:{value:1},uLiftClip:{value:0},uHighlight:{value:0}}}),this.ensure(512)}ensure(e){if(e<=this.capacity)return;let t=Math.max(e,Math.ceil(this.capacity*1.5));this.mesh&&(this.scene.remove(this.mesh),this.geo.dispose());let n=new u;n.index=this.base.index;for(let e of[`position`,`uv`,`aFace`])n.setAttribute(e,this.base.getAttribute(e));let r=e=>{let n=new a(new Float32Array(t*e),e);return n.setUsage(f),n};this.offset=r(3),this.scale=r(3),this.state=r(4),this.misc=r(4),n.setAttribute(`aOffset`,this.offset),n.setAttribute(`aScale`,this.scale),n.setAttribute(`aState`,this.state),n.setAttribute(`aMisc`,this.misc),this.geo=n,this.mesh=new o(n,this.material),this.mesh.frustumCulled=!1,this.scene.add(this.mesh),this.capacity=t}setSize(e,n,r){this.renderer.setPixelRatio(r),this.renderer.setSize(e,n,!1),this.cssH=Math.max(1,n);let i=this.material.uniforms;i.uLineW.value=1*r,i.uLiftClip.value=t.lift*2/this.cssH}setPalette(e){let t=this.material.uniforms,n=(e,t)=>e.set(t[0]??0,t[1]??0,t[2]??0);t.uFaces.value.forEach((t,r)=>n(t,e.faces[r])),n(t.uLine.value,e.line),n(t.uPlate.value,e.plate),n(t.uPlateLine.value,e.plateLine);let r=t.uTone.value;e.tones.forEach((e,t)=>e.forEach((e,i)=>n(r[t*4+i],e)))}render(e,t){let n=e.view,r=e.snapshot(t),i=e.plateAt(t),a=r.length+1;this.ensure(a);let o=this.offset.array,c=this.scale.array,l=this.state.array,u=this.misc.array;i?(o.set([i.x0,-.002,i.z0],0),c.set([i.x1-i.x0,1e-4,i.z1-i.z0],0),l.set([0,i.alpha,0,1],0),u.set([0,0,1,0],0)):(l.set([0,0,0,1],0),u.set([0,0,1,0],0),c.set([0,0,0],0));let d=e.mode===`figure`?e.band:0;for(let e=0;e<r.length;e++){let t=r[e],n=e+1;o[n*3]=t.x,o[n*3+1]=0,o[n*3+2]=t.z,c[n*3]=1,c[n*3+1]=1,c[n*3+2]=1,l[n*4]=t.fill,l[n*4+1]=t.alpha,l[n*4+2]=t.lift,l[n*4+3]=Math.max(.001,t.grow),u[n*4]=t.tone,u[n*4+1]=d,u[n*4+2]=0,u[n*4+3]=0}this.geo.instanceCount=a;for(let e of[this.offset,this.scale,this.state,this.misc])e.clearUpdateRanges(),e.addUpdateRange(0,a*e.itemSize),e.needsUpdate=!0;this.material.uniforms.uHighlight.value=this.highlight;let f=this.camera,p=n.width/2/n.k,m=n.height/2/n.k;f.left=-p,f.right=p,f.top=m,f.bottom=-m;let h=new s(_,0,-_),g=new s(y*_,v,y*_),b=new s().crossVectors(g,h).normalize(),x=h.multiplyScalar(n.uc).add(b.multiplyScalar(n.vc));f.position.copy(x).add(g.multiplyScalar(200)),f.up.set(0,1,0),f.lookAt(x),f.updateProjectionMatrix(),this.renderer.render(this.scene,f)}dispose(){this.geo?.dispose(),this.base.dispose(),this.material.dispose(),this.renderer.dispose()}};export{b as CubeRenderer};