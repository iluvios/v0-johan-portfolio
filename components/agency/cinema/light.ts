// The orbit is a strip extruded in view space. Giving it a world-space
// centre line lets the prop occlude both the hot core and its halo.
export const strandVertex = /* glsl */ `
uniform float time, chapter, press, travel;
varying float coordinate, lateral;

vec3 path(float t){
  float twist=.067*sin(time*.53+chapter*.9);
  float x=-5.7*t+4.05*sin(4.2*t)+.085*sin(8.*t+time*.41)-sign(t)*max(0.,abs(t)-1.02)*19.;
  float z=-2.52*cos(t*4.2)-.14*sin(6.4*t);
  float y=1.36+1.24*t+.48*cos(5.65*t+.18);
  y+=.16*sin(time*.72+3.41*t+chapter)+.127*cos(t*7.34+time*.56);
  y+=.196*press*cos(t*9.-time*2.);
  // Give the dots, receipt and six-bar mark room inside their orbits.
  float front=smoothstep(.0,2.31,z);
  if(chapter==1.) y+=.46*sin(3.1*t+.8);
  if(chapter==2.) y+=.36*sin(3.3*t-.41);
  if(chapter==3.) y-=.59*front;
  if(chapter==4.) y+=.23+.28*cos(4.3*t);
  if(chapter==5.) y-=.82*front;
  if(chapter==6.) y-=.73*front;
  float angle=twist+.209*sin(chapter*3.41)+travel*.586;
  vec2 p=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*vec2(x,z);
  return vec3(p.x,max(.053,y),p.y-travel*t*7.5);
}

void main(){
  float t=position.x;
  vec4 p=modelViewMatrix*vec4(path(t),1.);
  vec4 q=modelViewMatrix*vec4(path(t+.002),1.);
  vec2 direction=q.xy/(-q.z)-p.xy/(-p.z);
  vec2 side=normalize(vec2(-direction.y,direction.x));
  float width=.22+press*.1;
  p.xy+=side*position.y*width;
  gl_Position=projectionMatrix*p;
  coordinate=t;
  lateral=position.y;
}
`;

export const strandFragment = /* glsl */ `
uniform float time, fade, press, chapter;
varying float coordinate, lateral;
void main(){
  float f=coordinate;
  float t=.068*time+chapter*.21;
  float u=lateral;
  float far=1.-smoothstep(1.18,1.86,abs(f));
  float pulse=pow(.5+.5*cos(11.7*f-time*1.61+chapter),21.);
  float spark=fract(f*.45+.116*time+.243*chapter+.046*press)-.5;
  float head=exp(-abs(spark)*503.);
  float tail=exp(-abs(spark)*22.)*smoothstep(-.005,.006,spark);
  float orbit=.5+.5*cos(3.29*f+1.4*t);
  float white=1.-smoothstep(.03,.088+fwidth(u)*.58,abs(u));
  float ray=exp(-abs(u)*8.5);
  float red=exp(-abs(u-.238-.088*sin(f*4.82+t*9.))*39.);
  float aqua=exp(-abs(u+.117+.065*cos(f*7.44+t*6.))*105.);
  vec3 light=vec3(.56,.968,1.)*(white*(.78+pulse)+.4*ray)
    +vec3(.053,.625,1.)*(.21*exp(-u*u*5.)+.32*aqua)
    +vec3(.97,.42,.211)*red*(1.18+.49*pulse);
  light+=vec3(.44,.946,1.)*pulse*exp(-u*u*9.);
  light+=vec3(.32,.77,1.)*(2.16*head+.46*tail)*exp(-abs(u)*1.97);
  light+=vec3(.23,.92,1.)*press*.82*ray;
  // Fade to zero before reaching the edges of the strip even at peak intensity.
  light*=(1.-smoothstep(.46,1.,abs(u)))*(chapter==4.?.66:1.);
  gl_FragColor=vec4(light,fade*far*(.77+.23*orbit+.17*press));
}
`;

// Sprites are shaded as tiny refractive spheres, with simulated defocus
// calculated separately for each distance from the camera.
export const mistVertex = /* glsl */ `
uniform float time, pixels, origin, press;
attribute vec3 seed;
varying vec4 data;
void main(){
  vec3 p=position;
  p.x+=.15*cos(seed.x+time*.33);
  p.y+=.23*sin(seed.x+time*.51)+.059*cos(seed.x*.64+time);
  p.z+=.25*cos(time*.27+seed.x);
  vec3 centre=p-vec3(0.,2.3,origin);
  p+=centre*(.61*press*exp(-.247*length(centre)));
  vec4 clip=viewMatrix*vec4(p,1.);
  float dist=-clip.z;
  float coc=clamp(abs(dist-10.55)*.102,0.,1.);
  float size=pixels*seed.y/max(.47,dist);
  float alpha=smoothstep(.82,2.31,dist)*(1.-smoothstep(15.,26.,dist));
  gl_Position=projectionMatrix*clip;
  gl_PointSize=clamp(size+pixels*.017*coc,1.5,129.);
  data=vec4(coc,seed.z,alpha*(.78+.22*cos(seed.x*2.+time*1.62)),seed.x);
}
`;

