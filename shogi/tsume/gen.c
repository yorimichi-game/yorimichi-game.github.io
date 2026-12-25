// 詰め将棋を作る。攻め方=下(0) 玉方=上(1)。攻め方の玉はなし。玉方の持ち駒は残り全部
// 使い方: gcc -O3 -o gen gen.c && ./gen 種 手数 秒 出力 [もとにする問題のファイル か -] [囲い番号]
// できたファイル(1手詰 u1.txt、3〜9手詰 t3〜t9.txt、主 d番号_1.txt・c番号_手数.txt)を select.js が読む
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <time.h>
enum{FU=1,KY,KE,GI,KI,KA,HI,OU,TO,NY,NK,NG,X_,UM,RY};
static const int DR[8]={-1,-1,-1,0,0,1,1,1},DC[8]={-1,0,1,-1,1,-1,0,1};
static int stepM[2][16],slideM[2][16];static const int TOTAL[9]={0,18,4,4,4,4,2,2,1};
typedef struct{int8_t b[81];int8_t h[2][8];int k;uint64_t key;}P;
static uint64_t Z[32][81],ZH[8][20];static uint64_t rs=88172645463325252ULL;
static inline uint64_t rn(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs;}
#define R(n) ((int)(rn()%(uint64_t)(n)))
static int opp(int d){return 7-d;}
static void init(){int g=1<<0|1<<1|1<<2|1<<3|1<<4|1<<6;int st[16]={0},sl[16]={0};st[FU]=2;st[GI]=1|2|4|32|128;st[KI]=st[TO]=st[NY]=st[NK]=st[NG]=g;st[OU]=255;st[UM]=2|8|16|64;st[RY]=1|4|32|128;sl[KY]=2;sl[KA]=sl[UM]=1|4|32|128;sl[HI]=sl[RY]=2|8|16|64;
 // 向き d の上下反転: (r,c)->(-r,c)
 int fl[8]={5,6,7,3,4,0,1,2};for(int t=0;t<16;t++){stepM[0][t]=st[t];slideM[0][t]=sl[t];for(int d=0;d<8;d++){if(st[t]>>d&1)stepM[1][t]|=1<<fl[d];if(sl[t]>>d&1)slideM[1][t]|=1<<fl[d];}}
 uint64_t s=rs;rs=0x9E3779B97F4A7C15ULL;for(int i=0;i<32;i++)for(int j=0;j<81;j++)Z[i][j]=rn();for(int i=0;i<8;i++)for(int j=0;j<20;j++)ZH[i][j]=rn();rs=s;}
static inline int in(int r,int c){return r>=0&&r<9&&c>=0&&c<9;}
static void rekey(P*p){uint64_t k=0;p->k=-1;for(int i=0;i<81;i++)if(p->b[i]){k^=Z[p->b[i]][i];if(p->b[i]==(OU|16))p->k=i;}for(int t=1;t<8;t++)k^=ZH[t][p->h[0][t]];p->key=k;}
static void fillhand(P*p){int n[9]={0};for(int i=0;i<81;i++)if(p->b[i]){int t=p->b[i]&15;if(t>8)t-=8;n[t]++;}for(int t=1;t<8;t++)p->h[1][t]=TOTAL[t]-n[t]-p->h[0][t];}
static int attacked(const P*p,int sq,int by){int r=sq/9,c=sq%9;for(int d=0;d<8;d++){int nr=r+DR[d],nc=c+DC[d],k=1;while(in(nr,nc)){int q=p->b[nr*9+nc];if(q){if((q>>4)==by){int bit=1<<opp(d),t=q&15;if((slideM[by][t]&bit)||(k==1&&(stepM[by][t]&bit)))return 1;}break;}nr+=DR[d];nc+=DC[d];k++;}}
 int kr=r+(by?-2:2);if(kr>=0&&kr<9){int ke=KE|by<<4;if(c>0&&p->b[kr*9+c-1]==ke)return 1;if(c<8&&p->b[kr*9+c+1]==ke)return 1;}return 0;}
