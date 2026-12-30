  uniform float portrait;
  vec3 citySample(float x, float y) {
    return texture2D(city,vec2(x,clamp(y,.004,.996)),1.58*bay).rgb;
  }

  // Reserve the Empire State Building for the east windows. Adjacent bays
  // sample the low-rise portion, with overlaps to avoid hard vertical seams.
  vec3 skyline(vec3 ray){
    float theta=atan(ray.x,ray.z);
    float tower=mix(.265,.468,portrait);
    if(bay>.5)tower=mix(.249,.475,portrait);
    float a=mod(tower-theta+3.14159265,6.28318531)-3.14159265;
    // Keep the skyline visible over the parapet through the tracking shot.
    float depth=smoothstep(-.84,.91,normalize(ray.xz).y);
    float base=mix(.345,1.036-.205*portrait,depth);
    float slope=mix(5.69,4.05,portrait);
    if(bay>.5){base=mix(.223,.24,portrait);slope=mix(4.73,3.86,portrait);}
    float v=base+slope*ray.y/length(ray.xz);
    // Compress the foreground blocks to show more lit windows above the rail.
    v-=.03*(1.-portrait)*max(0.,.688-v);
    float x=.698+a*mix(mix(1.52,1.27,portrait),mix(1.19,1.14,portrait),bay);
    float center=smoothstep(.012,.101,x)*(1.-smoothstep(.89,.99,x));
    vec3 buildings;
    if(center==1.) buildings=citySample(x,v);
    else {
      float phase=fract(a*2.2281692+.074);
      if(bay>.5) phase=fract(a*2.705634+.091);
      float cityX=.012+.272*phase;
      buildings=citySample(cityX,v);
      if(phase>.42) buildings=mix(buildings,citySample(.343+.291*phase,v),smoothstep(.42,.476,phase));
      if(phase>.92){
        buildings=mix(buildings,citySample(.012+.272*(phase-1.),v),smoothstep(.92,1.,phase));
      }
      if(center>.001) buildings=mix(buildings,citySample(x,v),center);
    }
    if (bay > .5) {
      float opposite = atan(-ray.x,-ray.z);
      float relative = mod(.56 - opposite + 3.14159265,6.28318531)-3.14159265;
      float t = .334 + .595*relative;
      float scale=smoothstep(-.556,-.475,relative)*(1.-smoothstep(.42,.519,relative));
      float u = clamp(t,.008,.652);
      vec3 farBlocks = citySample(u,v*.913+.023);
      buildings=mix(buildings,farBlocks,scale);
    }
    // Bring back point sources after tone mapping, separating amber windows
    // from the shoulder of the blue sky.
    float lights=smoothstep(.12,.51,buildings.g);
    float sunset=exp(-abs(v-.46)*8.);
    vec3 amber=vec3(.098,.024,.005)*sunset;
    vec3 air=vec3(.004,.006,.009)*smoothstep(.05,.48,v);
    vec3 surface=buildings*vec3(.57,.52,.442)+amber+air;
    surface+=buildings*lights*vec3(2.65,2.09,1.67);
    if(bay>.5){
      vec3 warm=buildings*vec3(.63,.50,.44)+vec3(.126,.038,.010)*sunset+air;
      vec3 cool=buildings*vec3(.42,.57,.85)+vec3(.021,.012,.014)*sunset+vec3(.001,.004,.013);
      surface=mix(warm,cool,twilight);
      surface+=buildings*lights*mix(vec3(2.9,2.22,1.74),vec3(2.59,2.19,1.85),twilight);
    }
    surface=mix(surface,vec3(.002,.006,.014),smoothstep(.70,1.08,v));
    return mix(vec3(.003,.004,.007),surface,smoothstep(-.065,.155,v));
  }
