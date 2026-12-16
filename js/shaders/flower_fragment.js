// Shader de fragmentos: pinta la letra según el atlas
export const flowerFragment = /* glsl */ `
uniform sampler2D uTex; varying vec2 vUv; varying vec3 vC; varying float vA;
void main(){ float a=texture2D(uTex,vUv).a*vA; if(a<0.02)discard; gl_FragColor=vec4(vC,a); }`;
