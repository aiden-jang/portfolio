import fragmentShaderSource from './shaders/paint.glsl?raw';
import waterfront from './shaders/waterfront.glsl?raw';
import terrace from './shaders/terrace.glsl?raw';
import * as T from 'three';

// Two optical layers. A pigmented base with a dielectrically coated surface.
// The environment is sampled in world space, so its highlights travel with the view.
const vertexShader = `
  varying vec3 P;
  varying vec3 N;
  void main(){
    vec4 at=modelMatrix*vec4(position,1.);
    P=at.xyz;
    N=normalize(mat3(modelMatrix)*normal);
    gl_Position=projectionMatrix*viewMatrix*at;
  }
`;
const fragmentShader = waterfront + terrace + fragmentShaderSource;
export function rosso(city, district) {
  return new T.ShaderMaterial({
    uniforms: { city: { value: city }, district: { value: district }, profile: { value: 0 } },
    vertexShader,
    fragmentShader,
    side: T.DoubleSide,
  });
}

export function polish(model, uniforms) {
  model.traverse((part) => {
    if (!part.isMesh) return;
    const m = part.material;
    if (m.name === 'Plastic_-_Matte_Black') intakeScreen(m);
    if (m.name === 'material') {
      m.color.setRGB(0.37, 0.39, 0.435);
      m.metalness = 0.91;
      m.roughness = 0.304;
      m.envMapIntensity = 0.68;
      m.onBeforeCompile = (s) => {
        s.uniforms.rimProfile = uniforms.profile;
        s.uniforms.rimSky = uniforms.city;
        s.vertexShader =
          'varying vec3 rimPos;\n' +
          s.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n rimPos=(modelMatrix*vec4(position,1.)).xyz;',
          );
        s.fragmentShader =
          'varying vec3 rimPos;\nuniform float rimProfile;\nuniform sampler2D rimSky;\n' +
          waterfront +
          terrace +
          s.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
          float r=length(rimPos.yz-vec2(rimPos.z<0.?.3335:.323,rimPos.z<0.?-1.3194:1.133));
          float cut=.45+.55*smoothstep(.816,.976,abs(rimPos.x));
          float polishLine=sin(4600.*r)*.024;
          float fade=smoothstep(.077,.21,rimPos.y);
          outgoingLight*=cut*(.52+.48*fade)*(1.+polishLine);
          outgoingLight+=vec3(.038,.065,.098)*smoothstep(.215,.243,r)*fade*cut;
          outgoingLight+=vec3(.021,.028,.039)*cut*fade*smoothstep(.905,.962,abs(rimPos.x));
          {
            vec3 n=inverseTransformDirection(normal,viewMatrix);
            vec3 ray=reflect(normalize(rimPos-cameraPosition),n);
            vec3 light=rimProfile==5.?waterfrontReflection(rimSky,ray,rimPos,.62)
                                     :terraceLight(rimSky,ray,rimPos,.48);
            float lip=smoothstep(.201,.226,r);
            float bevel=exp(-abs(r-.219)*245.);
            if(rimProfile!=5.){
              outgoingLight/=1.+1.8*outgoingLight;
              light+=vec3(.031,.048,.092)*smoothstep(.04,.68,ray.y);
              light*=.51;
            }
            outgoingLight*=mix(.64,1.06,smoothstep(.045,.19,r));
            outgoingLight+=(light*(.18+.44*lip)+vec3(.12,.125,.136)*bevel)*fade*cut;
          }
          #include <opaque_fragment>`,
          );
      };
    }
    if (m.name === 'material_9') {
      m.color.setRGB(0.016, 0.017, 0.021);
      m.roughness = 0.7;
      m.envMapIntensity = 0.21;
      rubber(m);
    }
    if (m.name === 'Translucent') {
      m.opacity = 0.73;
      m.envMapIntensity = 0.94;
      m.roughness = 0.106;
    }
    if (m.name === 'Headlight_Glass') {
      m.roughness = 0.18;
      m.envMapIntensity = 1.4;
    }
    if (m.name === 'Headlight_Glass' || m.name === 'material_14') {
      // The lower reflectors sit behind a separate curved fairing.
      m.onBeforeCompile = (s) => {
        s.uniforms.angleId = uniforms.profile;
        s.vertexShader =
          'varying vec3 optic;\n' +
          s.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n optic=(modelMatrix*vec4(position,1.)).xyz;',
          );
        s.fragmentShader =
          'varying vec3 optic;\nuniform float angleId;\n' +
          s.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
          if(angleId!=5.&&optic.z>1.88&&optic.y<.51&&abs(optic.x)>.536){
            if(abs(optic.x)>.645) {
              vec2 uv=(vec2(abs(optic.x),optic.y)-vec2(.7147,.4493))/vec2(.064,.0314);
              float bevel=smoothstep(.8,.994,max(abs(uv.x),abs(uv.y)));
              float line=.68+.23*cos(uv.x*43.)+.09*cos(uv.y*18.);
              float flash=.46+.62*exp(-abs(uv.y-.25)*2.3);
              vec3 reflector=mix(vec3(.087,.096,.122),vec3(.32,.075,.009),smoothstep(.32,.395,uv.x));
              outgoingLight+=reflector*line*flash*(1.-.91*bevel);
            }else{
            vec2 p=(vec2(abs(optic.x),optic.y)-vec2(.5927,.4555))/vec2(.049,.043);
            float flutes=.5+.5*cos(p.x*32.);
            float lip=smoothstep(.78,.95,max(abs(p.x),abs(p.y)));
            float cut=exp(-abs(p.y+.22)*5.);
            vec3 beam=vec3(.109,.131,.166)*(.42+.58*flutes);
            beam+=vec3(.124,.082,.043)*cut;
            outgoingLight+=beam*(1.-.92*lip);
            diffuseColor.a=.86;
            }
          }
          #include <opaque_fragment>`,
          );
      };
    }
  });
}

