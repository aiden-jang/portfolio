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
const fragmentShader = `
  varying vec3 P;
  varying vec3 N;
  uniform sampler2D city;
  uniform float profile;
  float sq(float x){return x*x;}
  float strip(float x,float width){return exp(-sq(x/width));}
  float soft(float d,float width){return 1.-smoothstep(width*.5,width,abs(d));}
  float spark(vec3 delta,vec3 size){vec3 v=delta/size;return exp(-dot(v,v));}
  float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){
    vec3 eye=normalize(cameraPosition-P);
    vec3 n=normalize(N);
    if(!gl_FrontFacing)n=-n;
    vec3 ray=reflect(-eye,n);
    float grazing=1.-clamp(dot(n,eye),0.,1.);
    float fresnel=.041+.959*pow(grazing,5.);
    float side=abs(n.x);
    float up=max(0.,n.y);
    float wing=smoothstep(1.64,1.92,-P.z)*smoothstep(.803,.925,P.y);
    float shade=smoothstep(.14,.58,P.y);
    float roof=smoothstep(.91,1.13,P.y)*(1.-wing);
    float shoulder=smoothstep(.53,.69,P.y)*(1.-wing);
    float back=smoothstep(.39,.94,-n.z);
    float front=smoothstep(.68,1.7,P.z);
    float notch=step(.88,P.y)*step(P.z,-1.84)*step(n.y,-.12);
    float bodyLight=clamp(dot(n,normalize(vec3(.74,.38,-.49))),0.,1.);
    float fill=clamp(dot(n,normalize(vec3(.42,.27,.79))),0.,1.);
    float red=.045+.074*bodyLight+.057*fill;
    red*=.53+.49*shade;
    red*=1.-.54*wing;
    red*=1.-.39*smoothstep(.56,.68,P.y)*side;
    red*=1.-.19*back;
    red*=1.-.19*roof;
    red*=.31+.69*smoothstep(-.55,.015,n.y);
    red+=.031*strip(P.y-.407,.102)*side;
    red+=.052*strip(P.y-.577,.057)*side;
    red+=.028*front*up;
    vec3 pigment=red*vec3(1.,.012,.019);
    vec3 c=pigment*(1.-.54*fresnel);

    // Distant skyline, dusk band, two long strip lights and negative fill.
    float a=atan(ray.x,ray.z)*.159155+.5;
    float x=.49+.46*sin(5.8*a+.21*P.z);
    float level=ray.y+.72*(P.y-.614);
    vec3 skyline=texture2D(city,vec2(x,.54+.116*clamp(level,-.26,2.))).rgb;
    float roofEdge=.024*(texture2D(city,vec2(x,.588)).r-.25);
    float lit=smoothstep(-.014,.001,level+roofEdge);
    float band=lit*(1.-smoothstep(.068,.109,level));
    float flare=strip(level-.022,.014);
    float sky=smoothstep(.017,.44,ray.y);
    float flag=1.-.91*soft(ray.y-.31,.28)*side;
    vec3 env=vec3(.018,.041,.083)+sky*vec3(.084,.181,.404);
    env+=skyline*vec3(.64,.67,.87)*smoothstep(-.1,.09,level);
    env*=flag;
    float taper=.56+.44*strip(P.z-.12,1.25);
    vec3 sun=vec3(1.18,.39,.225)*band+vec3(1.33,.37,.169)*flare;
    sun+=vec3(.58,.114,.071)*strip(level-.069,.076);
    env+=sun*taper*side*(1.-wing)*.82;
    // A long silver reflector sits just above the sunset line. It breaks at the intake.
    float panel=smoothstep(.52,.79,side)*(1.-wing)*soft(P.z+.18,1.22);
    float bounce=smoothstep(.038,.053,level)*(1.-smoothstep(.105,.128,level));
    env+=vec3(1.15,1.03,1.12)*panel*bounce;
    env+=vec3(.66,.46,.32)*panel*strip(level-.056,.009);
    c*=1.-.40*panel*smoothstep(.155,.198,level)*(1.-smoothstep(.34,.44,level));
    c*=1.-.18*side*(1.-smoothstep(.49,.52,P.y));
    float narrow=strip(ray.y-.735,.04)*smoothstep(-.66,.26,ray.x);
    float broad=strip(ray.y-.83,.23)*smoothstep(-.62,.33,-ray.z);
    env+=vec3(.82,1.31,2.68)*(.59*narrow+.11*broad);
    float glint=strip(ray.y-.14,.025)*smoothstep(.29,.91,ray.z);
    env+=vec3(1.28,.69,.46)*glint;
    env*=.45+.55*shade;
    env*=1.-.88*wing;
    env*=1.-.47*back;
    env*=1.-.46*roof;
    c+=env*(.022+.031*side+.41*pow(grazing,4.));
    c+=vec3(.044,.093,.224)*strip(ray.y-.64,.036)*up;
    c+=vec3(.054,.122,.33)*pow(grazing,8.)*shoulder;
    c+=vec3(.72,.193,.049)*pow(grazing,8.)*smoothstep(.28,.8,P.y)*(1.-wing);
    float shaping=strip(P.y-.707+.032*P.z,.009)*side;
    c+=vec3(.11,.029,.019)*shaping*(1.-back);
    c+=vec3(.15,.053,.009)*front*strip(ray.y-.005,.018);
    c+=vec3(.037,.079,.22)*wing*strip(grazing-.935,.056);
    c+=vec3(.095,.011,.004)*wing*strip(P.z+2.162,.009);
    if(profile==5.)c+=vec3(.65,.188,.053)*smoothstep(.70,.975,grazing)*smoothstep(.75,1.,P.y);
    float spill=spark(vec3(abs(P.x),P.yz)-vec3(.728,.655,-2.17),vec3(.139,.122,.08))+
           .78*spark(vec3(abs(P.x),P.yz)-vec3(.551,.651,-2.18),vec3(.12,.11,.08));
    float lip=strip(P.y-.51,.007)+strip(P.y-.77,.005);
    c+=vec3(.335,.006,.0012)*spill*(.21+abs(n.y)+lip);
    c*=1.-.86*notch;
    c*=.52+.48*smoothstep(.079,.29,P.y);
    c=mix(c,c/(1.+c*.82),smoothstep(.19,.73,max(c.r,c.b)));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(noise(gl_FragCoord.xy)-.5)*.014;
  }
`;
export function rosso(city) {
  return new T.ShaderMaterial({
    uniforms: { city: { value: city }, profile: { value: 0 } },
    vertexShader,
    fragmentShader,
    side: T.DoubleSide,
  });
}

