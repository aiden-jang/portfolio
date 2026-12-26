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
  `
  void main(){
    vec2 span = river>.5 ? vec2(19.12,10.47) : vec2(7.21,3.97);
    float scale = river>.5 ? 21.55/(21.55+215.) : 8.85/(8.85+96.);
    vec2 anchor = river>.5 ? vec2(.482,.243) : vec2(.601,.496);
    float level = river>.5 ? 1.24 : .963;
    if(river<.5&&profile==2.)anchor.x=.563;
    if(river<.5&&profile==3.)anchor.y=.538;
    vec2 uv=anchor+vec2(place.x,place.y-level)*scale/span;
    float low=river>.5?.21:.502;
    vec3 col=texture2D(plate,vec2(mirrored(uv.x),clamp(uv.y,low,1.))).rgb;
    if(river<.5&&profile>0.)col=mix(vec3(.008,.014,.029),col,smoothstep(.501,.529,uv.y));
    col=mix(col,vec3(.0026,.009,.030),smoothstep(.80,1.68,uv.y));
    if(river>.5){
      col=mix(col,vec3(.037,.053,.089),.115);
    }
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }
`;
const water =
  common +
  `
  uniform float time;
  void main(){
    // The reflections are anchored to the buildings. Ripples live in water coordinates.
    vec3 eye=(localFrame*vec4(cameraPosition,1.)).xyz;
    vec3 sight=place-eye;
    float distanceAlong=(-215.-eye.z)/sight.z;
    float x=eye.x+sight.x*distanceAlong;
    float u=.482+x*(21.55/236.55)/19.12;
    float v=clamp(1.-(place.z+4.4)/-211.,0.,1.);
    vec2 p=place.xz;
    float ripple=noise(p*vec2(.72,2.7)+vec2(-time*.34,.21*time))-.5;
    float chop=noise(p*vec2(2.5,8.1)+vec2(.14*time,time*.39))-.5;
    vec2 uv=vec2(mirrored(u+ripple*.006+chop*.003),.224-.037*pow(v,3.)+.004*chop);
    vec3 col=texture2D(plate,uv).rgb;
    vec3 reflected=texture2D(plate,vec2(mirrored(u+.006*ripple),.246+.018*abs(chop))).rgb;
    col=col*(1.+ripple*.21+chop*.28)+reflected*vec3(.102,.073,.057)*max(0.,.12+ripple+chop);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }
`;
const barrier =
  common +
  `
  void main(){
    float u=mirrored(.58+place.x/11.4);
    vec3 col=texture2D(plate,vec2(u,.348+.139*place.y)).rgb;
    col*=.65+.31*smoothstep(.01,.18,place.y);
    col+=vec3(.005,.009,.012)*smoothstep(.935,.966,place.y);
    col*=.83+.17*noise(vec2(place.x*17.,place.y*2.5));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }
`;
const pavement =
  common +
  `
  uniform sampler2D reflection;
  uniform vec4 region;
  uniform vec2 pixel;
  uniform vec4 leftStreak;
  uniform vec4 rightStreak;

  float pool(vec2 screen,vec4 light,vec2 perturb){
    vec2 direction=light.zw-light.xy;
    float t=dot(screen-light.xy,direction)/max(.00001,dot(direction,direction));
    float lateral=(screen.x-light.x-t*direction.x)/pixel.x*pixel.y;
    float strength=smoothstep(.008,.23,t)*(1.-smoothstep(1.02,1.8,t));
    float axis=abs(lateral+.016*perturb.x);
    float w=.038+.030*clamp(t,0.,1.);
    return strength*(.76*exp(-axis*axis/(w*w))+.24*exp(-axis*axis/(w*w*4.8)));
  }
  void main(){
    float d=mix(8.85,21.55,river);
    float zoom=d/max(.4,d-place.z);
    float u=mix(.586,.479,river)+place.x*zoom/mix(7.21,19.93,river);
    float v=mix(.501,.242,river)-mix(.958/3.97,1.24/10.65,river)*zoom;
    v=min(mix(.337,.129,river),v);
    if(v<.008)v=.008+min(.11,.008-v);
    vec3 col=texture2D(plate,vec2(mirrored(u),v)).rgb;
    vec2 p=place.xz;
    float aggregate=noise(p*vec2(3.9,6.7))-.5;
    float fine=noise(p*vec2(31.,53.))-.5;
    float fleck=noise(p*vec2(63.,85.))-.5;
    float puddle=noise(p*vec2(1.24,1.89));
    col*=1.+aggregate*.26+fine*.27+fleck*.22;
    col+=vec3(.0012,.0028,.0061)*(.5+aggregate)*puddle;
    if(river<.5){
      vec2 screen=(gl_FragCoord.xy-region.xy)/region.zw;
      vec2 pert=vec2(aggregate+.6*fine,noise(p*vec2(6.5,17.))-.5+fleck*.81);
      float wet=clamp(.43+puddle*.27+fine*.48+fleck*.30,0.,1.);
      vec2 blur=vec2(.012,.025)*(1.4-.8*wet);
      vec2 uv=vec2(screen.x,1.-screen.y)+blur*pert;
      vec4 sampleSum=vec4(0.);
      for(int i=-3;i<=3;i++){
        vec2 tap=uv+blur*vec2(.073,.28)*float(i);
        sampleSum+=texture2D(reflection,clamp(tap,vec2(.001),vec2(.999)));
      }
      vec4 reflected=sampleSum/7.;
      col=mix(col,reflected.rgb,.28*wet*reflected.a);
      float streaks=pool(screen,leftStreak,pert)+pool(screen,rightStreak,pert);
      float cracks=noise(p*vec2(11.,24.))-.5;
      float roughness=max(.01,.43+1.3*fine+.85*fleck+.65*cracks);
      col+=vec3(.62,.024,.008)*streaks*wet*(.17+.87*roughness)*float(profile==0.||profile==3.);
      if(revised>.5){
        vec2 flow=vec2(.012*pert.x,.053*(pert.y+aggregate));
        vec4 lowRef=texture2D(reflection,clamp(vec2(screen.x,1.-screen.y)+flow,vec2(0.),vec2(1.)));
        col=mix(col,lowRef.rgb*vec3(.66,.75,.94),.29*wet*lowRef.a);
        float pools=pool(screen,leftStreak,pert*.65)+pool(screen,rightStreak,pert*.65);
        float streakMask=.39+.52*wet+.32*aggregate+.25*fleck;
        if(profile==0.)col+=vec3(.35,.037,.012)*pools*streakMask*roughness;
        if(profile==2.)col+=vec3(.28,.147,.072)*pools*streakMask*roughness;
        col+=vec3(.0025,.005,.010)*wet*(.58+aggregate);
      }
    }
    // Contact shadows are fixed to the tyre patches and the underside of the car.
    vec2 foot=max(abs(world.xz)-vec2(.71,1.81),vec2(0.));
    float shade=.83*gaussian(foot,vec2(.43,.48))+.23*gaussian(foot,vec2(.8,.83));
    vec2 tire=vec2(abs(world.x)-.802,world.z);
    shade+=.86*gaussian(tire-vec2(0.,1.14),vec2(.26,.29));
    shade+=.97*gaussian(tire+vec2(0.,1.32),vec2(.26,.30));
    shade+=.16*exp(-pow(abs(place.z+mix(5.3,4.6,river))/.36,2.));
    col=mix(col,vec3(.0004,.0006,.0013),min(.985,shade));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }
`;

