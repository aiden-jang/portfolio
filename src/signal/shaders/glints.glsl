// Long warm highlights below the piers, broken by small travelling wave crests.
float settled=smoothstep(0.,1.4,seconds);
float swell=noise(p*vec2(.43,2.3)+seconds*vec2(.23,-.42))-.5;
float crest=smoothstep(.18,.74,swell+ripple*.39+chop*.46);
float lanterns=texture2D(plate,vec2(mirrored(u+.008*swell+.006*ripple),.246)).r;
float gold=smoothstep(.068,.51,lanterns);
col+=vec3(.28,.14,.056)*gold*crest*settled;
col*=1.+settled*(.28*swell+.08*chop);
#ifdef AFTER_MIDNIGHT
  col+=vec3(.029,.014,.006)*gold*settled*(.5+.5*sin(1.1*seconds+u*46.));
#endif
#ifdef QUAY
  if(illuminated){
    // Perturb the common bearing with the existing wave normals.
    float bearing=u+.009*swell+.004*chop+.003*ripple;
    vec3 beams=texture2D(pierSpill,vec2(bearing,.5)).rgb;
    vec3 spill=(beams.r-128./255.)*vec3(.51,.255,.097)
              +beams.g*vec3(.104,.119,.135)+beams.b*vec3(.17,.016,.006);
    float sparkle=smoothstep(-.26,.61,swell+.78*chop+.64*ripple);
    col=max(col+settled*spill*(.035+.54*sparkle+.69*crest),col*.48);
  }
#endif
