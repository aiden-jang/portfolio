import edgeSource from './shaders/edge.glsl?raw';
import rearSource from './shaders/rear.glsl?raw';
import lacquerSource from './shaders/lacquer.glsl?raw';
import terrace from './shaders/terrace.glsl?raw';
import * as T from 'three';
import { fitLenses } from './optics.js';

const panelVertex = `
  varying vec3 body;
  varying vec3 outward;
  void main(){
    vec4 world=modelMatrix*vec4(position,1.);
    body=world.xyz;
    outward=normalize(mat3(modelMatrix)*normal);
    gl_Position=projectionMatrix*viewMatrix*world;
  }
`;

const lacquer = terrace + rearSource + lacquerSource;

export function widePaint(city) {
  return new T.ShaderMaterial({
    uniforms: { city: { value: city } },
    defines: { WIDE: 1 },
    vertexShader: panelVertex,
    fragmentShader: lacquer,
    side: T.DoubleSide,
  });
}

function addSkyline(scene, city) {
  // The entire skyline stays fixed in world space, 32 m behind the parked car.
  const center = new T.Vector3(0.635, 0.654, -2.18);
  const angle = (26.85 * Math.PI) / 180;
  const right = new T.Vector3(-Math.cos(angle), 0, -Math.sin(angle));
  const towardCamera = new T.Vector3(Math.sin(angle), 0, -Math.cos(angle));
  const scale = 33.43 / 1.43;
  const block = new T.Mesh(
    new T.PlaneGeometry(2.02 * scale, (2.02 * scale * 941) / 1672),
    new T.ShaderMaterial({
      uniforms: { city: { value: city } },
      vertexShader: `
      varying vec2 tex;
      void main(){
        tex=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 tex;
      uniform sampler2D city;
      void main(){
        vec3 c=texture2D(city,tex).rgb;
        float bright=smoothstep(.10,.58,c.r-c.b*.35);
        vec3 blue=vec3(.004,.009,.023)+vec3(.067,.105,.275)*c.b;
        vec3 dusk=blue*vec3(.76,.84,1.)+c*vec3(.078,.046,.032);
        vec3 back=mix(c*vec3(.12,.18,.31),dusk,smoothstep(.036,.205,c.b));
        back+=vec3(.72,.33,.154)*bright*bright*smoothstep(.24,.73,c.g+.29*c.r);
        back=mix(back,vec3(.022,.037,.105)+.09*c.b,smoothstep(.14,.27,c.r)*(1.-smoothstep(.32,.72,c.g))*.79);
        back*=.13+.87*smoothstep(.385,.611,tex.x);
        gl_FragColor=vec4(back,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  block.position
    .copy(center)
    .addScaledVector(towardCamera, -32)
    .addScaledVector(right, -0.151 * scale);
  block.position.y += 0.194 * scale - 32 * 0.073;
  block.rotation.y = Math.PI - angle;
  scene.add(block);
}

export function detailScene(model, city, environment, refined = false) {
  const scene = new T.Scene();
  scene.background = new T.Color('#071127');
  scene.environment = environment;
  scene.environmentIntensity = refined ? 0.084 : 0.069;
  const shell = new T.ShaderMaterial({
    uniforms: { city: { value: city } },
    vertexShader: panelVertex,
    fragmentShader: lacquer,
    side: T.DoubleSide,
  });
  model.traverse((part) => {
    if (!part.isMesh) return;
    const name = part.material.name;
    if (name === 'Metallic') {
      part.material = shell;
      return;
    }
    if (name === 'material_7') {
      part.visible = false;
      return;
    }
    const m = (part.material = part.material.clone());
    if (m.transmission) m.transmission = 0;
    if (m.emissive) m.emissiveIntensity *= 0.065;
    if (name === 'Translucent') {
      m.color.set('#071126');
      m.opacity = 0.987;
      m.depthWrite = true;
      m.roughness = 0.18;
      m.envMapIntensity = 0.25;
    }
    if (name === 'material_17' || name === 'material_20' || name === 'Plastic_-_Matte_Black') {
      m.onBeforeCompile = (shader) => {
        shader.vertexShader =
          'varying vec3 surfacePoint;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n surfacePoint=(modelMatrix*vec4(position,1.)).xyz;',
          );
        shader.fragmentShader =
          'varying vec3 surfacePoint;\n' +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
          vec3 lampDelta=surfacePoint-vec3(.728,.655,-2.155);
          vec3 lampDelta2=surfacePoint-vec3(.551,.65,-2.16);
          float localGlow=exp(-dot(lampDelta,lampDelta)*60.)+.55*exp(-dot(lampDelta2,lampDelta2)*72.);
          outgoingLight*=.35;
          outgoingLight+=vec3(.015,.00024,.00030)*localGlow;
          #include <opaque_fragment>`,
          );
      };
    }
  });
  scene.add(model);
  const sky = new T.DirectionalLight(0x779fff, refined ? 0.76 : 0.61);
  sky.position.set(-2, 4, 2);
  scene.add(sky, new T.HemisphereLight(0xa4bcff, 0x301014, 0.088));
  const red = new T.PointLight(0xff1c09, 0.0045, 0.37, 2);
  red.position.set(0.727, 0.643, -2.247);
  scene.add(red);
  // Keep the same number of light slots across the cut to the macro lens.
  // These zero-power lights contribute no energy.
  scene.add(new T.PointLight(0, 0, 1), new T.DirectionalLight(0, 0), new T.DirectionalLight(0, 0));
  fitLenses(scene);
  addSkyline(scene, city);
  return scene;
}