// 手: from(81+は打つ) | to<<7 | 成<<14
typedef struct{int cap,mov,k;uint64_t key;}U;
static inline void mk(P*p,int m,int s,U*u){int f=m&127,t=m>>7&127,pr=m>>14;u->key=p->key;u->cap=0;u->k=p->k;if(f>=81){int y=f-80;p->key^=Z[y|s<<4][t];if(!s)p->key^=ZH[y][p->h[0][y]]^ZH[y][p->h[0][y]-1];p->h[s][y]--;p->b[t]=y|s<<4;u->mov=0;}
 else{int q=p->b[t],x=p->b[f],n=pr?x+8:x;u->cap=q;u->mov=x;p->key^=Z[x][f]^Z[n][t];if(q){p->key^=Z[q][t];int y=q&15;if(y>8)y-=8;if(!s)p->key^=ZH[y][p->h[0][y]]^ZH[y][p->h[0][y]+1];p->h[s][y]++;}p->b[f]=0;p->b[t]=n;if((x&15)==OU)p->k=t;}}
static inline void um(P*p,int m,int s,U*u){int f=m&127,t=m>>7&127;if(f>=81){p->h[s][f-80]++;p->b[t]=0;}else{p->b[f]=u->mov;p->b[t]=u->cap;if(u->cap){int y=u->cap&15;if(y>8)y-=8;p->h[s][y]--;}}p->k=u->k;p->key=u->key;}
static int must(int t,int to,int s){int rel=s?8-to/9:to/9;return ((t==FU||t==KY)&&rel==0)||(t==KE&&rel<=1);}
static int zone(int f,int t,int s){return s?(f/9>=6||t/9>=6):(f/9<=2||t/9<=2);}
static int addm(int*o,int n,int x,int f,int to,int s){int t=x&15;if(t<=7&&t!=KI&&zone(f,to,s)){o[n++]=f|to<<7|1<<14;if(!must(t,to,s))o[n++]=f|to<<7;}else o[n++]=f|to<<7;return n;}
static int movesFrom(const P*p,int f,int s,int*o,int n){int x=p->b[f],t=x&15,r=f/9,c=f%9;for(int d=0;d<8;d++){if(stepM[s][t]>>d&1){int nr=r+DR[d],nc=c+DC[d];if(in(nr,nc)){int q=p->b[nr*9+nc];if((!q||(q>>4)!=s)&&(q&15)!=OU)n=addm(o,n,x,f,nr*9+nc,s);}}if(slideM[s][t]>>d&1){int nr=r+DR[d],nc=c+DC[d];while(in(nr,nc)){int q=p->b[nr*9+nc];if(!q||(q>>4)!=s){if((q&15)!=OU)n=addm(o,n,x,f,nr*9+nc,s);}if(q)break;nr+=DR[d];nc+=DC[d];}}}
 if(t==KE){int nr=r+(s?2:-2);for(int e=-1;e<=1;e+=2){int nc=c+e;if(in(nr,nc)){int q=p->b[nr*9+nc];if((!q||(q>>4)!=s)&&(q&15)!=OU)n=addm(o,n,x,f,nr*9+nc,s);}}}return n;}
static int nifu(const P*p,int c,int s){for(int r=0;r<9;r++)if(p->b[r*9+c]==(FU|s<<4))return 1;return 0;}
static long nodes,limitN;
static int evade(P*p,int*o,int first);
// 王手になる手
static int checks(P*p,int*o){int a[600],n=0,m=0;for(int i=0;i<81;i++)if(p->b[i]&&!(p->b[i]>>4))n=movesFrom(p,i,0,a,n);U u;for(int i=0;i<n;i++){mk(p,a[i],0,&u);if(attacked(p,p->k,0))o[m++]=a[i];um(p,a[i],0,&u);}
 int k=p->k,r=k/9,c=k%9;for(int t=1;t<8;t++){if(!p->h[0][t])continue;if(t==KE){for(int e=-1;e<=1;e+=2)if(in(r+2,c+e)&&!p->b[(r+2)*9+c+e])o[m++]=(80+t)|((r+2)*9+c+e)<<7;continue;}
  for(int d=0;d<8;d++){int bit=1<<opp(d);int nr=r+DR[d],nc=c+DC[d];if(!in(nr,nc)||p->b[nr*9+nc])continue;if(slideM[0][t]&bit){while(in(nr,nc)&&!p->b[nr*9+nc]){if(!must(t,nr*9+nc,0))o[m++]=(80+t)|(nr*9+nc)<<7;nr+=DR[d];nc+=DC[d];}}
   else if(stepM[0][t]&bit){if(must(t,nr*9+nc,0))continue;if(t==FU&&nifu(p,nc,0))continue;o[m++]=(80+t)|(nr*9+nc)<<7;}}}
 // 打ち歩詰め
 int w=0;for(int i=0;i<m;i++){if((o[i]&127)==80+FU){mk(p,o[i],0,&u);int z[2];int e=evade(p,z,1);um(p,o[i],0,&u);if(!e)continue;}o[w++]=o[i];}return w;}