// Light is mounted on the pop-up lenses of the supplied model.
export function frontOptics(profile) {
  const group = new T.Group();
  const glass = new T.ShaderMaterial({
    uniforms: { profile },
    vertexShader: `varying vec2 local;
      void main(){local=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
      varying vec2 local;
      uniform float profile;
      void main(){
        vec2 p=abs(local);
        float r=length(max(p-vec2(.85,.67),0.)*vec2(1.,.45));
        if(r>.13)discard;
        float facets=.87+.075*sin(57.*local.x)+.035*sin(47.*local.y);
        vec3 c;
        if(profile==5.){
          float core=exp(-dot(p,p)*3.5);
          c=(vec3(.69,.397,.213)+vec3(2.62,1.96,1.39)*core)*facets;
        }else{
          // The hot filament sits behind a fluted glass face and a darker gasket.
          float phase = local.x*49.+local.y*.31;
          float ribs = (.5+.5*cos(phase))*(1.-smoothstep(1.4,4.,fwidth(phase)));
          vec2 film = local*vec2(2.92,2.24);
          float bulb = exp(-dot(film,film));
          float edge = smoothstep(.65,.975,max(p.x,p.y));
          float reflector = (.59+.43*ribs)*(.54+.46*facets);
          c=vec3(.54,.345,.183)*reflector*(1.-.55*smoothstep(.52,.98,p.y));
          c+=vec3(1.98,1.54,1.06)*bulb*(.78+.32*ribs);
          c+=vec3(.39,.306,.191)*exp(-abs(local.y+.49)*18.)*(.68+.32*ribs);
          c*=1.-.58*edge;
        }
        c*=1.-.78*smoothstep(.06,.131,r);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const context = c.getContext('2d');
  const g = context.createRadialGradient(64, 64, 0, 64, 64, 63);
  for (const [offset, color] of [
    [0, '#fff7dfef'],
    [0.21, '#ffd6917b'],
    [0.48, '#ff9a461e'],
    [1, '#ff782700'],
  ])
    g.addColorStop(offset, color);
  context.fillStyle = g;
  context.fillRect(0, 0, 128, 128);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const flare = new T.SpriteMaterial({
    map,
    opacity: 0.68,
    blending: T.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  for (const side of [-1, 1]) {
    const panel = new T.Mesh(new T.PlaneGeometry(0.231, 0.098), glass);
    panel.position.set(side * 0.678, 0.633, 1.756);
    panel.rotation.x = 0.057;
    group.add(panel);
    const halo = new T.Sprite(flare);
    halo.position.set(side * 0.678, 0.634, 1.772);
    halo.scale.set(0.7, 0.47, 1);
    halo.renderOrder = 8;
    group.add(halo);
    const bulb = new T.PointLight(0xffc981, 0.054, 0.52, 2);
    bulb.position.set(side * 0.678, 0.632, 1.84);
    group.add(bulb);
  }
  return { group, flare };
}

function rubber(m) {
  m.roughnessMap = null;
  m.metalnessMap = null;
  m.roughness = 0.84;
  if ('clearcoat' in m) m.clearcoat = 0;
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 sidewall;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n sidewall=(modelMatrix*vec4(position,1.)).xyz;',
      );
    shader.fragmentShader =
      'varying vec3 sidewall;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      bool rear=sidewall.z<0.;
      vec2 q=sidewall.yz-(rear?vec2(.3335,-1.3194):vec2(.306,1.133));
      float radius=length(q);
      float outer=rear?.3335:.306;
      float t=(radius-.244)/(outer-.244);
      float dist=abs(sidewall.x);
      float rib=sin(740.*radius);
      float ridge=exp(-pow(abs(radius-.259)*620.,2.))+exp(-pow(abs(radius-outer+.019)*630.,2.));
      float grain=fract(52.982*fract(dot(floor(sidewall.yz*980.),vec2(.06711056,.00583715))));
      float groove=abs(sin(atan(q.y,q.x)*72.+dist*13.));
      float tread=(1.-smoothstep(.04,.14,groove))*smoothstep(.78,1.,t);
      float sun=smoothstep(-.21,.29,q.x);
      outgoingLight=min(outgoingLight*.47,vec3(.036,.042,.053));
      outgoingLight+=vec3(.003,.0045,.007)*(.47+sun)*(.79+.15*rib+ridge*.73+.27*grain);
      outgoingLight*=.38+.62*smoothstep(.01,.29,sidewall.y);
      outgoingLight*=1.-.64*tread;
      #include <opaque_fragment>`,
      );
  };
}

