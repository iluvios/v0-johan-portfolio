// Studio lighting in display space. The sea captures a second, mirrored draw
// of the same props. Keep these finish IDs in step with the C++ Surface enum.
export const propVertex = /* glsl */ `
attribute float finish;
attribute float part;
uniform mat4 bones[8];
uniform float chapter;
varying vec3 wPosition, wNormal, vLocal;
varying float coating;

void main() {
  mat4 local = bones[int(part+.5)];
  vec4 pt = local * vec4(position,1.);
  vLocal = position;
  vec3 n = mat3(local)*normal;
  if(chapter==5. && part>.5) {
    // Inverse of roll() in models.cpp. The ink, perforations and paper
    // follow the same arc and disappear into the slot together.
    float s = 1.044-position.y;
    float t = s+.052*sin(s*1.63);
    t = s+.052*sin(t*1.63);
    float feed = local[3].y;
    float phi = .109+2.3271*(t-feed);
    pt.y += .052*(sin((t-feed)*1.63)-sin(t*1.63));
    pt.z += .395*(sin(phi)-sin(.109+2.3271*t))-.093*feed;
    vLocal.y=pt.y;
    n=vec3(.1904*sin(position.x*2.8),(.9192*cos(phi)+.093)/(1.-.08476*cos((t-feed)*1.63)),1.);
  }
  vec4 p = modelMatrix * pt;
  wPosition = p.xyz;
  wNormal = mat3(modelMatrix) * n;
  coating = finish;
  gl_Position = projectionMatrix * viewMatrix * p;
}
`;