// 王手をかけられた玉方の手
static int evade(P*p,int*o,int first){int k=p->k,r=k/9,c=k%9,n=0;U u;
 for(int d=0;d<8;d++){int nr=r+DR[d],nc=c+DC[d];if(!in(nr,nc))continue;int t=nr*9+nc,q=p->b[t];if(q&&(q>>4)==1)continue;int m=k|t<<7;mk(p,m,1,&u);if(!attacked(p,t,0)){o[n++]=m;if(first){um(p,m,1,&u);return n;}}um(p,m,1,&u);}
 // 王手している駒
 int ck[4],nc_=0,line[8],nl=0;for(int d=0;d<8;d++){int nr=r+DR[d],nc=c+DC[d],s=1;int tmp[8],q=0;while(in(nr,nc)){int x=p->b[nr*9+nc];if(x){if(!(x>>4)){int bit=1<<opp(d),t=x&15;if((slideM[0][t]&bit)||(s==1&&(stepM[0][t]&bit))){ck[nc_++]=nr*9+nc;if(nc_==1){nl=q;memcpy(line,tmp,sizeof tmp);}}}break;}tmp[q++]=nr*9+nc;nr+=DR[d];nc+=DC[d];s++;}}
 if(r+2<9){if(c>0&&p->b[(r+2)*9+c-1]==KE)ck[nc_++]=(r+2)*9+c-1;if(c<8&&p->b[(r+2)*9+c+1]==KE)ck[nc_++]=(r+2)*9+c+1;}
 if(nc_!=1)return n;int tgt[9],nt=0;tgt[nt++]=ck[0];int slide=1;{int kk=ck[0];if(p->b[kk]==KE&&abs(kk/9-r)==2)slide=0;}if(slide)for(int i=0;i<nl;i++)tgt[nt++]=line[i];
 uint8_t is[81]={0};for(int i=0;i<nt;i++)is[tgt[i]]=1;
 int a[600],m=0;for(int i=0;i<81;i++)if(p->b[i]&&(p->b[i]>>4)&&i!=k)m=movesFrom(p,i,1,a,m);
 for(int i=0;i<m;i++){if(!is[a[i]>>7&127])continue;mk(p,a[i],1,&u);int bad=attacked(p,p->k,0);um(p,a[i],1,&u);if(!bad){o[n++]=a[i];if(first)return n;}}
 for(int i=1;i<nt;i++)for(int t=1;t<8;t++){if(p->h[1][t]<=0||must(t,tgt[i],1))continue;if(t==FU&&nifu(p,tgt[i]%9,1))continue;
   if(t==FU&&tgt[i]/9<8&&0)continue;o[n++]=(80+t)|tgt[i]<<7;if(first)return n;}
 return n;}
// 置換表
#define TS (1<<20)
typedef struct{uint64_t k;int8_t yes,no;}TT;static TT*tt;
static int att(P*p,int d);
static int def(P*p,int d){int o[600];int n=evade(p,o,d==0);if(!n)return 1;if(d==0)return 0;U u;for(int i=0;i<n;i++){mk(p,o[i],1,&u);int w=att(p,d-1);um(p,o[i],1,&u);if(!w)return 0;}return 1;}
// d手以内(奇数)で詰むか
static int att(P*p,int d){if(d<=0)return 0;if(++nodes>limitN)return 0;uint64_t k=p->key;TT*e=&tt[k&(TS-1)];if(e->k==k){if(e->yes&&e->yes<=d)return 1;if(e->no>=d)return 0;}
 int lo=1;if(e->k==k&&e->no)lo=e->no+2;int o[600],n=checks(p,o);U u;int res=0;
 for(int x=lo;x<=d&&!res;x+=2){for(int i=0;i<n;i++){mk(p,o[i],0,&u);int w=def(p,x-1);um(p,o[i],0,&u);if(nodes>limitN)return 0;if(w){res=x;break;}}}
 e=&tt[k&(TS-1)];if(e->k!=k){e->k=k;e->yes=e->no=0;}if(res)e->yes=res;if(!res)e->no=d;else if(res>1&&res-2>e->no)e->no=res-2;return res>0;}
