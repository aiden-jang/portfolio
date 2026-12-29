import * as T from 'three';

// Distances are in metres. The trim and reflectors share a local axis, +Z outward.
const lensRadius = 0.0716;
const sharedVertex = `
  varying vec3 local;
  varying vec3 world;
  varying vec3 surface;
  varying vec3 axis;
  varying vec3 across;
  void main() {
    local = position;
    vec4 point = modelMatrix * vec4(position, 1.);
    world = point.xyz;
    surface = normalize(mat3(modelMatrix) * normal);
    axis = mat3(modelMatrix) * vec3(0.,0.,1.);
    across = mat3(modelMatrix) * vec3(1.,0.,0.);
    gl_Position = projectionMatrix * viewMatrix * point;
  }
`;
const common = `
  varying vec3 local;
  varying vec3 world;
  varying vec3 surface;
  varying vec3 axis;
  varying vec3 across;
  uniform float inner;
  float falloff(vec2 p, vec2 size) {
    vec2 q = p/size;
    return exp(-dot(q,q));
  }
  float noise21(vec2 p) {
    vec3 q = fract(vec3(p.xyx)*vec3(.1031, .1030, .0973));
    q += dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float ridge(float x,float center,float width) {
    float t = (x-center)/width;
    return exp(-t*t);
  }
`;

// A recessed concave reflector. Light patterns move with the ray through the lens.
const reflector =
  common +
  `
  void main(){
    vec2 p = local.xy / .0716;
    vec3 eye = normalize(cameraPosition-world);
    vec3 up = cross(axis,across);
    vec2 view = vec2(dot(across,eye),dot(up,eye))/max(.3,dot(eye,axis));
    vec2 optic = p - (view+vec2(.48,-.05))*.30;
    float r = length(p);
    float outerHot = falloff(optic-vec2(.06,-.347),vec2(.39,.215))
                   + .35*falloff(optic-vec2(-.19,-.091),vec2(.34,.43));
    float innerHot = .83*falloff(optic-vec2(-.19,.13),vec2(.24,.23))
                   + .65*falloff(optic-vec2(.17,-.263),vec2(.43,.20));
    float hot = mix(outerHot,innerHot,inner);
    float beam = mix(1.,.48,inner);
    float reflectorRing = ridge(length(optic-vec2(.04,-.10)),.50,.016);
    float light = .124+.072*(1.-p.y)+.649*falloff(optic-vec2(0.,-.18),vec2(.78,.74))+.115*reflectorRing;
    vec3 color = vec3(light,.00048,.00085) + vec3(3.75,.068,.019)*hot;
    color += vec3(3.2,.84,.34)*pow(hot,4.);
    color *= beam*(1.-.75*smoothstep(.79,1.,r));
    float incandescent=(1.54*heroGrade)*falloff(p,vec2(.81,.79));
    color+=vec3(.62,.054,.009)*incandescent*(.71+hot*.4);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }
`;

