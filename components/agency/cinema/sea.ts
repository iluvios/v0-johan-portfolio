export const screenVertex = /* glsl */ `
varying vec2 uvScreen;
void main() {
  uvScreen = uv;
  gl_Position = vec4(position.xy,0.,1.);
}
`;

export const seaFragment = /* glsl */ `
varying vec2 uvScreen;
uniform mat4 viewToWorld, inverseLens;
uniform sampler2D reflection;
uniform vec3 eye;
uniform float time, press, phase, origin;
uniform vec3 aura;

float sat(float v){return clamp(v,0.,1.);}
// Integer lattice hashing keeps shared noise corners identical on GPUs
// that fuse neighbouring floating-point operations differently.
float hash(vec2 s){
  uvec2 p=uvec2(ivec2(s));
  uint h=(p.x*1597334677u)^(p.y*3812015801u);
  h=(h^(h>>16u))*2246822519u;
  h=(h^(h>>13u))*3266489917u;
  return float(h^(h>>16u))*(1./4294967296.);
}
float noise(vec2 s) {
  vec2 i=floor(s);
  vec2 f=fract(s); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
float softClouds(vec2 p) {
  mat2 axis=mat2(1.47,1.38,-1.38,1.47);
  float v=.51*noise(p);
  p=axis*p;
  v+=.29*noise(p);
  p=axis*p;
  v+=.134*noise(p);
  return v+.068*noise(axis*p);
}
// Out-of-focus lights on the far shore behind the storefront.
vec3 shore(vec2 uv, float layer) {
  float x=uv.x*24.+layer*7.7;
  float n=hash(vec2(floor(x),layer+3.));
  float h=n*n*.104+.017;
  float y=uv.y;
  float building=(1.-smoothstep(h-.006,h+.004,y))*smoothstep(.0,.006,y);
  vec2 grid=vec2(x*4.,y*109.);
  float windowLight=hash(floor(grid));
  float bokeh=exp(-dot(fract(grid)-.5,fract(grid)-.5)*3.9);
  vec3 tint=mix(vec3(.17,.697,1.),vec3(1.,.461,.207),step(.6,n));
  vec3 skyline=tint*bokeh*smoothstep(.68,.94,windowLight)*building;
  float row=exp(-176.*abs(y-.004-.009*windowLight));
  return skyline*.329+row*tint*bokeh*.65;
}
vec3 sky(vec3 ray,float detail) {
  vec2 p=ray.xy;
  p.x+=.085*sin(p.y*6.+time*.1+origin*.076);
  float dusk=exp(-14.*abs(p.y-.086)-5.*p.x*p.x);
  float color=exp(-9.1*p.x*p.x-13.*(p.y-.157)*(p.y-.157));
  float halo=exp(-29.*dot(p-vec2(.02,.132),p-vec2(.02,.132)));
  float v=.45;
  if(detail>.1) {
    vec2 q=p*vec2(7.,6.)+vec2(origin*.23,time*.081);
    v=softClouds(q+vec2(noise(q*1.1+time*.036)-time*.027,p.x*3.));
  }
  vec3 h=vec3(.009,.018,.057)+vec3(.008,.103,.226)*color;
  h+=aura*(.267*dusk+.394*halo+.13*color)*(.37+.95*v);
  h+=vec3(.027,.057,.097)*v*color;
  h+=vec3(.16,.066,.058)*exp(-28.*abs(p.x-.28)-5.*abs(p.y))*v;
  float chapter=-origin/18.;
  float city=1.-smoothstep(.12,.82,abs(chapter-2.));
  float radio=1.-smoothstep(.09,.91,abs(chapter-1.));
  if(detail>.1&&city>0.) {
    vec2 uv=ray.xy/max(.25,-ray.z);
    uv.x+=eye.x*.026;
    h+=city*(shore(uv,0.)+.4*shore(uv*vec2(1.4,1.227),1.));
    h+=vec3(.45,.177,.064)*city*exp(-12.*abs(uv.y))*v;
  }
  if(radio>0.) {
    float t=.09*time;
    float dust=sin(p.y*3.4+p.x*7.+t)*3.+14.*p.x+time*.13;
    float rays=pow(.5+.5*cos(dust),5.);
    h+=radio*(.18+rays)*v*vec3(.049,.169,.326)*color;
  }
  h*=.54+.46*smoothstep(-.014,.096,p.y);
  return h;
}

// Directional waves supply both displacement and analytic slope. A second
// circular wave runs out under the prop at rest and on every tap.
vec2 swell(vec2 p,vec2 direction,float freq,float speed,float amplitude){
  return amplitude*direction*cos(freq*dot(p,direction)-time*speed);
}
vec2 slopes(vec2 p,float d) {
  float r=length(p);
  float bend=.047*sin(p.y*2.6+time)+.03*cos(p.x*3.3+time*.73);
  float ripples=cos((r+bend)*9.1-time*2.69)+.48*cos(r*6.65-time*2.05);
  float wave=r-phase*6.4;
  float impact=cos(wave*11.4)*exp(-wave*wave*1.86)*press*.317;
  vec2 n=(p/max(.001,r))*(ripples*.143*exp(-r*r*.079)+impact);
  p*=.93;
  p+=vec2(.073*sin(p.y*2.32+time*.37),.1*cos(p.x*3.47+time*.52));
  n+=swell(p,vec2(.86,.52),2.53,1.32,.029);
  n+=swell(p,vec2(-.44,.91),3.41,1.42,.044);
  n+=swell(p,vec2(-.31,.95),7.61,1.62,.019);
  n+=swell(p,vec2(.54,.84),12.48,1.91,.018);
  float detail=.4*(1.-smoothstep(10.,23.,d));
  n+=detail*(swell(p,vec2(-.62,.78),21.2,1.72,.011)
        +swell(p,vec2(.06,.99),32.4,2.31,.019)
        +swell(p,vec2(.17,.98),26.7,1.84,.014));
  return n*(1.-.84*smoothstep(14.,72.,d));
}

void main() {
  vec3 ray=normalize(mat3(viewToWorld)*(inverseLens*vec4(uvScreen*2.-1.,1.,1.)).xyz);
  vec3 col=sky(ray,1.);
  if(ray.y<-.002) {
    float dist=-eye.y/ray.y;
    vec3 p=eye+ray*dist;
    vec2 q=p.xz-vec2(.0,origin);
    vec2 slope=slopes(q,dist);
    vec3 n=normalize(vec3(slope.x,1.,slope.y));
    vec3 r=reflect(ray,n);
    float radius=length(q);
    float visibility=1.-smoothstep(22.,92.,dist);
    float hot=exp(-.091*radius*radius);
    float fresnel=pow(1.-sat(-dot(ray,n)),3.);
    vec3 water=vec3(.004,.014,.039)+sky(r,0.)*(.127+.214*fresnel);
    water+=aura*(.053+.038*sin(time+.73*radius))*hot;
    // Project the reflected actors through the local normal.
    vec2 uvReflect=uvScreen+slope*vec2(.114,.38)*min(1.,dist/8.);
    vec4 echo=texture2D(reflection,clamp(uvReflect,0.,1.));
    water=mix(water,echo.rgb,.65*echo.a*visibility);
    vec3 source=normalize(vec3(-1.03,3.27,-.812)-vec3(q.x,0.,q.y));
    float glimmer=pow(sat(dot(r,source)),21.);
    float edge=smoothstep(.62,1.,sin(radius*9.12-time*2.69));
    water+=vec3(.3,.91,1.)*glimmer*(.23+.61*edge)*hot;
    water+=vec3(.36,.86,1.)*hot*(.71+press*.7)*pow(sat(1.-abs(r.y-.29)),32.);
    water+=vec3(.31,.98,1.)*hot*.38*pow(sat(1.-abs(r.y-.135)),49.);
    water+=vec3(.84,.38,.212)*hot*pow(sat(1.-abs(r.y-.425)),17.)*smoothstep(.26,1.19,q.x+.32*q.y);
    water+=aura*.129*exp(-38.*abs(r.y-.407)-3.*abs(q.x));
    float city=1.-smoothstep(.12,.82,abs(-origin/18.-2.));
    if(city>0.)water+=city*vec3(.704,.28,.116)*pow(noise(vec2(r.x*43.,r.y*.2)),5.)*exp(-abs(r.y-.043)*7.);
    water+=vec3(.005,.055,.134)*exp(-4.*r.x*r.x-5.*abs(r.y))*visibility;
    water*=.4+.6*smoothstep(0.,.26,uvScreen.y);
    col=mix(col,water,1.-smoothstep(55.,195.,dist));
  }
  gl_FragColor=vec4(col,1.);
}
`;
