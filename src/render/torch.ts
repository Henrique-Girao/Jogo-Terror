import * as T from 'three'
import { torchModel } from './torch-model'

// Close-range 50 degree lens. The fixed near-field perspective keeps the prop
// in the lower right as the player adjusts the main camera's field of view.
export class Torch {
  private scene = new T.Scene()
  private camera = new T.PerspectiveCamera(50, 1, 1, 84)
  private light = { value: new T.Vector4() }
  private held = new T.Mesh(
    torchModel(),
    new T.ShaderMaterial({
      uniforms: { light: this.light },
      vertexShader: `
   attribute vec4 finish;
   varying vec4 pigment;
   varying vec3 n,eye,pos;
   void main(){
    pigment=finish;
    pos=position;
    n=normalMatrix*normal;
    vec4 v=modelViewMatrix*vec4(position,1.);
    eye=-v.xyz;
    gl_Position=projectionMatrix*v;
   }`,
      fragmentShader: `
   varying vec4 pigment;
   varying vec3 n,eye,pos;
   uniform vec4 light;
   float sat(float v){return clamp(v,0.,1.);}
   float hash(vec3 p){
    p=fract(p*vec3(.11,.103,.137));
    p+=dot(p,p.yxz+31.1);
    return fract((p.x+p.y)*p.z);
   }
   void main(){
    float room=light.x,day=light.y,red=light.z;
    vec3 N=normalize(n),V=normalize(eye);
    vec3 L=normalize(vec3(-.72,.98,-.47));
    vec3 reflectRay=reflect(-V,N);
    float skin=step(pigment.a,0.);
    float gloss=abs(pigment.a);
    float rim=pow(1.-sat(dot(N,V)),3.);
    float overhead=sat(.22+dot(N,L)*.78);
    float toFront=sat(.27-N.z*.73);
    float side=sat(dot(N,vec3(-.69,.44,.57)));
    float occlusion=.64+.36*smoothstep(.2,1.7,length(pos.xy)-1.75);
    occlusion*=1.-.58*smoothstep(5.,18.,pos.z)*(1.-skin);
    vec3 key=mix(vec3(1.12,.81,.56),vec3(1.,.08,.027),red);
    vec3 lightColor=vec3(.79,.87,.97)*day+room*key;
    vec3 flash=vec3(.94,.85,.665);
    vec3 lit=lightColor*(.092+.76*overhead+.08*side)+vec3(.037,.052,.068);
    lit+=flash*(.21*toFront+.072*overhead+.09*rim);
    vec3 c=pigment.rgb;
    vec3 spec=vec3(0.);
    float wear=hash(floor(pos*18.));
    if(skin>.5){
     // Cooler shadows in the palm, warmer light through the thumb tip.
     lit*=vec3(.93,.856,.785);
     lit+=vec3(.075,.029,.012)*side;
     c*=.941+.10*wear;
     c.r+=.034*smoothstep(0.,3.,pos.y);
     c.gb*=.88+.12*overhead;
     lit*=.81+.19*smoothstep(1.97,3.5,length(pos.xy));
    }else{
     float grain=hash(floor(pos*vec3(9.,9.,89.)));
     c*=.91+.116*grain+.043*wear;
     c+=vec3(.19,.15,.11)*smoothstep(.961,1.,grain)*gloss;
    }
    float width=20.+gloss*69.;
    float shininess=pow(sat(dot(reflectRay,L)),width);
    float line=pow(sat(dot(reflectRay,normalize(vec3(-.92,.38,-.13)))),32.);
    spec+=gloss*(.08+lightColor)*shininess*.78;
    spec+=gloss*flash*(.15+.17*room)*line;
    spec+=vec3(.61,.72,.85)*rim*(.06+gloss*.28);
    if(pos.z<.64)spec+=flash*rim*.29;
    vec3 col=(lit*c*c+spec)*occlusion;
    col*=.88*light.w;
    col=col/(vec3(1.)+col);
    gl_FragColor=vec4(pow(col,vec3(.49)),1.);
   }`,
    }),
  )
  constructor() {
    this.scene.add(this.held)
  }
  draw(
    renderer: T.WebGLRenderer,
    aspect: number,
    raised: number,
    room: number,
    day: number,
    red: number,
    bright: number,
    horizontal = 0,
    vertical = 0,
    bank = 0,
  ) {
    if (raised < 0.035) return
    if (this.camera.aspect !== aspect) {
      this.camera.aspect = aspect
      this.camera.updateProjectionMatrix()
    }
    this.light.value.set(room, day, red, bright)
    const lower = 1 - raised
    const scale = Math.min(1, 0.59 + aspect * 0.32)
    this.held.scale.setScalar(scale)
    this.held.position.set(
      9.85 * Math.min(2.65, aspect) + horizontal,
      -17.89 - lower * 19 + vertical,
      -51.7,
    )
    this.held.rotation.set(-0.104 + lower * 0.21, 0.125 + bank, 0.39 - bank * 1.4, 'YXZ')
    const old = renderer.autoClear
    renderer.autoClear = false
    renderer.clearDepth()
    renderer.render(this.scene, this.camera)
    renderer.autoClear = old
  }
}