export function polish(model) {
  model.traverse((part) => {
    if (!part.isMesh) return;
    const m = part.material;
    if (m.name === 'material') {
      m.color.setRGB(0.37, 0.39, 0.435);
      m.metalness = 0.91;
      m.roughness = 0.304;
      m.envMapIntensity = 0.68;
      m.onBeforeCompile = (s) => {
        s.vertexShader =
          'varying vec3 rimPos;\n' +
          s.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n rimPos=(modelMatrix*vec4(position,1.)).xyz;',
          );
        s.fragmentShader =
          'varying vec3 rimPos;\n' +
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
      const glass = m.onBeforeCompile;
      m.onBeforeCompile = (shader, ...args) => {
        glass(shader, ...args);
        shader.fragmentShader = shader.fragmentShader.replace(
          'vec3(.008,.020,.047)+reflectedCity*vec3(.104,.194,.34)',
          'vec3(.004,.009,.021)+reflectedCity*vec3(.16,.28,.58)',
        );
      };
    }
    if (m.name === 'Headlight_Glass') {
      m.roughness = 0.18;
      m.envMapIntensity = 1.4;
    }
  });
}

// Light is mounted on the pop-up lenses of the supplied model.
export function frontOptics() {
  const group = new T.Group();
  const glass = new T.ShaderMaterial({
    vertexShader: `varying vec2 local;
      void main(){local=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
      varying vec2 local;
      void main(){
        vec2 p=abs(local);
        float r=length(max(p-vec2(.85,.67),0.)*vec2(1.,.45));
        if(r>.13)discard;
        float facets=.87+.075*sin(57.*local.x)+.035*sin(47.*local.y);
        float core=exp(-dot(p,p)*3.5);
        vec3 c=(vec3(.69,.397,.213)+vec3(2.62,1.96,1.39)*core)*facets;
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
  return group;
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
