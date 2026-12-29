// One angular coordinate for the western harbor and its reflected lights.
// Preserve the photograph's proportions across the island and the piers.
uniform sampler2D sidePlate;
uniform float islandReady;
float islandU(float bearing) {
  float x=.662+(bearing+0.139)/1.01;
  // Let the last of the industrial waterfront recede into the haze.
  float west=max(0.,.49-x);
  x+=.32*west*smoothstep(0.,.16,west);
  return x;
}
float islandWeight(float bearing) {
  return 1.-smoothstep(.0135,.025,bearing);
}
vec3 westBank(vec2 uv) {
  float skyU=.083*(1.-exp(-abs(uv.x)*5.));
  skyU+=max(0.,-uv.x)*.21*smoothstep(.55,.68,uv.y);
  // Continue the original clouds through the open strip of sky between
  // the first two buildings. Keep them above the distant rooftops.
  skyU=mix(.018,skyU,smoothstep(.313,.362,uv.y));
  vec3 sky=texture2D(plate,vec2(skyU,clamp(uv.y,.289,1.))).rgb;
  // On a direct Garage arrival, show open water under the same sky
  // until the western shore is ready.
  if(islandReady<.5){
    vec3 harbor=mix(vec3(.049,.054,.094),vec3(.018,.024,.046),smoothstep(.239,.244,uv.y));
    float coast=.249+.005*noise(vec2(uv.x*89.,.5));
    harbor=mix(harbor,vec3(.155,.085,.119),smoothstep(coast,coast+.003,uv.y));
    return mix(harbor,sky,smoothstep(.254,.336,uv.y));
  }
  float x=islandU(uv.x);
  float y=.165+(uv.y-.243)*1.307;
  vec3 shore=texture2D(sidePlate,vec2(x,clamp(y,.063,1.))).rgb;
  // Match the cool shadow detail and the continuous amber pier lights.
  shore*=vec3(.928,.962,1.);
  float distant=1.-smoothstep(.176,.318,y);
  float ambient=1.-smoothstep(.051,.139,shore.r);
  shore=mix(shore,vec3(.043,.068,.119),.124*ambient*distant);
  float lamps=smoothstep(.071,.24,shore.r-shore.b)*(1.-smoothstep(.174,.193,y));
  shore+=shore*vec3(.45,.50,.53)*lamps;
  float haze=(1.-smoothstep(.0,.089,x))*(1.-smoothstep(.208,.326,y));
  vec3 farShore=mix(vec3(.025,.034,.063),vec3(.148,.082,.12),smoothstep(.172,.207,y));
  shore=mix(shore,farShore,haze);
  // Keep the small torch visible as the island recedes on narrow screens.
  vec2 flame=(vec2(x,y)-vec2(.6584,.263))*vec2(2.403,1.);
  shore+=vec3(.48,.21,.052)*exp(-dot(flame,flame)*149000.);
  float clear=smoothstep(.273,.294,uv.y)*smoothstep(-.124,.018,uv.x);
  return mix(shore,sky,max(clear,smoothstep(.336,.824,y)));
}
