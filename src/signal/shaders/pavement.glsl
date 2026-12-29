  uniform vec3 lampTint;
  uniform vec3 lampMount;
  uniform vec3 frontTire;
  uniform vec3 rearTire;
  uniform vec3 bodyBounce;

  uniform sampler2D reflection;
  uniform vec4 region;
  uniform vec2 pixel;
  uniform vec4 leftStreak;
  uniform vec4 rightStreak;

  float pool(vec2 screen,vec4 light,vec2 perturb){
    vec2 direction=light.zw-light.xy;
    float t=dot(screen-light.xy,direction)/max(.00001,dot(direction,direction));
    float lateral=(screen.x-light.x-t*direction.x)/pixel.x*pixel.y;
    float strength=smoothstep(.008,.23,t)*(1.-smoothstep(1.02,1.8,t));
    float axis=abs(lateral+.016*perturb.x);
    float w=.016+.027*clamp(t,0.,1.);
    return strength*(.76*exp(-axis*axis/(w*w))+.24*exp(-axis*axis/(w*w*4.8)));
  }
  // Wheel centers and tread widths are measured on the normalized cars.
  float contactShade(vec2 road){
    vec2 p=vec2(abs(road.x),road.y);
    float halfWidth=max(frontTire.x,rearTire.x)-.11;
    vec2 foot=max(abs(p)-vec2(halfWidth,1.68),vec2(0.));
    float body=.64*gaussian(foot,vec2(.32,.45))+.24*gaussian(foot,vec2(.73,.78));
    vec2 front=p-frontTire.xy;
    vec2 rear=p-rearTire.xy;
    float tread=gaussian(front,vec2(frontTire.z+.042,.139))+gaussian(rear,vec2(rearTire.z+.042,.15));
    float occlusion=gaussian(front,vec2(.22,.37))+gaussian(rear,vec2(.26,.40));
    if(river<.5){
      vec2 a=max(abs(front)-vec2(frontTire.z-.013,.054),vec2(0.));
      vec2 b=max(abs(rear)-vec2(rearTire.z-.013,.065),vec2(0.));
      float footprint=gaussian(a,vec2(.046,.083))+gaussian(b,vec2(.052,.083));
      float sill=gaussian(max(abs(p)-vec2(.79,1.78),vec2(0.)),vec2(.148,.32));
      return .52*body+.36*sill+.19*occlusion+.66*footprint;
    }
    return body+(.44*tread+.27*occlusion)*(1.-.52*body);
  }

  void main(){
    float d=mix(8.85,21.55,river);
    float deckDepth=place.z>3.?3.+1.6*(1.-exp(-(place.z-3.)/1.6)):place.z;
    float zoom=d/max(.4,d-(river>.5?min(12.,place.z):deckDepth));
    float u=mix(.586,.479,river)+place.x*zoom/mix(7.21,19.93,river);
    float v=mix(.501,.242,river)-mix(.958/3.97,1.24/10.65,river)*zoom;
    v=min(mix(.337,.129,river),v);
    if(v<.008)v=.008+min(.11,.008-v);
    vec3 col=texture2D(plate,vec2(mirrored(u),v)).rgb;
    vec2 p=place.xz;
    float aggregate=noise(p*vec2(3.9,6.7))-.5;
    float fine=noise(p*vec2(31.,53.))-.5;
    float fleck=noise(p*vec2(63.,85.))-.5;
    float puddle=noise(p*vec2(1.24,1.89));
    col*=1.+aggregate*.26+fine*.27+fleck*.22;
    col+=vec3(.0012,.0028,.0061)*(.5+aggregate)*puddle;
    if(river<.5){
      vec2 screen=(gl_FragCoord.xy-region.xy)/region.zw;
      vec2 pert=vec2(aggregate+.6*fine,noise(p*vec2(6.5,17.))-.5+fleck*.81);
      float wet=clamp(.43+puddle*.27+fine*.48+fleck*.30,0.,1.);
      vec2 blur=vec2(.008,.023)*(1.32-.87*wet);
      vec2 uv=vec2(screen.x,1.-screen.y)+blur*pert;
      vec4 sampleSum=vec4(0.);
      for(int i=-3;i<=3;i++){
        vec2 tap=uv+blur*vec2(.073,.28)*float(i);
        sampleSum+=texture2D(reflection,clamp(tap,vec2(.001),vec2(.999)));
      }
      vec4 reflected=sampleSum/7.;
      col=mix(col,reflected.rgb,(profile==7.?.13:.46)*wet*reflected.a);
      float streaks=pool(screen,leftStreak,pert)+pool(screen,rightStreak,pert);
      float cracks=noise(p*vec2(11.,24.))-.5;
      float roughness=max(.01,.43+1.3*fine+.85*fleck+.65*cracks);
      col+=vec3(.22,.008,.003)*streaks*wet*(.17+.87*roughness)*float(profile==0.||profile==3.);
      if(revised>.5){
        vec2 flow=vec2(.012*pert.x,.053*(pert.y+aggregate));
        vec4 lowRef=texture2D(reflection,clamp(vec2(screen.x,1.-screen.y)+flow,vec2(0.),vec2(1.)));
        col=mix(col,lowRef.rgb*vec3(.66,.75,.94),(profile==7.?.08:.23)*wet*lowRef.a);
        float pools=pool(screen,leftStreak,pert*.65)+pool(screen,rightStreak,pert*.65);
        float streakMask=.39+.52*wet+.32*aggregate+.25*fleck;
        if(profile==0.)col+=vec3(.152,.009,.0035)*pools*streakMask*roughness;
        if(profile==2.)col+=vec3(.204,.12,.062)*pools*streakMask*roughness;
        if(profile==6.)col+=vec3(.33,.194,.092)*pools*streakMask*roughness;
        col+=vec3(.0021,.0041,.0092)*wet*(.58+aggregate);
      }
    }
    float barrier=.16*exp(-pow(abs(place.z+mix(5.3,4.6,river))/.36,2.));
    vec2 q=world.xz;
    float shade=contactShade(q)+barrier;
    col=mix(col,vec3(.0003,.0004,.0009),min(.988,shade));

    if(river>.5){
      // Diffuse paint bounce softens into the uneven pavement beside each sill.
      float lateral=max(0.,abs(q.x)-.86);
      float grain=.33*aggregate+.65*fine+.89*fleck;
      float band=gaussian(vec2(lateral,q.y),vec2(.47,2.1))*(1.-smoothstep(1.63,2.28,abs(q.y)));
      col+=bodyBounce*band*(.32+puddle*.39+grain*.55)*(1.-min(1.,shade));

      // Falloff and streaks share the ground plane so the light does not follow the camera.
      float dz=q.y-lampMount.y;
      float r=max(0.,dz);
      float across=abs(q.x)-(lampMount.x+.065*r);
      float scatter=.36*aggregate+.29*fine+.25*fleck;
      float width=.35+.27*r;
      float pair=exp(-pow(abs(across+.08*scatter)/width,2.));
      float head=smoothstep(-.35,.85,dz)*exp(-.53*r)*(1.-smoothstep(2.5,5.6,r));
      float rough=clamp(.68+scatter*1.35+.28*(puddle-.5),.08,1.26);
      float nearLamp=gaussian(vec2(across,dz-.42),vec2(.52,1.02));
      float hot=pair*head*.37+.046*nearLamp;
      float pull=exp(-abs(dz-.18+scatter*.45)*3.2)*exp(-abs(across)*1.43);
      float red=gaussian(vec2(abs(q.x)-.66,q.y+2.29),vec2(.48,.85));
      float rear=.075*red+.057*gaussian(vec2(abs(q.x)-.72,q.y+2.37),vec2(1.18,.28));
      col+=(lampTint*(hot+.063*pull)+vec3(1.,.035,.009)*rear*lampMount.z)*rough*(1.-.84*min(1.,shade));
    }else{
      // A soft pool stays on the concrete as the sharp mirror streak travels.
      float scatter=clamp(.52+.43*puddle+.68*fine+.72*fleck,.04,1.35);
      float wet=scatter*(1.-.89*min(1.,shade));
      float head=gaussian(vec2(abs(q.x)-.72,q.y-2.89),vec2(.41,1.42));
      float tail=gaussian(vec2(abs(q.x)-.65,q.y+2.48),vec2(.44,.96));
      float sill=gaussian(vec2(abs(q.x)-.97,q.y),vec2(.38,1.74));
      col+=vec3(.113,.073,.04)*head*wet*(profile==6.?1.43:profile==2.?.91:.13);
      col+=(vec3(.044,.0017,.0008)*tail+.195*bodyBounce*sill)*wet;
    }
    if(river<.5&&heroGrade>0.){
      vec2 ss=(gl_FragCoord.xy-region.xy)/region.zw;
      float rip=noise(p*vec2(3.4,34.))-.5;
      float silt=noise(p*vec2(8.3,67.))-.5;
      float flow=clamp(.54+.59*rip+.36*silt+.51*fleck+.36*fine+.41*(puddle-.5),.04,1.27);
      float gloss=flow*(1.-.96*min(1.,shade));
      vec2 wobble=vec2(rip+.53*aggregate+.87*fleck, silt+fine);
      float lamps=pool(ss,leftStreak,wobble)+pool(ss,rightStreak,wobble);
      float surface=clamp(.88+.61*rip+fleck*.47+.31*silt,.37,1.53);
      float farMix=smoothstep(.20,.85,ss.y);
      vec3 stone=col*mix(.76,surface,.84)+vec3(.0048,.009,.015)*gloss*(.68+farMix);
      float rear=gaussian(vec2(abs(q.x)-.655,q.y+2.61),vec2(.52,.93));
      float guide=gaussian(vec2(abs(q.x)-1.,q.y),vec2(.67,1.83));
      if(profile==0. || profile==3.){
        float pools=lamps*(.54+heroGrade*.67)*(.24+gloss)*surface;
        float landscape=smoothstep(.81,1.38,region.z/region.w);
        float stripe=exp(-abs(ss.y-.104)*8.);
        float sheen=clamp(.56+.69*fleck+.68*fine+.38*aggregate+.33*silt,.07,1.1);
        stone+=vec3(.49,.019,.004)*pools*(.7+landscape*2.65)+gloss*vec3(.071,.004,.002)*rear;
        stone+=landscape*lamps*vec3(.51,.026,.003)*stripe*sheen*(1.+.5*heroGrade);
        stone+=guide*gloss*vec3(.03,.002,.001);
      }else if(profile==2. || profile==6.){
        stone+=vec3(.245,.117,.037)*gloss*lamps*(.67+heroGrade*.4);
      }else{
        stone+=gloss*vec3(.003,.008,.016)*(.68+.47*aggregate);
        stone+=rear*gloss*vec3(.082,.004,.001);
      }
      col=mix(col,stone,heroGrade);
    }
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
    if(finalDisplay>.5)gl_FragColor.rgb+=(hash(gl_FragCoord.xy)-.5)*(.036*heroGrade);
  }
