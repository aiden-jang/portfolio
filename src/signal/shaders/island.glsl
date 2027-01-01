// One angular coordinate for the western harbor and its reflected lights.
// Preserve the photograph's proportions across the island and the piers.
uniform sampler2D sidePlate;
uniform float islandReady;
float islandU(float bearing) {
  return .662+(bearing+.139)/1.01;
}
// Continue west through two low stretches of shore. Join in the gaps
// between buildings and carry the same bearings down into the water.
vec3 harborSample(vec2 uv) {
  float x=uv.x;
  vec3 shore;
  if(x>=.026){
    shore=texture2D(sidePlate,uv).rgb;
  }else if(x<=-.145){
    shore=texture2D(sidePlate,vec2(mirrored(.690+x),uv.y)).rgb;
  }else{
    shore=texture2D(sidePlate,vec2(.757-x,uv.y)).rgb;
    if(x<-.122){
      vec3 piers=texture2D(sidePlate,vec2(.690+x,uv.y)).rgb;
      shore=mix(piers,shore,smoothstep(-.145,-.122,x));
    }
    if(x>.006) shore=mix(shore,texture2D(sidePlate,uv).rgb,smoothstep(.006,.026,x));
  }
  return shore;
}
float islandWeight(float bearing) {
  return 1.-smoothstep(.0135,.025,bearing);
}
vec3 litShore(vec2 uv,vec3 sky) {
  float x=islandU(uv.x);
  float y=.165+(uv.y-.243)*1.307;
  float v=clamp(y,.063,1.);
  vec3 shore=harborSample(vec2(x,v));
  // A single sweep of sky keeps the sunset continuous above the joined piers.
  if(x<.26 && y>.233){
    vec3 clouds=texture2D(sidePlate,vec2(mirrored(.435+.7*x),v)).rgb;
    shore=mix(shore,clouds,smoothstep(.233,.261,y)*(1.-smoothstep(.026,.26,x)));
  }
  // Match the cool shadow detail and the continuous amber pier lights.
  shore*=vec3(.928,.962,1.);
  float distant=1.-smoothstep(.176,.318,y);
  float ambient=1.-smoothstep(.051,.139,shore.r);
  shore=mix(shore,vec3(.043,.068,.119),.124*ambient*distant);
  float lamps=smoothstep(.071,.24,shore.r-shore.b)*(1.-smoothstep(.174,.193,y));
  shore+=shore*vec3(.45,.50,.53)*lamps;
  // Keep the small torch visible as the island recedes on narrow screens.
  vec2 flame=(vec2(x,y)-vec2(.6584,.263))*vec2(2.403,1.);
  shore+=vec3(.48,.21,.052)*exp(-dot(flame,flame)*149000.);
  float clear=smoothstep(.273,.294,uv.y)*smoothstep(-.124,.018,uv.x);
  return mix(shore,sky,max(clear,smoothstep(.336,.824,y)));
}
vec3 westBank(vec2 uv) {
  float skyU=.083*(1.-exp(-abs(uv.x)*5.));
  skyU+=max(0.,-uv.x)*.21*smoothstep(.55,.68,uv.y);
  // Sample clear sky between the first two buildings.
  skyU=mix(.018,skyU,smoothstep(.313,.362,uv.y));
  vec3 sky=texture2D(plate,vec2(skyU,clamp(uv.y,.289,1.))).rgb;
  vec3 harbor;
  if(islandReady<.5){
    // Show open water under the same sky until the western shore is ready.
    harbor=mix(vec3(.049,.054,.094),vec3(.018,.024,.046),smoothstep(.239,.244,uv.y));
    float coast=.249+.005*noise(vec2(uv.x*89.,.5));
    harbor=mix(harbor,vec3(.155,.085,.119),smoothstep(coast,coast+.003,uv.y));
    harbor=mix(harbor,sky,smoothstep(.254,.336,uv.y));
  }else{
    harbor=litShore(uv,sky);
  }
  return harbor;
}
