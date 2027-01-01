// Continue below the horizon with windows from the waterfront photograph.
// Project the nearer rooftops at 42 m so they move against the distant city.
vec3 belowRoof(){
  vec3 eye=(localFrame*vec4(cameraPosition,1.)).xyz;
  vec3 sight=place-eye;
  vec3 ray=sight/length(sight.xz);
  float b=dot(eye.xz,ray.xz);
  vec3 hit=eye+ray*(sqrt(b*b+42.*42.-dot(eye.xz,eye.xz))-b);
  float street=.11+.54*mirrored(.745+atan(place.x,-place.z)*.82);
  float band=.312+place.y*.006;
  vec3 farCity=textureLod(sidePlate,vec2(street,band),1.15).rgb;
  vec3 haze=vec3(.005,.011,.024)+farCity*vec3(.315,.37,.48)*smoothstep(.265,.284,band);

  float bay=atan(hit.x,-hit.z)*4.6;
  float seed=hash(vec2(floor(bay),13.7));
  float offset=hit.y+.45+3.85*seed;
  float edge=.5-abs(fract(bay)-.5);
  float mask=smoothstep(.0,.054,edge)*(1.-smoothstep(-.46,.15,offset));
  float u=.270+seed*.303+fract(bay)*.054;
  float v=.313+offset*.0096;
  vec3 face=textureLod(sidePlate,vec2(u,v),.96).rgb;
  vec3 shade=vec3(.002,.005,.012)+vec3(.006,.009,.015)*seed;
  vec3 front=shade+face*vec3(.52,.47,.43)*smoothstep(.263,.282,v);
  return mix(haze,front,mask*.85);
}

// Keep the defocus on the distant plate, leaving the car and parapet sharp.
vec3 gradeSky(vec2 uv, vec3 col){
  float sky=uv.y-.502;
  vec2 st=vec2(mirrored(uv.x),min(uv.y,1.));
  vec3 soft=textureLod(plate,st,1.35+heroGrade*.38).rgb;
  vec3 medium=textureLod(plate,st,3.27+heroGrade*.5).rgb;
  float within=smoothstep(.01,.134,uv.x)*(1.-smoothstep(.88,1.,uv.x));
  float distant=smoothstep(.025,.16,sky);
  float warmth=smoothstep(.13,.96,uv.x);
  vec3 diffuse=mix(col,mix(soft,medium,.096+.037*heroGrade),within*(.71+.135*heroGrade));
  float specks=smoothstep(.025,.22,diffuse.r-.69*diffuse.b)*(1.-distant);
  float glint=smoothstep(.075,.32,medium.r-.51*medium.b)*(1.-distant);
  vec3 evening=diffuse*vec3(.94,.984,1.025);
  evening+=vec3(.0034,.009,.019)*(.34+.66*warmth);
  evening+=vec3(.013,.042,.093)*smoothstep(.05,.35,sky)*(.31+.69*warmth);
  evening+=vec3(.094,.036,.009)*exp(-abs(sky-.117)*10.)*warmth*smoothstep(.023,.144,sky);
  evening+=vec3(.315,.166,.052)*specks*(.30+.70*diffuse.g);
  evening+=vec3(.12,.045,.005)*glint*within;
  evening+=heroGrade*(vec3(.0025,.006,.009)+vec3(.011,.029,.048)*smoothstep(.059,.345,sky));
  return mix(col,evening,heroGrade);
}

vec3 terraceSky(vec2 uv, vec3 col){
  // Blend into the lower rooftops before the photo's last windows stretch down to the wall.
  const float lastWindows=.505;
  if(uv.y<=lastWindows) return belowRoof();
  if(heroGrade>0.) col=gradeSky(uv,col);
  if(uv.y<.52) return mix(belowRoof(),col,smoothstep(lastWindows,.52,uv.y));
  return col;
}
