uniform float seconds;
uniform sampler2D image;
uniform vec2 band;

float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}

void main(){
  vec2 screen=gl_FragCoord.xy/vec2(textureSize(image,0));
  vec4 pane=texelFetch(image,ivec2(gl_FragCoord.xy),0);
  float altitude=(screen.y-band.x)/band.y;
  float fade=smoothstep(0.,1.6,seconds);
  // The windows are amber even at dusk. Exclude the rose sky, cool glass
  // and river by requiring gold in the original illuminated pixels.
  if(altitude>.014 && altitude<.252 && pane.g>pane.b+.048 && pane.g>.44){
    vec2 room=floor(gl_FragCoord.xy/vec2(8.,5.));
    float seed=hash(room);
    float panes=smoothstep(.048,.152,pane.g-pane.b)*smoothstep(.44,.69,pane.g);
    float curtain=sin(seed*134.+seconds*(.42+.31*hash(room.yx)));
    float change=mix(-.31,.33,step(.5,hash(room+7.)));
    float pulse=change*panes*smoothstep(.40,.92,curtain)*step(.71,seed);
    pane.rgb+=pane.rgb*vec3(1.,.86,.64)*fade*pulse;
  }
  #ifdef AFTER_MIDNIGHT
    if(altitude>.185 && altitude<.42){
      // The aircraft traverses the clear band of sky above the bridge.
      float age=mod(seconds,37.);
      float gate=smoothstep(0.,1.65,age)*(1.-smoothstep(28.,34.,age));
      vec2 size=vec2(textureSize(image,0));
      float wide=smoothstep(1.55,1.84,size.x/size.y);
      vec2 plane=mix(vec2(.415+.014*age,.251+.0023*age),
                     vec2(.683+.0051*age,.225+.00165*age),wide);
      vec2 delta=vec2(screen.x,altitude)-plane;
      vec2 d=delta*size*vec2(1.,band.y);
      float beacon=pow(.5+.5*cos(4.9*age),12.);
      float white=exp(-dot(d,d)*.74)+.094*exp(-dot(d,d)*.065);
      vec2 tail=d+vec2(3.1,.8);
      float red=exp(-dot(tail,tail)*.7);
      pane.rgb+=gate*(vec3(.61,.53,.42)*white*(.62+.34*beacon)+red*vec3(.46,.047,.017)*(.46+.52*beacon));
    }
    if(altitude<.22){
      float sheen=sin(screen.x*13.-seconds*.68)*smoothstep(-.20,-.04,altitude)*(1.-smoothstep(-.02,.10,altitude));
      pane.rgb+=pane.rgb*sheen*vec3(.035,.043,.065)*fade;
    }
  #endif
  #ifdef QUAY
    // Illuminate the photographed lamps without modulating adjacent windows.
    if(illuminated && altitude>-.008 && altitude<.052){
      for(int i=0;i<PIER_COUNT;i++){
        vec4 source=pierLights[i];
        vec2 d=(gl_FragCoord.xy-source.xy)/radius;
        float r=dot(d,d);
        if(r<150.){
          float halo=exp(-r*.36)+.29*exp(-r*.031);
          pane.rgb+=vec3(1.,.68,.37)*source.w*halo*fade*pane.a;
        }
      }
    }
  #endif
  gl_FragColor=pane;
}