export const propFragment = /* glsl */ `
uniform float time, chapter, mirror, fade, press;
varying vec3 wPosition, wNormal, vLocal;
varying float coating;

float glint(float v,float spread) {return exp(-v*v*spread);}
float sat(float v){return clamp(v,0.,1.);}
vec3 panel(vec3 r,vec3 axis,float width, float lengthwise, vec3 tint) {
  vec3 side = normalize(cross(axis, vec3(0.,1.,0.)));
  vec2 d = vec2(dot(side,r), dot(cross(axis,side),r));
  float l = 1.-smoothstep(.52,1.,abs(d.y)/lengthwise);
  float w = abs(d.x)/width;
  return tint * sat(dot(r,axis)*3.) * l * (.84*(1.-smoothstep(.45,1.,w))+.29*exp(-w*w*.11));
}

// A moving strip of warm light and a bank of softboxes. Smooth and sharp
// lobes share an orientation so chrome, painted metal and glass sit together.
vec3 studio(vec3 r,vec3 p) {
  vec3 sky=vec3(.024,.049,.124);
  sky+=vec3(.26,.57,.74)*smoothstep(.09,.91,r.y);
  sky+=vec3(.06,.28,.48)*glint(r.y+.021,48.);
  sky+=vec3(.12,.54,.64)*glint(r.y+.28,98.)*smoothstep(-.79,.41,r.x);
  sky+=vec3(.08,.26,.64)*glint(r.y+.785,68.);
  sky+=vec3(.42,.75,.99)*glint(r.y-.33*r.x-.53,470.);
  vec3 drift=vec3(sin(time*.44+chapter)*.22, .032*sin(time*.87),0.);
  vec3 q=normalize(r+vec3(.165*p.x,.158*(p.y-2.),.174*p.z));
  sky+=panel(q, normalize(vec3(-.84,.36,.51)),.086,.85,vec3(1.37,1.9,2.6));
  sky+=panel(q, normalize(vec3(-.6,.35,.675)),.025,.75,vec3(.37,.71,1.));
  sky+=panel(q, normalize(vec3(.65,.24,-.42)+drift),.088,.63,vec3(2.35,1.14,.589));
  sky+=panel(q, normalize(vec3(.78,.26,.58)+drift),.045,.85,vec3(1.13,1.56,1.91));
  sky+=panel(q, normalize(vec3(.16,.74,.74)+drift),.52,.10,vec3(1.1,1.81,2.));
  sky+=panel(q, normalize(vec3(.03,-.79,.45)),.29,.079,vec3(.53,1.34,1.6));
  sky+=vec3(.53,.82,1.)*pow(max(0.,dot(q,normalize(vec3(-.16,.52,-.61)))),8.);
  sky+=vec3(1.4,.649,.37)*pow(max(0.,dot(q,normalize(vec3(.51,-.58,-.59)))),15.);
  return sky;
}

void main() {
  vec3 n=normalize(wNormal);
  vec3 v=normalize(cameraPosition-wPosition);
  n.y*=mirror;
  v.y*=mirror;
  vec3 p=vec3(wPosition.x,wPosition.y*mirror,vLocal.z);
  if (dot(n,v)<0.) n=-n;
  vec3 r=reflect(-v,n);
  float f=pow(1.-sat(dot(n,v)),3.);
  float d=sat(dot(n,normalize(vec3(-.56,.69,.38))));
  float b=sat(dot(n,normalize(vec3(.65,-.48,-.61))));
  vec3 spec=studio(r,p);
  vec3 ice=vec3(.43,.893,1.);
  vec3 warm=vec3(1.,.486,.274);
  float u=.5+.5*sin(1.16*p.y+.91*p.x+time*.71);
  float t=glint(.45*p.x-.73*p.y+.9*sin(time*.61)+1.01,2.7);
  float sweep=glint(.36*p.x-.62*p.y+1.2*sin(time*.46)-.19*cos(chapter)+1.17,53.);
  float edge=pow(1.-sat(dot(n,v)),.95);
  float rim=sat(.48+.29*n.x+.46*n.y);
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  int m=int(coating+.5);
  if(chapter==5. && m>=7 && m<=10 && vLocal.y>1.044) discard;
  vec3 c;
  if (m==0) {
    // Blue lacquer with a smoky depth gradient beneath the clear layer.
    c=mix(vec3(.009,.04,.155),vec3(.023,.32,.83),sat(.15*d+.41*u+.21*n.y+.33*t+.18*b));
    c+=spec*(.11+.67*f)+ice*(.39*f+.09*sweep+.42*edge*rim);
    c+=vec3(.008,.087,.251)*edge;
  } else if(m==1) {
    c=vec3(.066,.115,.195)+spec*vec3(.643,.746,.809)+edge*ice*.17;
    c+=vec3(.023,.047,.1)*u;
  } else if(m==2) {
    vec3 glass=studio(refract(-v,n,.684),p*.85);
    c=vec3(.021,.26,.43)+(.39*glass+.24*spec)*vec3(.25,.89,.98)
      +vec3(.13,.38,.67)*t+.16*ice*sweep+spec*f+.09*d;
    c+=ice*edge*edge*.51+vec3(.28,.27,.29)*pow(edge,8.);
  } else if(m==3) {
    c=vec3(.45,.847,1.)+.153*spec+.13*d+.3*press;
    if(chapter>5.5) c=mix(vec3(.012,.446,.96),vec3(.44,1.,1.),sat(.35*p.y+.37-.21*p.x+.27*d))
        +spec*.212+ice*(sweep*.39+.54*edge+.17*press);
  } else if(m==4) {
    c=vec3(.084,.644,1.)+spec*.441+.25*(d+f);
  } else if(m==5) {
    c=vec3(.54,.61,.67)+spec*.074+.264*d+vec3(.03,.1,.11)*u;
  } else if(m==6) {
    c=vec3(.017,.033,.08)+spec*.098+d*.067+grain*.036+ice*edge*.153;
  } else if(m==7) {
    c=vec3(.01,.065,.148)+.05*spec;
  } else if(m==8) {
    c=warm+.5*spec+vec3(.18,.175,.16)*t;
  } else if(m==9) {
    c=mix(vec3(.236,.399,.61),vec3(.839,.892,.923),sat(.176+.712*d+.445*n.z-.215*n.y));
    c*=.79+.21*smoothstep(.01,.405,1.05-vLocal.y);
    c+=vec3(.065,.036,.001)*sweep+.048*grain;
  } else if(m==10) {
    c=vec3(.001,.549,.373)+.118*d;
  } else if(m==11){
    c=vec3(.016,.071,.187)+spec*vec3(.433,.719,.824)+f*.14;
  } else if(m==12) {
    c=vec3(.007,.128,.214)+spec*.208+.105*sweep+vec3(.139,.159,.084)*t;
  } else {
    c=vec3(.35,.92,1.)+.22*spec;
  }
  // Glancing light travels across the bevel as the object turns.
  if(m<3 || m==11) {
    float edgeLight=smoothstep(.38,.94,edge);
    float flare=glint(p.x-.63*(p.y-2.)+1.62*sin(time*.75+.28),21.);
    c+=edgeLight*vec3(.79,.96,1.)*(.153+.41*t+.732*sweep);
    c+=edgeLight*vec3(1.72,.73,.27)*flare;
    if(m==1) c=mix(c,vec3(dot(c,vec3(.24,.67,.09))),.33);
  }
  float peak=max(c.r,max(c.g,c.b));
  if(peak>.77)c*=(.77+.31*(1.-exp(-3.2*(peak-.77))))/peak;
  gl_FragColor=vec4(c+grain*.008,fade);
}
`;