static int lenOf(P*p,int max,long lim){nodes=0;limitN=lim;for(int d=1;d<=max;d+=2){if(att(p,d))return d;if(nodes>limitN)return -1;}return 0;}
typedef struct{int main[32];int n;int sac;int alt;int left;int hard;int fin;int quietProm;int drops;}INFO;
// 正解が1つか。最も長く逃げる手順すべてで調べる
static int unique(P*p,int r,int extra,INFO*I,int ply,int onmain){int o[600],n=checks(p,o);U u;int ok[8],k=0;int nc=0,seen[600];
 for(int i=0;i<n;i++){int id=o[i]&16383,dup=0;for(int j=0;j<nc;j++)if(seen[j]==id)dup=1;if(!dup)seen[nc++]=id;}
 for(int i=0;i<n;i++){mk(p,o[i],0,&u);int w=def(p,r-1);if(!w&&extra&&r>1)w=def(p,r+extra-1);else if(!w&&extra)w=def(p,extra);um(p,o[i],0,&u);if(nodes>limitN)return 0;if(w){int same=k&&((ok[0]&16383)==(o[i]&16383));if(k&&!same)return 0;if(k<8)ok[k++]=o[i];}}
 if(!k)return 0;int m=ok[0];if(onmain){I->main[ply]=m;I->n=ply+1;I->alt+=nc;if((m&127)>=81)I->drops++;}
 // 成と不成の両方で詰むときは、どちらも正解(成るほうを見本にする)
 mk(p,m,0,&u);int res=1;if(r==1){if(onmain){int l=0;for(int t=1;t<8;t++)l+=p->h[0][t];I->left=l;I->fin=p->b[m>>7&127]&15;}}
 else{int e[600],q=evade(p,e,0);int best=-1,bs=-1;U v;int longest[600],nl=0;for(int i=0;i<q;i++){mk(p,e[i],1,&v);int s=att(p,r-3);um(p,e[i],1,&v);if(nodes>limitN){res=0;break;}if(!s)longest[nl++]=e[i];}
  if(res){for(int i=0;i<nl;i++){int f=longest[i]&127,t=longest[i]>>7&127;int sc=(t==(m>>7&127)?4:0)+(f==p->k?2:0)+(f<81?1:0);if(sc>bs){bs=sc;best=i;}}
   if(best<0)res=0;for(int i=0;res&&i<nl;i++){mk(p,longest[i],1,&v);int om=onmain&&i==best;if(om){I->main[ply+1]=longest[i];I->n=ply+2;if((longest[i]>>7&127)==(m>>7&127)&&!u.cap)I->sac++;}res=unique(p,r-2,0,I,ply+2,om);um(p,longest[i],1,&v);}}}
 um(p,m,0,&u);return res;}
