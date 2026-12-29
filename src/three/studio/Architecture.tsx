import { standaloneGarage } from '../../garagePage/standalone';
import { useEffect, useMemo } from 'react';
import { BoxGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { studioTexture } from './textures';

// Each bay has its own facing vector. Cut away the wall behind the
// camera so the long mobile dolly can pass outside the room.
function shell(blue: boolean, portrait: boolean) {
  const parts: BoxGeometry[] = [];
  function box(x: number, y: number, z: number, w: number, h: number, d: number, finish: number) {
    const part = new BoxGeometry(w, h, d);

    const lift = portrait ? 3.74 : 1.38;
    if (!blue) {
      if (y > 2.1) y += lift;
      else if (h > 2) {
        part.scale(1, (h + lift) / h, 1);
        y += lift / 2;
      }
    }
    part.translate(x, y, z);
    part.setAttribute(
      'finish',
      new Float32BufferAttribute(new Float32Array(part.attributes.position.count).fill(finish), 1),
    );
    parts.push(part);
  }
  const half = blue ? 11 : 5.45;

  const width = half * 2;
  if (blue) {
    box(0, 0.062, -half, width, 0.124, 0.27, 0);
    box(0, 0.126, -half, width, 0.015, 0.28, 1);
    for (const x of [-9, -3, 3, 9]) {
      box(x, 0.069, -half + 0.14, 0.46, 0.018, 0.014, 3);
      box(x, 0.069, -half + 0.143, 0.39, 0.009, 0.018, 4);
    }
  } else {
    // A recessed parapet and steel handrail leave the bank of windows open.
    box(0, 0.149, -half, width, 0.298, 0.27, 0);
    box(0, 0.306, -half, width, 0.022, 0.295, 1);
    box(0, 0.518, -half + 0.07, width, 0.026, 0.038, 1);
    for (const x of [-5.15, 5.15]) {
      box(x, 1.78, -half + 0.22, 0.58, 3.56, 0.62, 0);
      box(x, 0.092, -half + 0.22, 0.61, 0.184, 0.65, 1);
      box(x, 2.33, -half + 0.22, 0.78, 0.26, 0.82, 0);
    }
    for (const x of [-4.23, -1.27, 1.72, 4.74]) {
      box(x, 1.23, -half, 0.046, 2.42, 0.083, 1);
      box(x, 1.23, -half + 0.047, 0.017, 2.42, 0.012, 6);
    }
    for (let n = -5; n <= 5; n++) box(n * 0.925, 0.404, -half + 0.07, 0.017, 0.22, 0.027, 1);
    box(0, 3.2, -half, width, 1.64, 0.55, 0);
    box(0, 2.31, -half + 0.09, width, 0.17, 0.84, 0);
    box(0, 2.225, -half + 0.47, width, 0.023, 0.036, 1);
    box(0, 2.3, -half + 0.528, width, 0.027, 0.031, 1);
    const cx = portrait ? -1.78 : -3.21;
    box(cx, 2.194, -half + 0.32, 1.295, 0.071, 0.19, 1);
    box(cx, 2.149, -half + 0.35, 1.14, 0.052, 0.115, 2);
    box(cx, 2.14, -half + 0.414, 1.104, 0.019, 0.017, 5);
    for (const end of [-0.606, 0.606]) {
      box(cx + end, 2.162, -half + 0.34, 0.069, 0.127, 0.19, 1);
      box(cx + end, 2.16, -half + 0.44, 0.028, 0.026, 0.012, 6);
    }
  }
  const shape = mergeGeometries(parts);
  parts.forEach((box) => box.dispose());
  return shape;
}
const vertexShader = /* glsl */ `
 attribute float finish;
 varying float kind,behind;
 varying vec3 local,side;
 void main(){
   behind=step(${standaloneGarage ? '4.53' : '5.15'},-(inverse(modelMatrix)*vec4(cameraPosition,1.)).z);kind=finish;
   local=position;
   side=normal;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`;
const fragmentShader = /* glsl */ `
 uniform sampler2D concrete;
 uniform float blue;
 uniform float cool;
 uniform float portrait;
 varying float kind,behind;
 varying vec3 local,side;
 void main(){

   if(behind>.5)discard;
   vec2 st=vec2(local.x+local.z,local.y+side.y*local.z);
   float grain=clamp(texture2D(concrete,st*.37).r*15.,.48,1.48);
   float edge=abs(local.x+mix(3.21,1.78,portrait));
   float height=local.y-(1.-blue)*mix(1.38,3.74,portrait);
   float glow=exp(-max(0.,edge-.52)*1.66-abs(height-2.14)*1.62);
   float wash=exp(-max(0.,edge-.52)*.97-abs(height-2.14)*.38);
   vec3 shade=mix(vec3(.006,.006,.008),vec3(.010,.016,.03),blue);
   vec3 surface=shade*(.72+.3*side.z)+vec3(.18,.067,.018)*(glow+.18*wash);
   surface*=grain*(.46+.54*smoothstep(0.,.27,local.y));
   if(kind>.5)surface=shade*.4+vec3(.038,.021,.010)*glow;
   if(kind>1.5)surface=vec3(3.6,1.48,.44);
   if(kind>2.5)surface=vec3(.004,.004,.005);
   if(kind>3.5)surface=vec3(.62,.87,1.60);
   if(kind>4.5)surface=vec3(6.,3.85,1.75);

   if(blue<.5){
     float grain2=texture2D(concrete,st*vec2(.58,.27)+.163).r;
     float pores=clamp((grain2-.065)*17.+(grain-.87)*1.9+.8,.19,2.5);
     float column=smoothstep(4.64,4.96,abs(local.x));
     float pool=exp(-abs(local.y-1.43)*.78)*column;
     float lit=exp(-max(edge-.57,0.)*2.04-abs(height-2.15)*5.4);
     vec3 tungsten=mix(vec3(1.,.40,.158),vec3(.57,.58,.73),cool);
     surface=(vec3(.007,.006,.006)+tungsten*(.224*pool+.048*wash+.37*lit))
            *pores*(.62+.36*max(0.,side.z)-.10*side.y);
     surface*=1.-.54*step(local.y,1.37);
     if(kind>.5)surface=vec3(.0025,.003,.004)+tungsten*(.018*glow+.11*lit);
     if(kind>1.5)surface=mix(vec3(10.,4.1,1.15),vec3(9.,6.,3.),cool);
     if(kind>4.5)surface=vec3(23.,14.,5.);
     if(kind>5.5)surface=vec3(.014,.017,.019)+tungsten*(.032*glow+.15*lit);
   }
   gl_FragColor=vec4(surface,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`;

export function Architecture({
  blue,
  portrait,
  cool = false,
}: {
  blue: boolean;
  portrait: boolean;
  cool?: boolean;
}) {
  const shape = useMemo(() => shell(blue, portrait), [blue, portrait]);
  useEffect(() => () => shape.dispose(), [shape]);
  const uniforms = useMemo(
    () => ({
      cool: { value: Number(cool) },
      concrete: { value: studioTexture('concrete.jpg').texture },
      blue: { value: Number(blue) },
      portrait: { value: Number(!blue && portrait) },
    }),
    [blue, portrait, cool],
  );
  return (
    <group rotation-y={blue ? 0.32 : 0.535}>
      {[0, 1, 2, 3].map((n) => (
        <mesh key={n} geometry={shape} rotation-y={(n * Math.PI) / 2}>
          <shaderMaterial
            uniforms={uniforms}
            vertexShader={vertexShader}
            fragmentShader={fragmentShader}
          />
        </mesh>
      ))}
      {!blue && (
        <mesh position-y={portrait ? 7.76 : 5.4} rotation-x={Math.PI / 2}>
          <planeGeometry args={[10.9, 10.9]} />
          <meshBasicMaterial color="#171111" />
        </mesh>
      )}
    </group>
  );
}
