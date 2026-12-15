uniform float faceLod,constriction;
vec2 localAxis(vec2 d){
 return vec2(3.*d.x-d.y,d.x+3.*d.y)*.316227766;
}
vec2 artAxis(vec2 d){
 return vec2(3.*d.x+d.y,3.*d.y-d.x)*.316227766;
}
vec3 pigment(vec2 p){
 float r=length(p);
 float angle=atan(p.y,p.x);
 float fibers=.036*sin(29.*angle+2.*r)+.024*sin(47.*angle-r);
 vec3 gold=mix(vec3(.58,.24,.052),vec3(1.,.797,.24),smoothstep(-.27,.46,p.y));
 gold+=vec3(.13,.089,.038)*gauss((r-.62)*5.)+fibers*vec3(.72,1.,.36);
 gold=mix(gold,vec3(.22,.067,.045),smoothstep(.79,1.,r));
 float pupil=length(p*vec2(1.21,.75))*(.94+.23*constriction);
 return mix(vec3(.105,.029,.043),gold,smoothstep(.245,.36,pupil));
}
uniform float roots,mid,ends,motion;
// Center and half width in the original 1254 px portrait, shared by the matte and the skin repair.
vec2 forelock(float y,bool left){
 float v=(y-(left?230.:220.))*.1;
 if(left)return vec2(664.33-v*(.08+v*(.299+.098*v)),1.94-1.06*smoothstep(217.,253.,y));
 return vec2(774.86+v*(.908-v*(.944+.152*v)),2.24-.8*smoothstep(212.,232.,y)-.86*smoothstep(232.,239.,y));
}
float strandSpan(float y,bool left,float extension){
 float start=left?215.:198.;
 float tip=(left?277.:239.)+extension;
 return smoothstep(start,start+9.,y)*(1.-smoothstep(tip-3.,tip,y));
}
vec3 uncover(vec3 base,sampler2D paint,vec2 p,bool left,bool closed){
 float span=strandSpan(p.y,left,closed?5.:1.);
 if(span<=0.||abs(p.x-(left?656.:774.))>15.)return base;
 vec2 path=forelock(p.y,left);
 if(closed&&!left)path.x+=.27*max(0.,p.y-233.);
 float dx=p.x-path.x;
 float w=max(1.,path.y)+1.85;
 float shade=left?smoothstep(220.,236.,p.y)*(1.-smoothstep(242.,250.,p.y))
                :smoothstep(204.,216.,p.y)*(1.-smoothstep(226.,235.,p.y));
 float offset=(left?1.4:-1.65)*shade;
 dx-=offset;
 w+=abs(offset)+1.5*shade;
 if(abs(dx)>=w)return base;
 float slope=left?-.18:-.13;
 vec2 axis=vec2(1.,slope);
 vec3 a=textureLod(paint,(p-axis*(w+dx))/1254.,faceLod).rgb;
 vec3 b=textureLod(paint,(p+axis*(w-dx))/1254.,faceLod).rgb;
 return mix(base,mix(a,b,.5+.5*dx/w),span*(1.-smoothstep(w-1.35,w,abs(dx))));
}
vec3 facePaint(sampler2D paint,vec2 p,bool left,bool closed){
 return uncover(textureLod(paint,p/1254.,faceLod).rgb,paint,p,left,closed);
}
vec3 layHair(vec3 base,vec2 p,bool left,vec2 dir,float light){
 float span=strandSpan(p.y,left,0.);
 if(span<=0.||abs(p.x-(left?656.:774.))>22.)return base;
 float f=clamp((p.y-(left?216.:199.))/(left?60.:40.),0.,1.);
 float bend=mix(roots,mid,smoothstep(.0,.62,f));
 bend=mix(bend,ends,smoothstep(.4,1.,f));
 float shift=f*f*((left?8.:5.)*bend+2.8*locks+1.3*yaw+motion*.62*sin(1.46*t-2.6*f+(left?0.:1.2)));
 vec2 path=forelock(p.y,left);
 float dx=p.x-path.x-shift;
 path.y*=1.-.62*smoothstep(left?269.:233.,left?277.:239.,p.y);
 float soft=clamp(.72*exp2(faceLod),.72,2.);
 float mask=span*min(1.,path.y/soft+.45)*(1.-smoothstep(path.y-soft,path.y+soft,abs(dx)));
 float shadow=gauss((dx+(left?-2.9:2.65)+dir.x*3.*light)/(path.y+1.7));
 base*=1.-vec3(.13,.21,.18)*span*shadow*(.76+.66*light);
 vec2 src=vec2(path.x+.67*dx,p.y);
 vec3 fiber=textureLod(art,src/1254.,min(faceLod,.65)).rgb;
 fiber=clamp(fiber,vec3(.135,.084,.102),vec3(.36,.288,.3));
 float sheen=gauss((f-.53+.14*pitch-.13*yaw)/.16);
 fiber+=vec3(.075,.063,.065)*sheen*(.44+.56*light);
 return mix(base,fiber,mask);
}
vec3 eyelid(vec3 base,vec2 center,vec2 d,vec2 gaze,float shut,bool left,out float visibleEye){
 float x=left?-d.x:d.x;
 float u=(x-(left?2.8:0.))/(left?23.:25.);
 float wing=smoothstep(11.,26.,x);
 float edge=1.-smoothstep(.88,1.07,abs(u));
 edge*=1.-smoothstep(.58,.9,u);
 float close=smoothstep(0.,.9,shut);
 close=mix(close,1.,.07*smile+.044*max(look.y,0.));
 float top=-2.7-1.74*u+5.93*u*u;
 float lower=6.15-.7*u-3.33*u*u;
 float travel=mix(10.6-4.9*smoothstep(.35,1.1,-u),left?11.6:12.2,wing);
 float upper=top+travel*close;
 float zone=smoothstep(-36.,-30.,x)*(1.-smoothstep(38.,42.,x))*smoothstep(-14.,-10.,d.y)*(1.-smoothstep(15.,21.,d.y));
 // Align both painted lash lines before blending so the outer tufts move together.
 float openY=d.y-travel*close;
 float shutY=openY+travel;
 vec3 lash=facePaint(art,center+artAxis(vec2(d.x,openY)),left,false);
 vec3 folded=facePaint(expression,center+artAxis(vec2(d.x,shutY)),left,true);
 vec3 skin=facePaint(expression,center+artAxis(d),left,true);
 float upperBand=mix(top+.25,5.8,wing);
 float trim=1.-smoothstep(-12.,-8.,openY);
 lash=mix(lash,skin,smoothstep(.0,.32,close)*trim);
 float above=1.-smoothstep(upperBand-.9,upperBand+1.3,openY);
 float rim=lower+(left?.45:2.*smoothstep(-.2,.46,u));
 float socket=(1.-smoothstep(.91,1.12,abs(u)))*(1.-wing)*(1.-smoothstep(rim+.4,rim+2.,d.y));
 float liner=smoothstep(-.9,.67,u)*smoothstep(lower-.5,rim+1.,d.y);
 vec3 layer=mix(base,vec3(.2,.042,.062)+vec3(.23,.095,.092)*liner,socket);
 layer=mix(layer,lash,above);
 float shadow=smoothstep(0.,5.6,d.y-upper);
 vec3 white=mix(vec3(.51,.32,.375),vec3(1.,.861,.822),shadow);
 vec2 iris=(d-gaze)/vec2(left?12.5:11.7,12.85);
 vec3 ink=pigment(iris);
 ink*=mix(vec3(.16,.075,.125),vec3(1.),smoothstep(.45,6.85,d.y-upper));
 vec3 eye=mix(white,ink,1.-smoothstep(.9,1.013,length(iris)));
 visibleEye=smoothstep(upper-.72,upper+.78,d.y)*(1.-smoothstep(lower-.75,lower+.9,d.y))*edge;
 visibleEye*=smoothstep(0.,1.6,lower-upper)*(1.-smoothstep(.58,.78,close));
 layer=mix(layer,eye,visibleEye);
 float roll=smoothstep(.49-.29*wing,.89-.29*wing,close);
 // Keep the cheek mole outside the moving texture strip.
 roll*=1.-smoothstep(16.5,20.5,shutY);
 folded=mix(skin,folded,smoothstep(-4.,2.,shutY));
 layer=mix(layer,folded,roll);
 visibleEye*=1.-roll;
 return mix(base,layer,zone);
}
vec3 mouth(vec3 base,vec2 d){
 float u=d.x/30.;
 float span=1.-smoothstep(.52,.93,abs(u));
 float line=.3-1.48*u*u;
 float corner=2.65*u*u;
 float lift=.55*curious*u*u+corner*smile;
 float h=d.y+lift-line;
 float lower=smoothstep(-.6,.6,h);
 float open=clamp(smile+.055*breath+.09*curious,0.,1.);
 float expansion=span*(1.78*open+.16*breath);
 float jaw=(lower*2.-1.)*(.82+.36*lower)*gauss(h/8.);
 vec2 lips=vec2(d.x,d.y+lift-jaw*expansion);
 vec2 wide=vec2(d.x,d.y+lift-corner+jaw*(1.78*span-expansion));
 vec2 origin=vec2(748.,337.);
 vec3 skin=textureLod(art,(origin+artAxis(lips))/1254.,faceLod).rgb;
 vec3 teeth=textureLod(expression,(origin+artAxis(wide))/1254.,faceLod).rgb;
 float inside=span*(1.-smoothstep(1.1+expansion,2.5+expansion,abs(h)));
 vec3 result=mix(skin,teeth,smoothstep(.08,.94,open)+inside*.15*(1.-open));
 return mix(base,result,1.-smoothstep(.84,1.,length(d/vec2(41.,22.))));
}
