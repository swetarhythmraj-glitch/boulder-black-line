// Tracking shot of the Escalade: a small WebGL scene made from the site's own photos.
// DriveScene(canvas) -> {set({p, pitch}), play(on), still(), ok}
window.DriveScene=(canvas,onReady)=>{
const gl=canvas.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl)return null;
const FS=`precision highp float;
uniform vec2 res;uniform float t,p,d,cw,gy,cx,pitch,secs,spin,mv,px,m,a0,r0;
uniform sampler2D car,vista,far,near,sage,sky2,block,tents,planes,rocks,brush;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec4 strip(sampler2D s,vec2 uv,float b){vec4 c=vec4(0.);float j=h2(gl_FragCoord.xy)-.5;for(int i=0;i<11;i++){vec4 q=texture2D(s,vec2(uv.x+(float(i)-5.+j)*b/10.,uv.y));c+=vec4(q.rgb*q.a,q.a);}return c/11.;}
vec4 carTex(vec2 u){
 if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);
 vec4 c=texture2D(car,u,-.6);vec2 q=u*vec2(1100.,387.);
 vec2 a=vec2(240.1,294.5),b=vec2(888.2,294.5);vec2 w=distance(q,a)<distance(q,b)?a:b;vec2 d=q-w;float r=length(d);
 if(r<64.){vec3 s=vec3(0.);float al=atan(d.y,d.x);for(int i=0;i<12;i++){float g=al-spin+float(i)*mv*.075;s+=texture2D(car,(w+r*vec2(cos(g),sin(g)))/vec2(1100.,387.)).rgb;}
  c.rgb=mix(s/12.,c.rgb,smoothstep(61.,64.,r));}
 return c;}
void main(){
 vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/px;vec2 R=res/px;
 float dusk=d;
 // camera follows the grade, the far range stays almost level
 vec2 o=vec2(cx,gy);float s=sin(pitch),k0=cos(pitch);vec2 g=f-o;g=vec2(g.x*k0+g.y*s,-g.x*s+g.y*k0)+o;
 float yh=gy-.205*cw;
 vec3 haze=mix(vec3(.74,.70,.66),vec3(.50,.36,.38),dusk);
 vec3 lit=mix(vec3(1.32,1.15,.90),vec3(.62,.56,.70),dusk);
 float k=(g.y-yh)/(gy-yh);
 float wx=(g.x-cx)/max(k,.05)+t;
 vec3 col=vec3(0.);
 if(m<.996){
 if(max(a0,r0)<.996){
 // --- mountains and sky
 float vh=max(yh+.03*cw,R.x*.36),vw=vh*2048./683.;if(vw<R.x*1.25){vw=R.x*1.25;vh=vw*683./2048.;}
 vec2 vu=vec2((f.x+(vw-R.x)*(.08+.8*p))/vw,1.-(yh+.03*cw-f.y-(f.x-cx)*sin(pitch)*.25)/vh);
 col=texture2D(vista,clamp(vu,.001,.999)).rgb;
 float hy=clamp((yh-f.y)/max(yh,1.),0.,1.);
 col=pow(col,vec3(1.25));
 vec3 day=col*mix(vec3(1.34,1.17,.96),vec3(.38,.50,.64),smoothstep(.25,.95,hy));
 float lum=dot(col,vec3(.3,.59,.11));
 float sky=smoothstep(.40,.62,lum)*smoothstep(.40,.58,hy);
 vec3 eve=mix(vec3(lum),col,.42)*mix(vec3(.62,.55,.70),vec3(.40,.44,.72),hy);
 vec3 glow=mix(vec3(.98,.50,.36),vec3(.13,.17,.34),smoothstep(.46,.92,hy));
 eve=mix(eve,glow*(.70+.42*lum),sky*.88);
 col=mix(day,eve,dusk);
 col=mix(col,haze*mix(.95,.62,dusk),.42*exp(-hy*7.));
 // --- far tree line
 float fh=.27*cw,fy=yh+.045*cw;vec2 fu=vec2((g.x-cx)/(fh*8.)+t*.17/(fh*8.),1.-(fy-g.y)/fh);
 if(fu.y>0.&&fu.y<1.){vec4 q=strip(far,fu,.004*mv*.4);col=col*(1.-q.a)+mix(q.rgb*lit*1.15,haze*q.a*.8,.34);}
 }
 // --- Red Rocks: the two great slabs and the seats between them
 if(r0>.004){
  float bl=yh+.01*cw,w4=max(bl/.735/.86*3.,R.x*(R.x<900.?1.30:1.02)),h4=w4/3.*.86;
  vec2 u4=vec2((f.x+(w4-R.x)*(.5+.22*sin(secs*.09)))/w4,.735+(f.y-bl)/h4);
  vec3 c4=pow(texture2D(rocks,clamp(u4,.002,.998)).rgb,vec3(1.02))*vec3(1.08,1.02,.98);
  col=mix(col,c4,r0);}
 // --- Denver airport: the tents, prairie, and airliners on the apron
 if(a0>.004){
  float bl=yh-.135*cw,h3=max(bl/.703,R.x*(R.x<900.?1.9:1.12)/3.),w3=h3*3.;
  vec2 u3=vec2((f.x+(w3-R.x)*(R.x<900.?.50+.10*sin(secs*.07):.72+.16*sin(secs*.05)))/w3,.703+(f.y-bl)/h3);
  vec3 c3=pow(texture2D(tents,clamp(u3,.002,.998)).rgb,vec3(1.10))*vec3(1.02,.97,.96);
  c3=mix(c3,vec3(.86,.55,.32),.16*exp(-abs(bl-f.y)/(.10*cw)));
  float ph=.31*cw,pb=yh+.035*cw;vec2 pu=vec2(((g.x-cx)+t*.16)/(ph*7.27),1.-(pb-g.y)/ph);
  if(pu.y>0.&&pu.y<1.){vec4 q=strip(planes,pu,.0016*mv);c3=c3*(1.-q.a)+pow(q.rgb,vec3(1.15))*vec3(.98,.84,.70);}
  col=mix(col,c3,a0);}
 // --- verge, ground plane
 if(k>.2){
  vec3 v=vec3(0.);float z=fract(1.9/k);float bl=.10*mv;
  for(int i=0;i<8;i++)v+=texture2D(sage,vec2(wx/(cw*1.5)+(float(i)/7.-.5)*bl,clamp(1.-(k-.2)/.38,0.,1.)*-1.+1.)).rgb;v/=8.;
  v=pow(v,vec3(1.3))*lit*.92*mix(vec3(1.),vec3(1.22,.94,.62),a0)*mix(vec3(1.),vec3(1.24,.88,.60),r0);col=mix(v,haze*mix(.9,.55,dusk),.30*smoothstep(.62,.2,k));}
 // --- near trees
 float nh=.80*cw,ny=yh+.45*(gy-yh);vec2 nu=vec2(((g.x-cx)+t*.52)/(nh*4.),1.-(ny-g.y)/nh);
 if(max(a0,r0)<.996&&nu.y>0.&&nu.y<1.){vec4 q=strip(near,nu,.0085*mv)*(1.-a0)*(1.-r0);col=col*(1.-q.a)+mix(q.rgb*lit*1.05,haze*q.a*.5,.10);}
 // --- grass where the near trees meet the verge
 if(max(a0,r0)<.996){float wg=(g.x-cx)+t*.52,gt=ny-(.016+.026*ns(vec2(wg/(cw*.035),2.))+.012*ns(vec2(wg/(cw*.010),7.)))*cw;
  float ga=smoothstep(0.,.014*cw,g.y-gt)*smoothstep(ny+.045*cw,ny+.008*cw,g.y)*(1.-a0)*(1.-r0);
  if(ga>0.){vec3 gc=vec3(0.);for(int i=0;i<6;i++)gc+=texture2D(sage,vec2(wg/(cw*.9)+(float(i)/5.-.5)*.05*mv,.50+(g.y-ny)/(.23*cw))).rgb;col=mix(col,pow(gc/6.,vec3(1.3))*lit*.70,ga);}}
 if(r0>.004){float bh4=.30*cw;vec2 b4=vec2(((g.x-cx)+t*.52)/(bh4*5.85),1.-(ny+.03*cw-g.y)/bh4);
  if(b4.y>0.&&b4.y<1.){vec4 q=strip(brush,b4,.0075*mv)*r0;col=col*(1.-q.a)+q.rgb*vec3(.88,.80,.74);}}
 // --- guardrail, at the airport only: Red Rocks and the mountains have an open road edge
 if(a0>.004){
 float rk=.545,ry=yh+rk*(gy-yh),rx=(g.x-cx)/rk+t,rh=.148*cw*rk;float rv=(ry-g.y)/rh;
 float post=smoothstep(.10+.10*mv,.02,abs(fract(rx/(cw*.36))-.5))*mix(1.,.45,mv);
 if(rv>0.&&rv<.62)col=mix(col,vec3(.16,.15,.14)*lit,post*.9*a0);
 float rb=smoothstep(.40,.43,rv)*smoothstep(1.,.97,rv);
 if(rb>0.){float w=(rv-.42)/.56;float sh=.40+.32*cos(w*12.566)+.22*w;vec3 st=vec3(.60,.62,.64)*lit*sh*(.9+.2*ns(vec2(rx*.004,3.)));st+=vec3(1.,.62,.38)*smoothstep(.9,1.,w)*.25*(1.-dusk*.4);col=mix(col,st,rb*a0);}}
 }
 // --- downtown: the skyline, then the block across the street
 float bh=1.02*cw,by=yh+.575*(gy-yh);vec2 bu=vec2((g.x-cx+t*.44)/(bh*4.),1.-(by-g.y)/bh);
 if(m>.004){
  float ch2=max(yh/.70,R.x*1.12/3.),cw2=ch2*3.;
  vec2 cu2=vec2((f.x+(cw2-R.x)*(.30+.22*sin(secs*.045)))/cw2,.752-(yh-f.y)/ch2);
  vec3 c2=texture2D(sky2,clamp(cu2,.002,.998)).rgb;c2=pow(c2,vec3(1.08));
  c2=mix(c2,vec3(.30,.20,.24),.22*exp(-abs(yh-f.y)/(.12*cw)));
  if(bu.y<1.){vec4 q=strip(block,vec2(bu.x,max(bu.y,.002)),.0075*mv);q.a*=step(0.,bu.y);q.rgb*=step(0.,bu.y);
   float glow=smoothstep(.45,.95,max(q.r-q.b,0.)*1.7);
   vec3 w=mix(vec3(dot(q.rgb,vec3(.3,.59,.11))),q.rgb,.80);c2=c2*(1.-q.a)+pow(w,vec3(1.12))*vec3(.74,.70,.82)*(1.+.62*glow);}
  col=mix(col,c2,m);}
 // --- road
 float rd=smoothstep(.560,.568,k);
 if(rd>0.){
  float n=ns(vec2(wx*mix(.35,.018,mv),k*70.))*.5+ns(vec2(wx*mix(.9,.05,mv),k*190.))*.5;
  vec3 a=vec3(.235,.235,.245)*(.80+.40*n)*lit;
  a*=mix(1.,.62,smoothstep(1.2,3.,k));
  a+=mix(vec3(.16,.12,.08),vec3(.17,.08,.07),dusk)*smoothstep(1.5,.75,k)*.55;
  // far edge line, double yellow centre line, then our own white edge line on the near side
  float wear=.8+.25*n;
  float fe=smoothstep(.580,.584,k)*smoothstep(.598,.594,k);a=mix(a,vec3(.80,.79,.75)*lit*wear,fe*.7);
  float y1=smoothstep(.742,.746,k)*smoothstep(.762,.758,k)+smoothstep(.776,.780,k)*smoothstep(.797,.793,k);a=mix(a,vec3(.86,.62,.16)*lit*wear,y1*.9);
  float ne=smoothstep(1.125,1.132,k)*smoothstep(1.175,1.168,k);a=mix(a,vec3(.84,.83,.79)*lit*wear,ne*.88);
  float gr=smoothstep(1.42,1.62,k+.10*(ns(vec2(wx*.02,k*9.))-.5))*(1.-m);vec3 gv=texture2D(sage,vec2(wx/(cw*1.1),.72+.2*fract(k))).rgb*lit*.42;vec3 gb=vec3(0.);for(int i=0;i<6;i++)gb+=texture2D(sage,vec2(wx/(cw*1.1)+(float(i)/5.-.5)*.13*mv,clamp((k-1.4)*.8,0.,1.))).rgb;a=mix(a,mix(gv,gb/6.*lit*.55,.9),gr*.85);
  if(m>.004){ // shop windows and street lamps on damp asphalt
   float rv2=clamp(.93-(k-.565)*.30,.30,.93);vec3 w=vec3(0.);for(int i=0;i<5;i++)w+=texture2D(block,vec2(bu.x+(float(i)-2.+(n-.5)*2.)*.006,rv2-(n-.5)*.10),4.).rgb;w/=5.;
   a+=m*max(w-.10,0.)*vec3(1.15,.80,.50)*(.62*exp(-(k-.565)*1.5))*(.55+.9*n);}
  col=mix(col,a,rd);}
 // --- car: contact shadow, wet-dark reflection, body, lamps
 float ch=cw*387./1100.;
 vec2 b=g-vec2(0.,sin(secs*7.3)*.0011*cw*mv+sin(secs*3.1+1.)*.0009*cw*mv);
 vec2 cu=vec2((b.x-cx)/cw+.5,(b.y-gy)/ch+.968);
 float sx=(g.x-cx)/(cw*.49);float sy=(g.y-gy+.006*cw)/(.026*cw);
 float shd=exp(-pow(abs(sx),6.)*1.1)*exp(-sy*sy*.55);col*=1.-.86*shd;
 float tyre=exp(-pow((abs(g.x-cx-.0129*cw)-.2946*cw)/(.060*cw),2.))*exp(-pow((g.y-gy)/(.013*cw),2.));col*=1.-.88*tyre;
 if(cu.y>.968){vec2 ru=vec2(cu.x+(ns(vec2(wx*.05,k*60.))-.5)*.012,.968-(cu.y-.968)*1.15);vec4 r=carTex(ru);col=mix(col,r.rgb*lit*.8,r.a*.16*smoothstep(.45,.968,ru.y));}
 float ha=mix(.35,1.,dusk);
 float nose=(g.x-cx)/cw-.45;
 float pool=smoothstep(-.02,.34,nose)*exp(-nose*1.1)*1.5*exp(-pow((k-1.0)/(.18+nose*.35),2.));col+=vec3(1.,.93,.80)*pool*.42*ha*rd*(.7+.5*ns(vec2(wx*.03,k*90.)));
 vec4 c=carTex(cu);
 if(c.a>0.){
  vec3 cc=pow(c.rgb,vec3(1.08));
  float dap=mix(1.,.72+.5*ns(vec2((g.x+t*.55)/(cw*.33),1.)),.8*(1.-dusk*.6));
  vec3 cl=mix(vec3(1.15,1.03,.90),vec3(.80,.78,.86),dusk)*dap*(1.+.22*m);
  vec3 sheen=mix(vec3(.10,.08,.06),vec3(.13,.07,.08),dusk)*smoothstep(.62,.10,cu.y)*(.5+.8*ns(vec2((g.x+t*.55)/(cw*.2),cu.y*5.)));
  cc=cc*cl+sheen*(.35+cc);
  // street lamps passing along the paint, below the glass
  if(m>.004){float sw=pow(max(0.,sin((g.x-cx+t*.44)/(cw*1.02)*3.1416)),26.);cc+=m*vec3(1.,.70,.40)*sw*.16*smoothstep(.36,.42,cu.y)*smoothstep(.80,.50,cu.y);}
  // tail and head lamps
  float tl=smoothstep(.050,.036,abs(cu.x-.062))*smoothstep(.22,.17,abs(cu.y-.30))*smoothstep(.04,.22,cc.r-cc.g);cc+=vec3(1.1,.05,.03)*tl*ha;
  float hl=exp(-pow((cu.x-.924)/.007,2.)-pow((cu.y-.57)/.12,2.))+exp(-pow((cu.x-.906)/.014,2.)-pow((cu.y-.425)/.016,2.));cc+=vec3(1.,.95,.86)*hl*.75*ha;
  col=mix(col,cc,c.a);}
 vec2 hp=(g-vec2(cx+.428*cw,gy-ch*.46))/cw;float gd=length(hp*vec2(1.,1.25));
 col+=vec3(1.,.90,.74)*ha*(.011/(gd*gd*22.+.022)*.30+.05*exp(-gd*7.));
 float beam=smoothstep(0.,.04,hp.x)*exp(-hp.x*2.6)*exp(-pow((hp.y-hp.x*.10)/(.022+hp.x*.17),2.));col+=vec3(1.,.90,.74)*beam*.20*dusk;
 vec2 tp=(g-vec2(cx-.448*cw,gy-ch*.62))/cw;col+=vec3(1.,.07,.04)*ha*.10*exp(-length(tp*vec2(1.,.6))*17.);
 // --- lens: vignette, grain, fade to the black line
 vec2 vg=f/R-.5;col*=1.-dot(vg,vg)*.55;
 col*=mix(.80,1.,smoothstep(0.,.35,f.y/R.y));
 col*=1.-.42*smoothstep(1.1,0.,f.x/R.x)*smoothstep(gy-.22*cw,gy-.55*cw,f.y);
 col*=mix(1.16,1.,dusk);
 col=col*(1.+.18*(col-.5));
 col+=(h2(f+fract(secs)*91.)-.5)*.028;
 col=mix(col,vec3(.047,.047,.051),smoothstep(gy+.10*cw,gy+.27*cw,f.y));
 gl_FragColor=vec4(col,1.);}`;