// A depth-aware gather preserves the sharp lens perimeter against the defocused skyline.
export function focusPass(samples = 0) {
  const color = new T.WebGLRenderTarget(2, 2, {
    samples,
    minFilter: T.LinearMipMapLinearFilter,
    generateMipmaps: true,
    colorSpace: T.SRGBColorSpace,
    depthTexture: new T.DepthTexture(2, 2, T.UnsignedIntType),
  });
  const uniforms = {
    picture: { value: color.texture },
    depth: { value: color.depthTexture },
    grade: { value: 0 },
    pixel: { value: new T.Vector2() },
    focus: { value: 1.45 },
    aperture: { value: 1 },
    distances: { value: new T.Vector2(0.04, 80) },
    taps: { value: 15 },
    strength: { value: 1 },
    dolly: { value: 0 },
    principal: { value: new T.Vector2() },
  };
  const pass = new T.Scene();
  const lens = new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    vertexShader: `
      varying vec2 v;
      void main(){
        v=uv;gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader: `
      uniform sampler2D picture;
      uniform sampler2D depth;
      uniform vec2 pixel;
      uniform vec2 distances;
      uniform float focus;
      uniform float aperture;
      uniform float grade;
      uniform float taps;
      uniform float strength;
      uniform float dolly;
      uniform vec2 principal;
      varying vec2 v;
      ${samples ? '' : edgeSource}
      float circle(vec2 uv) {
        float z=texture2D(depth,uv).x;
        float invZ=mix(1./distances.x,1./distances.y,z);
        return smoothstep(.048,1.,abs(1.-focus*invZ))*aperture;
      }
      float grain(vec2 p){
        return fract(52.982*.999*fract(dot(p,vec2(.06711056,.00583715))));
      }
      void main(){
        float coc=circle(v)*strength;
        vec3 base=textureLod(picture,v,0.).rgb;
        vec3 col=${samples ? 'base' : 'smoothDeck(base,coc)'};
        // With full diffusion the spill replaces the entire depth gather.
        if(coc>.34 && dolly<.736){
          vec2 d=vec2(1.,0.);
          float weight=1.;
          float level=max(0.,log2(max(1.,coc*.31)));
          for(int i=0;i<15;++i){
            if(float(i)>=taps)break;
            vec2 uv=v+pixel*d*sqrt((float(i)+.5)/taps)*coc;
            float keep=smoothstep(-1.5,.0,circle(uv)-coc*.67);
            col+=textureLod(picture,uv,level).rgb*keep;
            weight+=keep;
            d=mat2(-.73737,.67549,-.67549,-.73737)*d;
          }
          col/=weight;
        }
        float mip=clamp(log2(aperture),1.,5.5);
        vec3 glow=textureLod(picture,v,mip).rgb*.36+textureLod(picture,v,mip+1.8).rgb*.64;
        col+=max(glow-vec3(.034),vec3(0.))*vec3(.16,.031,.012);
        float ruby=smoothstep(.04,.18,col.r-.7*col.b);
        col*=mix(vec3(.92,.95,1.),vec3(1.13,.93,.66),ruby);
        col+=mix(vec3(.00034,.00056,.00117),vec3(.001,.0,.0002),ruby);
        col*=1.-.27*dot(v-.5,v-.5);
        if(grade>.5){
          vec3 halation=max(vec3(0.),glow-vec3(.075));
          col+=halation*vec3(.082,.025,.008);
          col*=vec3(1.055,1.025,1.04);
          col+=vec3(.00032,.00041,.00071);
        }
        if(dolly>.49){
          // A macro lens loses the outer field before the central prism.
          // Keep its specular highlights sharp until we reach the glass.
          vec2 rd=(v-principal)*min(pixel.x,pixel.y)/pixel;
          float macro=smoothstep(.473,.733,dolly);
          float iris=1.-smoothstep(.627,.805,dolly);
          float radius=mix(.017,.604,iris*iris*.39+.61*iris);
          float rr=dot(rd,rd)/(radius*radius);
          float mask=exp(-3.1*rr);
          vec3 off=vec3(.00152,.00335,.00857);
          // Light scatters across neighbouring facets at the minimum focus
          // distance. Extinguish the grid before revealing any coastline.
          float diffusion=smoothstep(.629,.736,dolly);
          vec3 neighbour=textureLod(picture,v,mip+2.4).rgb;
          vec3 lampTint=vec3(.69,.108,.036)*exp(-19.*rr);
          vec3 spill=mix(glow,neighbour,.94)*vec3(.68,.325,.185);
          float hold=smoothstep(.595,.73,dolly);
          col*=mix(1.,.64,hold);
          spill=mix(spill,vec3(.19,.018,.004),smoothstep(.731,.795,dolly));
          vec3 exposed=mix(col,spill+lampTint,diffusion);
          exposed+=diffusion*vec3(.033,.001,.0004)*exp(-rr);
          col=mix(col,off+exposed*mask,macro);
        }
        col=mix(base,col,strength);
        gl_FragColor=vec4(col,1.);
        gl_FragColor=sRGBTransferOETF(gl_FragColor);
        gl_FragColor.rgb+=(grain(gl_FragCoord.xy)-.5)*.012*strength;
      }`,
  });
  pass.add(new T.Mesh(new T.PlaneGeometry(2, 2), lens));
  function renderDetail(
    renderer,
    scene,
    camera,
    rect,
    distance,
    amount = 1,
    refined = false,
    strength = 1,
    dolly = 0,
  ) {
    const { x, y, w, h, phone } = rect;
    color.setSize(w, h);
    uniforms.pixel.value.set(1 / w, 1 / h);
    uniforms.distances.value.set(camera.near, camera.far);
    uniforms.focus.value = distance;
    uniforms.grade.value = Number(refined);
    uniforms.taps.value = rect.moving ? (rect.light ? 3 : 6) : 15;
    uniforms.strength.value = strength;
    uniforms.dolly.value = dolly;
    const projection = camera.projectionMatrix.elements;
    uniforms.principal.value.set((1 - projection[8]) * 0.5, (1 - projection[9]) * 0.5);
    uniforms.aperture.value = Math.max(2, h * (phone ? 0.0075 : 0.0095) * amount);
    renderer.setRenderTarget(color);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.setViewport(x, y, w, h);
    renderer.setScissor(x, y, w, h);
    renderer.setScissorTest(true);
    renderer.render(pass, camera);
    renderer.setScissorTest(false);
  }
  renderDetail.compile = (renderer, camera) => renderer.compileAsync(pass, camera);
  renderDetail.reserve = (renderer, w, h) => {
    color.setSize(w, h);
    renderer.initRenderTarget(color);
  };
  return renderDetail;
}
