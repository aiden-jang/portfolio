import type { MeshStandardMaterial } from 'three';

// The NA uses a single 1024px atlas for all fixed lenses, mirrored left to right.
// Project the reflector behind each cover in its own UV frame. The outer surface
// keeps the room's specular highlights as the camera moves.
const optics = `
  uniform float runningLights;
  varying vec2 lensUV;

  float mxBand(float r, float centre, float width) {
    return 1. - smoothstep(width*.3, width, abs(r-centre));
  }

  float mxFalloff(vec2 offset, vec2 radii) {
    vec2 p = offset/radii;
    return exp(-dot(p,p));
  }

  // Reflections from the silvered cup and bulb socket behind a fluted lens.
  float mxCup(vec2 p, vec2 tilt, float flute) {
    vec2 q = p - tilt*.27;
    float radius = length(q);
    float socket = smoothstep(.12,.31,radius);
    float floorLight = .47+.36*q.y;
    float strip = mxBand(q.y+.32*q.x*q.x,-.42,.24);
    float base = mxBand(radius,.76,.17) * (.23+.43*max(q.y,0.));
    float sparkle = mxFalloff(q-vec2(-.21,-.13),vec2(.095,.19));
    return (.12 + socket*(floorLight+strip*.87+base) + sparkle*1.7) *
      (1.+.35*flute) * (1.-.60*smoothstep(.7,1.,length(p)));
  }

  vec3 mxLamp(vec3 n, vec3 view, vec3 lighting, vec3 glint) {
    vec3 eye = normalize(view);
    vec2 t = lensUV;
    vec3 dx = dFdx(-view);
    vec3 dy = dFdy(-view);
    vec3 a = cross(dy,n);
    vec3 b = cross(n,dx);
    vec2 du = dFdx(t), dv = dFdy(t);
    vec3 across = a*du.x + b*dv.x;
    vec3 up = a*du.y + b*dv.y;
    vec2 tilt = vec2(dot(normalize(across),eye),dot(normalize(up),eye));
    float face = abs(dot(n,eye));
    float width = max(length(du),length(dv));
    vec2 p = t - tilt * 12.;
    // Moulded facets behind the smooth cover. Average out subpixel flutes
    // on the far lamp and when the car recedes.
    vec2 prism = cos(t*vec2(.67,1.12)) *
      (1.-smoothstep(vec2(1.4,1.),vec2(5.2,3.2),vec2(width)));
    float rows = cos(t.y*.44)*(1.-smoothstep(2.,7.,width));
    float facets = 1.+.17*prism.x+.085*prism.y+.12*rows+.095*prism.x*prism.y;
    vec3 ruby = vec3(.135,.0017,.003);
    vec3 amber = vec3(.44,.092,.003);
    vec3 clear = vec3(.205,.226,.245);
    vec3 pigment;
    vec3 light = vec3(0.);
    float bevel = 0.;
    float reflection = 1.;

    if (t.y>360. && t.y<640.) {
      // One small incandescent source. The amber and clear chambers are passive.
      vec2 inner = t-vec2(646.,509.);
      float reverse = length(inner);
      vec2 outer = t-vec2(383.,498.);
      float indicator = length(vec2(max(0.,abs(outer.x)-19.),outer.y));
      float centre = mxFalloff(p-vec2(519.,513.),vec2(45.,43.));
      float surround = mxFalloff(p-vec2(524.,512.),vec2(87.,67.));
      float shade = smoothstep(411.,451.,t.y)*(1.-smoothstep(569.,613.,t.y));
      float border = max(mxBand(reverse,42.,6.),mxBand(indicator,49.,6.));
      float cavity = smoothstep(40.,48.,reverse)*smoothstep(47.,56.,indicator);
      float turnCup = mxCup(outer/vec2(62.,44.),tilt,prism.x);
      float clearCup = mxCup(inner/39.,tilt,prism.y);
      float ribs = cos(length(t-vec2(519.,513.))*.77) * (1.-smoothstep(1.,4.,width));
      float bulb = mxFalloff(p-vec2(519.,513.),vec2(17.,16.));
      pigment = ruby * (.46+.67*shade+.50*surround)*facets;
      pigment = mix(pigment,amber*turnCup*(1.+.15*rows),1.-smoothstep(42.,49.,indicator));
      pigment = mix(pigment,clear*clearCup*(1.+.23*prism.x),1.-smoothstep(36.,42.,reverse));
      pigment *= 1.-.63*border;
      bevel = (.54+.39*tilt.y-.003*inner.y) *
        (.17*mxBand(reverse,35.,3.)+.084*mxBand(indicator,44.,3.));
      float fresnel = .40+.60*smoothstep(.06,.9,face);
      float energy = (.055+.38*surround+1.34*centre)*facets*(.22+.78*shade)
        * (1.+.23*ribs+.26*mxBand(length(p-vec2(519.,513.)),43.,8.));
      light = runningLights * fresnel * cavity
        * (vec3(1.,.006,.003)*energy+vec3(1.85,.17,.025)*bulb);
      reflection = .72 - .28*border;
    } else if (t.y>640. && t.y<865.) {
      float white = smoothstep(631.,648.,t.x+.21*(t.y-740.));
      float bevels = mxBand(t.y,675.,9.)+mxBand(t.y,791.,10.);
      float fastener = min(length(t-vec2(229.,734.)),length(t-vec2(800.,711.)));
      vec2 lens = vec2(t.x,t.y+.026*(t.x-470.));
      float signalCup = mxCup((lens-vec2(446.,733.))/vec2(199.,69.),tilt,prism.x);
      float parkingCup = mxCup((lens-vec2(718.,733.))/vec2(87.,66.),tilt,prism.y);
      pigment = mix(amber*signalCup,clear*parkingCup,white) * (.83+.17*rows);
      pigment *= (1.-.67*bevels)*smoothstep(9.,17.,fastener);
      bevel = .092*mxBand(fastener,10.,3.);
    } else {
      // High stop light and the small flush reflectors in the fenders and bumpers.
      bool rear = t.y>865. || (t.y<138. && t.x<390.);
      pigment = (rear?ruby:amber) * facets * (.69+.19*rows);
      reflection = .68;
    }
    vec3 transmitted = pigment*(vec3(.25)+min(lighting,vec3(1.5)));
    return transmitted + light + min(glint,vec3(.48))*reflection + bevel*vec3(.68,.64,.60);
  }
`;

export function prepareMiataLenses(surface: MeshStandardMaterial, level: { value: number }) {
  surface.roughness = 0.185;
  surface.metalness = 0.045;
  surface.customProgramCacheKey = () => 'miata-refractors';
  surface.onBeforeCompile = (shader) => {
    shader.uniforms.runningLights = level;
    shader.vertexShader =
      'varying vec2 lensUV;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nlensUV = uv * 1024.;',
      );
    shader.fragmentShader =
      optics +
      shader.fragmentShader
        .replace('#include <map_fragment>', 'diffuseColor.rgb = vec3(1.);')
        .replace(
          '#include <opaque_fragment>',
          `
        outgoingLight = mxLamp(normal,vViewPosition,totalDiffuse,totalSpecular);
        #include <opaque_fragment>
      `,
        );
  };
}
