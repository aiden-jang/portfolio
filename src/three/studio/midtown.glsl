  uniform float portrait;
  float cityLod;
  vec3 citySample(float x, float y) {
    return textureLod(city,vec2(x,clamp(y,.004,.996)),cityLod).rgb;
  }

  // Alternate the height and order of the blocks outside the east windows.
  // The Empire State Building stays in its own uninterrupted part of the view.
  vec3 district(float i,float d,float v){
    const vec3 blocks[6]=vec3[6](
      vec3(.018,1.,.008),vec3(.627,-1.,-.017),vec3(.751,1.,-.024),
      vec3(.262,-1.,-.042),vec3(.212,1.,.025),vec3(.379,1.,-.034)
    );
    vec3 block=blocks[int(mod(i,6.))];
    float u=block.x+block.y*d;
    vec3 cityBlock=citySample(u,v+block.z*.35);
    // Match the sky exposure in the clear band above the tallest side roofs.
    vec3 tint=citySample(.411,.644)/max(citySample(u,.644),vec3(.01));
    return cityBlock*mix(vec3(1.),clamp(tint,vec3(.64),vec3(2.1)),smoothstep(.39,.53,v));
  }
  vec3 perimeter(float a,float scale,float v){
    float sectors=ceil(6.28318531*scale/.211);
    float span=6.28318531/sectors;
    float sector=(a+3.14159265)/span;
    float i=floor(sector);
    float d=fract(sector)*span*scale;
    vec3 blocks=district(i,d+.031,v);
    if(d<.031){
      float previous=mod(i-1.,sectors);
      blocks=mix(district(previous,d+span*scale,v),blocks,smoothstep(0.,.031,d));
    }
    return mix(blocks,citySample(.411+.005*sin(a),v),smoothstep(.613,.69,v));
  }

  // Reserve the Empire State Building for the east windows.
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
    // Measure the footprint on the continuous 3:1 projection. Differentiating
    // a cut between districts would produce a dark vertical mipmap stripe.
    float scale=slope/3.;
    cityLod=log2(max(.001,fwidth(v)*float(textureSize(city,0).y)))+1.58*bay;
    float x=.698+a*scale;
    float center=smoothstep(.012,.101,x)*(1.-smoothstep(.89,.99,x));
    vec3 buildings;
    if(center==1.) buildings=citySample(x,v);
    else {
      buildings=perimeter(a,scale,v);
      if(center>.001) buildings=mix(buildings,citySample(x,v),center);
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
