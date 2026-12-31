import { checkpoint, stagedMotion, progressiveLoading } from './pacing.js';
// A ray through the plane tangent to the earthquake. The viewing axis pitches
// toward the coast as the camera comes down from the old orthographic plate.
const vertex = 'attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}';
const fragment = `
precision highp float;
uniform vec2 view, origin;
uniform float radius, approach, dusk;
uniform sampler2D land,lit;
const float TAU=6.28318530718;
float noise(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
float clamp1(float v){return clamp(v,0.,1.);}
void main(){
 vec2 pixel=vec2(gl_FragCoord.x,view.y-gl_FragCoord.y);
 vec2 q=(pixel-origin)*vec2(1.,-1.)/radius;
 float theta=asin(.856)-approach*.814;
 vec3 target=vec3(0.,sin(theta),cos(theta));
 vec3 onPlane=target+vec3(q,0.);
 vec3 ray=normalize(vec3(q*approach*1.68,-1.));
 float b=dot(onPlane,ray);
 float det=1.+b*b-dot(onPlane,onPlane);
 float limb=abs(det);
 vec3 palette=vec3(.018,.038,.082);
 vec3 sky=palette+vec3(.09,.19,.39)*exp(-limb*9.)+vec3(.76,.32,.17)*exp(-limb*14.-q.x*q.x*7.);
 vec3 n=normalize(onPlane-ray*(b+sqrt(max(.0,det))));
 float lat0=radians(53.024)-theta;
 float a=cos(lat0),s=sin(lat0);
 float lat=asin(clamp(n.y*a+n.z*s,-1.,1.));
 float lon=radians(159.7106)+atan(n.x,n.z*a-n.y*s);
 vec2 ll=vec2(lon,lat);
 vec2 uv=vec2(fract(1.5+lon/TAU),.5-lat/3.14159265);
 vec3 weights=vec3(.31,.54,.15);
 vec3 ground=texture2D(land,uv).rgb;
 float l=255.*dot(ground,weights), cities=dot(texture2D(lit,uv).rgb,weights);
 float terra=clamp1((l-10.)*.044);
 float sun=n.y*.92-n.x*.24-n.z*.77;
 float day=clamp1((sun+.20)*.98+approach*.17);
 float air=clamp1(1.-dot(n,-ray));
 float atmo=pow(air,4.)*(.25+.75*day);
 float sheen=pow(air,13.)*(.28+.72*day);
 float coast=terra*(.28+day)*(.23+l*.006);
 float sea=day*(1.-terra*.72);
 float amber=air*air*exp(-9.*n.x*n.x)*.94;
 vec3 color=vec3(3.,8.,19.)+coast*vec3(76.,101.,123.)+sea*vec3(6.,28.,64.);
 color+=vec3(.59,1.12,1.88)*(atmo*128.+sheen*60.);
 color+=cities*(1.-day*.58)*vec3(360.,262.,143.)+amber*vec3(210.,72.,26.);
 color/=255.;
 color=mix(vec3(dot(color,weights)),color,1.16)*1.065-.029;
 float grain=noise(floor(pixel))-.5;
 vec2 grid=abs(sin(ll*36.));
 float ink=1.-smoothstep(.0008,.008,min(grid.x,grid.y));
 float edge=smoothstep(-2./radius,2./radius,det);
 color=mix(sky,color,edge)+.44*vec3(.7,.75,1.)*exp(-limb*170.);
 color+=vec3(.07,.15,.21)*ink*approach*(1.-dusk);
 color+=vec3(.033,.077,.143)*approach*terra;
 color=mix(color,palette+vec3(.013,.028,.048)*terra,dusk);
 vec2 aspect=(pixel/view-.5)*vec2(1.15,1.);
 color=mix(color,palette,smoothstep(.25,.75,length(aspect))*.61);
 color+=(.009+.01*approach)*grain;
 gl_FragColor=vec4(color,1.);
}`;
const image = async (src) => {
  const i = new Image();
  i.decoding = 'async';
  i.src = src;
  await i.decode();
  return i;
};
export async function makeLens(surface) {
  const fixed =
    /AppleWebKit/.test(navigator.userAgent) &&
    (!/Chrome|Chromium|Edg\//.test(navigator.userAgent) ||
      /iP(hone|ad|od)/.test(navigator.userAgent));
  // WebKit can drop a WebGL layer inside the sticky stack. Keep its visible
  // canvas fixed and replace its opaque pixels in a single copy.
  const canvas = fixed ? document.createElement('canvas') : surface;
  const front = fixed ? surface.getContext('2d', { alpha: false }) : null;
  const maps = await Promise.all(
    ['/projects/satellite-terrain.webp', '/projects/satellite-lights.webp'].map(image),
  );
  if (stagedMotion) {
    // A continuous swipe may reach the globe without pausing at Selected Work.
    const work = surface.closest('.works');
    await checkpoint(progressiveLoading && work ? () => !work.inert : undefined);
  }
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    preserveDrawingBuffer: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  const parallel = progressiveLoading && gl.getExtension('KHR_parallel_shader_compile');
  if (parallel) {
    while (!gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))
      await new Promise(requestAnimationFrame);
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const u = (k) => gl.getUniformLocation(program, k);
  const pos = gl.getAttribLocation(program, 'pos');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  maps.forEach((im, j) => {
    gl.activeTexture(gl.TEXTURE0 + j);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.uniform1i(u(j ? 'lit' : 'land'), j);
  });
  const [view, origin, radius, approach, dusk] = [
    'view',
    'origin',
    'radius',
    'approach',
    'dusk',
  ].map(u);
  const draw = (w, h, dpr, x, y, r, t, fade) => {
    if (gl.isContextLost()) return false;
    const d = fixed ? Math.min(dpr, 1.5, Math.sqrt(980000 / (w * h))) : dpr;
    const W = Math.round(w * d),
      H = Math.round(h * d);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
      gl.viewport(0, 0, W, H);
      if (front) {
        surface.width = W;
        surface.height = H;
        front.globalCompositeOperation = 'copy';
      }
    }
    gl.uniform2f(view, W, H);
    gl.uniform2f(origin, x * d, y * d);
    gl.uniform1f(radius, r * d);
    gl.uniform1f(approach, t);
    gl.uniform1f(dusk, fade);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    front?.drawImage(canvas, 0, 0);
    return true;
  };
  draw(8, 8, 1, 4, 4, 6, 0.1, 0);
  return draw;
}
