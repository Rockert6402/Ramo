// Shader de vértices: ubica cada frase sobre pétalos, tallo, hojas y moño
// Tipos: 0 pétalo, 1 tallo, 2 hoja/sépalo, 3 palabra de fondo, 4 cinta y moño
export const flowerVertex = /* glsl */ `
uniform float uT,uA,uB,uW,uH,uZ,uTie; uniform vec3 uF,uTint;
attribute vec4 aS; attribute vec2 aK; attribute vec3 aSc; attribute float aR;
varying vec2 vUv; varying vec3 vC; varying float vA;
vec3 petal(vec4 s,float bl){
  float phi=s.x,L=s.y,u=s.z,v=s.w;
  float b=clamp(bl*1.6-(1.-L)*0.6,0.,1.); b=b*b*(3.-2.*b);
  float len=0.5+0.65*L;
  float a0c=0.3+0.35*L;
  float a0=mix(a0c,0.3+0.95*L*L+0.1*L,b);
  float k=mix(-(2.0*a0c+0.15),mix(-1.2,0.35,L),b);
  float sa=u*len, kk=k/len, x, y;
  if(abs(kk)<0.001){x=sa*sin(a0);y=sa*cos(a0);}else{x=(cos(a0)-cos(a0+kk*sa))/kk;y=(sin(a0+kk*sa)-sin(a0))/kk;}
  float ang=a0+kk*sa;
  float w=pow(u,0.45)*sqrt(max(0.,1.-pow(u,6.)))*(0.22+0.33*L)*mix(0.85,1.1,b);
  float c=v*v*w*mix(0.55,0.45,b);
  float r=0.03+0.12*L+x-cos(ang)*c;
  y+=sin(ang)*c+0.035*sin(v*6.+phi*5.+L*11.)*u*u*b;
  float lat=v*w;
  return vec3(cos(phi)*r-sin(phi)*lat,y,sin(phi)*r+cos(phi)*lat);
}
vec3 stemC(float h){return vec3(0.12*sin(h*2.2+0.5)-0.12*sin(2.7),-3.+3.*h,0.);}
vec3 stem(vec4 s){float R=0.085*(1.+0.3*(1.-s.z));return stemC(s.z)+vec3(R*cos(s.x),0.,R*sin(s.x));}
vec3 leaf(vec4 s){
  float ph=s.x,h0=s.y,u=s.z,v=s.w; vec3 c=stemC(h0);
  bool sep=h0>0.97; float L=sep?0.42:0.95, wd=sep?0.09:0.24;
  float d=u*L; float up=sep?(-0.15*d-0.6*d*d):(0.55*d-0.5*d*d);
  float w=sin(3.14159*pow(u,0.75))*wd; float lat=v*w; up-=v*v*w*0.3;
  vec3 p=vec3((sep?0.07:0.08)+d,up,lat);
  return c+vec3(cos(ph)*p.x-sin(ph)*p.z,p.y,sin(ph)*p.x+cos(ph)*p.z);
}
// cinta que amarra el ramo (s.y=0), lazos del moño (s.y=1) y puntas (s.y=2)
vec3 ribbon(vec4 s){
  float R=0.24;
  if(s.y<0.5){ float r=R+0.012*sin(s.x*2.+s.z*3.); return vec3(r*cos(s.x),-0.18+0.36*s.z,r*sin(s.x)); }
  float side=s.w;
  if(s.y<1.5){ // lazo inclinado para que se vea de frente
    float th=6.2832*s.x, y=0.1*sin(th)+0.03, w=(s.z-0.5)*0.11, ca=cos(1.0), sa=sin(1.0);
    return vec3(side*0.17*(1.-cos(th)), y*ca-w*sa+0.02, R+0.06+y*sa+w*ca);
  }
  vec2 perp=normalize(vec2(1.,side*0.4));
  vec3 base=vec3(side*0.04+side*0.18*s.x,-0.02-0.55*s.x,R+0.05);
  return base+vec3(perp*(s.z-0.5)*0.11,0.);
}
vec3 shp(float k,vec4 s){ if(k<0.5)return petal(s,uB); if(k<1.5)return stem(s); if(k<2.5)return leaf(s); return ribbon(s); }
void main(){
  float k=aK.x, cell=aK.y;
  vec3 drift=vec3(sin(uT*0.3+aR*40.)*0.25, cos(uT*0.25+aR*30.)*0.2, sin(uT*0.2+aR*20.)*0.2);
  vec3 sc=aSc+drift, tX=vec3(1,0,0), tY=vec3(0,1,0);
  float p=0.;
  float fallFade=1.;
  vec3 cen=sc, B=tX, T=tY;
  if(k<2.5||k>3.5){
    vec4 dv=k>0.5&&k<1.5||k>3.5?vec4(0.01,0,0,0):vec4(0,0,0,0.01);
    vec3 P=shp(k,aS);
    T=normalize(shp(k,aS+vec4(0,0,0.01,0))-P+1e-6);
    B=normalize(shp(k,aS+dv)-P+1e-6);
    // algunas palabras de los pétalos de afuera se sueltan y caen cuando la flor ya abrió
    if(k<0.5 && fract(aR*91.7)>0.965 && aS.y>0.55){
      float fall=smoothstep(0.98,1.,uB);
      float fc=fract(uT*0.045+aR*13.1);
      P+=fall*vec3(sin(uT*0.9+aR*50.)*0.3*fc, -fc*fc*3.2-fc*0.3, cos(uT*0.7+aR*40.)*0.3*fc);
      B=normalize(B+fall*fc*vec3(sin(fc*7.+aR*9.),0.,cos(fc*5.)));
      fallFade=mix(1.,smoothstep(0.,0.05,fc)*(1.-smoothstep(0.7,1.,fc)),fall);
    }
    float st=k<0.5?aR*0.75+0.15:aR*0.5;
    p=clamp((uA-st)/0.22,0.,1.); p=p*p*(3.-2.*p);
    cen=mix(sc,P,p); B=normalize(mix(tX,B,p)); T=normalize(mix(tY,T,p));
  }
  // que la frase nunca quede de cabeza en pantalla
  if((modelViewMatrix*vec4(T,0.)).y<0.){T=-T;B=-B;}
  vec3 wp=cen+B*position.x*uW+T*position.y*uH;
  vec4 mv=modelViewMatrix*vec4(wp,1.); gl_Position=projectionMatrix*mv; float near=1.-smoothstep(0.15,1.1,-mv.z);
  float col=mod(cell,8.), row=floor(cell/8.);
  // si vemos la frase por detrás, la volteamos para que no salga en espejo
  vec3 wc=(modelMatrix*vec4(cen,1.)).xyz;
  float ux=dot(mat3(modelMatrix)*cross(B,T),cameraPosition-wc)<0.?1.-uv.x:uv.x;
  vUv=vec2((col+ux)/8.,1.-(row+1.-uv.y)/16.);
  vec3 pinkA=vec3(1.,0.36,0.6), pinkB=vec3(1.,0.68,0.82), mag=vec3(1.,0.38,0.92), grn=vec3(0.3,1.,0.66);
  if(k<0.5){ vC=mix(mag,mix(pinkA,pinkB,aR*0.6+aS.y*0.4)*uTint,p); float edge=max(smoothstep(0.8,1.,abs(aS.w)),smoothstep(0.93,1.,aS.z)); vA=mix(0.9,0.15+0.55*edge,p); vC=mix(vC,vec3(1.,0.85,0.92),edge*p*0.5); }
  else if(k<2.5){ vC=grn; vA=mix(0.9,0.38,p);
    // tallos tapados por la cinta del ramo: se apagan para que se lea el moño
    if(k<1.5) vA*=1.-0.85*p*(1.-smoothstep(0.17,0.26,abs(wc.y-uTie))); }
  else if(k>3.5){ vC=mix(mag,vec3(1.,0.3,0.5),p); vA=mix(0.9,0.85,p); }
  else { vC=mod(cell,3.)<1.?grn:mag; vA=0.22; }
  // de cerca: las palabras cercanas brillan más para poder leerlas
  float foc=smoothstep(0.12+0.35*(1.-uZ),0.3+0.9*(1.-uZ),distance(wc,uF));
  vA*=mix(1.,0.07,foc*uZ*p);
  vA=mix(vA,min(1.,vA*3.+0.35),near*p*(1.-foc));
  if(k<0.5) vC=mix(vC,vec3(1.,0.62,0.8),near*p*0.7); vA*=smoothstep(0.03,0.1,-mv.z)*fallFade;
}`;
