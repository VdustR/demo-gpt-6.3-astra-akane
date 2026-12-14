vec2 turnHead(vec2 p){
 vec2 delta=p-vec2(732.,262.);
 vec2 local=rot(delta,.307);
 float skull=zone(vec2(731.,249.),vec2(184.,202.));
 float front=zone(vec2(730.,267.),vec2(133.,153.));
 float snout=zone(vec2(736.,302.),vec2(24.,29.));
 float cheeks=zone(vec2(746.,323.),vec2(99.,72.));
 float depth=100.*front+15.*snout+14.*cheeks-45.*(1.-skull);
 float angle=yaw*.294;
 float pitchAngle=pitch*.158;
 float z=depth*cos(angle)-local.x*sin(angle);
 vec2 screen=vec2(local.x*cos(angle)+depth*sin(angle),local.y*cos(pitchAngle)+z*sin(pitchAngle));
 float perspective=1.+(z-depth)/1270.;
 vec2 offset=rot(screen*perspective-local,-.307);
 return offset*vec2(1.,.87)*(1.-smoothstep(154.,310.,length(local)));
}
