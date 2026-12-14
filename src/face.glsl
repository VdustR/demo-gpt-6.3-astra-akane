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
vec3 eyelid(vec3 base,vec2 center,vec2 d,vec2 gaze,float shut,bool left){
 float side=left?1.:-1.;
 float u=(side*d.x+(left?2.8:0.))/(left?23.:25.);
 float edge=1.-smoothstep(.88,1.07,abs(u));
 float top=-2.7+1.74*u+5.93*u*u;
 float bottom=6.15+.7*u-3.33*u*u;
 float aperture=max(0.,bottom-top);
 float squeeze=.07*smile+.044*max(look.y,0.);
 float close=smoothstep(0.,.87,shut);
 close+=squeeze*(1.-close);
 float seam=top+.91*aperture;
 float upper=mix(top,seam,close);
 float lower=mix(bottom,seam,close);
 float eyelash=1.-smoothstep(4.,13.,abs(d.y-top));
 float travel=(upper-top)*eyelash*(1.-smoothstep(.79,1.42,abs(u)));
 vec3 lid=textureLod(art,(center+artAxis(d-vec2(0.,travel)))/1254.,faceLod).rgb;
 float above=1.-smoothstep(upper-.8,upper+.24,d.y);
 vec3 layer=mix(base,lid,above);
 float shadow=smoothstep(0.,5.6,d.y-upper);
 vec3 white=mix(vec3(.51,.32,.375),vec3(1.,.861,.822),shadow);
 vec2 iris=(d-gaze)/vec2(left?12.5:11.7,12.85);
 vec3 ink=pigment(iris);
 ink*=mix(vec3(.16,.075,.125),vec3(1.),smoothstep(.45,6.85,d.y-upper));
 vec3 eye=mix(white,ink,1.-smoothstep(.9,1.013,length(iris)));
 float coverage=smoothstep(upper-.85,upper+1.,d.y)*(1.-smoothstep(lower-.85,lower+.73,d.y))*edge;
 layer=mix(layer,eye,coverage);
 float shutMask=(1.-smoothstep(1.04,1.45,abs(u)))*(1.-smoothstep(9.,15.,abs(d.y-2.)));
 vec2 closed=vec2(d.x,d.y+(1.-shut)*5.);
 vec3 lashes=textureLod(expression,(center+artAxis(closed))/1254.,faceLod).rgb;
 layer=mix(layer,lashes,smoothstep(.52,.84,shut)*shutMask);
 return mix(base,layer,smoothstep(-14.,-9.,d.y));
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