// Pressed inner prismatic plate. Facet highlights and dark valleys move with view angle.
const prisms =
  common +
  `
  void main(){
    vec2 p = local.xy/.0716;
    float r=length(p);
    vec3 eye = normalize(cameraPosition-world);
    vec2 view = vec2(dot(across,eye),dot(cross(axis,across),eye))/max(.35,dot(eye,axis));
    vec2 delta = view + vec2(.48,-.05);
    vec2 cell = p * vec2(13.50,10.3);
    cell += vec2(.023*sin(7.*p.y),.06*cos(p.x*2.8)) + p * dot(p,p)*.07;
    vec2 index = floor(cell);
    float seed = noise21(index);
    float jitter = noise21(index+2.356)-.5;
    vec2 f = fract(cell);
    vec2 fw = max(fwidth(cell),vec2(.001));
    vec2 gaps=abs(f-.5);
    vec2 border = smoothstep(vec2(.413)-fw*.40,vec2(.434)+fw*.40,gaps);
    float cavity = (1.-border.x)*(1.-.82*border.y);
    vec2 curved = f-.5;
    float arc = .054*sin(4.*curved.y+seed);
    float strip = ridge(f.x,.36 + arc + .85*delta.x+.112*jitter,.092+fw.x*.19);
    float cut = ridge(f.y,.65 + delta.y + .21*jitter,.106+fw.y*.24);
    float gleam = .64*strip+.21*cut+2.1*strip*cut+.39*ridge(f.x,.77-.33*delta.x,.065);
    vec2 q=p-.32*delta + curved*vec2(.105,.09) + vec2(jitter,seed-.5)*.042;
    float outerHot = falloff(q-vec2(.045,-.338),vec2(.48,.288))+.26*falloff(q-vec2(-.20,.01),vec2(.29,.4));
    float innerHot = .89*falloff(q-vec2(-.23,.087),vec2(.265,.26))+.64*falloff(q-vec2(.13,-.30),vec2(.40,.20));
    float hot=mix(outerHot,innerHot,inner);
    float beam=mix(1.,.41,inner);
    float radiance=(.060+.15*seed+.14*(1.-p.y)+hot*2.17)*(1.-.63*smoothstep(.78,1.,r));
    vec3 red=vec3(.56,.00038,.00082)*radiance;
    red+=vec3(1.44,.013,.002)*radiance*gleam;
    red+=vec3(2.54,.086,.013)*hot*hot*(.8+seed);
    red+=vec3(2.7,3.58,1.29)*pow(hot,2.56)*(gleam+.013)*(.52+seed);
    red*=mix(.55,1.22,seed)*beam;
    float vein = .57+.35*(.5+.5*sin(9.*p.y+5.*p.x+delta.x*10.));
    red+=vec3(.52,.003,.001)*ridge(r,.943,.016)*vein;
    float alpha=1.-cavity*(.078+.093*seed);
    vec3 color=mix(vec3(.019,.00009,.00018)+hot*vec3(.31,.001,.0004),red,cavity);
    // Only visible at macro distance. A pressed edge returns a thin white
    // line next to the ruby bevel. Its reflection tracks the viewer.
    float close=1.-smoothstep(.119,.36,length(cameraPosition-world));
    if(close>0.){
      float sx=abs(f.x-.5+.008*sin(5.4*f.y+seed));
      float sy=abs(f.y-.5+.007*sin(3.6*f.x+jitter));
      float bx=ridge(sx,.396,.014+fw.x*.35);
      float by=ridge(sy,.398,.011+fw.y*.35);
      float curl=clamp(.34+.55*sin(f.y*4.+seed*2.6+delta.y*5.),0.,1.);
      float narrow=ridge(f.x,.227+.092*cos(2.8*f.y+seed)+delta.x*.31,.022+fw.x*.21);
      float pin=bx*by+(.14+.85*curl)*bx+.28*by;
      vec3 rim=vec3(.39,.033,.009)*pin*max(.15,hot+.09);
      rim+=vec3(.60,.36,.132)*narrow*gleam*.31*hot;
      float grain=noise21(floor(cell*78.));
      color+=close*(rim+(.034*grain-.013)*cavity*vec3(.89,.46,.23));
    }
    float fade = smoothstep(.42,.96,max(fw.x,fw.y));
    color+=vec3(.31,.027,.004)*heroGrade*cavity*(.38+.62*hot)*(1.-smoothstep(.62,.99,r));
    gl_FragColor=vec4(color,alpha*(1.-fade*.67));
    #include <colorspace_fragment>
  }
`;

const cover =
  common +
  `
  void main(){
    vec3 eye=normalize(cameraPosition-world);
    vec3 n=normalize(surface);
    vec3 ray=reflect(-eye,n);
    vec2 p=local.xy/.0716;
    float r=length(p);
    float edge=pow(1.-max(0.,dot(n,eye)),4.);
    float top=clamp(.55+.42*p.y-.24*p.x,0.,1.);
    float band=ridge(ray.y,.22,.047);
    float line=ridge(r,.959,.012)+.36*ridge(r,.904,.008);
    float lip=ridge(r,.984,.009);
    float shape=.6+.32*sin(atan(p.y,p.x)*4.+ray.x*8.);
    vec3 sheen=vec3(.037,.00052,.0017) + edge*vec3(.035,.023,.031);
    sheen+=vec3(1.27,.018,.008)*line*shape+vec3(.72,.001,.0007)*lip;
    sheen+=vec3(.018,.022,.039)*band*top*top;
    sheen+=vec3(.025,.029,.10)*edge*top;
    float alpha=clamp(.029+.13*edge+.66*line+.74*lip+.07*band,.03,.91);
    gl_FragColor=vec4(sheen,alpha);
    #include <colorspace_fragment>
  }
`;