const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn('drive scene',gl.getShaderInfoLog(s));return null}return s};
const vs=sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'),fs=sh(gl.FRAGMENT_SHADER,FS);if(!vs||!fs)return null;
const pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.linkProgram(pr);gl.useProgram(pr);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const U={};for(const n of['res','t','p','d','cw','gy','cx','pitch','secs','spin','mv','px','m','a0','r0','car','vista','far','near','sage','sky2','block','tents','planes','rocks','brush'])U[n]=gl.getUniformLocation(pr,n);
const S={p:0,d:0,pitch:0,m:0,a0:1,r0:0},G={cw:600,gy:500,cx:700};let dist=0,secs=0,mv=0,spin=0,raf=0,last=0,on=false,ready=false,q=1,slow=0,W=1,H=1;
const load=(name,unit,src,rep)=>new Promise((ok,no)=>{const im=new Image;im.onload=()=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
 const pot=v=>(v&(v-1))===0,mip=pot(im.width)&&pot(im.height);if(mip)gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep&&mip?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(U[name],unit);ok()};im.onerror=no;im.fetchPriority='low';im.src=window.DRIVE_IMG?.[src]||src});
const size=()=>{const r=canvas.getBoundingClientRect();W=canvas.clientWidth;H=canvas.clientHeight;const d=Math.min(devicePixelRatio||1,W<700?2.:1.75)*q;canvas.width=Math.max(1,Math.round(W*d));canvas.height=Math.max(1,Math.round(H*d));
 G.cw=Math.min(W*(W<700?1:W<900?.72:.50),H*1.02);G.cx=W*.5;G.gy=H-Math.max(118,H*.20)-G.cw*.06};
