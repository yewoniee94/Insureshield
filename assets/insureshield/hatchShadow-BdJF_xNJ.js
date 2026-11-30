import{w as e,y as t}from"./index-UfCqhPTV.js";import{O as n,i as r,w as i}from"./three.module-TzkBVh8C.js";function a(a,o){let s=t(a,`--m-color-outline-default`);if(!s)throw Error(`Missing illustration shadow token: --m-color-outline-default`);let c=new i({color:new r(s),opacity:1,toneMapped:!1});return c.onBeforeCompile=t=>{let r=e*Math.PI/180;t.uniforms.hatchPixelRatio={value:o},t.uniforms.hatchNormal={value:new n(-Math.sin(r),Math.cos(r))},t.fragmentShader=`uniform float hatchPixelRatio;
uniform vec2 hatchNormal;
${t.fragmentShader}`.replace(`#include <tonemapping_fragment>`,`
      float hatchPosition = dot(gl_FragCoord.xy / hatchPixelRatio, hatchNormal);
      float hatchDistance = abs(mod(hatchPosition + 1.5, 3.0) - 1.5);
      float hatchAA = fwidth(hatchPosition) * 0.5;
      gl_FragColor.a *= 1.0 - smoothstep(0.5 - hatchAA, 0.5 + hatchAA, hatchDistance);
      #include <tonemapping_fragment>
    `)},c.customProgramCacheKey=()=>`momentum-hatch-shadow`,c}export{a as t};