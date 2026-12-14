#version 300 es
precision highp float;
in vec2 uv;
in vec2 posed;
out vec4 color;
uniform sampler2D art,expression,plume,sheet;
uniform highp int part;
uniform vec2 look,blink;
uniform vec3 lamp;
uniform float perch,yaw,pitch,weight,cloth,locks,ribbon;
uniform float smile,blush,t,breath,lean,curious,flutter,halo,scale;
float bell(vec2 delta,vec2 width){
 vec2 v=delta/width;
 return exp(-dot(v,v));
}
float gauss(float v){return exp(-v*v);}
vec3 illuminate(vec3 base,vec3 amount){
 return 1.-(1.-base)*exp(-max(amount,vec3(0.)));
}
#include FACE
void main(){
 vec2 p=uv;
 vec2 ray=lamp.xy-posed;
 float r2=dot(ray,ray);
 vec2 dir=ray*inversesqrt(r2+4200.);
 float falloff=lamp.z*(.26*exp(-r2/195000.)+.74*exp(-r2/33000.));
 vec3 amber=vec3(1.,.49,.136);
 vec3 pale=vec3(1.,.78,.425);
 vec3 sky=vec3(.21,.51,.69);
 if(part!=0){
  vec2 point=p/vec2(1024,1536);
  vec4 a=part==1?texture(plume,point):texture(sheet,point);
  if(part>1)a*=smoothstep(222.,340.,p.y);
  if(part==2||part==6){
   vec2 w=vec2(.006,.004);
   float penumbra=(texture(sheet,point+w).a+texture(sheet,point-w).a+texture(sheet,point+w*vec2(1,-1)).a+texture(sheet,point-w*vec2(1,-1)).a)*.25;
   float shade=(.57*a.a+.43*penumbra)*((part==6?.136:.208)+.18*falloff)*smoothstep(220.,375.,p.y);
   color=vec4(vec3(.19,.033,.067)*shade,shade);return;
  }
  if(a.a<.004) discard;
  vec3 hair=a.rgb/a.a;
  float rim=1.-(part==1?texture(plume,point+vec2(-.009,-.012)).a:texture(sheet,point+vec2(.009,-.006)).a);
  float band=p.y+.37*p.x-632.+57.*lean+18.*pitch;
  float sheen=gauss(band/71.)+.61*gauss((band+56.)/15.);
  hair+=pale*falloff*.09*sheen;
  hair=illuminate(hair*vec3(.94,.925,.99),amber*falloff*(.42+rim)+sky*(.18*rim+.071*sheen));
  if(part==4||part==5)hair*=vec3(.75,.64,.8);
  color=vec4(hair*a.a,a.a);return;
 }
 bool left=p.x<721.;
 float closing=left?blink.x:blink.y;
 vec2 center=left?vec2(679.,279.):vec2(770.,247.);
 vec2 e=localAxis(p-center);
 vec2 gaze=localAxis(look*vec2(5.35,2.15));
 vec2 m=localAxis(p-vec2(748.,337.));
 vec2 coord=p/1254.;
 vec4 texel=texture(art,coord);
 float a=texel.a;
 if(a<.003)discard;
 vec3 rgb=texel.rgb/a;
 if(abs(e.x)<42.&&e.y>-42.&&e.y<22.){
  if(e.y< -14.){
   float brow=bell(e+vec2(0.,30.),vec2(24.,8.));
   float raise=(left?1.84:3.14)*curious+look.y*-.68-.67*closing;
   vec2 q=e+vec2(0.,raise*brow*(1.-smoothstep(32.,42.,abs(e.x))));
   rgb=textureLod(art,(center+artAxis(q))/1254.,faceLod).rgb;
  }else{
   rgb=eyelid(rgb,center,e,gaze,closing,left);
  }
 }
 if(abs(m.x)<42.&&abs(m.y)<23.)rgb=mouth(rgb,m);
 float face=bell(p-vec2(735.,270.),vec2(139.,139.));
 float relief=face*(.15*yaw*clamp((p.x-730.)/91.,-1.,1.)+.07*pitch*(p.y-245.)/102.);
 float ridge=bell(p-vec2(732.-yaw*9.,302.),vec2(9.,18.));
 rgb*=1.-relief-.13*abs(yaw)*ridge;
 float cheek=bell(p-(left?vec2(683,308):vec2(789,281)),vec2(32,16));
 rgb=mix(rgb,vec3(1.,.22,.24),blush*.18*cheek);
 float facing=1.-texture(art,coord+dir*.006).a;
 float moonEdge=1.-texture(art,coord+vec2(-.004,-.006)).a;
 float fabric=smoothstep(441.,493.,p.y)*(1.-smoothstep(1030.,1085.,p.y));
 float hue=rgb.r-rgb.g;
 float satin=fabric*smoothstep(.121,.32,hue)*(1.-smoothstep(.38,.61,rgb.g));
 float metal=smoothstep(.11,.29,rgb.g-rgb.b)*smoothstep(.33,.65,rgb.g)*smoothstep(.045,.15,hue);
 float skin=smoothstep(.51,.87,rgb.r)*smoothstep(.32,.57,rgb.g)*(1.-metal);
 float stocking=smoothstep(865.,924.,p.y)*(1.-smoothstep(420.,544.,p.x));
 float glove=(1.-smoothstep(360.,471.,p.x))*smoothstep(312.,370.,p.y)*(1.-smoothstep(711.,855.,p.y));
 float silkLine=9.*cloth+6.*weight+p.x+.46*(p.y-590.)+52.*sin(p.y*.014)-767.+95.*sin(.82*t)+42.*lean;
 float velvet=gauss(silkLine/55.)+.52*gauss((silkLine-105.)/22.);
 float sweep=gauss((p.x-.42*p.y-525.+225.*sin(.78*t)+86.*dir.x)/24.);
 float ankle=gauss((p.x+.69*p.y-942.+12.*sin(t*.92))/72.);
 float soft=bell(p-vec2(725,275),vec2(150,124));
 float hair=(1.-smoothstep(.17,.41,rgb.g))*(1.-smoothstep(360.,484.,p.y))*smoothstep(419.,480.,p.x);
 float edgePulse=gauss((p.y-.31*p.x-55.+30.*lean)/43.);
 rgb*=mix(vec3(.932,.944,1.),vec3(.995,.973,.988),skin);
 rgb*=1.-.086*satin;
 float edgeFit=bell(p-vec2(746.,284.),vec2(110.,133.));
 float noseLight=bell(p-vec2(737.+5.*yaw,301.+4.*pitch),vec2(9.,12.));
 float glaze=gauss((silkLine+19.*cloth+18.*sin(.029*p.x))/14.);
 float spec=gauss((p.x-.42*p.y-525.+225.*sin(.78*t)+86.*dir.x)/7.);
 float satinBody=satin*(1.-smoothstep(.52,.76,rgb.g));
 vec3 add=sky*(.23*moonEdge+.065*edgePulse*hair+.073*ankle*stocking);
 add+=vec3(.43,.13,.095)*satin*(.28+rgb.r)*velvet*(.46+.23*breath+.28*halo);
 add+=pale*metal*(.15+.56*sweep+.53*spec+.36*halo);
 add+=vec3(.28,.146,.114)*glaze*satinBody*(.22+.42*rgb.r+.24*falloff);
 add+=sky*(.065*stocking*gauss((p.x+.69*p.y-925.+8.*weight)/27.)+.043*skin*moonEdge);
 add+=vec3(.95,.51,.25)*skin*(.048*edgeFit*falloff+.103*noseLight*(.28+falloff));
 float scatterLight=falloff*(.45+.19*hair+.36*facing);
 add+=amber*scatterLight*(.42-.31*glove+.38*skin+.6*hair+1.41*facing+1.35*metal);
 if(perch>0.&&glove>0.){
  vec2 touch=ray+vec2(0.,11.);
  touch.y-=touch.x*.21;
  float contact=perch*glove*lamp.z;
  add+=amber*contact*bell(touch,vec2(30.+14.*flutter,10.))*(.19+.35*flutter);
  rgb*=1.-.31*contact*bell(touch+vec2(1.,4.),vec2(8.,3.));
 }
 add+=pale*glove*falloff*(.023+.43*smoothstep(.26,.6,rgb.r));
 add+=vec3(.96,.23,.045)*cheek*scatterLight*.49;
 add+=pale*halo*.056*soft;
 rgb=illuminate(rgb,add);
 vec2 iris=e-gaze;
 float clearEye=(1.-smoothstep(.04,.63,closing))*bell(iris,vec2(13.,7.))*smoothstep(-3.,-.2,e.y-7.*closing)*(1.-smoothstep(4.5,6.,e.y));
 vec2 core=iris+.33*gaze-vec2(-1.15+.63*yaw,1.25+4.*closing+.36*pitch);
 vec2 z=iris-vec2(dir.x*4.,dir.y*2.3);
 float wingSpan=1.55+2.14*flutter;
 z.x=abs(z.x);
 float wings=bell(z-vec2(wingSpan,-1.1),vec2(.49+1.15*flutter,1.21))+bell(z-vec2(.68*wingSpan,1.09),vec2(.79+.6*flutter,.84));
 float imageStrength=lamp.z*(.32+.49*exp(-r2/205000.));
 vec3 reflection=vec3(1.,.87,.56)*wings*imageStrength*2.6+amber*imageStrength*.16;
 reflection+=vec3(2.22,2.36,2.43)*bell(core,vec2(1.33,1.24))+vec3(.62,.44,.24)*bell(iris-vec2(3.1,3.),vec2(1.12,.8));
 rgb*=1.-.28*clearEye*lamp.z;
 rgb=illuminate(rgb,clearEye*(reflection+vec3(.10,.045,.004)));
 a=smoothstep(.018,.985,a);
 color=vec4(rgb*a,a);
}
