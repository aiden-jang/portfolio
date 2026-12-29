// Keep the defocus on the distant plate, leaving the car and parapet sharp.
vec3 terraceSky(vec2 uv, vec3 col){
  float sky=uv.y-.502;
  vec2 st=vec2(mirrored(uv.x),clamp(uv.y,.505,1.));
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
