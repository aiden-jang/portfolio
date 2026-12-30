import { useThree } from '@react-three/fiber';
import midtown from './midtown.glsl?raw';
import { useMemo } from 'react';
import { BackSide } from 'three';
import { studioTexture } from './textures';
import { Architecture } from './Architecture';

const vertexShader = /* glsl */ `
  varying vec3 point;
  void main(){
    point=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;

const fragmentShader = /* glsl */ `
  varying vec3 point;
  uniform sampler2D city;
  uniform float blue;
  uniform float bay;
  uniform float twilight;
  ${midtown}
  vec3 waterfront() {
    // Map four city districts around the physical perimeter. Fade the texture
    // boundaries over a few degrees so they hold up through a full orbit.
    float arc = fract((.56-atan(point.x,point.z))*.159154943+.125)*4.;
    float segment=floor(arc);
    float u=fract(arc);
    float h=point.y/length(point.xz);
    float district=smoothstep(.43,1.,dot(normalize(point.xz),vec2(.531,.847)));
    float skyBase=.294+.13*district;
    float v=h*2.02+skyBase;
    // Keep the main skyline in the opening shot. Advance both samplers
    // through each join so no column of buildings stretches across the seam.
    vec4 starts=vec4(.015,.28,.095,.18);
    vec4 lengths=vec4(.972,.712,.79,.793);
    int i=int(segment);
    int j=(i+1)%4;
    float span=.065;
    float col=starts[i]+lengths[i]*(u+span)/(1.+span);
    float nxt=starts[j]+lengths[j]*(u+span-1.)/(1.+span);
    vec2 st=vec2(col,clamp(v,.002,.998));
    vec3 picture=texture2D(city,st).rgb;
    if(u>1.-span){
      vec2 join=vec2(nxt,st.y);
      picture=mix(picture,texture2D(city,join).rgb,smoothstep(1.-span,1.,u));
    }
    vec3 sky=vec3(.002,.009,.028);
    float high=smoothstep(.74,1.,v);
    picture=mix(picture,sky,high);
    picture=mix(sky*.26,picture,smoothstep(-.04,.16,v));
    float windowLight=smoothstep(.08,.49,max(picture.r,picture.g));
    picture*=vec3(.33,.48,.69);
    picture+=windowLight*picture*vec3(.55,.43,.22);
    return picture;
  }
  void main(){
    gl_FragColor=vec4(blue>.5?waterfront():skyline(point),1.);
    if (bay > .5) {
      float lum=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
      gl_FragColor.rgb=gl_FragColor.rgb*vec3(.74,.81,.925)+vec3(.001,.004,.008)
        + smoothstep(.055,.48,lum)*vec3(.15,.041,.009);
    }
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export function City({
  skyline,
  mood,
}: {
  skyline: 'midtown.jpg' | 'river.jpg';
  mood?: 'blue' | 'night';
}) {
  const blue = skyline === 'river.jpg';
  const portrait = useThree((state) =>
    mood ? state.size.height > state.size.width : state.size.width < 768,
  );
  const uniforms = useMemo(
    () => ({
      bay: { value: Number(!!mood) },
      twilight: { value: Number(mood === 'blue') },
      city: { value: studioTexture(skyline).texture },
      portrait: { value: Number(portrait) },
      blue: { value: Number(blue) },
    }),
    [blue, portrait, skyline, mood],
  );
  return (
    <group key={portrait ? 'portrait' : 'wide'}>
      <mesh renderOrder={100}>
        <cylinderGeometry args={[86, 86, 210, 128, 1, true]} />
        <shaderMaterial
          side={BackSide}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
        />
      </mesh>
      <Architecture cool={mood === 'blue'} blue={blue} portrait={portrait} />
    </group>
  );
}
