import * as T from 'three'
import { Beam } from './beam'
import { WeatherChannel } from './weather'
import { softwareDevice } from './quality'
import { getImage } from '../assets'
import type { Light, Room } from '../world/plan'
async function texture(key: string) {
  const map = new T.Texture(await getImage(key))
  map.flipY = false
  map.needsUpdate = true
  return map
}
async function layers(keys: string[]) {
  const pixels = new Uint8Array(512 * 512 * 4 * keys.length)
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  const empty = ['white', 'yard', 'screen', 'mirror']
  await Promise.all(
    keys.map(async (key, i) => {
      if (empty.includes(key)) {
        pixels.fill(255, i * 1048576, (i + 1) * 1048576)
        return
      }
      const src = await getImage('mats/' + key + '.webp')
      ctx.drawImage(src, 0, 0, 512, 512)
      pixels.set(ctx.getImageData(0, 0, 512, 512).data, i * 1048576)
    }),
  )
  const map = new T.DataArrayTexture(pixels, 512, 512, keys.length)
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipMapLinearFilter
  map.generateMipmaps = true
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = softwareDevice() ? 1 : 4
  map.needsUpdate = true
  return map
}
export async function materials(keys: string[], lights: Light[]) {
  const [albedo, lightmap, street, mask] = await Promise.all([
    layers(keys),
    texture('house/luz.webp'),
    texture('art/rua.webp'),
    texture('house/abajures.webp'),
  ])
  // Baked reflected views avoid a recursive render pass for oxidized, soft mirrors.
  const reflected = new Map<string, T.Texture>()
  await Promise.all(
    ['attic', 'bath', 'master', 'wc'].map(async (id) => {
      const img = await texture('art/mirror-' + id + '.webp')
      reflected.set(id, img)
    }),
  )
  for (const tex of [lightmap, mask]) {
    tex.minFilter = T.LinearFilter
    tex.generateMipmaps = false
  }
  const tv = new WeatherChannel(),
    beam = new Beam()
  const uniforms = {
    uMap: { value: albedo },
    uLight: { value: lightmap },
    uMask: { value: mask },
    uWorld: { value: street },
    uWeather: { value: tv.texture },
    uBulb: { value: new T.Vector4(0, 0, 0, 0) },
    uTime: { value: 0 },
    uDay: { value: 1 },
    uStorm: { value: 0 },
    uPower: { value: 1 },
    uBlue: { value: 0 },
    uBright: { value: 1 },
    uFlash: { value: 0 },
    ...beam.uniforms,
    uAim: { value: 0 },
    uSignal: { value: 0 },
    uMist: { value: 0 },
    uRes: { value: new T.Vector2() },
    uMapYard: { value: keys.indexOf('yard') },
    uScreen: { value: keys.indexOf('screen') },
    uMirror: { value: keys.indexOf('mirror') },
    uDarkroom: { value: 0 },
    uInFrame: { value: keys.indexOf('p6') },
    uRainTime: { value: 0 },
  }
  const rooms = new Map<string, T.ShaderMaterial>()
  const switches = new Map<string, string[]>()
  function create(room: Room, bulb?: string) {
    const id = room + (bulb ?? '')
    if (rooms.has(id)) return rooms.get(id)!
    const localLights = lights
      .filter((l) => l.room === room)
      .sort((a, b) => b.strength - a.strength)
      .slice(0, 6)
    // Keep the authored order in lockstep with the two channels of the bake.
    const lamps = lights.filter((l) => l.room === room && l.bulb)
    switches.set(
      id,
      lamps.map((l) => l.bulb!),
    )
    function source(l?: Light) {
      return l ? new T.Vector4(...l.at, localLights.indexOf(l)) : new T.Vector4(0, -99, 0, -1)
    }
    const positions = Array.from({ length: 6 }, (_, i) => {
      const l = localLights[i]
      return l ? new T.Vector4(...l.at, l.sky ? -l.strength : l.strength) : new T.Vector4(0, 0, 0, 0)
    })
    const m = new T.ShaderMaterial({
      glslVersion: T.GLSL3,
      side: T.FrontSide,
      defines: {
        ...(room === 'living' ? { LIVING_CRT: 1 } : {}),
        ...(softwareDevice() ? { MOBILE_LITE: 1 } : {}),
        ...(room === 'hall' ? { HOUSE_PORTRAIT: keys.indexOf('p6') } : {}),
      },
      uniforms: {
        ...uniforms,
        uReflection: { value: reflected.get(room) ?? street },
        uRoom: { value: 1 },
        uLamps: { value: new T.Vector2(1, 1) },
        uLampA: { value: source(lamps[0]) },
        uLampB: { value: source(lamps[1]) },
        uEmit: { value: 1 },
        uSources: { value: positions },
        uRed: { value: room === 'darkroom' ? 1 : 0 },
      },
      vertexShader: `
    uniform float uInFrame;
    in vec2 uv1;
    in vec4 _tint;
    in vec4 _bake;
    in vec4 _finish;
    out vec4 pigment;
    out vec4 props;
    out vec4 baked;
    out vec2 tc;
    out vec2 lm;
    out vec3 p;
    out vec3 n;
    void main(){
      pigment=vec4(_tint.rgb/255.,_tint.a);
      props=_finish/vec4(255.,100.,255.,255.);
      baked=_bake/255.;
      tc=uv;
      lm=uv1;
      vec4 world=modelMatrix*vec4(position,1.);
      p=world.xyz;
      #ifdef HOUSE_PORTRAIT
      // The frame over the telephone and its twin on the stairs share a print.
      if(_tint.a==float(HOUSE_PORTRAIT)&&p.x<0.)pigment.a=uInFrame;
      #endif
      n=mat3(modelMatrix)*normal;
      gl_Position=projectionMatrix*viewMatrix*world;
    }
   `,
      fragmentShader: `
    precision highp sampler2DArray;
    in vec4 pigment;
    in vec4 props;
    in vec4 baked;
    in vec2 tc;
    in vec2 lm;
    in vec3 p;
    in vec3 n;
    uniform sampler2DArray uMap;
    uniform sampler2D uLight,uWorld,uReflection,uMask;
    #ifdef LIVING_CRT
    uniform sampler2D uWeather;
    #endif
    uniform float uTime,uRainTime,uDay,uBlue,uRoom,uPower,uBright,uFlash,uEmit,uAim,uStorm,uSignal,uMist,uDarkroom,uRed;
    uniform vec4 uSources[6],uBulb,uLampA,uLampB;
    uniform vec2 uLamps;
    uniform vec3 uBeamDir,uBeamAt;
    uniform mat4 uBeamMat;
    uniform highp sampler2DShadow uBeamMap;
    uniform vec2 uRes;
    uniform int uMapYard,uScreen,uMirror;
    out vec4 outColor;
    float sat(float f){return clamp(f,0.,1.);}
    float hash(vec2 a){
      vec3 p3=fract(vec3(a.xyx)*.1031);
      p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    vec3 curve(vec3 x) {
      x=max(vec3(0.),x);
      return (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
    }
    void main(){
      vec3 N=normalize(n);
      if(props.w>.5 && dot(N,cameraPosition-p)<.0)N=-N;
      float d=distance(cameraPosition,p);
      vec3 V=(cameraPosition-p)/max(.001,d);
      vec3 R=reflect(-V,N);
      int layer=int(pigment.w+.5);
      vec3 paint=texture(uMap,vec3(tc,float(layer))).rgb*pigment.rgb;
      vec3 albedo=paint*paint;
      vec3 data=lm.x<-.1?baked.rgb:texture(uLight,lm).rgb;
      float ao=sat(data.b);
      vec2 change=uLamps-vec2(uRoom);
      float circuit=uRoom;
      if(abs(change.x)+abs(change.y)>.0001){
        // Small props store these weights on vertices. Flat surfaces sample
        // the same atlas coordinates as the direct/indirect light map.
        vec2 weights=lm.x<-.1?vec2(baked.a,props.z):texture(uMask,lm).rg;
        weights/=max(1.,weights.x+weights.y);
        circuit=max(0.,circuit+dot(weights,change));
      }
      float lamp=data.r*data.r*4.61*circuit*uPower;
      float sky=data.g*data.g*5.18;
      float g=props.x;
      float fr=pow(sat(1.-abs(dot(N,V))),4.);
      vec3 sun=mix(vec3(.042,.09,.165),vec3(1.1,1.,.87),uDay);
      vec3 gold=mix(vec3(1.16,.784,.487),vec3(.23,.59,.64),uBlue);
      gold=mix(gold,vec3(1.65,.033,.016),uRed*uDarkroom);
      vec3 indirect=mix(vec3(.018,.023,.03),vec3(.112,.108,.11),uDay);
      indirect*=.22+.78*ao;
      vec3 radiance=(lamp*gold*1.22+sky*sun*1.30+indirect);
      vec3 base=albedo*radiance;
      // Satin highlights from the same lights used to compute diffuse transport.
      vec3 spec=vec3(0.);
      #ifndef MOBILE_LITE
      if(g>.07){
        for(int i=0;i<6;i++){
          vec4 q=uSources[i];
          if(q.w==0.)break;
          vec3 L=q.xyz-p;
          float d2=dot(L,L);
          L*=inversesqrt(d2+.00001);
          float fall=1./(.38+d2);
          float t=sat(dot(R,L));
          float width=mix(11.,99.,g);
          float sourceStrength=float(i)==uLampA.w?uLamps.x:float(i)==uLampB.w?uLamps.y:uRoom;
          vec3 color=q.w<0.?sun*sat(sky*2.):gold*uPower*sourceStrength*sat(lamp*2.);
          spec+=color*(pow(t,width)*1.35+pow(t,6.)*.36)*fall*abs(q.w);
        }
      }
      base+=spec*(.15+fr*.45)*g*(.4+paint.r);
       #endif
      base+=fr*g*(.006+.045*uDay+.025*lamp)*ao;
      if(props.y>.0){
        float strength=distance(p,uLampA.xyz)<.36?uLamps.x:distance(p,uLampB.xyz)<.36?uLamps.y:uRoom;
        float glow=props.y*uEmit*strength*uPower;
        base=albedo*(vec3(1.34,.94,.56)*glow*(.47+.66*abs(dot(N,V)))+radiance*mix(.55,.035,sat(strength*uPower)));
      }
      // A new tungsten bulb warms the globe, brass socket, ceiling and rail.
      if(uBulb.w>.0){
        vec3 toLight=uBulb.xyz-p;
        float dist2=dot(toLight,toLight);
        float reach=1.-smoothstep(2.3,8.4,dist2);
        float fall=reach*(.19+.81*sat(dot(N,toLight)*inversesqrt(.003+dist2)))/(.19+dist2);
        vec3 warm=vec3(1.,.697,.389)*uBulb.w;
        base+=albedo*warm*fall*(.23+.52*ao);
        if(dist2<.012&&props.y>.0)base+=warm*(2.6+1.2*abs(dot(N,V)));
        // A little forward scatter around the lit filament, occluded by foreground geometry.
        vec3 L=uBulb.xyz-cameraPosition;
        float along=-dot(L,V);
        vec3 near=L+V*along;
        base+=warm*.062*exp(-32.*dot(near,near))*step(.0,along)*step(along,d+.11);
      }
      if(layer==uMapYard){
        vec2 ray=vec2(dot(V,vec3(N.z,0.,-N.x)),V.y);
        vec2 coord=vec2(.5+N.z*.106+N.x*.155+(p.x*N.z-p.z*N.x)*.018-ray.x*.181,
                        .47-p.y*.021+ray.y*.44);
        vec3 outview=texture(uWorld,clamp(coord,.002,.998)).rgb;
        float streak=hash(floor(tc*vec2(431.,311.)));
        if(uMist>.01){
          // Droplets cling to the pane. The street moves behind them with parallax.
          vec2 pane=vec2(p.x*N.z-p.z*N.x,p.y);
          vec2 cell=pane*vec2(52.,19.);
          float seed=hash(vec2(floor(cell.x),17.));
          cell.y+=uRainTime*(.14+seed*1.4)+seed*61.;
          vec2 id=floor(cell);
          float chance=hash(id);
          vec2 delta=fract(cell)-vec2(.25+.5*hash(id+80.),.27);
          delta.x+=.067*sin(p.y*71.+seed*5.);
          float bead=1.-smoothstep(.035,.202,length(delta*vec2(1.,2.1)));
          float line=(1.-smoothstep(.008,.077,abs(delta.x)))*smoothstep(-.02,.14,delta.y)*(1.-smoothstep(.16,.65,delta.y));
          float depth=1.-smoothstep(2.3,5.8,d);
          float rain=(.31*bead+.126*line)*step(.49,chance)*depth;
          streak+=rain*(16.+22.*uStorm);
          outview*=1.-.78*rain;
        }
        vec3 glaze=vec3(.011,.02,.025)*(1.+uDay)+fr*.05;
        base=outview*outview*mix(vec3(.055,.087,.15),vec3(2.1,1.87,1.58),uDay)+glaze+streak*.006;
        base+=uStorm*vec3(.54,.69,.83);
      }
      #ifdef LIVING_CRT
      if(layer==uScreen){
        // Television glass remains dark and slightly reflective at rest.
        vec2 q=tc-.5;
        vec3 darkGlass=base*.10+.033*spec+vec3(.006,.008,.011)*ao;
        base=darkGlass;
        if(uSignal>.5){
          float noise=hash(vec2(floor(tc.x*280.),floor(tc.y*214.)+floor(uTime*23.)*200.));
          vec3 emission=vec3(.55,.75,.83)*(.09+noise*noise*.8);
          if(uSignal>1.5){
            vec2 uv=.5+q*(.968+.091*dot(q,q));
            vec3 news=texture(uWeather,clamp(uv,.001,.999)).rgb;
            emission=news*news*vec3(.946,1.045,1.105)*.94+vec3(.005,.008,.014)*noise;
          }
          float trace=.89+.115*cos(tc.y*902.)*(1.-smoothstep(.001,.009,fwidth(tc.y)));
          float bezel=1.-smoothstep(.452,.506,pow(pow(abs(q.x),7.)+pow(abs(q.y),7.),1./7.));
          base+=emission*trace*bezel*(1.-dot(q,q)*.43);
        }
      }else if(uSignal>.5){
        vec3 tv=vec3(-4.377,.998,1.125)-p;
        float d2=dot(tv,tv);
        float direct=sat(dot(tv,N)*inversesqrt(.019+d2));
        float spill=smoothstep(-.07,.24,-tv.z+tv.x*.135)*direct/(.45+d2);
        float level=uSignal>1.5?.13:.36+.075*hash(vec2(floor(uTime*17.),43.));
        base+=albedo*vec3(.48,.72,1.)*level*spill;
      }
      #endif
      if(layer==uMirror){
        vec2 ray=vec2(dot(R,vec3(-N.z,0.,N.x)),-R.y);
        vec2 coord=.5+.31243*ray/max(.49,dot(R,N));
        vec3 reflected=texture(uReflection,clamp(coord,.004,.996)).rgb;
        float edge=smoothstep(.32,.58,max(abs(coord.x-.5),abs(coord.y-.5)));
        float haze=.011+.026*edge+.006*hash(floor(tc*421.));
        vec3 dim=vec3(.16,.185,.16)*radiance;
        base=reflected*reflected*dim*(1.9-edge)+haze*sat(lamp+sky+.27)+fr*.034;
      }
      if(uFlash>.001&&layer!=uMapYard){
        vec3 offset=uBeamAt-p;
        float d2=dot(offset,offset);
        vec3 L=offset*inversesqrt(.00002+d2);
        float k=dot(-L,uBeamDir);
        float facing=sat(dot(L,N));
        float disk=.084*smoothstep(.758,.932,k)+.35*smoothstep(.86,.947,k)
             +.126*smoothstep(.911,.94,k)+.425*smoothstep(.963,.997,k);
        float ring=1.-smoothstep(.0,.023,abs(k-.916));
        disk+=.047*ring*ring;
        float visibility=0.;
        if(k>.76){
          // Receiver bias follows the footprint of one texel on the surface.
          vec4 clip=uBeamMat*vec4(p+N*(.0045+.004*d*(1.-facing)),1.);
          vec3 q=clip.xyz/max(.002,clip.w)*.5+.5;
          q.z-=.000026/max(.052,clip.w);
          if(q.z<1.&&q.z>.0){
            vec2 delta=vec2(.83)/vec2(textureSize(uBeamMap,0));
            visibility=.25*(texture(uBeamMap,q+vec3(delta,0.))
                            +texture(uBeamMap,q+vec3(-delta,0.))
                            +texture(uBeamMap,q+vec3(delta.x,-delta.y,0.))
                            +texture(uBeamMap,q+vec3(-delta.x,delta.y,0.)));
          }
        }
        float bounce=.117*(.3+.7*sat(dot(V,N)));
        float fall=(disk*(.075+.925*facing)*visibility+bounce)*uFlash*(.33+.67*ao)/(.69+.204*d2);
        vec3 tint=mix(vec3(1.21,.982,.673),vec3(1.16,1.12,.97),smoothstep(.917,.998,k));
        base+=albedo*tint*fall*2.37;
        base+=g*.139*fall*pow(sat(dot(L,R)),24.);
      }
      base+=albedo*uAim*(.15+.14*sin(uTime*3.));
      base=mix(base,vec3(.025,.037,.047),sat((d-1.)*.004)*(.5+3.*uMist));
      vec2 screen=gl_FragCoord.xy/uRes-.5;
      base*=1.-.79*dot(screen,screen);
      vec3 color=pow(curve(base*uBright),vec3(.46));
      color=mix(color,vec3(dot(color,vec3(.24,.67,.09))),.175+uMist*.27);
      color+=vec3(.003,.006,.009);
      #ifndef MOBILE_LITE
      color+=(hash(gl_FragCoord.xy+floor(uTime*9.))-.5)*.016;
      #endif
      outColor=vec4(color,1.);
    }
   `,
    })
    rooms.set(id, m)
    return m
  }
  return {
    uniforms,
    create,
    rooms,
    switches,
    tv,
    beam,
    prints: { family: keys.indexOf('p6'), visitor: keys.indexOf('face') },
  }
}
