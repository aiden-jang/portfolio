
  varying vec3 P;
  varying vec3 N;
  uniform sampler2D city;
  uniform float profile;
  float sq(float x){return x*x;}
  float strip(float x,float width){return exp(-sq(x/width));}
  float soft(float d,float width){return 1.-smoothstep(width*.5,width,abs(d));}
  float spark(vec3 delta,vec3 size){vec3 v=delta/size;return exp(-dot(v,v));}
  float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){
    vec3 eye=normalize(cameraPosition-P);
    vec3 n=normalize(N);
    if(!gl_FrontFacing)n=-n;
    vec3 ray=reflect(-eye,n);
    float grazing=1.-clamp(dot(n,eye),0.,1.);
    float fresnel=.041+.959*pow(grazing,5.);
    float side=abs(n.x);
    float up=max(0.,n.y);
    float wing=smoothstep(1.64,1.92,-P.z)*smoothstep(.803,.925,P.y);
    float shade=smoothstep(.14,.58,P.y);
    float roof=smoothstep(.91,1.13,P.y)*(1.-wing);
    float shoulder=smoothstep(.53,.69,P.y)*(1.-wing);
    float back=smoothstep(.39,.94,-n.z);
    float front=smoothstep(.68,1.7,P.z);
    float notch=step(.88,P.y)*step(P.z,-1.84)*step(n.y,-.12);
    float bodyLight=clamp(dot(n,normalize(vec3(.74,.38,-.49))),0.,1.);
    float fill=clamp(dot(n,normalize(vec3(.42,.27,.79))),0.,1.);
    float red=.045+.074*bodyLight+.057*fill;
    red*=.53+.49*shade;
    red*=1.-.54*wing;
    red*=1.-.39*smoothstep(.56,.68,P.y)*side;
    red*=1.-.19*back;
    red*=1.-.19*roof;
    red*=.31+.69*smoothstep(-.55,.015,n.y);
    red+=.031*strip(P.y-.407,.102)*side;
    red+=.052*strip(P.y-.577,.057)*side;
    red+=.028*front*up;
    vec3 pigment=red*vec3(1.,.012,.019);
    vec3 c=pigment*(1.-.54*fresnel);

    // Distant skyline, dusk band, two long strip lights and negative fill.
    float a=atan(ray.x,ray.z)*.159155+.5;
    float x=.49+.46*sin((profile==6.?6.283185:5.8)*a+.21*P.z);
    float level=ray.y+.72*(P.y-.614);
    bool rooftop=profile!=5.;
    vec3 skyline=rooftop?terraceLight(city,ray,P,.53)
                          :texture2D(city,vec2(x,.54+.116*clamp(level,-.26,2.))).rgb;
    float roofEdge=.024*(texture2D(city,vec2(x,.588)).r-.25);
    float lit=smoothstep(-.014,.001,level+roofEdge);
    float band=lit*(1.-smoothstep(.068,.109,level));
    float flare=strip(level-.022,.014);
    float sky=smoothstep(.017,.44,ray.y);
    float flag=1.-.91*soft(ray.y-.31,.28)*side;
    vec3 env=vec3(.018,.041,.083)+sky*vec3(.084,.181,.404);
    env+=skyline*vec3(.64,.67,.87)*smoothstep(-.1,.09,level);
    env*=flag;
    float taper=.56+.44*strip(P.z-.12,1.25);
    vec3 sun=vec3(1.18,.39,.225)*band+vec3(1.33,.37,.169)*flare;
    sun+=vec3(.58,.114,.071)*strip(level-.069,.076);
    env+=sun*taper*side*(1.-wing)*(rooftop?.29:.82);
    // A long silver reflector sits just above the sunset line. It breaks at the intake.
    float panel=smoothstep(.52,.79,side)*(1.-wing)*soft(P.z+.18,1.22);
    float bounce=smoothstep(.038,.053,level)*(1.-smoothstep(.105,.128,level));
    env+=vec3(1.15,1.03,1.12)*panel*bounce*(rooftop?.38:1.);
    env+=vec3(.66,.46,.32)*panel*strip(level-.056,.009);
    c*=1.-.40*panel*smoothstep(.155,.198,level)*(1.-smoothstep(.34,.44,level));
    c*=1.-.18*side*(1.-smoothstep(.49,.52,P.y));
    float narrow=strip(ray.y-.735,.04)*smoothstep(-.66,.26,ray.x);
    float broad=strip(ray.y-.83,.23)*smoothstep(-.62,.33,-ray.z);
    env+=vec3(.82,1.31,2.68)*(.59*narrow+.11*broad);
    float glint=strip(ray.y-.14,.025)*smoothstep(.29,.91,ray.z);
    env+=vec3(1.28,.69,.46)*glint;
    env*=.45+.55*shade;
    env*=1.-.88*wing;
    env*=1.-.47*back;
    env*=1.-.46*roof;
    if(rooftop){
      // The clear coat rolls from a thin warm horizon to cool sky above the shoulder.
      float roll=ray.y+.43*(P.y-.66);
      float view=.092+.24*grazing*grazing;
      float metal=strip(roll-.155,.023)+.14*strip(roll-.22,.146);
      float trim=strip(P.y-.705+.029*P.z,.0065)*side;
      c*=vec3(1.095,.69,.67);
      c+=skyline*view*(.24+.76*shade)*(1.-.55*wing)*(.43+.57*side);
      c+=vec3(.035,.01,.001)*strip(P.y-.67+.07*P.z,.11)*side;
      c+=vec3(.066,.084,.14)*metal*side*shade*(1.-.66*back);
      c+=vec3(.048,.034,.03)*trim;
      c+=vec3(.036,.003,.002)*strip(P.y-.453,.166)*side;
      env*=vec3(.78,.64,.56);
    }
    c+=env*(.022+.031*side+.41*pow(grazing,4.));
    c+=vec3(.044,.093,.224)*strip(ray.y-.64,.036)*up;
    c+=vec3(.054,.122,.33)*pow(grazing,8.)*shoulder;
    c+=vec3(.72,.193,.049)*pow(grazing,8.)*smoothstep(.28,.8,P.y)*(1.-wing);
    float shaping=strip(P.y-.707+.032*P.z,.009)*side;
    c+=vec3(.11,.029,.019)*shaping*(1.-back);
    c+=vec3(.15,.053,.009)*front*strip(ray.y-.005,.018);
    c+=vec3(.037,.079,.22)*wing*strip(grazing-.935,.056);
    c+=vec3(.095,.011,.004)*wing*strip(P.z+2.162,.009);
    if(profile==1.){
      // Light caught along the shoulder as the eye travels past the intake.
      float pos=smoothstep(-1.53,-.59,P.z)*(1.-smoothstep(.62,1.56,P.z))*smoothstep(.48,.84,P.x);
      float roll=ray.y+.965*(P.y-.716)+.063*ray.z;
      vec2 reflectedUV=vec2(.48+.46*sin(2.2*ray.x+.71*P.z),clamp(.616+.49*roll,.511,.93));
      vec3 windows=texture2D(city,reflectedUV).rgb;
      float ribbon=strip(roll-.03,.124);
      float lineBlue=strip(roll+.017,.014);
      float lipLight=strip(P.y-.747-.018*P.z,.008);
      float relief=smoothstep(.835,.911,P.x);
      vec3 darkRed=c*vec3(.685,.365,.49);
      darkRed+=vec3(.049,.114,.35)*(ribbon*.44+lineBlue*.94)*(.45+fresnel);
      darkRed+=windows*vec3(.18,.44,.96)*ribbon;
      darkRed+=vec3(.16,.276,.54)*lipLight*(.14+.76*sky);
      darkRed*=.27+.73*relief;
      c=mix(c,darkRed,pos);
    }
    if(profile==1.){
      // A thin rim above the broadside and a warm reflection along the sill.
      float high=strip(P.y-.61+.034*P.z,.029);
      c+=vec3(.22,.053,.018)*high*side*shade;
      c+=vec3(.074,.12,.23)*strip(dot(n,eye)-.18,.065)*shoulder;
      c+=vec3(.029,.001,.0008)*side*smoothstep(.24,.48,P.y);
    }
    if(profile==6.){
      float hood=front*up;
      float sweep=strip(ray.y+.42*(P.y-.66)-.34,.073);
      float shoulderLight=strip(abs(ray.x)+.24*abs(P.x)-.77,.058);
      c*=1.-vec3(.011,.43,.46)*hood;
      c+=vec3(.089,.127,.212)*shoulderLight*hood;
      c+=hood*vec3(.074,.112,.189)*sweep;
      c+=vec3(.44,.15,.04)*spark(vec3(abs(P.x),P.yz)-vec3(.678,.632,1.743),vec3(.185,.082,.164));
    }
    if(profile==7.){
      // The strip spills across the curved panels as the crane passes overhead.
      float sweep=ray.x+.38*P.x+.221*P.z;
      float softbox=strip(sweep-.38,.156)+.34*strip(sweep-.596,.027);
      c*=vec3(1.17,.81,.76);
      c+=vec3(.072,.002,.003)*up*shade;
      c+=vec3(.07,.104,.158)*softbox*up*shade;
      c+=vec3(.213,.198,.214)*strip(sweep-.516,.019)*up*shade;
      c+=vec3(.054,.092,.18)*strip(ray.z+.245,.046)*shoulder;
    }
    if(rooftop){
      // Keep the red pigment deep between glints, especially across the bonnet.
      float pigmentMask=smoothstep(.022,.16,c.r-c.b*.66);
      float density=mix(.91,.53,pigmentMask);
      c.gb*=vec2(density,density*.93);
      c.r*=.9+.14*pigmentMask;
      float arc=ray.y-.47+.14*P.z-.16*abs(P.x);
      float line=strip(arc,.019)+.21*strip(arc,.088);
      c+=vec3(.115,.157,.23)*line*front*up;
    }else{
      vec3 image=waterfrontReflection(city,ray,P,.86);
      float bodyRoll=ray.y+.54*(P.y-.688);
      float edge=smoothstep(.42,.92,side);
      float coat=.085+.13*pow(grazing,3.)+.045*edge;
      c*=vec3(1.03,.74,.78);
      c+=vec3(.012,.006,.011)*up;
      c+=image*coat*(.23+.77*shade)*(1.-.28*wing);
      c+=strip(bodyRoll-.214,.056)*vec3(.023,.051,.099)*edge;
      c+=vec3(.55,.198,.083)*smoothstep(.70,.975,grazing)*smoothstep(.75,1.,P.y);
    }
    float spill=spark(vec3(abs(P.x),P.yz)-vec3(.728,.655,-2.17),vec3(.139,.122,.08))+
           .78*spark(vec3(abs(P.x),P.yz)-vec3(.551,.651,-2.18),vec3(.12,.11,.08));
    float lip=strip(P.y-.51,.007)+strip(P.y-.77,.005);
    c+=vec3(.335,.006,.0012)*spill*(.21+abs(n.y)+lip);
    c*=1.-.86*notch;
    c*=.52+.48*smoothstep(.079,.29,P.y);
    c=mix(c,c/(1.+c*.82),smoothstep(.19,.73,max(c.r,c.b)));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(noise(gl_FragCoord.xy)-.5)*.014;
  }
