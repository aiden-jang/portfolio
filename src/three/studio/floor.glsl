      vec2 sceneUv = vUv.xy / vUv.w;
      vec2 ground = vFloorPosition.xz;
      vec2 apron=mat2(.949235,.314567,-.314567,.949235)*vFloorPosition.xz;
      bool midtown=district>.5 && district<1.5;
      mat2 bayRotation=mat2(.860269,.509841,-.509841,.860269);
      if(midtown) apron=bayRotation*vFloorPosition.xz;
      if(district>.5) {
        float boundary=district>1.5?11.:5.45;
        vec2 eye=mat2(.949235,.314567,-.314567,.949235)*cameraPosition.xz;
        if(midtown)eye=bayRotation*cameraPosition.xz;
        if(any(greaterThan(abs(apron),vec2(boundary)))&&dot(eye,apron)<0.)discard;
      }
      float radius = length(ground);
      vec2 fromBody = abs(ground - studioChassis.xy);
      vec2 underCar = studioChassis.zw * vec2(1.04, 1.18);
      float fromFootprint = length(max(fromBody - underCar, vec2(0.)));
      if (studioSecondReady > 0.5) {
        vec2 secondBody = abs(ground - studioSecondChassis.xy);
        vec2 secondUnder = studioSecondChassis.zw * vec2(1.04, 1.18);
        fromFootprint = min(fromFootprint, length(max(secondBody - secondUnder, vec2(0.))));
      }
      float satinFalloff = smoothstep(.06,1.72,fromFootprint);
      vec2 concreteUv = vFloorPosition.xz / 3.15 + vec2(.16,.74);
      vec3 luma = vec3(.2126,.7152,.0722);
      float fine = dot(texture2D(studioConcrete,concreteUv).rgb,luma);
      // A second, rotated sample brings out broad trowel variation and breaks
      // up repeats while leaving the fine aggregate at its natural scale.
      vec2 polishUv = vFloorPosition.xz*mat2(.106,.078,-.078,.106)+vec2(.42,.19);
      float coarse = dot(texture2D(studioConcrete,polishUv,2.).rgb,luma);
      float relief = clamp(1. + (fine-.0771)*17.6 + (coarse-.0771)*12.0,.63,1.42);
      vec2 screenFootprint = clamp(fwidth(concreteUv),vec2(.0025),vec2(.019));
      vec2 grainTilt = vec2(
        dot(texture2D(studioConcrete,concreteUv+vec2(screenFootprint.x,0.)).rgb,luma)-fine,
        dot(texture2D(studioConcrete,concreteUv+vec2(0.,screenFootprint.y)).rgb,luma)-fine
      );
      vec2 roughnessOffset = (grainTilt*vec2(.065,.091)
        + vec2(fine-coarse,.0771-fine)*.033) * mix(.26,1.,satinFalloff);
      float scatter = mix(.72,4.35,satinFalloff) + (1.-relief)*.72;
      vec2 offset = mix(vec2(.0007,.002),vec2(.005,.013),satinFalloff);
      if(district>.5){
        scatter=mix(.03,district>1.5?3.36:2.81,satinFalloff);
        offset*=vec2(.55,1.36);
        roughnessOffset*=vec2(.85,2.25);
      }
      float brush=0.;
      if(midtown){
        float ridges=texture2D(studioConcrete,apron*vec2(.34,3.98)).r;
        brush=clamp((ridges-.0771)*27.,-.82,1.);
        float depth=smoothstep(.02,1.06,fromFootprint);
        scatter=mix(.47,2.66,depth);
        offset=vec2(.0015,.012)*(.42+depth);
        roughnessOffset.y+=brush*mix(.003,.024,depth);
        roughnessOffset.x+=grainTilt.x*.29;
      }
      sceneUv += roughnessOffset;
      vec3 mirror = texture2D(tDiffuse, sceneUv, scatter).rgb * .56;
      mirror += texture2D(tDiffuse, sceneUv + offset, scatter + .24).rgb * .11;
      mirror += texture2D(tDiffuse, sceneUv - offset, scatter + .24).rgb * .11;
      mirror += texture2D(tDiffuse, sceneUv + vec2(-offset.x,offset.y), scatter + .24).rgb * .11;
      mirror += texture2D(tDiffuse, sceneUv + vec2(offset.x,-offset.y), scatter + .24).rgb * .11;
      vec2 chassis = fromBody / studioChassis.zw;
      float bellyShade = exp(-1.90*(pow(chassis.x,4.)+pow(chassis.y,4.)));
      float tireCore = 0.;
      float tireAmbient = 0.;
      for (int wheel=0;wheel<4;wheel++) {
        vec2 tireOffset = ground - studioWheelTouch[wheel];
        vec2 core = tireOffset/mix(vec2(.108,.154),vec2(.135,.188),afterHoursGrounding);
        vec2 broad = (tireOffset+vec2(.074,-.025))
          /mix(vec2(.23,.295),vec2(.259,.326),afterHoursGrounding);
        tireCore = max(tireCore,exp(-dot(core,core)));
        tireAmbient = max(tireAmbient,exp(-dot(broad,broad)));
      }
      float contact = (1.-.72*bellyShade*studioCarReady)
        * (1.-min(mix(.96,.98,afterHoursGrounding),.89*tireCore+mix(.34,.47,afterHoursGrounding)*tireAmbient)*studioCarReady);

      if (studioSecondReady > 0.5) {
        vec2 second = abs(ground - studioSecondChassis.xy) / studioSecondChassis.zw;
        float secondBelly = exp(-1.90*(pow(second.x,4.)+pow(second.y,4.)));
        float secondTireCore = 0.;
        float secondTireAmbient = 0.;
        for (int wheel=0;wheel<4;wheel++) {
          vec2 tireOffset = ground - studioSecondTouch[wheel];
          vec2 core = tireOffset/vec2(.137,.174);
          vec2 broad = (tireOffset+vec2(.074,-.025))/vec2(.25,.32);
          secondTireCore = max(secondTireCore,exp(-dot(core,core)));
          secondTireAmbient = max(secondTireAmbient,exp(-dot(broad,broad)));
        }
        contact *= (1.-.72*secondBelly) * (1.-min(.96,.89*secondTireCore+.34*secondTireAmbient));
      }

      // Keep the image of the lower body near its contact edge, then let the grain scatter it.
      float highlight = max(mirror.r,max(mirror.g,mirror.b));
      vec3 satinMirror = mirror/(1.+.89*highlight);
      float concreteBreakup = mix(1.,clamp(.71+fine*3.3+coarse*2.1,.65,1.16),satinFalloff);
      float rimFade = 1.-smoothstep(
        mix(.60,.27,afterHoursGrounding),mix(2.58,1.49,afterHoursGrounding),fromFootprint
      );
      vec3 toEye = normalize(cameraPosition - vFloorPosition);
      float grazing = 1.-smoothstep(.10,.49,max(0.,toEye.y));
      vec2 diffuseDistance = (ground-studioChassis.xy)/vec2(1.9,2.40);
      vec3 softBounce = studioPaint * .081 * exp(-dot(diffuseDistance,diffuseDistance)) * studioCarReady;
      vec3 room;
      float carArea;
      float reflectedBar;
      vec3 floorTone;
      vec3 reflection;
      float groove;
      if(!midtown || garageStudioPass > .9) {
        room = roomPoint(vFloorPosition);
        carArea = roomGlow(ground,vec2(.5,.34),vec2(4.8,5.35));
        float broadSpill = lightBarBounce(vec3(room.x,0.,room.z));
        float lightWash = lightBarFloorWash(room.xz);
        float diffuseReturn = roomGlow(room.xz,vec2(-6.25,9.2),vec2(6.15,7.1));
        vec3 neutral = vec3(.0062,.0058,.0054) + vec3(.018,.016,.014) * carArea;
        vec3 litMaterial = neutral + reflectedAccent(vec3(.014,.0115,.0095),.78) * broadSpill
          + reflectedAccent(vec3(.0125,.011,.010),.62) * diffuseReturn;
        float topcoat = clamp(1. + (coarse-.0771)*4.6,.91,1.10);
        float floorDarkening = .85 + .15*(1.-smoothstep(5.,17.,radius));
        vec3 litConcrete = litMaterial + cornerLightTint() * mix(.193,.230,studioBarBlue) * lightWash;
        // The camera sees more of the sheen when its view grazes the cured concrete.
        vec2 fromSoftbox = ground - vec2(2.57,.43);
        float softboxAcross = dot(fromSoftbox, normalize(vec2(.991,-.134)));
        float softboxAlong = dot(fromSoftbox, normalize(vec2(.134,.991)));
        vec2 streakShape = vec2((softboxAcross+.07*softboxAlong)/.94,softboxAlong/3.48);
        float grazingStreak = exp(-dot(streakShape,streakShape));
        float spillSheen = grazingStreak*(.23+.77*grazing)*mix(.72,1.16,relief);
        litConcrete += reflectedAccent(vec3(.036,.033,.029),.82)*spillSheen;
        floorTone = litConcrete * relief * topcoat * floorDarkening;
        float frontJoint = exp(-abs(room.z)*6.6) * (1.-smoothstep(studioLightBarX-.03,studioLightBarX+.24,room.x));
        float sideJoint = exp(-abs(room.x-studioLightBarX)*6.6) * smoothstep(0.,.14,room.z);
        float outerJoint = exp(-min(abs(abs(room.x)-13.3),abs(room.z-15.95))*6.6);
        floorTone *= 1.-.24*max(max(frontJoint,sideJoint),outerJoint);

        vec3 groundBounce = satinMirror * rimFade * concreteBreakup * studioCarMirrorWeight;
        float nearFixture = roomGlow(room.xz,vec2(studioLightBarX,.26),vec2(2.75,2.46));
        reflectedBar = floorCornerReflection(vFloorPosition,cameraPosition,relief);
        vec3 fixtureBounce = cornerLightTint()*.041*reflectedBar;
        float clearCoat = mix(.62,.37,satinFalloff) * mix(.78,1.05,grazing);
        reflection = (groundBounce*clearCoat*(1.-.37*nearFixture)
          + softBounce*.34 + fixtureBounce)*reflectionStrength;
        float cutPosition = room.z - 1.31 - (room.x-studioLightBarX)*.27;
        float localCut = smoothstep(studioLightBarX-6.3,studioLightBarX-4.8,room.x)
          * (1.-smoothstep(studioLightBarX-.15,studioLightBarX+.18,room.x));
        groove = exp(-pow(cutPosition*51.,2.))*localCut;
        float cutLip = exp(-pow((cutPosition-.028)*67.,2.))*localCut;
        floorTone *= 1.-groove*.28+cutLip*.10;
        floorTone *= mix(1., .30, garageStudioDim);
        floorTone += cornerLightTint() * mix(.045,.072,studioBarBlue) * reflectedBar * garageStudioDim;
        vec2 lampDist = vec2((abs(ground.x) - .64)/.52,(ground.y - 3.22)/1.25);
        float pools = exp(-dot(lampDist,lampDist)) * smoothstep(1.95,2.39,ground.y);
        floorTone += vec3(.072,.064,.047) * garageStudioLamps * pools * relief;
        float reach = ground.y - 1.64;
        float spread = .19 + .105 * max(reach, 0.);
        float lateral = (abs(ground.x) - (.65 + .055 * reach)) / spread;
        float beam = exp(-1.8 * lateral * lateral) * smoothstep(.12, 1.05, reach)
          * (1. - smoothstep(1.9, 4.8, reach));
        floorTone += vec3(.46,.35,.195) * beam * extendedLamp * garageStudioLamps
          * clamp(relief,.62,1.32);
        if (max(afterHoursHeadSpill.x,afterHoursTailSpill.x) > .001) {
          float headReach = ground.y - afterHoursLampOrigin.x;
          float headSide = abs(ground.x) - afterHoursHeadSpill.y;
          float forward = max(0.,headReach);
          float shoulderWidth = .18 + .18 * forward;
          float axis = headSide - .09 * forward;
          float cutoff = smoothstep(-.04,.34,headReach);
          float headPool = exp(-pow(axis/shoulderWidth,2.)-pow((headReach-.91)/1.32,2.)) * cutoff;
          float rearReach = -ground.y - afterHoursLampOrigin.y;
          float rearSide = abs(ground.x) - afterHoursTailSpill.y;
          float tailPool = exp(-pow(rearSide/.21,2.)-pow((rearReach-.31)/.39,2.))
            * smoothstep(-.03,.14,rearReach);
          vec3 headTint = mix(vec3(.57,.73,1.),vec3(1.,.73,.41),afterHoursHeadSpill.z);
          float rearStrength = afterHoursTailSpill.y == 0. ? .03196 : .0578;
          floorTone += studioCarReady * (
            headTint*.027*headPool*afterHoursHeadSpill.x
            + vec3(rearStrength,.0045,.003)*tailPool*afterHoursTailSpill.x
          ) * mix(.68,1.26,relief);
        }
        reflection *= mix(1., .76 + .12 * (1. - satinFalloff), garageStudioLow);
        vec2 shaft = vec2(dot(ground,vec2(.83,.56)),dot(ground,vec2(-.56,.83)));
        float duskSoftEdge = exp(-pow((shaft.y+.18)/.81,2.));
        float duskDistance = smoothstep(-5.,-.25,shaft.x)*(1.-smoothstep(2.0,7.,shaft.x));
        float duskSpill = duskSoftEdge * duskDistance * mix(.75,1.13,relief);
        floorTone *= mix(vec3(1.),vec3(.79,.59,.48),studioDusk);
        floorTone += vec3(.27,.125,.039) * duskSpill * studioDusk;
        floorTone += vec3(.129,.05,.012) * reflectedBar * studioDusk;
      }
      if(district>.5){
        bool outside=district>1.5;
        float seam=min(abs(fract((apron.x+.41)/3.)-.5),abs(fract((apron.y+.27)/4.)-.5));
        float crack=1.-smoothstep(.0006,.0017+fwidth(seam)*.67,seam);
        vec3 wet=mirror/(1.+.42*highlight);
        if(!midtown || garageStudioPass > .9) {
          vec3 stone=outside?vec3(.008,.012,.022):vec3(.009,.006,.005);
          vec2 bay=abs(apron);
          float lamp=exp(-abs(bay.x-3.38)*1.36-abs(bay.y-6.53)*.47)
                    +exp(-abs(bay.y-3.38)*1.36-abs(bay.x-6.53)*.47);
          vec3 pool=outside?vec3(.007,.011,.019)*(.5+.5*grazing):vec3(.167,.067,.022)*lamp;
          floorTone=floorTone*.34+(stone+pool)*relief;
          floorTone*=1.-crack*.51;
          reflection=(wet*mix(.42,outside?.27:.37,satinFalloff)*concreteBreakup+softBounce*.25)*reflectionStrength;
        }
        if(midtown){
          vec2 eye=bayRotation*cameraPosition.xz;
          bool privateBay=district>1.05;
          float streak=privateBay ? clamp(.83+1.42*brush+(relief-1.)*1.64,.13,2.34) : clamp(.8+1.19*brush+(relief-1.)*1.32,.16,2.24);
          bool coolBay=district>1.21;
          vec3 gold=coolBay?vec3(.39,.56,.92):(privateBay?vec3(1.,.48,.221):vec3(1.,.464,.194));
          float shine=0.;
          float pools=0.;
          vec2 localEye=eye;
          vec2 localFloor=apron;
          for(int wall=0;wall<4;wall++){
            vec2 tube=garageTube.xy;
            pools+=exp(-length((localFloor-tube)*vec2(1.,.63)));
            shine+=lampStreak(localFloor,localEye,tube,garageTube.z,.28,1.87);
            localEye=vec2(-localEye.y,localEye.x);
            localFloor=vec2(-localFloor.y,localFloor.x);
          }
          float rear=0.;
          for(int n=0;n<2;n++){
            float x=(n==0?-1.:1.)*afterHoursTailSpill.y;
            rear+=lampStreak(ground,cameraPosition.xz,vec2(x,-afterHoursLampOrigin.y),.385,.129,.94);
          }
          rear*=afterHoursTailSpill.x*studioCarReady*smoothstep(.02,.31,-toEye.z);
          float rearWash=exp(-abs(abs(ground.x)-afterHoursTailSpill.y)*4.6
             -abs(ground.y+afterHoursLampOrigin.y+.37)*2.02);
          float backdrop=exp(-abs(abs(apron.x)-3.55)*6.8-abs(apron.y+1.9)*.37);
          vec3 lamp=privateBay ? vec3(.54,.01,.0017)*rear+mix(gold,vec3(1.,.61,.36),.64)*(shine*.44+backdrop*.12)
            : vec3(.265,.004,.0007)*rear+gold*(shine*.255+backdrop*.21);
          float gloss=mix(.2,.85,grazing);
          float edgeFade=1.-.73*smoothstep(3.3,5.35,length(ground));
          vec3 groundTint=privateBay ? (coolBay ? vec3(.004,.006,.010) : vec3(.004,.003,.003)) : vec3(.003,.0025,.003);
          floorTone=(groundTint+gold*pools*(privateBay?.17:.21)+vec3(.047,.002,.001)*rearWash*afterHoursTailSpill.x)*relief;
          if(privateBay && afterHoursHeadSpill.x>.001 && ground.y>1.){
            vec3 tint=mix(vec3(.57,.73,1.),vec3(1.,.73,.41),afterHoursHeadSpill.z);
            vec3 power=tint*afterHoursHeadSpill.x*studioCarReady;
            vec2 bulb=vec2(afterHoursHeadSpill.y,afterHoursLampOrigin.x);
            float reach=ground.y-bulb.y;
            float axis=abs(ground.x)-bulb.x-.09*reach;
            vec2 wash=vec2(axis/(.22+.19*max(0.,reach)),(reach-.91)/1.32);
            floorTone+=power*.012*exp(-dot(wash,wash))*smoothstep(-.05,.38,reach)*relief;
            float glimmer=lampStreak(ground,cameraPosition.xz,bulb,.46,.116,.87)
              +lampStreak(ground,cameraPosition.xz,vec2(-bulb.x,bulb.y),.46,.116,.87);
            lamp+=power*.089*glimmer*smoothstep(.06,.43,toEye.z);
          }
          floorTone+=vec3(.002,.002,.003)*grazing*streak;
          floorTone*=1.-crack*.36;
          float glint=exp(-abs(apron.x+2.41)*2.8-abs(apron.y+.24)*.73);
          floorTone+=(coolBay ? vec3(.033,.058,.103) : vec3(.084,.043,.023))*glint*streak*relief;
          reflection=(wet*mix(.66,.41,satinFalloff)*(privateBay ? .49+.73*streak : .55+.62*streak)
            +lamp*gloss*streak+softBounce*.15)*reflectionStrength;
          floorTone*=edgeFade;
          reflection*=edgeFade;
        }
        groove=0.;
      }else{
        floorTone*=vec3(.89,.933,1.018);
        reflection*=.92;
      }
      vec3 litFloor = (floorTone + reflection * mix(.89,1.10,relief)*(1.-groove*.30)) * contact;
      if (garageStudioPass > .9 && garageStudioPass < 1.1) {
        vec3 paper = vec3(.19,.18,.16);
        litFloor = paper * mix(.57,1.,carArea) * (0.12 + .88 * contact);
      }
      if (garageStudioPass > 1.9) {
        litFloor = vec3(.004,.004,.004) + satinMirror * rimFade * .87 * contact;
      }
      #ifdef GARAGE_CINEMA
        float nearCar=1.-smoothstep(.3,2.6,length(ground*vec2(.91,.55)));
        litFloor*=vec3(.81,.91,1.03)*(1.-.24*nearCar);
      #endif
      gl_FragColor.rgb = litFloor;
