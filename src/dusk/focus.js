import * as T from 'three';
export function focusPass() {
  const color = new T.WebGLRenderTarget(2, 2, {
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
      varying vec2 v;
      float circle(vec2 uv) {
        float z=texture2D(depth,uv).x;
        float invZ=mix(1./distances.x,1./distances.y,z);
        return smoothstep(.048,1.,abs(1.-focus*invZ))*aperture;
      }
      float grain(vec2 p){
        return fract(52.982*.999*fract(dot(p,vec2(.06711056,.00583715))));
      }
      void main(){
        float coc=circle(v);
        vec3 col=textureLod(picture,v,0.).rgb;
        if(coc>.34){
          vec2 d=vec2(1.,0.);
          float weight=1.;
          float level=max(0.,log2(max(1.,coc*.31)));
          for(int i=0;i<15;++i){
            vec2 uv=v+pixel*d*sqrt((float(i)+.5)/15.)*coc;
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
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb+=(grain(gl_FragCoord.xy)-.5)*.012;
      }`,
  });
  pass.add(new T.Mesh(new T.PlaneGeometry(2, 2), lens));
  return function renderDetail(
    renderer,
    scene,
    camera,
    rect,
    distance,
    amount = 1,
    refined = false,
  ) {
    const { x, y, w, h, phone } = rect;
    color.setSize(w, h);
    uniforms.pixel.value.set(1 / w, 1 / h);
    uniforms.distances.value.set(camera.near, camera.far);
    uniforms.focus.value = distance;
    uniforms.grade.value = Number(refined);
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
  };
}
