import skylineSource from './shaders/skyline.glsl?raw';
import islandSource from './shaders/island.glsl?raw';
import islandURL from './assets/liberty-harbor.webp';
import { preview } from './pacing.js';
import pavementSource from './shaders/pavement.glsl?raw';
import * as T from 'three';

// Each set uses a local coordinate frame. X follows the rail and Z points to the camera.
const locationVertex = `
  varying vec3 place;
  varying vec3 world;
  uniform mat4 localFrame;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    world=p.xyz;
    place=(localFrame*p).xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
  }
`;
const common = `
  varying vec3 place;
  varying vec3 world;
  uniform sampler2D plate;
  uniform mat4 localFrame;
  uniform float river;
  uniform float revised;
  uniform float profile;
  float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 p){
    vec2 a=floor(p), b=fract(p);
    b=b*b*(3.-2.*b);
    return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),
               mix(hash(a+vec2(0,1)),hash(a+vec2(1)),b.x),b.y);
  }
  float mirrored(float x){return 1.-abs(mod(x,2.)-1.);}
  float gaussian(vec2 p,vec2 size){vec2 d=p/size;return exp(-dot(d,d));}
`;

// Only the sky and city above the original barrier are used on the far plane.
const buildings =
  common +
  islandSource +
  skylineSource +
  `
  void main(){
    vec2 span = river>.5 ? vec2(19.12,10.47) : vec2(7.21,3.97);
    float scale = river>.5 ? 21.55/(21.55+215.) : 8.85/(8.85+96.);
    vec2 anchor = river>.5 ? vec2(.482,.243) : vec2(.601,.496);
    float level = river>.5 ? 1.24 : .963;
    if(river<.5&&profile==2.)anchor.x=.563;
    if(river<.5&&profile==1.)anchor.x=.819;
    if(river<.5&&profile==6.)anchor.x=.496;
    if(river<.5&&profile==3.)anchor.y=.538;
    vec2 uv=anchor+vec2(place.x,place.y-level)*scale/span;
    if(river>.5) uv.x=anchor.x+atan(place.x,-place.z)*215.*scale/span.x;
    else{
      // Wrap the location around the dolly. Recover the original flat-plate
      // projection near the start of the shot, then extend it tangentially.
      float az=atan(place.x,-place.z);
      float a=clamp(az,-.5,.5);
      float sx=tan(a)+1.298*(az-a);
      uv=anchor+vec2(96.*sx,place.y/cos(a)-level)*scale/span;
    }
    float low=river>.5?.21:.502;
    vec3 col=texture2D(plate,vec2(mirrored(uv.x),clamp(uv.y,low,1.))).rgb;
    if(river<.5){
      // One distinct skyline beyond the edges of the hero photograph.
      // The far side stays in world coordinates throughout the front-to-rear arc.
      float distanceOutside=max(.062-uv.x,uv.x-.948);
      if(distanceOutside>0.){
        float skylineU=.705-.392*min(distanceOutside,1.74);
        float skyBand=uv.y-.50;
        vec2 bankUV=vec2(skylineU,clamp(.289+1.52*skyBand,.239,.997));
        vec3 district=texture2D(sidePlate,bankUV,1.45).rgb;
        vec3 shade=vec3(.009,.024,.075);
        vec3 dusk=district*vec3(.46,.63,.82);
        dusk=mix(dusk,shade,smoothstep(.238,.515,skyBand)*.8);
        float distanceFade=smoothstep(1.51,2.13,distanceOutside);
        vec2 lowUV=vec2(.055+.25*mirrored((distanceOutside-1.45)*1.47),clamp(.509+skyBand*.87,.501,.998));
        vec3 lowRise=texture2D(plate,lowUV,.9).rgb;
        dusk=mix(dusk,lowRise*vec3(.77,.89,1.),distanceFade);
        col=mix(col,dusk,smoothstep(0.,.153,distanceOutside));
      }
    }
    if(river<.5&&profile>0.)col=mix(vec3(.008,.014,.029),col,smoothstep(.501,.529,uv.y));
    if(river>.5 && uv.x<.036) col=mix(col,westBank(uv),islandWeight(uv.x));
    col=mix(col,vec3(.0026,.009,.030),smoothstep(.80,1.68,uv.y));
    if(river>.5){
      float angle=atan(place.x,-place.z);
      float edge=smoothstep(.91,1.04,uv.x);
      float facing=smoothstep(1.42,3.14159,abs(angle));
      float vCity=clamp(uv.y+.036*smoothstep(.22,.62,uv.y),.215,1.);
      float uCity=.046+.61*mirrored(.62*angle+.07);
      uCity=mix(uCity,.35+.21*sin(angle*4.),facing);
      vec3 beyond=texture2D(plate,vec2(uCity,vCity),1.2).rgb;
      col=mix(col,beyond*vec3(.81,.85,.92),edge);
      col=mix(col,vec3(.037,.053,.089),.115);
      col=mix(col,vec3(.006,.012,.032),.57*facing);
    }
    if(river<.5 && heroGrade>0.)col=terraceSky(uv,col);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
    if(river<.5 && finalDisplay>.5)gl_FragColor.rgb+=(hash(gl_FragCoord.xy)-.5)*(.037*heroGrade);
  }
`;
const water = (glints = '') =>
  common +
  islandSource +
  `
  uniform float time;
  void main(){
    // The reflections are anchored to the buildings. Ripples live in water coordinates.
    vec3 eye=(localFrame*vec4(cameraPosition,1.)).xyz;
    vec3 sight=place-eye;
    vec2 ray=normalize(sight.xz);
    float b=dot(eye.xz,ray);
    vec2 hit=eye.xz+ray*(sqrt(b*b+215.*215.-dot(eye.xz,eye.xz))-b);
    float u=.482+atan(hit.x,-hit.y)*215.*(21.55/236.55)/19.12;
    float v=clamp(1.-(place.z+4.4)/-211.,0.,1.);
    vec2 p=place.xz;
    float ripple=noise(p*vec2(.72,2.7)+vec2(-time*.34,.21*time))-.5;
    float chop=noise(p*vec2(2.5,8.1)+vec2(.14*time,time*.39))-.5;
    vec2 uv=vec2(mirrored(u+ripple*.006+chop*.003),.224-.037*pow(v,3.)+.004*chop);
    vec3 col=texture2D(plate,uv).rgb;
    vec3 reflected=texture2D(plate,vec2(mirrored(u+.006*ripple),.246+.018*abs(chop))).rgb;
    if(u<.036){
      float weight=1.-smoothstep(-.047,.036,u);
      if(islandReady>.5){
        float x=islandU(u+.005*ripple);
        vec2 seaUV=vec2(x+.003*chop,.154-.130*pow(v,2.)+.004*chop);
        float piers=smoothstep(0.,.089,x);
        vec3 sea=texture2D(sidePlate,seaUV).rgb*vec3(.88,.89,.93);
        col=mix(col,mix(vec3(.042,.054,.097),sea,piers),weight);
        reflected=mix(reflected,texture2D(sidePlate,vec2(x,.173+.027*abs(chop))).rgb*piers,weight);
      }else{
        col=mix(col,vec3(.042,.054,.097),weight*.82);
        reflected*=1.-weight;
      }
    }
    col=col*(1.+ripple*.21+chop*.28)+reflected*vec3(.102,.073,.057)*max(0.,.12+ripple+chop);
    ${glints}
    col*=1.-.5*smoothstep(.91,1.08,u);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }
`;
const barrier =
  common +
  `
  void main(){
    float u=mirrored(.58+(abs(place.x)>8.59?place.z:place.x)/11.4);
    vec3 col=texture2D(plate,vec2(u,.348+.139*place.y)).rgb;
    col*=.65+.31*smoothstep(.01,.18,place.y);
    col+=vec3(.005,.009,.012)*smoothstep(.935,.966,place.y);
    col*=.83+.17*noise(vec2(place.x*17.,place.y*2.5));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }
`;
const pavement = common + pavementSource;