const paint=()=>{if(!ready)return;gl.viewport(0,0,canvas.width,canvas.height);const px=canvas.width/W;
 gl.uniform2f(U.res,canvas.width,canvas.height);for(const[k,v]of Object.entries({t:dist,p:S.p,d:S.d,m:S.m,a0:S.a0,r0:S.r0,cw:G.cw,gy:G.gy,cx:G.cx,pitch:S.pitch,secs,spin,mv,px}))gl.uniform1f(U[k],v);gl.drawArrays(gl.TRIANGLES,0,3)};
const loop=n=>{raf=0;const raw=last?n-last:16,dt=Math.min(.05,raw/1000);last=n;mv+=((on?1:0)-mv)*Math.min(1,dt*1.6);const v=G.cw*1.55*mv;dist+=v*dt;spin+=v*dt/(G.cw*.0730);secs+=dt;
 if(raw<200){slow=slow*.95+raw*.05;if(slow>27&&q>.62){q=Math.max(.62,q-.17);slow=16;size()}}
 paint();if(on||mv>.01)raf=requestAnimationFrame(loop);else last=0};
gl.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();on=false;ready=false;canvas.style.visibility='hidden'});
// The pictures are heavy, so they wait until the page itself has loaded
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.body.append(s)});
const after=new Promise(ok=>{const go=()=>setTimeout(ok,150);document.readyState==='complete'?go():addEventListener('load',go,{once:true})});
const main=after.then(()=>script('drive-start.js')).then(()=>Promise.all([load('car',0,'drive-car.webp'),load('sage',4,'drive-sage.jpg',1),load('tents',7,'drive-airport.jpg'),load('planes',8,'drive-planes.webp',1)])).then(()=>{ready=true;size();paint();onReady&&onReady()}).catch(()=>{});
// The city, Red Rocks and the mountains, fetched once the airport is playing
const rest=()=>main.then(()=>ready&&script('drive-rest.js')).then(()=>Promise.all([ready?0:Promise.reject(),load('vista',1,'drive-vista.jpg'),load('far',2,'drive-trees-far.webp',1),load('near',3,'drive-trees-near.webp',1),load('sky2',5,'drive-skyline.jpg'),load('block',6,'drive-block.webp',1),load('rocks',9,'drive-redrocks.jpg'),load('brush',10,'drive-brush.webp',1)]));
return{rest,set:o=>{Object.assign(S,o);if(!raf)paint()},play:b=>{on=b;if((b||mv>.01)&&!raf){last=0;raf=requestAnimationFrame(loop)}},resize:()=>{size();paint()},
 still:(m,at=2.3)=>{mv=m;dist=G.cw*at;paint()},geo:G,stats:()=>({q,slow})}};