export const mistFragment = /* glsl */ `
varying vec4 data;
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float r=length(p);
  if(r>1.) discard;
  float a=data.z;
  float defocus=data.x;
  vec3 n=vec3(p,sqrt(max(1.-r*r,0.)));
  vec3 tint=mix(vec3(.092,.79,1.),vec3(1.,.494,.256),step(.812,data.y));
  vec3 ref=reflect(vec3(.0,.0,-1.),n);
  float spot=pow(max(0.,dot(ref,normalize(vec3(-.45,-.75,.82)))),9.);
  float rim=1.-n.z;
  vec3 bubble=vec3(.037,.102,.201)+tint*.126;
  bubble+=vec3(.51,.74,1.)*(rim+pow(abs(ref.x),8.)*.83+abs(pow(abs(ref.y),6.))*.346);
  bubble+=vec3(.94,.84,.74)*spot*2.;
  bubble+=vec3(.65,.27,.093)*smoothstep(.31,.8,p.x)*pow(abs(ref.y),3.);
  vec3 c=data.y<.57?bubble:tint+vec3(.71)*exp(-r*r*8.);
  c=mix(c,tint*(.76+.24*r),smoothstep(.17,.8,defocus));
  a*=1.-smoothstep(.89-.38*defocus,1.,r);
  a*=1.-.58*defocus;
  gl_FragColor=vec4(c,a);
}
`;

// Dual-filter highlights at successively smaller sizes instead of a
// large full-screen blur. This also keeps bright edges legible on mobile.
export const blurFragment = /* glsl */ `
varying vec2 uvScreen;
uniform vec2 offset;
uniform sampler2D image;
uniform float threshold;
void main(){
  vec2 o=offset;
  vec3 c=texture2D(image,uvScreen+o).rgb+texture2D(image,uvScreen-o).rgb;
  c+=texture2D(image,uvScreen+vec2(-o.x,o.y)).rgb+texture2D(image,uvScreen+vec2(o.x,-o.y)).rgb;
  c+=texture2D(image,uvScreen).rgb*2.;
  c*=.166667;
  float br=dot(c,vec3(.248,.613,.139));
  gl_FragColor=vec4(c*mix(1.,smoothstep(.615,.971,br),threshold),1.);
}
`;

export const gradeFragment = /* glsl */ `
varying vec2 uvScreen;
uniform sampler2D image, bloom, haze;
uniform float time, travel;
void main(){
  vec2 uv=uvScreen;
  vec2 center=uv-.5;
  vec2 chroma=center*dot(center,center)*(.0034+.012*travel);
  vec3 c=texture2D(image,uv).rgb;
  c.r=texture2D(image,uv+chroma).r;
  c.b=texture2D(image,uv-chroma).b;
  c+=texture2D(bloom,uv).rgb*.189+texture2D(haze,uv).rgb*.358;
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+floor(time*24.)*.174))-.5;
  c=c/(vec3(1.)+.67*max(c-vec3(.784),vec3(0.)));
  c*=1.-.6*smoothstep(.057,.51,dot(center,center));
  c+=vec3(.001,.007,.015)+grain*.022;
  gl_FragColor=vec4(c,1.);
}
`;
// Light trails originate at the two corners of the folded wing. They share
// the plane's C++ joint palette even when it banks, rolls or is dragged.
export const wakeVertex = /* glsl */ `
uniform mat4 bones[8];
uniform float time;
varying vec3 point;
vec4 wing(float t,float side){
  vec4 p=modelViewMatrix*bones[1]*vec4(-1.69-4.6*t,.145,1.25*side,1.);
  p.y+=t*(.51*sin(t*5.+time*.92)+1.6*t);
  p.z-=2.*t;
  return p;
}
void main(){
  float t=position.x;
  vec4 p=wing(t,position.z);
  vec4 q=wing(t+.003,position.z);
  vec2 d=normalize(q.xy/(-q.z)-p.xy/(-p.z));
  p.xy+=vec2(-d.y,d.x)*position.y*(.076+.046*t);
  point=position;
  gl_Position=projectionMatrix*p;
}
`;
export const wakeFragment = /* glsl */ `
uniform float fade, time;
varying vec3 point;
void main(){
  float f=point.x;
  float u=abs(point.y);
  float core=1.-smoothstep(.062,.085+fwidth(u)*.83,u);
  float dash=.69+.31*cos(25.*f-6.12*time);
  vec3 streak=mix(vec3(.94,.562,.314),vec3(.267,.89,1.),step(.0,point.z));
  vec3 colour=streak*(core*dash+.32*exp(-u*3.7));
  gl_FragColor=vec4(colour,fade*(1.-smoothstep(.0,.87,f))*.92);
}
`;
