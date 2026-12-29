// Color, diffusion and optical falloff are shared by the rear wing and taillight close-ups.
void finishLens(vec3 base, vec3 col){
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
  if(dolly>.49){
    // A macro lens loses the outer field before the central prism.
    // Keep its specular highlights sharp until we reach the glass.
    vec2 rd=(v-principal)*min(pixel.x,pixel.y)/pixel;
    float macro=smoothstep(.473,.733,dolly);
    float iris=1.-smoothstep(.627,.805,dolly);
    float radius=mix(.017,.604,iris*iris*.39+.61*iris);
    float rr=dot(rd,rd)/(radius*radius);
    float mask=exp(-3.1*rr);
    vec3 off=vec3(.00152,.00335,.00857);
    // Light scatters across neighbouring facets at the minimum focus
    // distance. Extinguish the grid before revealing any coastline.
    float diffusion=smoothstep(.629,.736,dolly);
    vec3 neighbour=textureLod(picture,v,mip+2.4).rgb;
    vec3 lampTint=vec3(.69,.108,.036)*exp(-19.*rr);
    vec3 spill=mix(glow,neighbour,.94)*vec3(.68,.325,.185);
    float hold=smoothstep(.595,.73,dolly);
    col*=mix(1.,.64,hold);
    spill=mix(spill,vec3(.19,.018,.004),smoothstep(.731,.795,dolly));
    vec3 exposed=mix(col,spill+lampTint,diffusion);
    exposed+=diffusion*vec3(.033,.001,.0004)*exp(-rr);
    col=mix(col,off+exposed*mask,macro);
  }
  if(heroGrade>0.){
    vec3 warm=max(vec3(0.),glow-vec3(.082,.047,.03));
    float scatter=1.46*heroGrade;
    float ring=smoothstep(.048,.47,glow.r-glow.b);
    col+=scatter*(warm*vec3(.167,.05,.017)+vec3(.027,.0015,.00035)*ring);
    col+=heroGrade*vec3(.0039,.0072,.013)*smoothstep(.20,.95,v.y)*(1.-ruby);
    col=mix(col,col*vec3(1.06,.927,.94)+vec3(.0008,.00066,.00042),heroGrade);
  }
  col=mix(base,col,strength);
  gl_FragColor=vec4(col,1.);
  gl_FragColor=sRGBTransferOETF(gl_FragColor);
  gl_FragColor.rgb+=(grain(gl_FragCoord.xy)-.5)*(.012+.031*heroGrade)*strength;
}
