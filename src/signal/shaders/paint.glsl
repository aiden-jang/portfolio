
  varying vec3 P;
  varying vec3 N;
  uniform sampler2D city;
  uniform sampler2D district;
  uniform float profile;
  float sq(float x){return x*x;}
  float strip(float x,float width){return exp(-sq(x/width));}
  float soft(float d,float width){return 1.-smoothstep(width*.5,width,abs(d));}
  float spark(vec3 delta,vec3 size){vec3 v=delta/size;return exp(-dot(v,v));}
  float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
  // Model the pigment separately so the clear coat can pick up cooler light.
  vec3 terracePaint(vec3 n,vec3 ray,float grazing){
    float up=max(n.y,0.);
    float side=abs(n.x);
    float height=smoothstep(.12,.69,P.y);
    float nose=smoothstep(.68,1.7,P.z);
    float wing=smoothstep(1.65,1.89,-P.z)*smoothstep(.78,.95,P.y);
    float rear=smoothstep(.47,.92,-n.z);
    float lit=clamp(dot(n,normalize(vec3(.73,.52,-.62))),0.,1.);
    float fill=clamp(dot(n,normalize(vec3(-.24,.34,.92))),0.,1.);
    float edge=grazing*grazing;
    float glancing=edge*edge;

    // Diffuse sky, the last warm light from the west and a little red bounce.
    float red=.035+.141*lit+.092*fill+.037*up;
    red*=.47+.53*height;
    red*=1.-.48*side*smoothstep(.56,.745,P.y);
    red*=1.-.32*wing;
    red*=.28+.72*smoothstep(-.53,.05,n.y);
    red*=1.-.42*rear;
    red*=1.-.30*wing;
    red*=1.-.17*smoothstep(.94,1.12,P.y);
    red+=side*(.025*strip(P.y-.451,.115)+.034*strip(P.y-.59,.072));
    red+=.026*nose*up;
    red*=.81+.19*smoothstep(-.55,.56,P.x+.32*n.z);
    red*=1.-.19*smoothstep(.54,.88,ray.y)*nose;
    float shadow=smoothstep(1.49,1.91,-P.z)*(1.-smoothstep(.76,.95,P.y));
    red*=1.-.42*shadow;
    vec3 base=vec3(1.,.010,.016)*red*(1.-.59*glancing);

    vec3 view=terraceLight(city,ray,P,.26);
    float roll=ray.y+.57*(P.y-.665);
    float facingSky=smoothstep(.036,.75,ray.y);
    float rim=smoothstep(.34,.88,side);
    float coat=.077+.114*edge+.24*glancing+.029*rim;
    float visible=(.24+.76*height)*(1.-.21*wing)*(1.-.23*rear);
    vec3 reflected=view*coat;
    // The sky falls to a darker blue towards the zenith. A low parapet
    // cuts the reflection at the belt line, leaving the doors a deeper red.
    float skyArc=.47+.53*smoothstep(-.54,.73,ray.x+.34*ray.z);
    reflected+=vec3(.026,.059,.121)*facingSky*skyArc*(.15+.72*edge);
    reflected+=vec3(.195,.053,.018)*strip(roll-.012,.052)*rim*(.21+.46*grazing);
    reflected+=vec3(.17,.144,.127)*strip(roll-.074,.013)*rim*(.12+.26*grazing);
    reflected+=vec3(.058,.105,.19)*strip(roll-.203,.054)*rim*(.18+.31*edge);
    reflected+=vec3(.043,.085,.19)*glancing*(.26+.74*facingSky);
    reflected+=vec3(.23,.131,.081)*glancing*glancing*height;
    float shoulder=strip(P.y-.707+.032*P.z,.0075);
    reflected+=vec3(.081,.049,.043)*rim*shoulder;
    reflected+=vec3(.068,.018,.007)*strip(P.z+2.162,.008)*wing;
    // The opening in the sky between the two parapets moves across the
    // bonnet with the reflected ray, and stays narrow along the fenders.
    float slope=ray.y-.805+.136*P.z-.097*P.x*P.x-.185*ray.x;
    float edgeLight=strip(slope,.023)+.15*strip(slope,.104);
    reflected+=vec3(.066,.109,.182)*edgeLight*up*nose*(.35+.65*edge);
    reflected+=vec3(.091,.14,.26)*strip(ray.y-.71-.25*ray.x,.05)*up*(.15+.54*grazing);
    if(profile==6. || profile==2.){
      float corner=strip(abs(ray.x)+.27*abs(P.x)-.752,.072);
      reflected+=vec3(.058,.105,.21)*corner*nose*up;
      reflected+=vec3(.24,.076,.027)*spark(vec3(abs(P.x),P.yz)-vec3(.678,.632,1.743),vec3(.191,.082,.156));
    }
    if(profile==7.){
      float arc=ray.x+.39*P.x+.218*P.z;
      float key=strip(arc-.35,.178)+.53*strip(arc-.57,.032);
      reflected+=vec3(.033,.061,.141)*key*up;
      reflected+=vec3(.186,.17,.187)*strip(arc-.487,.016)*up;
      reflected+=vec3(.052,.092,.173)*strip(ray.z+.245,.054)*height;
      base.r*=1.19-.43*smoothstep(.19,.94,-ray.x);
    }
    // Separate the low line of windows from the broad sky reflection. A local
    // parapet shifts faster than the high-rise lights across the side of the car.
    float horizon=ray.y+.19*(P.y-.64);
    vec2 uv=vec2(.48+.18*ray.x-.18*ray.z+.115*P.z,.268+.295*horizon);
    vec3 windows=texture2D(district,clamp(uv,vec2(.03,.24),vec2(.823,.407)),.22).rgb;
    float rows=smoothstep(-.091,-.007,horizon)*(1.-smoothstep(.18,.375,horizon));
    float lamp=smoothstep(.066,.30,windows.r)*rows;
    vec3 street=windows*vec3(.159,.139,.114)*lamp;
    float tint=1.-smoothstep(.64,.96,grazing);
    float silhouette=strip(grazing-.943,.061)*smoothstep(.55,.80,P.y);
    vec3 tintColor=vec3(.594,.46,.481);
    reflected*=mix(vec3(.82,.637,.705),tintColor,tint);
    reflected+=vec3(.041,.078,.177)*silhouette;
    reflected+=street*(.09+.91*rim)*(1.-.83*wing);
    reflected+=vec3(.016,.028,.068)*strip(roll-.29,.044)*rim*height;
    float contrast=.61+.39*smoothstep(-.58,.45,ray.x+.34*ray.z);
    vec3 color=base*mix(1.,contrast,.64*up)+reflected*visible;
    float saturation=smoothstep(.025,.17,color.r-.72*color.b);
    color.gb*=1.-.421*saturation;
    color.r*=mix(.951,1.14,saturation);
    // Cool light catches the upward-facing folds. The dark side of the
    // building breaks the long reflection across the bonnet and wing.
    float rolloff=smoothstep(.22,.6,ray.y)*(1.-.74*nose);
    color+=vec3(.014,.029,.068)*edge*rolloff*height;
    float crease=strip(roll-.305,.026)+.45*strip(roll-.437,.015);
    color+=vec3(.014,.036,.079)*crease*side*height*(1.-.72*wing);
    float upper=strip(P.y-.71+.036*P.z,.005);
    color+=vec3(.084,.068,.058)*side*upper;
    float softbox=ray.y-.715-.16*ray.x-.084*P.x;
    float split=.14+.86*smoothstep(-.26,.58,P.x);
    color+=vec3(.026,.043,.076)*strip(softbox,.075)*nose*up*split;
    color+=vec3(.063,.084,.117)*strip(slope+.047,.013)*up*nose*split*smoothstep(.18,.74,abs(P.x));
    float bonnet=nose*up;
    float opening=smoothstep(-.92,.66,ray.x+.55*P.x);
    color.gb*=1.-.42*bonnet;
    color.r*=1.+(.22*opening-.135)*bonnet;
    color+=vec3(.019,.038,.082)*strip(ray.y-.61-.37*ray.x,.053)*bonnet*smoothstep(.43,.745,abs(P.x));
    if(profile==7.){
      float seam=ray.x+.39*P.x+.218*P.z;
      color+=vec3(.085,.118,.161)*strip(seam-.482,.028)*up;
      color+=vec3(.035,.044,.084)*strip(seam-.36,.177)*up;
    }
    if(profile==3. || profile==0.)color=rearFinish(color,P,n,ray);
    if(heroGrade>0.){
      float bodySide=smoothstep(.47,.94,side)*height*(1.-wing);
      float swipe=ray.y+.38*(P.y-.646)+.027*P.z;
      float band=strip(swipe-.014,.024)+.55*strip(swipe-.038,.009);
      float shine=strip(swipe-.106,.124);
      float contour=strip(P.y-.68+.019*P.z,.022)*.44;
      float keyline=strip(ray.y-.61-.29*ray.x,.057)*up*split;
      vec3 graded=color*vec3(.89,.78,.772);
      graded*=1.-.22*bodySide*smoothstep(.27,.42,P.y)*(1.-smoothstep(.47,.66,P.y));
      graded+=vec3(.15,.034,.009)*bodySide*(band+.17*shine+contour)*(.39+.58*grazing);
      graded+=vec3(.067,.122,.193)*edge*height*(.11+.74*up);
      graded+=vec3(.071,.061,.056)*keyline*(.73+.27*nose);
      graded+=vec3(.102,.023,.011)*smoothstep(.6,.89,grazing)*height*(.26+wing);
      graded+=heroGrade*vec3(.007,.0009,.001)*height*(.22+.78*up);
      graded+=vec3(.023,.007,.008)*strip(roll-.347,.127)*side;
      graded+=vec3(.069,.018,.009)*strip(softbox,.036)*up;
      float ribbon=strip(P.y-.612+.019*P.z-.021*ray.y,.011);
      float golden=strip(P.y-.606+.019*P.z-.013*ray.y,.04);
      float skyline=strip(P.y-.656+.022*P.z,.044);
      float ends=1.-smoothstep(1.1,1.96,abs(P.z));
      float grazingLight=bodySide*ends*(.56+.36*grazing);
      graded+=vec3(.27,.083,.025)*grazingLight*(.89*ribbon+.32*golden);
      graded+=vec3(.08,.123,.235)*skyline*grazingLight*.32;
      graded*=1.-.13*heroGrade*bodySide*(1.-smoothstep(.48,.657,P.y));
      graded+=vec3(.061,.0007,.0002)*wing*(.16+.4*grazing);
      graded*=mix(vec3(1.),vec3(1.,.88,.922),heroGrade*.86);
      color=mix(color,graded,heroGrade);
    }
    return color;
  }
  vec3 riverPaint(vec3 n,vec3 ray,float grazing){
    float fresnel=.041+.959*pow(grazing,5.);
    float side=abs(n.x);
    float up=max(0.,n.y);
    float wing=smoothstep(1.64,1.92,-P.z)*smoothstep(.803,.925,P.y);
    float shade=smoothstep(.14,.58,P.y);
    float roof=smoothstep(.91,1.13,P.y)*(1.-wing);
    float shoulder=smoothstep(.53,.69,P.y)*(1.-wing);
    float back=smoothstep(.39,.94,-n.z);
    float front=smoothstep(.68,1.7,P.z);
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
    float x=.49+.46*sin(5.8*a+.21*P.z);
    float level=ray.y+.72*(P.y-.614);
    vec3 skyline=texture2D(city,vec2(x,.54+.116*clamp(level,-.26,2.))).rgb;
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
    env+=sun*taper*side*(1.-wing)*.82;
    // A long silver reflector sits just above the sunset line. It breaks at the intake.
    float panel=smoothstep(.52,.79,side)*(1.-wing)*soft(P.z+.18,1.22);
    float bounce=smoothstep(.038,.053,level)*(1.-smoothstep(.105,.128,level));
    env+=vec3(1.15,1.03,1.12)*panel*bounce;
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
    c+=env*(.022+.031*side+.41*pow(grazing,4.));
    c+=vec3(.044,.093,.224)*strip(ray.y-.64,.036)*up;
    c+=vec3(.054,.122,.33)*pow(grazing,8.)*shoulder;
    c+=vec3(.72,.193,.049)*pow(grazing,8.)*smoothstep(.28,.8,P.y)*(1.-wing);
    float shaping=strip(P.y-.707+.032*P.z,.009)*side;
    c+=vec3(.11,.029,.019)*shaping*(1.-back);
    c+=vec3(.15,.053,.009)*front*strip(ray.y-.005,.018);
    c+=vec3(.037,.079,.22)*wing*strip(grazing-.935,.056);
    c+=vec3(.095,.011,.004)*wing*strip(P.z+2.162,.009);
    vec3 image=waterfrontReflection(city,ray,P,.86);
    float bodyRoll=ray.y+.54*(P.y-.688);
    float edge=smoothstep(.42,.92,side);
    float coat=.085+.13*pow(grazing,3.)+.045*edge;
    c*=vec3(1.03,.74,.78);
    c+=vec3(.012,.006,.011)*up;
    c+=image*coat*(.23+.77*shade)*(1.-.28*wing);
    c+=strip(bodyRoll-.214,.056)*vec3(.023,.051,.099)*edge;
    c+=vec3(.55,.198,.083)*smoothstep(.70,.975,grazing)*smoothstep(.75,1.,P.y);
    return c;
  }
  void main(){
    vec3 eye=normalize(cameraPosition-P);
    vec3 n=normalize(N);
    if(!gl_FrontFacing)n=-n;
    vec3 ray=reflect(-eye,n);
    float grazing=1.-clamp(dot(n,eye),0.,1.);
    float notch=step(.88,P.y)*step(P.z,-1.84)*step(n.y,-.12);
    vec3 c=profile==5.?riverPaint(n,ray,grazing):terracePaint(n,ray,grazing);
    float spill=spark(vec3(abs(P.x),P.yz)-vec3(.728,.655,-2.17),vec3(.139,.122,.08))+
           .78*spark(vec3(abs(P.x),P.yz)-vec3(.551,.651,-2.18),vec3(.12,.11,.08));
    float lip=strip(P.y-.51,.007)+strip(P.y-.77,.005);
    c+=vec3(.335,.006,.0012)*spill*(.21+abs(n.y)+lip);
    c*=1.-.86*notch;
    c*=.52+.48*smoothstep(.079,.29,P.y);
    c=mix(c,c/(1.+c*.82),smoothstep(.19,.73,max(c.r,c.b)));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(noise(gl_FragCoord.xy)-.5)*(.014+.028*heroGrade);
  }