function makeRail(set) {
  const concrete = new T.MeshStandardMaterial({ color: 0x5a504d, roughness: 0.98 });
  const metal = new T.MeshStandardMaterial({ color: 0x18202e, roughness: 0.51, metalness: 0.61 });
  const curb = new T.Mesh(new T.BoxGeometry(80, 0.135, 0.26), concrete);
  curb.position.set(0, 0.057, -4.53);
  set.add(curb);
  const top = new T.Mesh(new T.CylinderGeometry(0.028, 0.028, 80, 12), metal);
  top.rotation.z = Math.PI / 2;
  top.position.set(0, 0.59, -4.55);
  set.add(top);
  const posts = new T.InstancedMesh(new T.CylinderGeometry(0.027, 0.03, 0.49, 10), metal, 29);
  const transform = new T.Matrix4();
  for (let i = 0; i < 29; i++)
    posts.setMatrixAt(i, transform.makeTranslation((i - 14) * 2.632 + 0.51, 0.35, -4.55));
  set.add(posts);
}

export function locationSet(isRiver, plate) {
  const set = new T.Group();
  set.rotation.y = Math.PI - ((isRiver ? 90 : 38.5) * Math.PI) / 180;
  set.updateMatrixWorld(true);
  const uniforms = {
    plate: { value: plate },
    revised: { value: 0 },
    profile: { value: 0 },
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
  plane(480, 410, buildings, 0, isRiver ? -215 : -96, false);
  const boundary = isRiver ? 4.6 : 5.3;
  plane(92, 42, pavement, -0.001, 21 - boundary, true);
  if (isRiver) {
    makeRail(set);
    plane(460, 212, water, -0.64, -110, true);
  } else {
    plane(86, 0.965, barrier, 0.4825, -5.3, false);
    const edge = new T.Mesh(
      new T.BoxGeometry(86, 0.022, 0.24),
      new T.MeshStandardMaterial({ color: 0x465365, roughness: 0.55, metalness: 0.22 }),
    );
    edge.position.set(0, 0.964, -5.39);
    set.add(edge);
  }
  return { set, uniforms };
}
