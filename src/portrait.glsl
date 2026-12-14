#version 300 es
precision highp float;
in vec2 pos;
out vec2 uv;
out vec2 posed;
uniform vec3 lamp;
uniform float roots,mid,ends,velvet,seat,tuck,motion;
uniform float yaw,pitch,weight,cloth,locks,ribbon;
uniform highp int part;
uniform vec2 size,origin,look;
uniform float scale,t,lean,tilt,breath,bounce,nod,ear,tail,breeze,lag,reach,wrist,drift,delay,pendant;
vec2 rot(vec2 v,float a){return mat2(cos(a),sin(a),-sin(a),cos(a))*v;}
float zone(vec2 p,vec2 r){vec2 d=(pos-p)/r;return exp(-dot(d,d));}
#include DEPTH
void main(){
 vec2 p=pos;
 uv=p;
 vec2 head=vec2(745.,264.);
 vec2 move=vec2(5.*lean+drift+5.*weight,2.*look.y-4.*breath+8.*nod);
 if(part==1){
  float f=1.-p.y/1536.;
  vec2 v=(p-vec2(81,1460))*vec2(.455,.475);
  v.x+=f*(54.*sin(.92*t-2.5*f)+98.*tail+48.*delay);
  v.y+=f*31.*cos(t-1.8*f);
  p=vec2(811.,1165.)+rot(v,.04+.086*sin(t*.74)+tail*.18);
 }else if(part>=6){
  float f=clamp((p.y-225.)/875.,0.,1.);
  vec2 strand=(p-vec2(921,250))*vec2(-.132,.244);
  strand.x+=f*(13.*mid+f*(18.*ends+13.*tuck-10.*pitch));
  p=head+move+rot(vec2(51.+11.*yaw,-159.+9.*pitch)+rot(strand,-.142-.1*roots),tilt);
  if(part==6)p+=vec2(-3.,5.)+4.*lamp.z*(p-lamp.xy)*inversesqrt(dot(p-lamp.xy,p-lamp.xy)+9800.);
 }else if(part>=4){
  float side=part==4?-1.:1.;
  float f=clamp((p.y-225.)/875.,0.,1.);
  vec2 v=(p-vec2(921,250))*vec2(-side*.39,.44);
  v.x+=f*f*(18.*locks+13.*motion*sin(t*1.42-f*3.+side)+14.*delay+23.*ends)+side*18.*sin(f*3.);
  float swing=side*(.18+.046*motion*sin(t*1.26+side))+.17*breeze+.056*locks;
  p=head+move+rot(vec2(side*112.-12.*yaw,-126.)+rot(v,-swing),tilt*.81);
 }else if(part>=2){
  float f=clamp((p.y-225.)/875.,0.,1.);
  vec2 v=(p-vec2(921,250))*vec2(.309,.263);
  v.x+=f*f*(lag*14.+locks*9.+6.*motion*sin(t*1.7-2.*f)+9.*sin(t*3.4)*breeze-16.*ends);
  float angle=.137+.225*roots+.084*mid+.032*motion*sin(t*1.38)-.031*lean;
  p=head+move+rot(vec2(-58.+24.*yaw,-164.+8.*pitch)+rot(v,angle),tilt);
  if(part==2){vec2 d=p-lamp.xy; p+=vec2(4.,8.)+d*inversesqrt(dot(d,d)+25000.)*lamp.z*10.;}
 }else{
  if(p.y<0.){
   float tip=p.x<690.?509.:804.;
   p.x=mix(p.x,tip,-p.y/27.);
   uv.y=-p.y*.37;
  }
  float mask=(1.-smoothstep(353.,524.,p.y))*smoothstep(400.,493.,p.x);
  vec2 h=head+move+rot(p-head+turnHead(p),tilt);
  h.x+=zone(head,vec2(135,135))*2.*look.x;
  h.x+=zone(vec2(501,49),vec2(86,110))*(-14.*yaw-22.*ear+3.*sin(2.*t));
  h.x+=zone(vec2(801,40),vec2(84,96))*(-14.*yaw+12.*ear+3.*cos(1.6*t));
  p=mix(p,h,mask);
  float hair=zone(vec2(1032,348),vec2(128,100));
  p+=hair*vec2(23.*breeze+lag*17.+5.*motion*sin(2.*t),-23.*breeze-12.*ends+5.*motion*cos(1.5*t));
  p.x+=zone(vec2(524,343),vec2(67,92))*(-19.*breeze+15.*lag+4.*motion*sin(t*1.8)-7.*mid);
  p.x+=zone(vec2(862,435),vec2(31,76))*(8.*pendant+6.*lag+3.*motion*sin(t*2.8)+6.*delay);
  p.x+=zone(vec2(912,289),vec2(14,52))*(6.*lag+3.*motion*sin(t*3.1)+6.*breeze);
  float collar=zone(vec2(756.,463.),vec2(177.,87.));
  p+=collar*vec2(-2.8*weight,-2.4*breath+1.4*cloth);
  float torso=zone(vec2(740.,606.),vec2(325.,290.));
  p+=torso*vec2(12.*weight+3.*cloth,-2.5*weight);
  p.y+=zone(vec2(882.,492.),vec2(133.,106.))*(-5.4*breath+2.8*cloth);
  p.y+=zone(vec2(747.,487.),vec2(118.,57.))*(-2.3*breath+2.6*ribbon);
  p.x+=zone(vec2(852.,366.),vec2(33.,63.))*(4.*ribbon);
  p+=zone(vec2(691.,904.),vec2(202.,142.))*vec2(3.1*cloth+5.*weight+3.*velvet,-2.*cloth+2.*velvet);
  float thigh=zone(vec2(481.,1053.),vec2(168.,145.));
  p+=thigh*vec2(4.2*seat,1.6*cloth+2.5*seat);
  float hem=zone(vec2(722.,1056.),vec2(104.,115.));
  p+=hem*vec2(4.*(velvet-seat)+3.*delay,-3.7*velvet);
  float rib=zone(vec2(798,621),vec2(237,184));
  p+=rib*vec2((pos.x-800.)*.018*breath+drift,-7.6*breath+7.*bounce);
  p.y+=zone(vec2(590,458),vec2(90,99))*(-4.*breath-6.*reach);
  p.x+=zone(vec2(688,863),vec2(210,123))*drift*.55;
  float arm=1.-smoothstep(392.,522.,pos.x);
  arm*=1.-smoothstep(679.,823.,pos.y);
  vec2 v=vec2(439,723)+rot(p-vec2(439,723),reach*.149);
  vec2 anchor=vec2(439,723)+rot(vec2(321,462)-vec2(439,723),reach*.149);
  v=mix(v,anchor+rot(v-anchor,wrist),1.-smoothstep(292.,378.,pos.x));
  p=mix(p,v,arm);
 }
 posed=p;
 gl_Position=vec4((origin+p*scale)/size*vec2(2,-2)+vec2(-1,1),0,1);
}