static int sane(P*p){int n[9]={0};for(int c=0;c<9;c++)for(int s=0;s<2;s++){int f=0;for(int r=0;r<9;r++)if(p->b[r*9+c]==(FU|s<<4))f++;if(f>1)return 0;}for(int i=0;i<81;i++)if(p->b[i]){int t=p->b[i]&15,s=p->b[i]>>4;if(t<8&&must(t,i,s))return 0;if(t>8)t-=8;n[t]++;}for(int t=1;t<8;t++)if(n[t]+p->h[0][t]>TOTAL[t]||p->h[0][t]<0)return 0;rekey(p);if(p->k<0||n[8]!=1)return 0;fillhand(p);return !attacked(p,p->k,0);}
static int fixedSq[81];static int castle=-1;
static int check(P*p,int N,INFO*I){if(!sane(p))return 0;long lim=N<=3?60000:N<=5?300000:N<=7?1500000:8000000;int l=lenOf(p,N,lim);if(l!=N)return 0;memset(I,0,sizeof*I);limitN=lim*4;if(!unique(p,N,N==1?0:2,I,0,1))return 0;if(I->left)return 0;return 1;}
static int reduce(P*p,int N,INFO*I){for(int again=1;again;){again=0;for(int i=0;i<81;i++){if(!p->b[i]||(p->b[i]&15)==OU||fixedSq[i])continue;P q=*p;q.b[i]=0;INFO J;if(check(&q,N,&J)){*p=q;*I=J;again=1;}}}return 1;}
static int rndPiece(int s){static const int A[]={FU,KY,KE,GI,KI,KA,HI,TO,TO,NG,NK,UM,RY,GI,KE,KI,UM,RY,FU};static const int D[]={FU,FU,FU,KY,KE,GI,KI,GI,KI,KY,KE,KA,HI,UM,TO};return s?D[R(15)]:A[R(19)];}
static int near(P*p,int rad){int k=p->k,r=k/9+R(rad*2+1)-rad+(R(3)==0),c=k%9+R(rad*2+1)-rad;return in(r,c)?r*9+c:-1;}
static void mutate(P*p){rekey(p);switch(R(9)){case 0:case 1:case 2:{int s=R(2),q=near(p,s?2:3);if(q>=0&&!p->b[q])p->b[q]=rndPiece(s)|s<<4;break;}case 3:{int q=near(p,3);if(q>=0&&p->b[q]&&!fixedSq[q]&&(p->b[q]&15)!=OU)p->b[q]=0;break;}case 4:case 5:{int q=near(p,3),t=near(p,3);if(q>=0&&t>=0&&p->b[q]&&!p->b[t]&&!fixedSq[q]&&(p->b[q]&15)!=OU){p->b[t]=p->b[q];p->b[q]=0;}break;}case 6:{int t=1+R(7);if(p->h[0][t])p->h[0][t]--;else p->h[0][t]++;break;}case 7:{int t=1+R(7);p->h[0][t]++;break;}case 8:{if(castle>=0)break;int d=R(8),nr=p->k/9+DR[d],nc=p->k%9+DC[d];if(in(nr,nc)&&!p->b[nr*9+nc]){p->b[nr*9+nc]=OU|16;p->b[p->k]=0;}break;}}}
static const char*L=" PLNSGBRK";
static void sfen(P*p,char*o){for(int r=0;r<9;r++){int e=0;for(int c=0;c<9;c++){int x=p->b[r*9+c];if(!x){e++;continue;}if(e){*o++='0'+e;e=0;}int t=x&15;if(t>8){*o++='+';t-=8;}*o++=(x>>4)?L[t]+32:L[t];}if(e)*o++='0'+e;if(r<8)*o++='/';}*o++=' ';*o++='b';*o++=' ';int any=0;for(int t=7;t>0;t--)if(p->h[0][t]){any=1;if(p->h[0][t]>1)o+=sprintf(o,"%d",p->h[0][t]);*o++=L[t];}if(!any)*o++='-';*o=0;}
static int parse(const char*s,P*p){memset(p,0,sizeof*p);int i=0,pr=0;for(;*s&&*s!=' ';s++){if(*s=='/')continue;if(*s=='+'){pr=8;continue;}if(*s>='1'&&*s<='9'){i+=*s-'0';continue;}int lo=*s>='a',c=lo?*s-32:*s;int t=strchr(L+1,c)-L;p->b[i++]=(t+pr)|lo<<4;pr=0;}s+=3;int n=0;for(;*s&&*s!=' '&&*s!='\t'&&*s!='\n';s++){if(*s=='-')break;if(*s>='0'&&*s<='9'){n=n*10+*s-'0';continue;}const char*q=strchr(L+1,*s);if(!q)break;p->h[0][q-L]+=n?n:1;n=0;}rekey(p);return i==81;}
// 囲い(後手の形)
static const int CP[10][5][2]={ // 種類, 先手の筋段
 {{OU,78},{GI,79},{KI,69},{KI,58}},{{OU,28},{GI,38},{KI,49},{KI,58}},{{OU,88},{GI,78},{KI,69},{KI,58}},{{OU,28},{GI,38},{KI,49},{KI,47}},{{OU,69},{GI,67},{GI,57},{KI,78},{KI,58}},{{OU,38},{GI,28},{KI,48},{KI,58}},{{OU,28},{GI,27},{KI,38},{KI,47}},{{OU,19},{KY,18},{GI,28},{KI,39}},{{OU,99},{KY,98},{GI,88},{KI,79}},{{OU,88},{GI,77},{KI,78},{KI,67}}};
