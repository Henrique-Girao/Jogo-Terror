// Offline light transport. Stores domestic light, daylight and local visibility
// separately so the same bake can transition from a sunny afternoon to a blackout.
#include <embree4/rtcore.h>
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <omp.h>
using namespace std;
struct V {
 float x=0,y=0,z=0;
 V operator+(const V& b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator-(const V& b)const{return{x-b.x,y-b.y,z-b.z};}
 V operator*(float f)const{return{x*f,y*f,z*f};}
 V& operator+=(const V& b){x+=b.x;y+=b.y;z+=b.z;return *this;}
 V cross(V b)const{return{y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 float len2()const{return dot(*this);}
 V norm()const{return (*this)*(1.f/sqrtf(len2()+.0000001f));}
};
struct Tri{V v[3];};
// Lamp 0 is the room circuit. Named lamps can be switched independently.
using Shares = array<float, 16>;
struct Sample{V p,n;float first,second;};
struct Lamp{V p;float power,radius;V sky;float bulb;};
struct Color{unsigned char r,g,b,first,second;};
template<class T> vector<T> read(const char* file){
 FILE* f=fopen(file,"rb");
 if(!f){perror(file);exit(1);}
 fseek(f,0,SEEK_END);size_t n=ftell(f)/sizeof(T);rewind(f);vector<T> result(n);
 if(fread(result.data(),sizeof(T),n,f)!=n){fprintf(stderr,"Invalid input\n");exit(1);}
 fclose(f);return result;
}
RTCScene scene;
thread_local unsigned rng=1;
inline float random01(){rng^=rng<<13;rng^=rng>>17;rng^=rng<<5;return rng*2.3283064365386963e-10f;}
inline float signed01(){return random01()*2-1;}
inline V sphere() {
 float y=signed01(),a=random01()*6.2831853f,r=sqrtf(max(0.f,1-y*y));
 return {r*cosf(a),y,r*sinf(a)};
}
inline bool visible(V p,V d,float t=1.f) {
 RTCRay r={};
 r.org_x=p.x;r.org_y=p.y;r.org_z=p.z;
 r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;
 r.tfar=t;r.tnear=.0001f;r.mask=~0u;
 rtcOccluded1(scene,&r);return r.tfar>=0;
}
inline bool hit(V p,V d,V& q,V& n) {
 RTCRayHit r={};
 r.ray.org_x=p.x;r.ray.org_y=p.y;r.ray.org_z=p.z;
 r.ray.dir_x=d.x;r.ray.dir_y=d.y;r.ray.dir_z=d.z;
 r.ray.tfar=6.f;r.ray.tnear=.0005f;r.ray.mask=~0u;
 r.hit.geomID=RTC_INVALID_GEOMETRY_ID;
 rtcIntersect1(scene,&r);
 if(r.hit.geomID==RTC_INVALID_GEOMETRY_ID)return false;
 n=V{r.hit.Ng_x,r.hit.Ng_y,r.hit.Ng_z}.norm();
 if(n.dot(d)>0)n=n*(-1);
 q=p+d*r.ray.tfar+n*.014f;return true;
}
vector<Lamp> lamps;
struct Cell { vector<int> nearby; V irradiance; Shares from{}; };
const int X=35,Y=30,Z=30;
Cell cells[X][Y][Z];
const V origin={-8.5f,-3.5f,-7.25f};
Cell& at(int x,int y,int z){return cells[clamp(x,0,X-1)][clamp(y,0,Y-1)][clamp(z,0,Z-1)];}
Cell& cell(V p){auto f=(p-origin)*2.f;return at(roundf(f.x),roundf(f.y),roundf(f.z));}
V sunDirection=V{.82f,.53f,-.44f}.norm();
V direct(V p,V n,int count,Shares& from) {
 V flux;
 for(int index:cell(p).nearby) {
  const Lamp& l=lamps[index];
  V d=l.p-p;
  const bool sky=l.sky.len2()>.00001f;
  const float distance=d.len2();
  if(n.dot(d)<-l.radius || (sky&&d.dot(l.sky)>0))continue;
  float sum=0;
  int rays=count;
  if(distance>15)rays=min(4,count);
  if(sky)rays*=2;
  for(int j=0;j<rays;j++){
   V v;
   if(sky){
    float k=l.radius*signed01();
    v=d+V{(abs(l.sky.z)>.05f?k:0),signed01()*sqrtf(l.sky.len2()),(abs(l.sky.z)>.05f?0:k)};
   } else v=d+sphere()*(l.radius*.88f);
   float cos=n.dot(v);
   if(cos<0||!visible(p,v,.999f))continue;
   float r2=v.len2();
   sum+=cos/(sqrtf(r2+.022f)*(.21f+r2));
  }
  float a=sum*l.power/rays*max(0.f,1-distance/53.f);
  if(sky)flux.y+=a;
  else {
   flux.x+=a;
   if(l.bulb>0)from[int(l.bulb)]+=a;
  }
 }
 float dl=n.dot(sunDirection);
 if(dl>0&&p.y>-.1f){
   for(int j=0;j<count;j++)if(visible(p,sunDirection+sphere()*.012f,30.f))flux.y+=dl*2.f/count;
 }
 return flux;
}
V bounce(V p,int first,int second,V& reflected){
 V f=(p-origin)*2.f;int i=floorf(f.x),j=floorf(f.y),k=floorf(f.z);V s={f.x-i,f.y-j,f.z-k};
 V out;
 for(int dx=0;dx<=1;dx++)for(int dy=0;dy<=1;dy++)for(int dz=0;dz<=1;dz++){
  float a=(dx?s.x:1-s.x)*(dy?s.y:1-s.y)*(dz?s.z:1-s.z);
  const Cell& c=at(i+dx,j+dy,k+dz);
  out+=c.irradiance*a;
  reflected.x+=c.from[first]*a;
  reflected.y+=c.from[second]*a;
 }
 return out;
}
unsigned char encode(float a){return (unsigned char)clamp(sqrtf(max(a,0.f)) * 112.f+.5f,0.f,255.f);}
int main(int argc,char** argv){
 const int count=argc>=2?max(1,atoi(argv[1])):12;
 double start=omp_get_wtime();omp_set_num_threads(2);
 RTCDevice dev=rtcNewDevice("threads=2");scene=rtcNewScene(dev);
 auto tris=read<Tri>(".cache/tris.bin");
 auto samples=read<Sample>(".cache/points.bin");
 lamps=read<Lamp>(".cache/lights.bin");
 for(auto& l:lamps)if(l.bulb<0||l.bulb>=Shares{}.size()){fprintf(stderr,"Invalid light group\n");return 1;}
 fprintf(stderr,"%zu casting triangles, %zu lamps, %zu samples x %d\n",tris.size(),lamps.size(),samples.size(),count);
 RTCGeometry geo=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);
 rtcSetSharedGeometryBuffer(geo,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,tris.data(),0,sizeof(V),tris.size()*3);
 unsigned* ids=(unsigned*)rtcSetNewGeometryBuffer(geo,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,tris.size());
 for(size_t i=0;i<3*tris.size();i++)ids[i]=i;
 rtcCommitGeometry(geo);rtcAttachGeometry(scene,geo);rtcReleaseGeometry(geo);rtcCommitScene(scene);
 for(int i=0;i<X;i++)for(int j=0;j<Y;j++)for(int k=0;k<Z;k++){
  auto& c=cells[i][j][k];V p=origin+V{i*.5f,j*.5f,k*.5f};
  for(unsigned l=0;l<lamps.size();l++){
   V d=lamps[l].p-p;
   if(d.len2()<56.f && abs(d.y)<4.7f)c.nearby.push_back(l);
  }
 }
 #pragma omp parallel for collapse(3) schedule(dynamic,8)
 for(int i=0;i<X;i++)for(int j=0;j<Y;j++)for(int k=0;k<Z;k++){
  auto& c=cells[i][j][k];V p=origin+V{i*.5f,j*.5f,k*.5f};
  rng=497u+i*2131+j*97177+k*13513;
  const int rays=count<4?12:120;
  for(int a=0;a<rays;a++){
   V v=sphere(),q,n;
   if(hit(p,v,q,n)){
    Shares from{};
    auto b=direct(q,n,1,from);
    c.irradiance+=V{min(3.f,b.x),min(2.f,b.y),0}*(.52f/rays);
    float scale=(.52f/rays)*min(1.f,3.f/max(.0001f,b.x));
    for(size_t k=1;k<from.size();k++)c.from[k]+=from[k]*scale;
   }
  }
 }
 fprintf(stderr,"Irradiance probes %.1fs\n",omp_get_wtime()-start);
 vector<Color> out(samples.size());
 #pragma omp parallel for schedule(dynamic,256)
 for(size_t i=0;i<samples.size();i++){
  const auto& s=samples[i];rng=(i+1)*214013u+2531011u;
  auto n=s.n,p=s.p+n*.009f;
  int aoRays=count*2;
  float ao=0;
  for(int a=0;a<aoRays;a++){
   V d=(n+sphere()).norm();
   ao+=visible(p,d,.075f+random01()*.74f)?1.f:0;
  }
  ao/=aoRays;
  Shares from{};
  V indirect;
  int first=int(s.first),second=int(s.second);
  const float factor=.27f+.73f*ao;
  const auto light=direct(p,n,count,from)+bounce(p+n*.21f,first,second,indirect)*factor;
  auto weight=[light,factor](float direct,float reflected){
   float total=direct+factor*reflected;
   return (unsigned char)clamp(255.f*total/max(light.x,.00001f)+.5f,0.f,255.f);
  };
  out[i]={encode(light.x),encode(light.y),(unsigned char)(ao*255+.5f),
          weight(from[first],indirect.x),weight(from[second],indirect.y)};
 }
 FILE* f=fopen(".cache/colors.bin","wb");
 if(!f){perror("colors");return 1;}
 fwrite(out.data(),sizeof(Color),out.size(),f);fclose(f);
 rtcReleaseScene(scene);rtcReleaseDevice(dev);
 fprintf(stderr,"Light bake %.1fs\n",omp_get_wtime()-start);
}