// Recessed expanded metal on the existing black backing inside the duct.
// Its local position and screen derivatives keep the weave stable as we pass.
function intakeScreen(m) {
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 duct;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n duct=(modelMatrix*vec4(position,1.)).xyz;',
      );
    s.fragmentShader =
      'varying vec3 duct;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 rear=vec3(abs(duct.x),duct.yz)-vec3(.6891,.7293,-.9315);
      vec2 xy=vec2(dot(rear,vec3(.855,0.,-.518)),dot(rear,vec3(.059,.994,.097)));
      vec2 grid=vec2(xy.x+.74*xy.y,xy.x-.74*xy.y)*119.;
      vec2 footprint=fwidth(grid);
      if(abs(dot(rear,vec3(.514,-.114,.850)))<.002 && dot(xy,xy)<.009){
        vec2 d=abs(fract(grid)-.5);
        vec2 wire=1.-smoothstep(vec2(.041)-footprint*.4,vec2(.112)+footprint*.46,d);
        float seam=max(wire.x,wire.y);
        float catchLight=.25+.75*smoothstep(-.048,.057,xy.x+.58*xy.y);
        vec3 steel=vec3(.025,.044,.085)*catchLight;
        steel+=vec3(.078,.022,.014)*smoothstep(.01,.064,xy.x)*(.31+.69*wire.y);
        float aa=smoothstep(.36,.97,max(footprint.x,footprint.y));
        outgoingLight=vec3(.0012,.0013,.0022)+steel*mix(seam,.14,aa)*.70;
      }
      #include <opaque_fragment>`,
      );
  };
}