function makeRail(set) {
  const concrete = new T.MeshStandardMaterial({ color: 0x5a504d, roughness: 0.98 });
  const metal = new T.MeshStandardMaterial({ color: 0x18202e, roughness: 0.51, metalness: 0.61 });
  const curb = new T.Mesh(new T.BoxGeometry(440, 0.135, 0.26), concrete);
  curb.position.set(0, 0.057, -4.53);
  set.add(curb);
  const top = new T.Mesh(new T.CylinderGeometry(0.028, 0.028, 440, 12), metal);
  top.rotation.z = Math.PI / 2;
  top.position.set(0, 0.59, -4.55);
  set.add(top);
  const posts = new T.InstancedMesh(new T.CylinderGeometry(0.027, 0.03, 0.49, 10), metal, 167);
  const transform = new T.Matrix4();
  for (let i = 0; i < 167; i++)
    posts.setMatrixAt(i, transform.makeTranslation((i - 83) * 2.632 + 0.51, 0.35, -4.55));
  set.add(posts);
}

export function locationSet(isRiver, plate, sidePlate = plate) {
  const set = new T.Group();
  // Let depth testing reject the sky and pavement pixels hidden behind the car.
  if (preview) set.renderOrder = 1;
  set.rotation.y = Math.PI - ((isRiver ? 90 : 38.5) * Math.PI) / 180;
  set.updateMatrixWorld(true);
  const uniforms = {
    sidePlate: { value: sidePlate },
    islandReady: { value: 0 },
    plate: { value: plate },
    revised: { value: 0 },
    profile: { value: 0 },
    lampTint: { value: new T.Color() },
    lampMount: { value: new T.Vector3() },
    frontTire: { value: new T.Vector3() },
    rearTire: { value: new T.Vector3() },
    bodyBounce: { value: new T.Vector3() },
    localFrame: { value: set.matrixWorld.clone().invert() },
    river: { value: Number(isRiver) },
    time: { value: 0 },
    reflection: { value: null },
    pixel: { value: new T.Vector2() },
    region: { value: new T.Vector4() },
    leftStreak: { value: new T.Vector4() },
    rightStreak: { value: new T.Vector4() },
  };
  function plane(width, height, fragment, y, z, flat) {
    const geometry = new T.PlaneGeometry(width, height);
    const material = new T.ShaderMaterial({
      uniforms,
      vertexShader: locationVertex,
      fragmentShader: fragment,
    });
    const object = new T.Mesh(geometry, material);
    object.position.set(0, y, z);
    if (flat) object.rotation.x = -Math.PI / 2;
    set.add(object);
    return object;
  }
  let background;
  const skyline = new T.Mesh(
    isRiver
      ? new T.CylinderGeometry(215, 215, 640, 144, 1, true)
      : new T.CylinderGeometry(96, 96, 280, 256, 1, true),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: locationVertex,
      fragmentShader: buildings,
      side: T.BackSide,
    }),
  );
  if (preview) skyline.renderOrder = 1;
  set.add(skyline);
  if (isRiver) {
    const boundary = 4.6;
    plane(440, 225, pavement, -0.001, 112.5 - boundary, true);
    const rail = new T.Group();
    rail.name = 'railing';
    makeRail(rail);
    set.add(rail);
    const apron = plane(440, 45, pavement, -0.001, -22.5 - boundary, true);
    apron.name = 'apron';
    apron.visible = false;
    const river = plane(460, 212, water(), -0.64, -110, true);
    // The hero can start without waiting for the western shore.
    const ready = new T.TextureLoader()
      .loadAsync(islandURL)
      .then((map) => {
        map.colorSpace = plate.colorSpace;
        map.anisotropy = plate.anisotropy;
        uniforms.sidePlate.value = map;
        uniforms.islandReady.value = 1;
      })
      .catch(() => {
        console.warn('Keeping the distant shoreline');
      });
    background = { river, water, ready };
  } else {
    // The descending camera can see past all four corners. End the roof and
    // coping at the walls and tuck their bases just below the pavement.
    const width = 17.2,
      depth = 17.3,
      center = 3.35;
    const capDepth = 0.24,
      inset = 0.03;
    const overhang = capDepth - inset;
    const capOffset = capDepth / 2 - inset;
    plane(width, depth, pavement, -0.001, center, true);
    const edge = new T.Mesh(
      new T.BoxGeometry(width + 2 * overhang, 0.022, capDepth),
      new T.MeshStandardMaterial({ color: 0x465365, roughness: 0.55, metalness: 0.22 }),
    );
    for (const sign of [-1, 1]) {
      const z = center + (sign * depth) / 2;
      const end = plane(width, 0.975, barrier, 0.4775, z, false);
      if (sign > 0) end.rotation.y = Math.PI;
      const top = sign < 0 ? edge : edge.clone();
      top.position.set(0, 0.964, z + sign * capOffset);
      set.add(top);
      const wall = plane(depth, 0.975, barrier, 0.4775, center, false);
      wall.position.x = (sign * width) / 2;
      wall.rotation.y = (-sign * Math.PI) / 2;
      const cap = edge.clone();
      cap.scale.x = (depth - 2 * inset) / (width + 2 * overhang);
      cap.position.set(sign * (width / 2 + capOffset), 0.964, center);
      cap.rotation.y = wall.rotation.y;
      set.add(cap);
    }
  }
  return { set, uniforms, background };
}
