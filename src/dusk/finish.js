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

const lacquer = `
  varying vec3 body;
  varying vec3 outward;
  uniform sampler2D city;
  float bell(float value,float spread){ float p=value/spread;return exp(-p*p); }
  float spill(vec3 point){
    vec3 offset=(body-point)/vec3(.113,.112,.074);
    return exp(-dot(offset,offset));
  }
  void main(){
    vec3 eye=normalize(cameraPosition-body);
    vec3 n=normalize(outward);
    if(!gl_FrontFacing)n=-n;
    vec3 ray=reflect(-eye,n);
    float grazing=1.-max(0.,dot(eye,n));
    float clearcoat=.043+.957*pow(grazing,5.);
    float facingBack=smoothstep(.52,.99,-n.z);
    float onSide=smoothstep(.55,.96,n.x);
    float wing=smoothstep(.83,.98,body.y)*smoothstep(1.65,1.9,-body.z);
    float arch=smoothstep(1.24,1.93,-body.z);
    float falloff=.15+.85*smoothstep(.3,.72,body.y);
    float sculpt=.65+.35*max(0.,dot(n,normalize(vec3(.34,.4,-.9))));
    vec3 base=vec3(.032,.00067,.00165)*sculpt*falloff;
    base*=.20+.8*arch;
    base*=1.-.87*max(0.,-n.y);
    base*=1.-.30*wing;
    // Broad blue skylight in the clear coat, with a narrow light along the shoulder.
    float openSky=smoothstep(.025,.54,ray.y);
    float edgeStrip=bell(ray.y-.73,.13)*smoothstep(.02,.73,-ray.x+.36);
    float reflectedSky=.24*openSky+.76*edgeStrip;
    vec3 shine=vec3(.072,.17,.54)*reflectedSky*(.12+1.86*clearcoat);
    shine+=vec3(.072,.21,.64)*pow(grazing,5.)*smoothstep(-.04,.43,n.y);
    shine+=vec3(.056,.079,.28)*bell(ray.y-.32,.22)*onSide*arch*.34;
    // Light reflected from the low horizon. Sampling is tied to the reflected ray.
    float azimuth=atan(ray.x,ray.z)*.159155+.5;
    float horizonAngle=ray.y+1.45*(body.y-.689);
    float skylineU=.47+.31*sin(azimuth*8.+body.z*.676);
    float distant=texture2D(city,vec2(skylineU,.593)).r;
    horizonAngle+=.049*(distant-.23);
    vec3 reflected=texture2D(city,vec2(.18+.68*azimuth,.626+.15*clamp(horizonAngle,-.5,.5))).rgb;
    float horizon=smoothstep(-.041,-.032,horizonAngle)*(1.-smoothstep(-.009,.027,horizonAngle));
    float warmEdge=bell(horizonAngle+.035,.021);
    float visible=arch*onSide*(1.-wing)*smoothstep(.38,.61,body.y);
    vec3 warm=(vec3(.25,.052,.030)+reflected*vec3(.31,.047,.038))*horizon;
    warm+=vec3(.08,.016,.006)*warmEdge;
    float bevel=smoothstep(.11,.64,n.y);
    float silhouette=pow(grazing,8.);
    float upright=arch*smoothstep(.714,.825,body.y);
    float underWing=step(.88,body.y)*step(body.z,-1.84)*step(n.y,-.2);
    shine*=.055+.90*bevel;
    shine*=mix(1.,.13,wing);
    shine+=vec3(.13,.25,.75)*silhouette*max(0.,n.y+.11);
    shine+=vec3(.015,.057,.17)*bell(ray.y-.73,.06)*bevel;
    shine*=1.-underWing*.97;
    shine*=.075+.925*smoothstep(.53,.68,body.y);
    shine*=1.-.981*upright;
    shine+=warm*visible*(.57+.56*grazing);
    shine+=vec3(.109,.27,.84)*pow(grazing,11.)*smoothstep(.61,.82,body.y)*arch;
    shine+=vec3(.014,.034,.13)*bell(ray.y-.49,.12)*max(0.,n.y)*arch;
    base+=vec3(.03,.0002,.0002)*wing*onSide*bell(body.z+2.157,.011);
    shine+=vec3(.038,.025,.061)*visible*bell(horizonAngle-.068,.101);
    float direct=spill(vec3(.728,.655,-2.17))+.57*spill(vec3(.551,.65,-2.18));
    float bounce=direct*(.15+1.49*abs(n.y)+.32*abs(n.x));
    base+=vec3(.135,.0014,.00036)*bounce;
    float lip=bell(body.y-.511,.005)+.86*bell(body.y-.772,.0045);
    base+=vec3(.55,.005,.0012)*direct*lip*abs(n.y);
    base+=vec3(.15,.001,.002)*bell(n.x-.5,.12)*max(0.,-n.z)*arch;
    vec3 color=base+shine;
    // A dark flag keeps the broad reflection off the wing while leaving a blue edge.
    float panel = upright*onSide*(1.-smoothstep(.81,.98,grazing));
    color=mix(color,vec3(.020,.00046,.00225)+shine*.051,panel*.99);
    color+=vec3(.068,.155,.38)*bell(grazing-.925,.069)*smoothstep(.71,.84,body.y)*arch;
    color+=vec3(.034,.001,.001)*bell(n.x-.756,.06)*facingBack*arch;
    color*=mix(1.,.15,step(1.018,body.y)*step(body.z,-1.81)*step(n.y,-.12));
    color*=vec3(.97,.74,.83);
    if(body.y<.53 && body.z < -2.10){
      color=mix(color,vec3(.031,.0005,.001)+vec3(.51,.005,.002)*direct*bell(body.y-.507,.004),.89);
    }
    color *= .32+.68*smoothstep(.18,.55,body.y);

    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }
`;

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
  fitLenses(scene);
  addSkyline(scene, city);
  return scene;
}

export { focusPass } from './focus.js';
