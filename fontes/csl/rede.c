// A mesma conta do rede.js, em C: vira rede.wasm (navegador) e um programa nativo (treino e testes).
#define A 192
#define E 384
#define P 238
#define MT 400
#ifdef __wasm__
#define API __attribute__((visibility("default")))
float expf_(float x){ if(x<-87)return 0; if(x>88)x=88; float z=x*1.44269504f; int n=(int)(z<0?z-.5f:z+.5f); float f=x-n*.693145752f-n*1.42860677e-6f; float r=1+f*(1+f*(.5f+f*(.166666667f+f*(.0416666667f+f*(.00833333333f+f*.00138888889f))))); union{int i;float f;}u; u.i=(n+127)<<23; return r*u.f; }
#define EXP expf_
#define SQRT __builtin_sqrtf
#else
#include <math.h>
#define API
#define EXP expf
#define SQRT sqrtf
#endif
#ifdef __wasm__
void*memcpy(void*d,const void*s,unsigned long n){char*a=d;const char*b=s;while(n--)*a++=*b++;return d;}
void*memset(void*d,int c,unsigned long n){char*a=d;while(n--)*a++=c;return d;}
#endif
#ifdef THREADS
#define LOCAL _Thread_local
#else
#define LOCAL
#endif
// 0 s_k 1 s_e 2 s_b | i=1..6: 3+8*(i-1): xk xb d e b a pk pb | 51+8*j: e1 b1 q o e2 b2 1 2 | 67 f_k 68 f_b 69 g_k 70 g_b
static float W_[2000000]; static int O_[72];
LOCAL static float L_[MT*P],X[MT*708],Y[MT*A],U[MT*E],V[(MT+16)*E],Z[MT*E],Q[MT*576],R[MT*A],G[MT],S_[250+E];
API float *pesos(void){return W_;} API int *ordem(void){return O_;} API float *entrada(void){return L_;} API float *saida(void){return S_;}
#define W(i) (W_+O_[i])
static void mul(const float*restrict x,const float*restrict k,int T,int a,int b,const float*restrict c,float*restrict y){
  for(int t=0;t<T;t++){ float*restrict o=y+t*b; const float*restrict p=x+t*a; for(int j=0;j<b;j++)o[j]=c?c[j]:0; int i=0; for(;i+4<=a;i+=4){ float p0=p[i],p1=p[i+1],p2=p[i+2],p3=p[i+3]; const float*restrict k0=k+i*b,*restrict k1=k0+b,*restrict k2=k1+b,*restrict k3=k2+b; if(p0==0&&p1==0&&p2==0&&p3==0)continue; for(int j=0;j<b;j++)o[j]+=p0*k0[j]+p1*k1[j]+p2*k2[j]+p3*k3[j]; } for(;i<a;i++){ float q=p[i]; const float*restrict r=k+i*b; for(int j=0;j<b;j++)o[j]+=q*r[j]; } } }
static void bn(const float*restrict x,int T,int n,const float*restrict e,const float*restrict b,float*restrict y){ for(int t=0;t<T;t++)for(int j=0;j<n;j++)y[t*n+j]=x[t*n+j]*e[j]+b[j]; }
static void swish(float*x,int n){ for(int i=0;i<n;i++)x[i]=x[i]/(1+EXP(-x[i])); }
static void conv(float*x,int T,int w){
  mul(x,W(w),T,A,E,W(w+1),V+16*E); swish(V+16*E,T*E); for(int i=0;i<16*E;i++)V[i]=0; const float*d=W(w+2),*e=W(w+3),*b=W(w+4),*a=W(w+5); float m[E+4]={0};
  for(int t=0;t<T;t++){ float*restrict z=Z+t*E; for(int c=0;c<E;c++)z[c]=0; for(int j=0;j<17;j++){ const float*restrict y=V+(t+j)*E,*restrict k=d+j*E; for(int c=0;c<E;c++)z[c]+=y[c]*k[c]; } for(int c=0;c<E;c++){ z[c]=z[c]*e[c]+b[c]; m[c+2]+=z[c]/T; } }
  float g[E]; for(int c=0;c<E;c++){ float s=0; for(int j=0;j<5;j++)s+=m[c+j]*a[j]; g[c]=1/(1+EXP(-s)); } for(int t=0;t<T;t++)for(int c=0;c<E;c++)Z[t*E+c]*=g[c];
  mul(Z,W(w+6),T,E,A,W(w+7),R); for(int i=0;i<T*A;i++)x[i]+=R[i]; }