static void base(P*p){memset(p,0,sizeof*p);if(castle>=0){for(int i=0;i<5;i++){int t=CP[castle][i][0],s=CP[castle][i][1];if(!t)break;int q=(s%10-1)*9+(9-s/10);q=80-q;p->b[q]=t|16;fixedSq[q]=1;}
  // 囲いの近くの、ふつうにある歩・桂・香
 }else{p->b[R(3)*9+4+R(5)]=OU|16;}rekey(p);}
int main(int c,char**v){rs^=(uint64_t)atoi(v[1])*0x9E3779B97F4A7C15ULL;for(int i=0;i<20;i++)rn();init();tt=calloc(TS,sizeof(TT));int N=atoi(v[2]);double sec=atof(v[3]);FILE*out=fopen(v[4],"a");static P pool[4000];int np=0;if(c>6)castle=atoi(v[6]);P b0;base(&b0);
 if(c>5&&v[5][0]!='-'){FILE*f=fopen(v[5],"r");char ln[600];while(f&&fgets(ln,600,f)&&np<3000)if(parse(ln,&pool[np]))np++;if(f)fclose(f);}
 int seeds=np;clock_t t0=clock();long tries=0,found=0;static uint64_t seen[1<<16];int target=N;
 // 種がなければ、短い手数から育てる
 while((double)(clock()-t0)/CLOCKS_PER_SEC<sec){tries++;P p;if(np&&R(8)){p=pool[R(np)];}else{base(&p);int n=3+R(9);for(int i=0;i<n;i++)mutate(&p);p.h[0][3+R(5)]++;}
  int m=1+R(4);for(int i=0;i<m;i++)mutate(&p);if(!sane(&p))continue;int bn=0,hn=0;for(int i=0;i<81;i++)bn+=p.b[i]!=0;for(int t=1;t<8;t++)hn+=p.h[0][t];if(bn>(castle>=0?15:13)||hn>4||hn<0)continue;
  long lim=N<=3?20000:N<=5?100000:N<=7?600000:3000000;int l=lenOf(&p,N,lim);if(l<=0)continue;
  INFO I;if(l<N){if(l>=N-4&&np<4000&&R(l==N-2?2:6)==0){P q=p;if(check(&q,l,&I))pool[np<3999?np++:seeds+R(np-seeds)]=q;}continue;}
  if(!check(&p,N,&I))continue;reduce(&p,N,&I);if(N==1){int bn=0;for(int i=0;i<81;i++)bn+=p.b[i]!=0;int m0=I.main[0],f0=m0&127,ty=f0>=81?f0-80:16+(p.b[f0]&15)+((m0>>14)?16:0);static int cls[64][16];int b=bn>15?15:bn;if(bn<(castle>=0?6:3)||I.alt<2||I.alt>18||cls[ty][b]>=(ty<8?150:500))continue;cls[ty][b]++;}uint64_t h=p.key;if(seen[h&65535]==h)continue;seen[h&65535]=h;found++;pool[np<3999?np++:seeds+R(np-seeds)]=p;
  char s[300];sfen(&p,s);fprintf(out,"%s\t%d\t%d\t%d\t%d\t%d\t",s,N,I.sac,I.alt,I.fin,I.drops);for(int i=0;i<I.n;i++)fprintf(out,"%d%s",I.main[i],i<I.n-1?",":"");fprintf(out,"\n");fflush(out);}
 fprintf(stderr,"N=%d castle=%d tries=%ld found=%ld pool=%d\n",N,castle,tries,found,np);return 0;}