function profile(z, curve, bevel) {
  const geometry = new T.BufferGeometry();
  // Replace the centre fan with concentric rings for a smooth meniscus.
  const coords = [],
    triangles = [];
  for (let j = 0; j <= 25; j++) {
    const r = j / 25;
    const height = z + curve * (1 - r * r) - bevel * Math.pow(r, 18);
    for (let i = 0; i <= 112; i++) {
      const a = (2 * Math.PI * i) / 112;
      coords.push(lensRadius * r * Math.cos(a), lensRadius * r * Math.sin(a), height);
      if (i && j) {
        const k = j * 113 + i;
        triangles.push(k - 114, k - 1, k, k - 114, k, k - 113);
      }
    }
  }
  geometry.setIndex(triangles);
  geometry.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
  geometry.deleteAttribute('normal');
  geometry.deleteAttribute('uv');
  geometry.computeVertexNormals();
  return geometry;
}
function layer(group, inner, geometry, fragment, order) {
  const material = new T.ShaderMaterial({
    vertexShader: sharedVertex,
    fragmentShader: fragment,
    uniforms: { inner: { value: inner ? 1 : 0 } },
    transparent: order > 0,
    depthWrite: order === 0,
  });
  const mesh = new T.Mesh(geometry, material);
  mesh.renderOrder = order;
  group.add(mesh);
}
function fitLamp(scene, inner) {
  const assembly = new T.Group();
  assembly.position.set(...(inner ? [0.55142, 0.6511, -2.18086] : [0.72822, 0.65475, -2.16393]));
  assembly.rotation.order = 'YXZ';
  assembly.rotation.y = Math.PI - (inner ? 0.081 : 0.105);
  assembly.rotation.x = -0.039;
  // The old lens geometry is removed at the material group. The original trim stays.
  const shell = new T.Mesh(
    new T.CylinderGeometry(0.0756, 0.0775, 0.041, 112, 1, true),
    new T.MeshStandardMaterial({
      color: 0x28060a,
      metalness: 0.27,
      roughness: 0.34,
      side: T.DoubleSide,
    }),
  );
  shell.rotation.x = Math.PI / 2;
  shell.position.z = -0.016;
  assembly.add(shell);
  layer(assembly, inner, profile(-0.005, -0.016, 0), reflector, 0);
  layer(assembly, inner, profile(0.0015, 0.0022, 0.0002), prisms, 3);
  layer(assembly, inner, profile(0.005, 0.005, 0.0028), cover, 4);
  for (const [radius, tube, depth, color] of [
    [0.0746, 0.0037, 0.003, 0x340406],
    [0.072, 0.0015, 0.0046, 0x990504],
    [0.0713, 0.00048, 0.006, 0x99150d],
  ]) {
    const rim = new T.Mesh(
      new T.TorusGeometry(radius, tube, 10, 112),
      new T.MeshStandardMaterial({
        color,
        roughness: 0.22,
        metalness: 0.35,
        emissive: color,
        emissiveIntensity: inner ? 0.18 : 0.46,
      }),
    );
    rim.position.z = depth;
    assembly.add(rim);
  }
  // Small fixing moulded into the bottom of each lens.
  const stud = new T.Mesh(
    new T.SphereGeometry(0.0036, 20, 12),
    new T.MeshPhysicalMaterial({
      color: 0x320204,
      clearcoat: 1,
      roughness: 0.17,
      emissive: 0x280304,
    }),
  );
  stud.position.set(-0.002, -0.06, 0.0066);
  assembly.add(stud);
  scene.add(assembly);
}
// Every camera sees the same physical lenses. Clones share the geometry
// and shader materials, including the full prism grid used by the macro shot.
let assembly;
export function fitLenses(scene, bothSides = false) {
  if (!assembly) {
    assembly = new T.Group();
    fitLamp(assembly, false);
    fitLamp(assembly, true);
  }
  const lenses = new T.Group();
  lenses.add(assembly.clone());
  if (bothSides) {
    const twin = assembly.clone();
    twin.scale.x = -1;
    lenses.add(twin);
  }
  scene.add(lenses);
  return lenses;
}