static void trans(float*x,int T,int w){
  bn(x,T,A,W(w),W(w+1),Y); mul(Y,W(w+2),T,A,576,0,Q); for(int i=0;i<T*A;i++)Y[i]=0; const float esc=.0721687836f;
  for(int h=0;h<4;h++)for(int t=0;t<T;t++){ const float*q=Q+t*576+h*144; float mx=-1e9f,s=0; for(int u=0;u<T;u++){ const float*k=Q+u*576+h*144+48; float d=0; for(int c=0;c<48;c++)d+=q[c]*k[c]; G[u]=d*esc; if(G[u]>mx)mx=G[u]; } for(int u=0;u<T;u++){ G[u]=EXP(G[u]-mx); s+=G[u]; } float*o=Y+t*A+h*48; for(int u=0;u<T;u++){ float g=G[u]/s; const float*v=Q+u*576+h*144+96; for(int c=0;c<48;c++)o[c]+=g*v[c]; } }
  mul(Y,W(w+3),T,A,A,0,R); for(int i=0;i<T*A;i++)x[i]+=R[i]; bn(x,T,A,W(w+4),W(w+5),Y); mul(Y,W(w+6),T,A,E,0,U); swish(U,T*E); mul(U,W(w+7),T,E,A,0,R); for(int i=0;i<T*A;i++)x[i]+=R[i]; }
#define OK(v) (!__builtin_isnan(v))
static LOCAL float XX[MT*A];
API void roda(int T){ if(T>MT)T=MT; const float*L=L_; float cx=0,cy=0,sx=0,sy=0; int n=0,m=0; for(int t=0;t<T;t++)if(OK(L[t*P+236])){cx+=L[t*P+236];cy+=L[t*P+237];n++;} if(n){cx/=n;cy/=n;}else cx=cy=.5f;
  for(int t=0;t<T;t++)for(int p=0;p<118;p++){ const float*q=L+t*P+p*2; if(OK(q[0])){ sx+=(q[0]-cx)*(q[0]-cx); sy+=(q[1]-cy)*(q[1]-cy); m++; } } if(!m)m=1; sx=SQRT(sx/m); sy=SQRT(sy/m); if(!(sx>0))sx=1; if(!(sy>0))sy=1; sx=1/sx; sy=1/sy;
  for(int t=0;t<T;t++)for(int j=0;j<236;j++){ float a=L[t*P+j],s=j&1?sy:sx,c=j&1?cy:cx; float*o=X+t*708+j; o[0]=OK(a)?(a-c)*s:0; o[236]=o[472]=0; if(t+1<T){ float d=(L[(t+1)*P+j]-a)*s; if(OK(d))o[236]=d; } if(t+2<T){ float d=(L[(t+2)*P+j]-a)*s; if(OK(d))o[472]=d; } }
  mul(X,W(0),T,708,A,0,R); bn(R,T,A,W(1),W(2),XX); for(int i=0;i<3;i++)conv(XX,T,3+8*i); trans(XX,T,51); for(int i=3;i<6;i++)conv(XX,T,3+8*i); trans(XX,T,59);
  float e[A]={0}; for(int t=0;t<T;t++)for(int c=0;c<A;c++)e[c]+=XX[t*A+c]/T; float*v=S_+250; mul(e,W(67),1,A,E,W(68),v); mul(v,W(69),1,E,250,W(70),S_); float mx=-1e9f,s=0; for(int i=0;i<250;i++)if(S_[i]>mx)mx=S_[i]; for(int i=0;i<250;i++){S_[i]=EXP(S_[i]-mx);s+=S_[i];} for(int i=0;i<250;i++)S_[i]/=s; }
#ifndef __wasm__
#include <stdio.h>
#include <stdlib.h>
#include <pthread.h>
#include <string.h>
static float*F_;static int*N_,nn,prox;static long*of;static float*RR;static pthread_mutex_t mu=PTHREAD_MUTEX_INITIALIZER;
static void*tr(void*z){for(;;){pthread_mutex_lock(&mu);int i=prox++;pthread_mutex_unlock(&mu);if(i>=nn)return 0;int T=N_[i]>MT?MT:N_[i];memcpy(L_,F_+of[i]*P,T*P*4L);roda(T);memcpy(RR+i*634L,S_,634*4);}}
static void*rd(const char*f,long*n){FILE*h=fopen(f,"rb");fseek(h,0,2);*n=ftell(h);rewind(h);void*p=malloc(*n);if(fread(p,1,*n,h)!=(size_t)*n)exit(1);fclose(h);return p;}
// uso: rede pesos.f32 ordem.i32 dados.f32 tamanhos.i32 saida.f32 (634 por sinal: 250 notas + 384 da assinatura)
int main(int c,char**a){long n;float*w=rd(a[1],&n);memcpy(W_,w,n);int*o=rd(a[2],&n);memcpy(O_,o,n);F_=rd(a[3],&n);N_=rd(a[4],&n);nn=n/4;of=malloc(nn*8L+8);of[0]=0;for(int i=1;i<nn;i++)of[i]=of[i-1]+N_[i-1];RR=malloc(nn*634L*4);pthread_t t[2];for(int i=0;i<2;i++)pthread_create(t+i,0,tr,0);for(int i=0;i<2;i++)pthread_join(t[i],0);FILE*h=fopen(a[5],"wb");fwrite(RR,4,nn*634L,h);fclose(h);return 0;}
#endif
