/* Hra: fyzika auta ve 2D (x,y), táta jako loutka z obrázků, sbírání, nárazy, cíl, menu. */
{
const T=THREE,$=s=>document.querySelector(s),PI=Math.PI,G=12.5,TY=.62,ZA=.55;
const R=new T.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.localClippingEnabled=true;
const S=new T.Scene,cam=new T.PerspectiveCamera(30,1,.3,700),hem=new T.HemisphereLight,sun=new T.DirectionalLight;S.fog=new T.Fog('#fff',50,200);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-20,right:24,top:18,bottom:-16,near:1,far:60});sun.shadow.bias=-.0005;sun.shadow.normalBias=.035;S.add(hem,sun,sun.target);
postavSvet.pripravit();

/* --- obrázky (táta, pacienti) --- */
const TX={},tl=new T.TextureLoader,ceka=[];
for(const n of['smile','laugh','shock','scared','sweat','wink','thumb','wave','body','baba0','baba1','lyzar0','lyzar1','sumo0','sumo1','doktor','noviny','krava','surfar0','surfar1','kosmo0','kosmo1'])ceka.push(new Promise(ok=>{TX[n]=tl.load(n+'.webp',ok,undefined,ok);TX[n].encoding=T.sRGBEncoding;TX[n].anisotropy=8}));
const rovina=new T.Plane;
const kus=(n,h,asp,ox=0,oy=0,o={})=>{const g=new T.PlaneGeometry(h*asp,h);g.translate(ox,h/2-oy,0);const m=new T.Mesh(g,new T.MeshBasicMaterial({map:TX[n],transparent:true,alphaTest:.04,side:2,fog:false,toneMapped:false,clippingPlanes:o.rez?[rovina]:null}));m.renderOrder=o.ro||5;if(o.stin){m.castShadow=true;m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:TX[n],alphaTest:.5})}return m};
const obr=(m,n)=>{if(m.material.map!==TX[n]){m.material.map=TX[n];if(m.customDepthMaterial)m.customDepthMaterial.map=TX[n];m.userData.k=1}};
const mkHlava=(h,o)=>kus('smile',h,.7734,h*.06,0,o);
const tata=new T.Group,hlava=mkHlava(1,{rez:1,ro:6}),palec=kus('thumb',1.15,.4,0,.1,{rez:1,ro:7}),mava=kus('wave',1.15,.345,0,.1,{rez:1,ro:7}),nov=kus('noviny',.62,1.465,0,0,{rez:1,ro:7});tata.add(hlava,palec,mava,nov);
// letící táta s padákem
const let_=new T.Group,telo=kus('body',1.75,1.076,0,1.72,{stin:1}),lh=mkHlava(.95),lp=kus('thumb',.95,.4,0,.08);lh.position.set(0,-.12,.03);lp.position.set(.42,-.45,.05);let_.add(telo,lh,lp);S.add(let_);
const padak=new T.Group;let_.add(padak);for(let i=0;i<12;i++){const o=new T.Mesh(new T.SphereGeometry(1.6,4,8,i*PI/6,PI/6,0,PI*.42),new T.MeshLambertMaterial({color:barva(i%2?'#ffffff':'#e5383b'),side:2}));o.position.y=1.9;padak.add(o)}
{const p=[];for(let i=0;i<12;i++){const a=i*PI/6;p.push(new T.Vector3(0,-.25,0),new T.Vector3(Math.cos(a)*1.55,2.29,Math.sin(a)*1.55))}padak.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(p),new T.LineBasicMaterial({color:'#444'})))}
// doktor v cíli: krk v ~20 % výšky obrázku
const dok=new T.Group,dt=kus('doktor',2.15,.6846,0,0,{stin:1}),dh=mkHlava(.86);dh.position.set(.0,1.6,.03);dok.add(dt,dh);S.add(dok);dok.visible=false;
const PAC={surfar:[1.95,0.5227,0.6432],kosmo:[1.95,0.4977,0.6114],baba:[1.8,.4687,.638],lyzar:[1.8,.5456,.7056],sumo:[2.15,.6947,.7354]};let pac=null;

/* --- drobné věci --- */
const seno=(()=>{const s=new Sit;s.add(Gi(2),'#e6bd52',0,0,0,2.1,1.35,1.6,0,0,0,{dole:'#b88a30',sum:.05,var:.16});for(let i=0;i<150;i++){const a=rnd()*PI*2,b=rnd()*1.35;s.add(Gb(),vyber(['#f4d676','#c99a35','#e9c768']),Math.cos(a)*Math.sin(b)*2.1,Math.cos(b)*1.36,Math.sin(a)*Math.sin(b)*1.6,.035,.55,.035,rnd()*3,rnd()*3,rnd()*3)}return s.sit(new T.MeshLambertMaterial({vertexColors:true}))})();S.add(seno);seno.visible=false;
const bleskG=(()=>{const s=new T.Shape;[[.12,1],[-.5,.02],[-.06,.02],[-.22,-.95],[.52,.22],[.08,.22],[.38,1]].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});g.translate(0,0,-.08);g.scale(.5,.5,.5);return g})(),bleskM=new T.MeshStandardMaterial({color:barva('#ffc91f'),emissive:barva('#ff9d00'),emissiveIntensity:.55,metalness:.4,roughness:.25});
const zar=new T.SpriteMaterial({map:tex(64,64,g=>{const l=g.createRadialGradient(32,32,0,32,32,32);l.addColorStop(0,'rgba(255,225,110,.75)');l.addColorStop(1,'rgba(255,210,60,0)');g.fillStyle=l;g.fillRect(0,0,64,64)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
// částice: prach, střepy, konfety
const NC=170,cast=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),NC),CS=[];cast.frustumCulled=false;S.add(cast);for(let i=0;i<NC;i++){CS.push({z:0});cast.setColorAt(i,new T.Color(1,1,1))}let ci=0;
const castice=(x,y,z,vx,vy,vz,r,zi,b,g=0,ros=0)=>{const c=CS[ci];Object.assign(c,{x,y,Z:z,vx,vy,vz,r,z:zi,z0:zi,g,ros,a:Math.random()*6});cast.setColorAt(ci,barva(b));cast.instanceColor.needsUpdate=true;ci=(ci+1)%NC};
// počasí
const PO=260,poc=new T.Points(new T.BufferGeometry,new T.PointsMaterial({size:.14,transparent:true,opacity:.9,depthWrite:false}));{const p=[];for(let i=0;i<PO;i++)p.push(rr(-22,22),rr(-6,14),rr(-24,6));poc.geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));poc.frustumCulled=false;S.add(poc)}

/* --- provoz v protisměru --- */
const vozy=(mi)=>{const V=[],mt=new T.MeshLambertMaterial({vertexColors:true}),ko=(s,x,z,r)=>{s.add(Gv(16),'#191b1f',x,r,z,r,.24,r,PI/2);s.add(Gv(12),'#b9bfc6',x,r,z+.1,r*.55,.1,r*.55,PI/2)};
 const hatch=(b)=>{const s=new Sit;s.add(Gb(),b,0,.68,0,3.5,.62,1.55);s.add(Gb(),b,1.35,.6,0,1.1,.42,1.5);s.add(Gb(),b,-.25,1.2,0,2.1,.55,1.38);s.add(Gb(),'#263340',-.25,1.22,.0,1.9,.42,1.42);s.add(Gb(),b,-.2,1.22,0,.09,.5,1.45);s.add(Gb(),'#263340',.72,1.17,0,.42,.44,1.3,0,0,.6);s.add(Gb(),b,-.25,1.5,0,1.9,.07,1.36);s.add(Gb(),'#d9dde1',1.78,.45,0,.12,.14,1.5);s.add(Gb(),'#d9dde1',-1.78,.45,0,.12,.14,1.5);for(const z of[-.55,.55]){s.add(Gi(1),'#fff6d0',1.86,.7,z,.13);s.add(Gb(),'#d8202a',-1.76,.78,z,.05,.18,.26)}for(const x of[-1.1,1.12])for(const z of[-.68,.68])ko(s,x,z,.31);return s},
 dod=(b)=>{const s=new Sit;s.add(Gb(),b,-.3,1.25,0,3.6,1.75,1.7);s.add(Gb(),b,1.75,.85,0,.9,.95,1.66);s.add(Gb(),'#263340',1.5,1.62,0,.5,.7,1.5,0,0,.5);s.add(Gb(),'#263340',.9,1.6,0,.75,.55,1.74);s.add(Gb(),'#ffffff',-.95,1.35,.86,1.7,.6,.02);for(const z of[-.55,.55])s.add(Gi(1),'#fff6d0',2.2,.8,z,.14);for(const x of[-1.35,1.4])for(const z of[-.74,.74])ko(s,x,z,.37);return s},
 trak=()=>{const s=new Sit;s.add(Gb(),'#c8342c',.8,1.1,0,1.9,.75,.85);s.add(Gb(),'#22262c',1.8,1.1,0,.08,.6,.7);s.add(Gv(8),'#33383f',1.1,1.85,.2,.06,.9,.06);s.add(Gb(),'#c8342c',-.55,2.55,0,1.45,.1,1.4);for(const x of[-1.15,.05])for(const z of[-.6,.6])s.add(Gb(),'#22262c',x,1.9,z,.08,1.3,.08);s.add(Gb(),'#8fb8cc',-.55,1.95,0,1.1,1.1,1.1);s.add(Gb(),'#c8342c',-.6,1.2,0,1.3,.4,1.5);for(const z of[-.8,.8]){s.add(Gv(18),'#191b1f',-.75,.82,z,.82,.38,.82,PI/2);s.add(Gv(12),'#e8b83a',-.75,.82,z+.12,.45,.2,.45,PI/2);s.add(Gv(14),'#191b1f',1.35,.45,z*.85,.45,.28,.45,PI/2);s.add(Gv(10),'#e8b83a',1.35,.45,z*.85+.1,.24,.12,.24,PI/2)}return s},
 kei=()=>{const s=new Sit;s.add(Gb(),'#f2f4f6',1.0,1.15,0,1.2,1.35,1.45);s.add(Gb(),'#263340',1.1,1.45,0,.8,.5,1.48);s.add(Gb(),'#263340',1.58,1.42,0,.08,.55,1.25);s.add(Gb(),'#7fa6bd',-.7,.75,0,2.3,.3,1.45);for(const z of[-.7,.7])s.add(Gb(),'#7fa6bd',-.7,1.02,z,2.3,.3,.05);for(let i=0;i<14;i++)s.add(Gi(1),vyber(['#ff9a3c','#e2552d','#8fae4a']),rr(-1.6,.2),1.1+rnd()*.3,rr(-.5,.5),.24);for(const x of[-1.1,1])for(const z of[-.64,.64])ko(s,x,z,.3);return s},
 bus=()=>{const s=new Sit;s.add(Gb(),'#d8322c',0,1.55,0,7,2.3,1.9);s.add(Gb(),'#f4efe2',0,2.0,0,7.04,1.05,1.86);for(let i=0;i<6;i++)s.add(Gb(),'#ffdf9a',-2.75+i*1.1,2.02,0,.9,.8,1.94);s.add(Gb(),'#263340',3.5,1.95,0,.06,1,1.6);s.add(Gb(),'#eef4ff',0,2.76,0,7,.12,1.9);for(const x of[-2.3,2.3])for(const z of[-.82,.82])ko(s,x,z,.42);return s};
 const d=[[()=>hatch('#e0a52e'),trak,()=>dod('#4f8a5b'),()=>hatch('#4d7fb0')],[kei,()=>hatch('#f0f2f4'),()=>dod('#c98aa0'),()=>hatch('#79b0a5')],[bus,()=>hatch('#c23a36'),()=>dod('#e8b83a'),()=>hatch('#dfe6f4')],[()=>hatch('#ff7f50'),()=>dod('#2fb5b0'),()=>hatch('#ffd84a'),kei],[()=>dod('#f1f3f5'),()=>hatch('#e2702c'),()=>dod('#d9a441'),()=>hatch('#e9edf1')]][mi];return d.map(f=>f().sit(mt))};

/* --- zvuk --- */
let AC=null,zap=true;try{zap=localStorage.getItem('zvuk')!=='0'}catch(e){}
const Z={start(){if(AC||!zap)return;try{AC=new(window.AudioContext||webkitAudioContext);const g=AC.createGain();g.gain.value=0;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=900;const a=AC.createOscillator(),b=AC.createOscillator();a.type='sawtooth';b.type='sine';a.connect(f);b.connect(f);f.connect(g);g.connect(AC.destination);a.start();b.start();Z.m={g,a,b,f};const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;Z.n=n}catch(e){AC=null}},
 mot(v,p){if(!AC)return;const t=AC.currentTime,f=70+Math.abs(v)*22;Z.m.a.frequency.setTargetAtTime(f,t,.05);Z.m.b.frequency.setTargetAtTime(f*2.02,t,.05);Z.m.g.gain.setTargetAtTime(zap&&stav=='jizda'&&!pauza?(.006+p*.022+Math.min(.02,Math.abs(v)*.0009)):0,t,.08)},
 ton(f,d=.12,v=.12,ty='triangle',k=1,od=0){if(!AC||!zap)return;const t=AC.currentTime+od,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*k,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d)},
 sum(d=.3,v=.25,f=900){if(!AC||!zap)return;const t=AC.currentTime,s=AC.createBufferSource(),g=AC.createGain(),q=AC.createBiquadFilter();s.buffer=Z.n;q.type='lowpass';q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q);q.connect(g);g.connect(AC.destination);s.start(t);s.stop(t+d)},
 fanfara(){[523,659,784,1047].forEach((f,i)=>Z.ton(f,.28,.13,'triangle',1,i*.12))}};

/* --- stav --- */
let W=null,BG=null,A=null,ai=0,stav='nic',pauza=false,mi=0,ui=0,cas=0,CT=0;
const K={plyn:0,brzda:0,ab:0};
const p={x:0,y:0,vx:0,vy:0,a:0,w:0,vzd:0,rot:0,bat:100,nad:1,kon:[0,0],stl:[0,0],arm:0,flip:0};
let kB=0,kG=0,CP=[],bl=[],BD=[],pr=[],kr=[],hra={},cX=0,cY=0,cD=1,shk=0;
let ulo={};try{ulo=JSON.parse(localStorage.getItem('tomas-hra2')||'{}')}catch(e){}const uloz=()=>{try{localStorage.setItem('tomas-hra2',JSON.stringify(ulo))}catch(e){}};
if(Number.isInteger(ulo.auto)&&AUTA[ulo.auto])ai=ulo.auto;
const pr_=()=>({x:0,v:0}),pz={peek:pr_(),pal:pr_(),mav:pr_(),sq:pr_()},pruz=(s,c,dt,k=170,d=15)=>{s.v+=((c-s.x)*k-s.v*d)*dt;s.x+=s.v*dt;return s.x};
const pop=t=>{const e=$('#pop');e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')};
const D={peek:0,pal:0,mav:0,f:'smile'},dej=(k,d)=>D[k]=Math.max(D[k],d);

function uklid(o){o.traverse(q=>{if(q.geometry&&!q.userData.nech)q.geometry.dispose()})}
function auto(i){if(A){S.remove(A.G);uklid(A.G)}ai=i;A=postavAuto(AUTA[i]);A.G.rotation.order='ZXY';S.add(A.G);A.G.add(tata);nov.visible=AUTA[i].id=='cc';ulo.auto=i;uloz()}
function mapa(m,u){
 if(W){S.remove(W.G);uklid(W.G)}if(!BG||mi!=m){if(BG){S.remove(BG.G);uklid(BG.G)}BG=pozadi(m);S.add(BG.G);const M=MAPY[m];if(S.environment)S.environment.dispose();S.environment=prostredi(R,...M.env);S.fog.color.copy(barva(M.mlha));S.background=barva(M.mlha);hem.color.copy(barva(M.ob[0]));hem.groundColor.copy(barva(M.ob[1]));hem.intensity=M.ob[2];sun.color.copy(barva(M.slunce));sun.intensity=M.sil;
  poc.material.color.copy(barva(['#fff6c8','#ffb3cc','#ffffff','#ffffff','#ffb988'][m]));poc.material.size=[.05,.16,.13,.05,.08][m];poc.material.opacity=[.6,.95,.9,.5,.8][m]}
 mi=m;ui=u;W=postavSvet(m,u);S.add(W.G);const t=W.t;
 // blesky
 bl=[];const da=(x,y)=>{const g=new T.Group,b=new T.Mesh(bleskG,bleskM);b.castShadow=true;b.userData.nech=1;const s=new T.Sprite(zar);s.scale.setScalar(1.7);s.userData.nech=1;g.add(b,s);g.position.set(x,y,ZA);W.G.add(g);bl.push({g,x,y,b,s:0})};
 for(const[a,b]of t.rovne)if(a>14&&b<t.cil-4){const n=b-a>14?3:2,c=(a+b)/2;for(let i=0;i<n;i++){const x=c+(i-(n-1)/2)*2.6;da(x,t.vy(x)+1.15)}}
 for(const s of t.skoky){const y=t.vy(s[1]-.8),sl=(y-t.vy(s[1]-1.8)),vx=20/Math.hypot(1,sl),vy=vx*sl;for(let i=0;i<5;i++){const q=.28+i*.33;da(s[1]+vx*q,y+1+vy*q-5.2*q*q)}}
 // bedny
 const bs=P.bedna().map(s=>s.sit(new T.MeshLambertMaterial({vertexColors:true})));BD=[];for(const x of t.bedny)for(let i=0;i<6;i++){const m=bs[0].clone(),r=i<3?0:i<5?1:2,k=i<3?i:i<5?i-3:0;m.position.set(x,t.vy(x)+.4+r*.81,ZA+(k-(2-r)/2)*.84);m.rotation.y=(i*37%7-3)*.03;W.G.add(m);BD.push({m,x,vx:0,vy:0,vz:0,w:0,l:0})}
 // překážky a checkpointy
 t.haz.forEach((h,i)=>prekazka(h,W,m,i));
 // velké výstražné cedule daleko před překážkou
 for(const h of t.haz){const n=VAR[h.typ];if(!n)continue;const zle=X=>t.diry.some(d=>X>d[0]-3&&X<d[1]+3)||t.haz.some(o=>o!=h&&o.typ!='G'&&X>o.x0-4&&X<(o.x1||o.x0)+4);let X=h.x0-52;for(const q of[52,48,56,44,60,40,64,36])if(h.x0-q>8&&!zle(h.x0-q)){X=h.x0-q;break}if(X<8)X=8;
  const g=new T.Group,s=new Sit;for(const x of[-1,1])s.add(Gv(7),'#8d949b',x,1.5,0,.07,3,.07);s.add(Gb(),'#1b1d21',0,3.3,0,3.3,1.9,.12);g.add(s.sit(new T.MeshLambertMaterial({vertexColors:true})));
  const c=new T.Mesh(new T.PlaneGeometry(3.14,1.74),new T.MeshBasicMaterial({map:tex(360,200,q=>{q.fillStyle='#ffc91f';q.fillRect(0,0,360,200);q.fillStyle='#1b1d21';q.beginPath();q.moveTo(180,12);q.lineTo(232,98);q.lineTo(128,98);q.fill();q.fillStyle='#ffc91f';q.fillRect(174,40,12,30);q.fillRect(174,77,12,12);q.fillStyle='#1b1d21';q.textAlign='center';q.textBaseline='middle';let f=74;do q.font='800 '+(f-=2)+'px "Baloo 2",sans-serif';while(q.measureText(n).width>330);q.fillText(n,180,152)})}));c.position.set(0,3.3,.07);g.add(c);g.position.set(X,t.vy(X)-.05,-5.4);W.G.add(g)}CP=t.cp.map(x=>{const g=new T.Group,s=new Sit;s.add(Gv(7),'#e8e8e4',0,1.4,0,.05,2.8,.05);g.add(s.sit(new T.MeshLambertMaterial({vertexColors:true})));const f=new T.Mesh(new T.PlaneGeometry(1.1,.62),new T.MeshLambertMaterial({color:barva('#ffffff'),side:2}));f.position.set(.55,2.42,0);g.add(f);g.position.set(x,t.vy(x),-4.9);W.G.add(g);return{x,f,ok:0}});
 // provoz
 const vo=vozy(m);pr=[];const zony=[];let z0=24;for(const d of t.diry.map(d=>[d[0]-22,d[1]+18]).concat(t.haz.map(h=>[h.x0-9,(h.x1||h.x0)+7])).sort((a,b)=>a[0]-b[0])){zony.push([z0,d[0]]);z0=Math.max(z0,d[1])}zony.push([z0,t.cil-14]);let vi=0;for(const[a,b]of zony)if(b-a>40)for(let x=a+16;x<b-26;x+=62){const g=vo[vi%vo.length].clone();g.position.z=-2.75;W.G.add(g);pr.push({g,x0:x,x,b:b-4,ok:0});vi++}
 // krávy
 kr=[];if(m==0)for(let x=30;x<t.len-40;x+=rr(38,60))if(!t.dira(x)&&!t.dira(x-3)&&!t.dira(x+3)){const g=kus('krava',1.7,.9957,0,0,{stin:1,ro:2});g.material.fog=true;g.position.set(x,W.vysZ(x,-6.3)-.04,-6.3);if(rnd()<.5)g.scale.x=-1;W.G.add(g);kr.push({g,x,y:g.position.y,t:0})}
 // pacient
 const n=W.M.pac,q=PAC[n];pac=kus(n+'0',q[0],q[1],0,0,{stin:1});pac.position.set(t.cil+9.6,t.vy(t.cil)-.05,-5.05);W.G.add(pac);pac.userData.n=n;
 {const c=tex(64,256,(g)=>{for(let i=0;i<4;i++)for(let j=0;j<16;j++){g.fillStyle=(i+j)%2?'#fff':'#17233a';g.fillRect(i*16,j*16,16,16)}});const l=new T.Mesh(new T.PlaneGeometry(1.4,6.7),new T.MeshLambertMaterial({map:c}));l.rotation.x=-PI/2;l.position.set(t.cil,t.vy(t.cil)+.03,-1.05);l.receiveShadow=true;W.G.add(l)}
 na(4);cX=p.x;cY=t.vy(p.x)}
function na(x){const t=W.t;Object.assign(p,{x,y:t.vy(x)+TY,vx:0,vy:0,a:Math.atan(t.vy(x+1)-t.vy(x-1))/2,w:0,vzd:0,rot:0,arm:0,flip:0});if(hra)hra.sm=null;let_.visible=seno.visible=dok.visible=false;A.G.visible=true}
function start(){for(const h of W.t.haz){h.znovu&&h.znovu();h.reset&&h.reset();h.r=0}hra={kruh:{},kr:0,cp:[4,100],pok:0,tip:0,sk:0,bl:0,fl:0,pr:0,pad:0,cas:0,t0:0,kon:0};p.bat=100;p.nad=1;stav='jizda';Object.assign(D,{peek:1.4,pal:0,mav:1.4,f:'smile'})}

/* --- fyzika --- */
const kolem=[];
function boost(x,y){Z.ton(320,.35,.1,'sawtooth',2.6);Z.sum(.3,.18,2200);D.f='laugh';D.ft=.9;for(let i=0;i<12;i++)castice(x-1.5+rr(-.6,.6),y+rr(.1,.8),ZA+rr(-.8,.9),rr(-9,-3),rr(.2,2),rr(-1,1),rr(.07,.16),.5,i%2?'#35c8ff':'#ffffff',0,1)}
// smyčka: auto jede po vnitřku kruhu, bez rychlosti z něj spadne
function smycJizda(dt){const h=hra.sm,r=h.R-TY;hra.sv=Math.min(24,hra.sv+((K.plyn?6:-1)-(K.brzda?9:0)-10*Math.sin(hra.th))*dt);hra.th+=hra.sv*dt/r;const a=hra.th,v=hra.sv;p.x=h.cx+Math.sin(a)*r;p.y=h.y+h.R-Math.cos(a)*r;p.a=a;p.vx=v*Math.cos(a);p.vy=v*Math.sin(a);p.w=0;p.vzd=0;p.rot=0;p.arm=0;p.kon[0]=p.kon[1]=true;hra.cas+=dt;p.bat-=dt*2;
 if(a>=PI*2){hra.sm=null;h.hot=1;p.a=0;p.x=h.cx+.05;p.y=h.y+TY;p.vx=v;p.vy=0;p.nad=Math.min(1,p.nad+.3);pop('SMYČKA!');Z.ton(660,.2,.1,'triangle',1.5);dej('peek',1.4);dej('mav',1.4);D.f='laugh'}
 else if(a<0){hra.sm=null;p.a=0;p.x=h.cx-.05;p.y=h.y+TY;p.vx=Math.min(-1,v);p.vy=0}
 else if(v<2.6&&a>1.75&&a<4.5){hra.sm=null;p.vzd=.1;hra.hl='MÁLO PLYNU!'}}
function triky(x0){const t=W.t;for(const h of t.haz){const X=h.typ=='L'?h.cx:h.rx;
  if(h.typ=='L'&&!h.hot&&x0<X&&p.x>=X&&p.vx>1&&p.y<h.y+TY+1){hra.sm=h;hra.th=.001;hra.sv=Math.hypot(p.vx,p.vy);Z.ton(240,.5,.08,'sawtooth',2);return}
  if('LQE'.includes(h.typ)&&x0<h.rx&&p.x>=h.rx&&p.y<h.y+TY+1.2){p.vx=Math.max(p.vx,h.typ=='E'?21:20);boost(p.x,h.y)}
  if(h.typ=='T'&&!h.hot&&p.x>=h.rx&&p.x<h.rx+2&&p.y<h.y+3.5){h.hot=1;p.vy=13;p.vx=18.5;p.w=.35;p.y+=.12;p.vzd=.06;pop('BUM!');shk=.6;Z.sum(.7,.55,420);Z.ton(90,.5,.25,'sawtooth',.4);D.f='shock';D.ft=.8;for(let i=0;i<44;i++)castice(h.rx+rr(-1.2,1.2),h.y+rr(.1,1.2),ZA+rr(-2,1.6),rr(-7,9),rr(2,13),rr(-3,3),rr(.16,.5),rr(.5,1.2),['#ff5a1f','#ffc531','#5a5f68','#ffffff'][i%4],i%2?3:0,1)}
  if(h.typ=='O'&&!hra.kruh[h.x0]){const X=(h.x0+h.x1)/2;if(x0<X&&p.x>=X&&Math.abs(p.y-h.y)<2.55){hra.kruh[h.x0]=1;hra.kr=(hra.kr||0)+1;h.hot=1;bod(300,'OHNIVÝ KRUH! −1 s');Z.fanfara();for(let i=0;i<26;i++){const a=i/26*PI*2;castice(X,h.y+Math.sin(a)*2.8,ZA+Math.cos(a)*2.8,rr(2,9),Math.sin(a)*3,Math.cos(a)*3,rr(.12,.3),.8,i%2?'#ff5a1f':'#ffc531',0,1)}}}}}
function krok(dt){
 if(hra.sm){smycJizda(dt);return}const x_0=p.x;
 const t=W.t,s=A.S,st=s.st,c=Math.cos(p.a),q=Math.sin(p.a),vz=p.vzd>.05;let ax=0,ay=-G,mo=0,kont=0;
 const plyn=stav=='jizda'&&p.bat>0?K.plyn:0,brz=K.brzda,ab=stav=='jizda'&&K.ab&&p.nad>.02&&p.bat>0;
 const vmax=14.5+st[0]*1.7,acc=6.5+st[0]*1.35;let jede=0;const nar=t.skoky.find(o=>p.x>o[0]+1.5&&p.x<o[1]+.5);if(nar&&K.plyn&&!vz&&p.vx<20){ax+=c*13;ay+=q*13;if(!hra.ra){hra.ra=1;Z.ton(300,.35,.08,'sawtooth',2.6)}}if(!nar)hra.ra=0;if(p.vzd>.12)ay+=G-10.4;
 // schopnosti
 hra.ab=0;if(ab){const id=s.id;hra.ab=1;
  if(id=='m3'){ax+=c*9;ay+=q*9;p.nad-=dt*.5}if(id=='ms'){ax+=c*17;ay+=q*17;p.nad-=dt*.55}
  if(id=='my'){if(!vz&&!hra.skok){p.vy+=7.4;p.vx+=1.5;p.nad-=.34;hra.skok=1;Z.ton(260,.25,.14,'square',2.4)}hra.ab=0}
  if(id=='mx'&&vz){ay+=Math.max(0,-p.vy*3.1);ax+=2.4;p.nad-=dt*.22}else if(id=='mx')hra.ab=0;
  if(id=='ct'){ax+=c*8;ay+=q*8;p.nad-=dt*.42}
  if(id=='cc'){p.nad-=dt*.25}
  if(id=='rd'){ay+=10.4+6.4-p.vy*.55;ax+=7.5;p.nad-=dt*.46}}
 if(!K.ab)hra.skok=0;if(!ab)p.nad=Math.min(1,p.nad+dt*(vz?.05:.13));
 const strop=vmax*(hra.ab&&(s.id=='ms')?1.65:hra.ab?1.3:1);
 for(let i=0;i<2;i++){const lx=s.ax[i],ly=s.R-TY,wx=c*lx-q*ly,wy=q*lx+c*ly,X=p.x+wx,Y=p.y+wy,di=t.dira(X);let pen=0;
  if(!di){const e=.3,sl=(t.vy(X+e)-t.vy(X-e))/(2*e),l=Math.hypot(1,sl),nx=-sl/l,ny=1/l,d=(Y-t.vy(X))*ny;pen=s.R-d;
   if(pen>0&&pen<1.6){kont++;const vx=p.vx-p.w*wy,vy=p.vy+p.w*wx,vn=vx*nx+vy*ny,vt=vx*ny-vy*nx;let F=Math.max(0,Math.min(pen,.34)*175-vn*11.5);if(pen>.3){p.x+=nx*(pen-.3)*.5;p.y+=ny*(pen-.3)*.5}
    let ft=0;if(plyn&&vt<strop)ft+=acc*.5*(1-.55*Math.max(0,vt/strop)**2);if(brz){if(vt>.4)ft-=9;else if(vt>-6&&stav=='jizda')ft-=3.2}if(!plyn&&!brz)ft-=vt*.18;ft-=vt*.02;if(stav=='cil')ft=cl((hra.stop-p.x)*1.3-vt*1.2,-19,5);
    ft=cl(ft,-F*1.3-2,F*1.3+2);const fx=nx*F+ny*ft,fy=ny*F-nx*ft;ax+=fx;ay+=fy;mo+=(wx*fy-wy*fx*.45)/1.25;jede=1;
    if(vn<-7&&!hra.dop){hra.dop=1;pz.sq.v=-4;shk=.25;Z.sum(.18,.2,500);for(let k=0;k<5;k++)castice(X+rr(-.3,.3),t.vy(X)+.15,ZA+rr(-.6,.8),rr(-2,2),rr(.5,2),rr(-.5,1),rr(.12,.25),.7,mi==2?'#ffffff':'#cdbb98',1,1)}}}
  p.stl[i]+=(cl(pen,-.07,.17)-p.stl[i])*Math.min(1,dt*30);p.kon[i]=pen>0}
 p.x+=p.vx*dt+.5*ax*dt*dt;p.y+=p.vy*dt;p.vx+=ax*dt;p.vy+=ay*dt;p.w+=mo*dt;
 // ve vzduchu: nově zmáčknutý plyn = salto dozadu, brzda = dopředu, puštěno = srovnat
 if(!kont){p.vzd+=dt;hra.dop=0;if(p.vzd>.09){if(!K.plyn)p.arm|=1;if(!K.brzda)p.arm|=2;const sp=5.35+st[2]*.08;let cil=null;if(stav=='jizda'&&K.plyn&&p.arm&1)cil=sp;else if(stav=='jizda'&&K.brzda&&p.arm&2)cil=-sp;
   hra.dr=cil!==null?(hra.dr||0)+dt:0;if(cil!==null){if(hra.dr>.07)p.w+=cl((cil-p.w)*3,-1,1)*(13.5*hl(.07,.3,hra.dr)+1.5)*dt}else{const X=p.x+p.vx*.35,sl=t.dira(X)?0:Math.atan(t.vy(X+1)-t.vy(X-1))/1.6,n=Math.round(p.a/(2*PI))*2*PI+sl*.8;p.w+=cl((cl((n-p.a)*3,-4.4,4.4)-p.w)*3,-1,1)*13*dt}}
  p.rot+=p.w*dt;if(Math.abs(p.rot)>p.flip*2*PI+PI*1.5){p.flip++;hra.fl++;const z=p.rot>0;bod(500*p.flip,(p.flip>1?p.flip+'× ':'')+(z?'BACKFLIP! −':'FRONTFLIP! −')+'1,5 s');p.nad=Math.min(1,p.nad+.5);Z.fanfara();dej('peek',1.7);dej('pal',1.7);D.f=p.flip>1?'laugh':'wink'}}
 else{if(p.vzd>.5){if(p.vzd>1.25&&!p.flip)0}p.vzd=0;p.rot=0;p.flip=0;p.arm=0;p.w*=1-dt*1.2}
 p.w=cl(p.w,-9,9);p.a+=p.w*dt;
 // karoserie proti zemi
 if(stav=='jizda'||stav=='cil'){const ro=s.vys;for(const[lx,ly,k]of[[-.7,ro,1],[.35,ro,1],[s.L[1]-.05,.75,0],[s.L[0]+.05,.95,0]]){const wx=c*lx-q*(ly-TY),wy=q*lx+c*(ly-TY),X=p.x+wx,Y=p.y+wy;if(t.dira(X))continue;const g=t.vy(X),d=g-Y;if(d>0&&d<3){const vn=(p.vy+p.w*wx),stena=lx>0&&d>1.1;if(stav=='jizda'&&((k&&Math.cos(p.a)<.35)||(vn<-9.5&&!k&&Math.cos(p.a)<.55)||(stena&&p.vx>4))){bouda(0);return}p.y+=d*.4;if(p.vy<0)p.vy*=.4;p.vx*=1-dt*2;p.w+=(lx>0?1:-1)*dt*26}}
  if(t.dira(p.x)&&p.y<t.vy(t.dira(p.x)[0])-2.6){bouda(1);return}}
 if(stav=='jizda')triky(x_0);
 if(p.x<2){p.x=2;p.vx=Math.max(0,p.vx)}
 if(stav=='jizda'){if(hra.t0)hra.cas+=dt;else if(K.plyn)hra.t0=1;p.bat-=dt*(hra.t0?1.75+plyn*.55+hra.ab*.9:0);
  if(p.x>t.cil)cil()}}
function bod(n,tx){hra.sk+=n;if(tx)pop(tx)}

/* náraz: táta proletí sklem, padák, seno na další rovině */
function bouda(voda){if(stav!='jizda')return;const t=W.t;stav='pad';hra.pad++;hra.pt=0;hra.n1=0;hra.pust=0;let r=t.rovne.find(o=>o[0]+5>p.x+4&&o[1]-o[0]>9);const x=r?r[0]+5:t.cil-6;hra.v=voda;hra.z=[p.x+.8,Math.max(p.y,voda?t.vy(t.dira(p.x)[0])-2:0)+1];hra.k=[x,t.vy(x)];pop(hra.hl||(voda?'ŽBLUŇK!':'PRÁSK!'));hra.hl='';Z.sum(.6,.45,voda?700:1500);Z.ton(180,.4,.2,'sawtooth',.4);shk=.7;
 for(let i=0;i<34;i++)voda?castice(p.x+rr(-1.5,1.5),hra.z[1]-1.5,ZA+rr(-1,1),rr(-3,3),rr(4,9),rr(-1,2),rr(.08,.2),1.2,'#bfe6f7',12):castice(p.x+1,p.y+.8,ZA+rr(-.7,.7),rr(1,8),rr(1,7),rr(-2,3),rr(.05,.13),1.3,i%2?'#e8f7ff':'#a7d3e8',12);
 seno.visible=true;seno.position.set(x,t.vy(x)-.1,ZA+.1)}
function pad(dt){hra.pt+=dt;hra.cas+=dt;if(hra.pad<4&&hra.pt>.5&&!hra.n1){hra.n1=1;tip(dotyk?'Zmáčkni plyn a jedeš hned znovu':'Zmáčkni → a jedeš hned znovu')}const q=hra.pt,[x0,y0]=hra.z,[x1,y1]=hra.k,DL=2.6+Math.min(1.8,(x1-x0)*.045),vr=Math.max(y0,y1)+4.6,up=cl(q/1.15),dn=cl((q-1.15)/(DL-1.15));
 if(!hra.v){p.vx*=1-dt*4;p.x+=p.vx*dt;const g=W.t.dira(p.x)?p.y:W.t.vy(p.x)+(Math.cos(p.a)<0?A.S.vys-TY-.1:TY);p.vy-=G*dt;p.y=Math.max(g,p.y+p.vy*dt);if(p.y==g)p.vy=0}else{p.vy=Math.max(-3,p.vy-G*dt*.3);p.y+=p.vy*dt;p.x+=p.vx*dt*.2}
 let_.visible=true;let x=mix(x0,x0+(x1-x0)*.42,up)+(x1-x0)*.58*dn,y=dn>0?mix(vr,y1+2.35,dn):y0+(vr-y0)*Math.sin(up*PI/2),r=-(PI*4)*hl(0,1,up)+Math.sin(q*3)*.16*hl(1.1,1.5,q)*(1-dn);const po=q-DL;if(po>0)y-=Math.exp(-po*4)*Math.sin(po*14)*.2;
 let_.position.set(x,y,ZA+.1);let_.rotation.z=r;const ch=hl(1.05,1.4,q)*(1-hl(DL,DL+.35,q));padak.visible=ch>.01;padak.scale.set(Math.max(ch,.01),Math.max(ch,.2),Math.max(ch,.01));
 obr(lh,q<1.2?'shock':q<1.9?'scared':po>0?(po>.55?'wink':'sweat'):'smile');const k=hl(.5,.8,po);lp.visible=k>.01;lp.scale.setScalar(Math.max(k,.01));lp.rotation.z=-.25+Math.sin(q*9)*.06;
 if(po>0&&!hra.d1){hra.d1=1;Z.sum(.25,.2,600);for(let i=0;i<16;i++)castice(x,y1+1.2,ZA+.5,rr(-3,3),rr(1,5),rr(-1,2),rr(.04,.09),1,'#e9c768',9)}
 if(q>.3&&!K.plyn&&!K.ab)hra.pust=1;if(po>1.3||(q>.55&&hra.pust&&(K.plyn||K.ab))){hra.d1=0;hra.pust=0;znovu()}}
function znovu(){stav='jizda';const[x,b]=hra.cp;p.bat=Math.max(b,45);p.nad=Math.max(p.nad,.6);for(const h of W.t.haz){if(h.znovu)h.znovu();if(h.reset){h.reset();if(x>h.x0&&x<h.x1)h.bx=x-15}}na(x);p.x=x;cX=x+1;cY=W.t.vy(x);Object.assign(D,{peek:.8,pal:0,mav:0,f:'wink'});$('#nap').style.opacity=0;const z=$('#zat');z.classList.remove('on');void z.offsetWidth;z.classList.add('on')}

const tip=s=>{const n=$('#nap');n.textContent=s;n.style.opacity=1;hra.tip=3.6};
let videl={};try{videl=JSON.parse(localStorage.getItem('tomas-tipy')||'{}')}catch(e){}
const KR=[];function kruhy(){const s=A.S,c=Math.cos(p.a),q=Math.sin(p.a),L=(s.L[1]-s.L[0])/2-.62,m=(s.L[1]+s.L[0])/2;let i=0;for(const[x,y,r]of[[m-L,.82,.55],[m,.8,.6],[m+L,.75,.5],[.05,s.vys-.45,.42]])KR[i++]=[p.x+c*x-q*(y-TY),p.y+q*x+c*(y-TY),r];return KR}
const VAR={P:'KYVADLO',D:'LIS',V:'VLAK',M:'MOST',R:'RADAR 50',N:'NÍZKÝ MOST'};let varT='';
function varuj(){let n=null,d=99;if(stav=='jizda')for(const h of W.t.haz)if(VAR[h.typ]){const q=h.x0-p.x;if(q>0&&q<d){d=q;n=h}}const s=n&&d<62?VAR[n.typ]+'|'+Math.ceil(d/5)*5:'';if(s!=varT){varT=s;const e=$('#var');e.classList.toggle('on',!!s);if(s){const[a,b]=s.split('|');e.innerHTML='<b>!</b><span>'+a+'<i>'+b+' m</i></span>';e.classList.toggle('bl',d<26)}}}
function prekazky(dt){varuj();hra.ct2=CT+=dt;const t=W.t,j=stav=='jizda',K_=kruhy(),kola=[];if(j)for(let i=0;i<2;i++)if(p.kon[i])kola.push(p.x+Math.cos(p.a)*A.S.ax[i]);
 for(const h of t.haz){const bl_=p.x>h.x0-60&&p.x<h.x1+60||h.on;h.g.visible=bl_;if(!bl_)continue;h.krok(CT,p.x,dt,kola);
  if(h.buch){h.buch=0;shk=Math.max(shk,.18);Z.sum(.22,.28,260);for(let i=0;i<6;i++)castice((h.x0+h.x1)/2+(i%2?1.6:-1.6),h.y+.2,rr(-3,2),i%2?rr(1,3):-rr(1,3),rr(.4,1.5),0,rr(.12,.24),.6,mi==2?'#ffffff':'#cdbb98',0,1)}
  if(h.cink){h.cink=0;Z.ton(1180,.12,.06,'square')}if(h.start){h.start=0;Z.sum(1.2,.3,180);pop('UTÍKEJ!');D.f='scared';D.ft=2}if(h.bum){for(let i=0;i<40;i++)castice(h.bum[0]+rr(-1.5,1.5),h.bum[1]+rr(-1.5,1.5),rr(-1,2),rr(-2,7),rr(1,8),rr(-2,3),rr(.1,.3),1.4,['#dcb95a','#8f8a80','#ffffff','#7a4e2a','#a3482a'][mi],9);h.bum=null;Z.sum(.5,.4,500)}if(h.ryc){h.ryc=0;pop('RYCHLE!')}
  if(!j)continue;const d=h.x0-p.x;if(d>36)h.sl=0;else if(d>27&&!h.sl){h.sl=1;const v=Math.max(8,(p.vx+17)/2);h.sladit(CT,(d+(h.typ=='M'?1:(h.x1-h.x0)/2))/v)}if(d<(VAR[h.typ]?62:34)&&d>0&&!videl[h.typ]){videl[h.typ]=1;try{localStorage.setItem('tomas-tipy',JSON.stringify(videl))}catch(e){}tip(TIPY[h.typ])}
  if(h.typ=='R'&&!h.r&&p.x>h.rx){h.r=1;if(p.vx*5.2>55){hra.pok++;pop('POKUTA! +3 s');Z.ton(1500,.05,.2,'square');Z.sum(.1,.3,4000);const z=$('#zat');z.classList.remove('on');void z.offsetWidth;z.classList.add('on');D.f='shock';D.ft=1.2}else{pop('VZORNÝ ŘIDIČ');dej('peek',1.3);dej('pal',1.3);D.f='wink'}}
  const zd=h.zed&&h.zed(CT);if(zd!=null){const n=p.x+Math.cos(p.a)*(A.S.L[1]+.15);if(n>zd-.05&&p.x<zd&&p.y<h.y+2.6){if(p.vx>8.5){hra.hl=h.typ=='M'?'PRÁSK!':'PRÁSK!';bouda(0);return}p.x-=(n-zd+.05);p.vx=Math.min(0,-p.vx*.25)}}
  if(h.zasah(K_,CT)){hra.hl={P:'BUM!',D:'PLÁC!',V:'VLAK!',N:'NÍZKÝ PODJEZD!',G:'DOHNALO TĚ TO!',Z:'PILA!',Q:'VRATA!'}[h.typ];bouda(0);return}}
 if(j)for(const c of CP)if(!c.ok&&p.x>c.x&&!p.vzd){c.ok=1;c.f.material.color.copy(barva('#3fd06a'));hra.cp=[c.x,p.bat];Z.ton(660,.12,.07,'triangle',1.5)}
 for(const c of CP)c.f.rotation.y=Math.sin(cas*4+c.x)*.25;if(hra.tip>0&&(hra.tip-=dt)<=0)$('#nap').style.opacity=0}
function cil(){stav='cil';$('#pop').classList.remove('on');hra.stop=W.t.cil+4.2;hra.ct=0;K.plyn=K.brzda=K.ab=0;$('#nap').style.opacity=0;Z.fanfara()}
function konec(dt){hra.ct+=dt;const t=W.t,y=t.vy(t.cil);if(hra.ct>1.2&&Math.abs(p.vx)<1.5&&!hra.dk||hra.ct>4&&!hra.dk){hra.dk=hra.ct;obr(pac,pac.userData.n+'1');const q=PAC[pac.userData.n];pac.scale.x=q[2]/q[1];Z.fanfara();for(let i=0;i<90;i++)castice(t.cil+rr(3,12),y+rr(4,7),ZA+rr(-1.5,2.5),rr(-2,2),rr(-1,3),rr(-.5,.5),rr(.05,.11),rr(1.8,3),vyber(['#ffd23f','#e5383b','#3fb950','#2f6fb5','#ff7fa8','#ffffff']),2.2)}
 if(hra.dk){const q=hra.ct-hra.dk,u=cl(q/.75),x0=p.x+A.sx,x1=t.cil+7.7;dok.visible=true;dok.position.set(mix(x0,x1,u),y+Math.sin(u*PI)*2.4+(u<1?(1-u)*.8:Math.abs(Math.sin((q-.75)*6.5))*.32),mix(ZA+1.1,-4.9,u));dok.rotation.z=u<1?-PI*2*hl(0,1,u):Math.sin(q*6.5)*.07;dok.scale.setScalar(mix(.6,1,u));obr(dh,Math.floor(q*1.2)%3==2?'wink':'laugh');pac.position.y=y+.02+Math.abs(Math.sin(q*7))*.28;pac.rotation.z=Math.sin(q*7)*.05;if(q>2.6&&!hra.kon){hra.kon=1;vysledek(true)}}}

/* --- jeden snímek --- */
let kL=0;
function snimek(dt){
 cas+=dt;const t=W.t,s=A.S;
 if(stav=='jizda'||stav=='cil'){const n=Math.max(1,Math.ceil(dt/.00425));for(let i=0;i<n&&(stav=='jizda'||stav=='cil');i++)krok(dt/n)}
 if(stav!='menu'&&stav!='konec')prekazky(dt);else if(stav=='menu')for(const h of t.haz)h.g.visible=false;if(stav=='pad')pad(dt);if(stav=='cil')konec(dt);
 if(stav=='jizda'&&p.bat<=0){p.bat=0;hra.vyb=(hra.vyb||0)+dt;if(hra.vyb>1.6&&Math.abs(p.vx)<1.2||hra.vyb>5){stav='konec';vysledek(false)}}
 // sbírání
 if(stav=='jizda'){const mag=s.id=='cc'&&hra.ab?8.5:2.05;for(const b of bl)if(!b.s){const dx=p.x-b.x,dy=p.y+.5-b.y,d=Math.hypot(dx,dy);if(d<mag&&mag>3&&d>1.4){b.x+=dx*dt*9;b.y+=dy*dt*9;b.g.position.x=b.x}if(d<2.05){b.s=1;b.g.visible=false;hra.bl++;p.bat=Math.min(100,p.bat+2.3);p.nad=Math.min(1,p.nad+.06);bod(10);Z.ton(880+(hra.bl%8)*70,.1,.09,'square',1.5);for(let i=0;i<4;i++)castice(b.x,b.y,ZA,rr(-3,3),rr(-1,4),rr(0,2),.06,.5,'#ffe27a',5)}}
  for(const b of BD)if(!b.l&&Math.abs(b.x-p.x)<2.5&&p.y-.6<b.m.position.y+.4){const ct=s.id=='ct';let n=0;for(const o of BD)if(!o.l&&Math.abs(o.x-b.x)<1){o.l=1;n++;o.vx=p.vx*rr(.7,1.35);o.vy=rr(2.5,8);o.vz=rr(-3.5,4);o.w=rr(-7,7)}if(p.vx>2){if(!ct){p.vx*=.88;p.bat-=2;D.f='scared';D.ft=.8}else D.f='laugh';bod(ct?150:50,ct?'BERAN!':'TRÁSK!');shk=.35;Z.sum(.35,.35,1100);for(let i=0;i<14;i++)castice(b.x,b.m.position.y,ZA+rr(-1,1),p.vx*rr(.2,1.1),rr(1,6),rr(-2,3),rr(.05,.13),1,i%2?'#c08a4d':'#8f5f30',9)}}}
 for(const o of BD)if(o.l==1){const m=o.m.position;o.vy-=G*dt;m.x+=o.vx*dt;m.y+=o.vy*dt;m.z+=o.vz*dt;o.m.rotation.x+=o.w*dt;o.m.rotation.z-=o.w*dt;const g=t.dira(m.x)?-50:W.vysZ(m.x,m.z)+.4;if(m.y<g){m.y=g;o.vy*=-.35;o.vx*=.6;o.vz*=.6;o.w*=.5;if(Math.abs(o.vy)<.6&&Math.abs(o.vx)<.4)o.l=2}}
 for(const b of bl)if(!b.s){b.b.rotation.y=cas*2.6+b.x*.4;b.g.position.y=b.y+Math.sin(cas*3+b.x)*.1}
 for(const o of pr){const d=o.x-p.x;if(d<46&&o.x<o.b)o.x+=dt*Math.min(6.2,(o.b-o.x)*1.2);const y=t.vy(o.x);o.g.position.set(o.x,y+Math.abs(Math.sin(cas*11+o.x0))*.02,-2.75);o.g.rotation.z=Math.atan((t.vy(o.x+1.2)-t.vy(o.x-1.2))/2.4);if(!o.ok&&stav=='jizda'&&p.x>o.x+1){o.ok=1;hra.pr++;bod(100,p.flip?'':'PŘEDJETÍ!');dej('peek',1.6);dej('mav',1.6);D.f='laugh';Z.ton(440,.12,.1,'square');Z.ton(554,.2,.1,'square',1,.12)}}
 for(const k of kr){if(Math.abs(k.x-p.x)<5&&k.t<=0&&stav=='jizda'){k.t=1.2}if(k.t>0){k.t-=dt;k.g.position.y=k.y+Math.abs(Math.sin(k.t*8))*.45*Math.min(1,k.t*2)}k.g.rotation.z=Math.sin(cas*1.6+k.x)*.02}
 if(pac&&stav!='cil')pac.rotation.z=Math.sin(cas*1.8)*.025;
 for(const v of W.vetr)v.rotation.z-=dt*1.1;
 // auto
 const g=A.G;g.position.set(p.x+Math.sin(p.a)*TY,p.y-Math.cos(p.a)*TY,ZA);g.rotation.z=p.a;const sk=pruz(pz.sq,0,dt,240,12),st=(p.stl[0]+p.stl[1])/2;A.body.scale.y=1+sk*.28;A.body.position.y=-st*.5+(stav=='jizda'&&!p.vzd?Math.sin(p.x*2.6)*.006*Math.min(1,Math.abs(p.vx)/8):0);A.body.rotation.z=(p.stl[0]-p.stl[1])*.08;
 if(stav!='pad')for(const k of A.kola){k.o.rotation.z-=(k.s>0?1:-1)*p.vx*dt/s.R*(p.vzd&&!K.plyn?.6:1);k.w.position.y=A.hub+cl(p.stl[k.x>0?1:0],-.06,.12)*.6-.02}
 A.brzdy.color.copy(barva(K.brzda||stav=='cil'?'#ff4a4a':'#d3121f'));
 const ab=hra.ab&&stav=='jizda';for(const[j,d]of A.tr){j.visible=!!ab&&(s.id!='my'&&s.id!='mx'&&s.id!='cc');const l=.8+Math.random()*.5;j.scale.set(1,l,1)}
 for(const[h,z]of A.kridla){h.visible=h.userData.o>.02;h.userData.o=(h.userData.o||0)+((ab?1:0)-(h.userData.o||0))*Math.min(1,dt*7);h.rotation.x=-z*(h.userData.o*(2.3+Math.sin(cas*9)*.28))}
 if(ab&&s.trysky&&Math.random()<dt*40)castice(p.x+rr(-1.6,1.6),p.y-1.4,ZA+rr(-.5,.9),rr(-3,0),rr(-5,-2),rr(-.5,.5),rr(.12,.28),.7,'#e8f4ff',0,1);
 if(stav=='jizda'&&p.kon[0]&&K.plyn&&p.vx>3&&Math.random()<dt*22)castice(p.x-1.6,t.vy(p.x-1.6)+.1,ZA+rr(-.3,.8),rr(-1,1),rr(.4,1.6),rr(0,.6),rr(.07,.16),.6,['#cfc09c','#e8c9b8','#f4f8ff','#f0dcae','#c9724a'][mi],0,1);
 // táta
 for(const k of['peek','pal','mav'])D[k]=Math.max(0,D[k]-dt);if(D.ft>0)D.ft-=dt;let f=D.f;
 if(stav=='menu'){const q=cas%6;D.peek=.2;D.pal=q>2.6&&q<4.6?.2:0;D.mav=q>5?.2:0;f=q>2.6&&q<4.6?'wink':q>5?'laugh':'smile'}
 else if(stav=='jizda'){if(D.peek<=0&&!(D.ft>0)){f=p.bat<18?'sweat':p.vzd>.35?(Math.abs(p.w)>3?'laugh':'shock'):Math.cos(p.a)<.3&&p.vzd>.2?'scared':cas%9>7.6?'laugh':'smile';D.f='smile'}if(p.vzd>.75&&p.flip)dej('peek',.1);if(ab&&(s.trysky||s.kridla)&&p.vzd>.5){dej('peek',.1);f='laugh'}}
 tata.visible=stav!='pad'&&!(stav=='cil'&&hra.dk);obr(hlava,f);
 const pk=pruz(pz.peek,D.peek>0?1:0,dt),pp=pruz(pz.pal,D.pal>0?1:0,dt,150,11),mm=pruz(pz.mav,D.mav>0&&D.pal<=0?1:0,dt,150,11),sq=hlava.userData.k=Math.max(0,(hlava.userData.k||0)-dt*5),bob=Math.sin(cas*7)*.014;
 const by=A.body.position.y,h0=A.hr/.84,h1=1.5,hs=mix(h0,h1,cl(pk,0,1.2));hlava.scale.set(hs*(1+sq*.08),hs*(1-sq*.08),1);hlava.position.set(A.sx+mix(-.04,-.06,pk),A.sill+by-mix(.13,.15,pk)*hs+bob,mix(.42,A.bok+.07,hl(.1,.6,pk)));hlava.rotation.z=mix(-.02,.1,pk)+cl(-p.w*.03-(p.vx-(hra.pv||0))*.6,-.18,.18)+bob;hra.pv=mix(hra.pv||0,p.vx,.2);
 for(const[o,k,wo,vl]of[[palec,pp,.05,8],[mava,mm,.32,13]]){o.visible=k>.04;const q=Math.max(.01,k)*1.12;o.scale.setScalar(q);o.position.set(A.sx+.6,A.sill+by-.16,A.bok+.13);o.rotation.z=-.3+Math.sin(cas*vl)*wo+(1-k)*-.7}
 if(nov.visible){const n=D.peek>0;nov.position.set(A.sx+.12,A.sill+by-.2-(n?.5*cl(pk):0),.62);nov.rotation.z=Math.sin(cas*2)*.02}
 g.updateMatrixWorld(true);rovina.normal.set(.03,1,0).normalize();rovina.constant=-(A.sill+by+.0)-.03*A.sx;rovina.applyMatrix4(g.matrixWorld);
 // částice, počasí
 const M=snimek.m||(snimek.m=new T.Matrix4),Q=snimek.q||(snimek.q=new T.Quaternion),E=snimek.e||(snimek.e=new T.Euler),V=snimek.v||(snimek.v=new T.Vector3),V2=snimek.v2||(snimek.v2=new T.Vector3);
 for(let i=0;i<NC;i++){const o=CS[i];if(o.z>0){o.z-=dt;o.vy-=o.g*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.Z+=o.vz*dt;o.a+=dt*6;const k=o.z/o.z0,r=o.r*(o.ros?(1.8-k)*Math.min(1,k*2):Math.min(1,k*3));M.compose(V.set(o.x,o.y,o.Z),Q.setFromEuler(E.set(o.a,o.a*.7,0)),V2.set(r,o.ros?r:r*.6,r))}else M.makeScale(0,0,0);cast.setMatrixAt(i,M)}cast.instanceMatrix.needsUpdate=true;
 // kamera
 const vysk=innerWidth<innerHeight;let tx=p.x+(vysk?.7:1.6)+cl(p.vx,-5,28)*(vysk?.05:.17),ty=mix(t.vy(cl(p.x+3,0,t.len)),p.y-TY,.62),zo=1+Math.max(0,p.vx-10)*.011+cl(p.y-(t.dira(p.x)?p.y-3:t.vy(p.x))-1.5,0,8)*.055;
 {let b=0,g=0,l=0;if(stav=='jizda')for(const h of t.haz){if(h.ceka&&h.x0-p.x<23&&p.x<h.x1-1)b=1;if(h.on)g=1;if(h.typ=='L'&&p.x>h.cx-20&&p.x<h.cx+7||h.typ=='T'&&h.hot&&p.vzd>.05&&p.x<h.rx+48||h.typ=='Z'&&p.x>h.x0-22&&p.x<h.x0+4)l=1}kL+=(l-kL)*Math.min(1,dt*2.4);kB+=(b-kB)*Math.min(1,dt*2.6);kG+=(g-kG)*Math.min(1,dt*2);tx+=kL*(vysk?1.4:2.2)*(hra.sm?0:1)+kB*(vysk?2.5:3.9)-kG*(1-kB)*(vysk?2:5);zo*=1+Math.max(kB*(vysk?.45:.32),kG*.25,kL*.52);if(hra.sm){tx=hra.sm.cx+1;ty=hra.sm.y+3.3}}
 if(stav=='menu'){tx=p.x+.25;ty=t.vy(p.x)+(innerWidth<innerHeight?-1.1:-.85);zo=innerWidth<innerHeight?1:.92}if(stav=='pad'){tx=let_.position.x+.6;ty=Math.max(hra.k[1],let_.position.y-3);zo=1.12}if(stav=='cil'){tx=t.cil+7.6;ty=t.vy(t.cil)-.1;zo=innerWidth<innerHeight?1.5:1.03}
 const e=1-Math.exp(-dt*(stav=='menu'?9:5));if(t.dira(p.x)&&stav=='jizda')ty=p.y-TY-.5;cX+=(tx-cX)*(stav=='jizda'?1-Math.exp(-dt*9):e);cY+=(ty-cY)*e;cD+=(zo-cD)*e*(kB>.02?1:.5);shk=Math.max(0,shk-dt);
 const a=innerWidth/innerHeight,di=cl((a>1?4.9:stav=='menu'?3.5:4.3)/(.268*a),13.2,31)*cD,sx=Math.sin(cas*70)*shk*.35,sy=Math.cos(cas*83)*shk*.35;cam.aspect=a;cam.position.set(cX+di*.13+sx,cY+1.9+di*.115+sy,di+ZA);cam.lookAt(cX+sx*.5,cY+1.75+sy*.5,0);cam.updateProjectionMatrix();
 S.fog.near=di+W.M.mlz[0]*.75;S.fog.far=di+W.M.mlz[1];const sm=W.M.smer;sun.position.set(cX+sm[0],cY+sm[1],sm[2]);sun.target.position.set(cX+1,cY+1,-2);
 BG.G.position.set(cX,cY*.8,0);for(const o of BG.V){const{k,per}=o.userData;let x=(-cX*k)%per;if(x<-per/2)x+=per;o.position.x=x}
 for(const m of W.cx){const[u,v]=m.userData.x;m.visible=v>cX-di*1.3-55&&u<cX+di*1.3+60}
 {const q=poc.geometry.attributes.position,vv=[[.3,.05],[-1.1,-.95],[-.7,-1.5],[.5,.08],[-2.2,-.15]][mi];poc.position.set(cX,cY,0);const dx=snimek.x===undefined?0:cX-snimek.x,dy=cY-(snimek.y||0);snimek.x=cX;snimek.y=cY;if(Math.abs(dx)<5)for(let i=0;i<PO;i++){let x=q.getX(i)-dx+(vv[0]+Math.sin(cas+i)*.5)*dt,y=q.getY(i)-dy+(vv[1]+Math.cos(cas*1.3+i)*.25)*dt;if(x<-22)x+=44;if(x>22)x-=44;if(y<-6)y+=20;if(y>14)y-=20;q.setXY(i,x,y)}q.needsUpdate=true}
 Z.mot(p.vx,K.plyn);
 // HUD
 if(stav!='menu'){const b=Math.max(0,p.bat);HB.style.width=b+'%';HB.style.background=b<18?'#e5383b':'#3fb950';HT.textContent=Math.round(b)+' %';HO.classList.toggle('lo',b<18);const d=cl((p.x-4)/(t.cil-4))*100;HD.style.width=d+'%';HI.style.left=d+'%';const ce=cas_();HS.textContent=ce.toFixed(1).replace('.',',')+' s';{const L=limity(mi,ui),n=ce<=L[1]?3:ce<=L[0]?2:1;if(n!==hra.hn){hra.hn=n;$('#hc').innerHTML=hvezda(n)}}HV.textContent=Math.round(Math.abs(p.vx)*5.2)+' km/h';PA.style.setProperty('--p',p.nad*100+'%');$('#en i').style.width=p.nad*100+'%';const vz=p.vzd>(hra.vz?.0:.45)&&stav=='jizda';if(vz!==hra.vz){hra.vz=vz;$('#hud').classList.toggle('vzduch',vz)}
  if(hra.t0&&hra.cas>6&&!hra.uv){hra.uv=1;if(!(hra.tip>0))$('#nap').style.opacity=0}}
}
const HO=$('#bat'),HB=$('#bat i'),HT=$('#bat b'),HD=$('#dr i'),HI=$('#dr img'),HS=$('#sk span'),HV=$('#sk small'),PA=$('#pa');

/* --- menu --- */
const CASY=[[28.6,30.4,29.5,38.9,40.6],[29,36,38.3,42.2,50.8],[30.2,37,43.6,46.1,61],[29.3,38.1,37.6,48.2,52.2],[28.4,37.4,42.2,50.4,67.8]];const limity=(m,u)=>{const c=(CASY[m]||[])[u]||W.t.len/8;return[Math.round(c*1.35),Math.round(c*1.02)]},cas_=()=>Math.max(0,hra.cas-hra.fl*1.5-(hra.kr||0)+hra.pok*3);
const ZAM={ms:3,mx:6,ct:9,cc:13,rd:18},soucet=()=>{let n=0;for(let m=0;m<MAPY.length;m++)for(let u=0;u<5;u++)n+=ulo[m+'-'+u]||0;return n},zamek=i=>Math.max(0,(ZAM[AUTA[i].id]||0)-soucet());
const IK={m3:'M13 2 5 13h5l-2 9 9-12h-5z',ms:'M13 2 5 13h5l-2 9 9-12h-5z',my:'M12 3l7 8h-4v5H9v-5H5zM6 19h12v2.500H6z',mx:'M12 9C9 4 4 4 1 6c3 1 4 4 6 7 2 2 4 2 5 2s3 0 5-2c2-3 3-6 6-7-3-2-8-2-11 3z',ct:'M2 8h10V3l10 9-10 9v-5H2z',cc:'M5 3v9a7 7 0 0 0 14 0V3h-4.500v9a2.500 2.500 0 0 1-5 0V3z',rd:'M12 1c4 3 5 7 5 11l3 4v3l-5-2H9l-5 2v-3l3-4c0-4 1-8 5-11zM10 18h4l-2 5z'};
const schop=()=>{const a=AUTA[ai];$('#pa span').innerHTML=`<svg viewBox="0 0 24 24"><path d="${IK[a.id]}"/></svg>${a.ab}`;$('#en b').textContent='Mezerník: '+a.ab;};
const hvezda=n=>'<span class="hv">'+[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<n?'on':''}"><path d="M12 2l3 6.600 7 .8-5.200 4.800 1.500 7L12 17.700 5.700 21.200l1.500-7L2 9.400l7-.8z"/></svg>`).join('')+'</span>';
const karta=()=>{const a=AUTA[ai],zb=zamek(ai);$('#hraj').disabled=!!zb;$('#hraj').textContent=zb?'Zamčeno: chybí '+zb+' ★':'Hrát';$('#karta b').textContent=a.jm;$('#karta p').textContent=a.txt;$('#karta .st').innerHTML=['Rychlost','Síla','Let'].map((n,i)=>`<span>${n}</span><i><u style="width:${a.st[i]*20}%"></u></i>`).join('')};
const zm=d=>{auto((ai+d+AUTA.length)%AUTA.length);pz.sq.v=-3;karta();Z.start();Z.ton(330,.1,.1,'square',1.4)};
$('#al').onclick=()=>zm(-1);$('#ap').onclick=()=>zm(1);
function seznam(){$('#mapy').innerHTML=MAPY.map((M,m)=>`<section class="mapa" style="background:linear-gradient(${M.nebe.join(',')},${M.trava[1]})"><header><b>${M.jm}</b>${M.pod}</header><ol>${M.ur.map((u,i)=>`<li><button data-m="${m}" data-u="${i}"><span>${i+1}. ${u[0]}</span>${hvezda(ulo[m+'-'+i]||0)}</button></li>`).join('')}</ol></section>`).join('');$('#mapy').querySelectorAll('button').forEach(b=>b.onclick=()=>jed(+b.dataset.m,+b.dataset.u))}
const ukaz=(...i)=>['uvod','vyber','hud','vys'].forEach(k=>$('#'+k).hidden=!i.includes(k));
const nacti=(t,f)=>{const n=$('#nac');n.textContent=t;n.hidden=false;n.style.opacity=1;setTimeout(()=>{f();n.style.opacity=0;setTimeout(()=>n.hidden=true,350)},60)};
$('#hraj').onclick=()=>{if(zamek(ai))return;Z.start();seznam();ukaz('vyber')};$('#zpet').onclick=()=>ukaz('uvod');
function menu(){pauza=false;if(zamek(ai))auto(0);if(mi!=0||ui!=0||!W){nacti('Garáž…',()=>{mapa(0,0);jdi()})}else jdi();function jdi(){na(20);stav='menu';hra={};p.bat=100;cX=20;cY=W.t.vy(20)-.85;cD=.92;for(const o of bl)o.g.visible=o.x>32;ukaz('uvod');karta()}}
let dotyk=matchMedia('(pointer:coarse)').matches;const rezim=d=>{dotyk=d;document.body.classList.toggle('dotyk',d)};rezim(dotyk);addEventListener('touchstart',()=>{if(!dotyk)rezim(true)},{passive:true});
function jed(m,u){Z.start();nacti(MAPY[m].ur[u][0],()=>{mapa(m,u);start();pauza=false;ukaz('hud');schop();cD=1;const n=$('#nap');n.style.opacity=1;n.textContent=dotyk?`Drž plyn. Ve vzduchu ho pusť a podrž znovu: backflip! ${AUTA[ai].ab} je žluté kolečko.`:`→ plyn, ← brzda, mezerník ${AUTA[ai].ab}. Ve vzduchu pusť → a podrž znovu: backflip!`})}
function vysledek(ok){const v=$('#vys .box'),L=limity(mi,ui),c=cas_(),h=ok?(c<=L[1]?3:c<=L[0]?2:1):0,dal=ui<4?[mi,ui+1]:mi<MAPY.length-1?[mi+1,0]:null,cs=x=>x.toFixed(1).replace('.',',')+' s';let nove='';
 if(ok){const k=mi+'-'+ui,pred=soucet();ulo[k]=Math.max(ulo[k]||0,h);const re=ulo['c'+k];if(!re||c<re)ulo['c'+k]=c;uloz();const po=soucet();nove=AUTA.filter(a=>ZAM[a.id]>pred&&ZAM[a.id]<=po).map(a=>a.jm).join(', ')}
 v.innerHTML=ok?`<h2>${['Pacient je zachráněný','Skvělá jízda, pane doktore','Dokonalé!'][h-1]}</h2>${hvezda(h)}${nove?`<p style="margin:6px 0 0;font-size:20px;color:#1c7a3a">Odemčeno: ${nove}!</p>`:''}<dl><dt>Jízda (${hra.pad}× náraz)</dt><dd>${cs(hra.cas)}</dd>${hra.fl?`<dt>Salta ${hra.fl}×</dt><dd>−${cs(hra.fl*1.5)}</dd>`:''}${hra.pok?`<dt>Pokuty ${hra.pok}×</dt><dd>+${cs(hra.pok*3)}</dd>`:''}<dt><b>Výsledný čas</b></dt><dd>${cs(c)}</dd><dt>${h<3?'Na '+(h+1)+' hvězdy':'Tvůj rekord'}</dt><dd>${cs(h<3?L[h-1]:ulo['c'+mi+'-'+ui])}</dd></dl><div class="tl">${dal?'<button class="zl" id="dalsi">Další úroveň</button>':''}<button id="znovu">Znovu</button><button id="domu">Mapy</button></div>`
 :`<h2>Baterka je na nule</h2><p style="font-size:18px;margin:0 0 16px">Sbírej po cestě blesky, každý trochu dobije.</p><div class="tl"><button class="zl" id="znovu">Zkusit znovu</button><button id="domu">Mapy</button></div>`;
 ukaz('hud','vys');$('#znovu').onclick=()=>jed(mi,ui);$('#domu').onclick=domu;if($('#dalsi'))$('#dalsi').onclick=()=>jed(...dal)}
function domu(){menu();seznam();ukaz('vyber')}
$('#pauza').onclick=()=>{if(stav=='cil'||stav=='konec')return;pauza=true;$('#vys .box').innerHTML='<h2>Pauza</h2><div class="tl"><button class="zl" id="dal">Pokračovat</button><button id="znovu">Znovu</button><button id="domu">Mapy</button></div>';ukaz('hud','vys');$('#dal').onclick=()=>{pauza=false;ukaz('hud')};$('#znovu').onclick=()=>jed(mi,ui);$('#domu').onclick=domu};
const vl=()=>{$('#vlny').style.opacity=zap?1:0};vl();$('#zvuk').onclick=()=>{zap=!zap;vl();try{localStorage.setItem('zvuk',zap?'1':'0')}catch(e){}if(zap)Z.start()};
// ovládání
const KL={ArrowRight:'plyn',ArrowUp:'plyn',KeyD:'plyn',KeyW:'plyn',ArrowLeft:'brzda',ArrowDown:'brzda',KeyA:'brzda',KeyS:'brzda',Space:'ab',ShiftLeft:'ab',ShiftRight:'ab'};
addEventListener('keydown',e=>{const k=KL[e.code];if(k&&dotyk)rezim(false);if(stav=='menu'&&!$('#uvod').hidden){if(e.code=='ArrowRight'&&!e.repeat)zm(1);if(e.code=='ArrowLeft'&&!e.repeat)zm(-1);return}if(e.code=='Escape'&&stav=='jizda')$('#pauza').click();if(k&&stav!='menu'&&$('#vys').hidden){K[k]=1;e.preventDefault()}});
addEventListener('keyup',e=>{const k=KL[e.code];if(k)K[k]=0});addEventListener('blur',()=>{K.plyn=K.brzda=K.ab=0});
for(const[i,k]of[['pp','plyn'],['pb','brzda'],['pa','ab']]){const b=$('#'+i),on=e=>{e.preventDefault();K[k]=1;b.classList.add('on');Z.start();try{b.setPointerCapture(e.pointerId)}catch(_){}} ,off=()=>{K[k]=0;b.classList.remove('on')};b.addEventListener('pointerdown',on);for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,off);b.addEventListener('contextmenu',e=>e.preventDefault())}
const roz=()=>{if(!roz.h){roz.h=1;R.setPixelRatio(Math.min(devicePixelRatio,dotyk?1.6:2))}R.setSize(innerWidth,innerHeight,false)};addEventListener('resize',roz);roz();
let po=0,pom=.016,kval=3,cek=0;const roz2=()=>R.setSize(innerWidth,innerHeight,false);const smycka=n=>{requestAnimationFrame(smycka);if(window.__stuj)return;const dt=Math.min(.04,(n-po)/1000||.016);po=n;if(!W||pauza)return;snimek(dt);R.render(S,cam);if(stav=='jizda'){pom=mix(pom,dt,.03);if(pom>.027&&kval>0&&++cek>90){cek=0;kval--;pom=.016;if(kval==2)R.setPixelRatio(Math.min(devicePixelRatio,1.25));if(kval==1)R.setPixelRatio(1);if(kval==0){sun.castShadow=false}roz2()}}};
Promise.all([...ceka,document.fonts?document.fonts.load('800 40px "Baloo 2"').catch(()=>0):0]).then(()=>{if(zamek(ai))ai=0;auto(ai);mapa(0,0);menu();const n=$('#nac');n.style.opacity=0;setTimeout(()=>n.hidden=true,400);requestAnimationFrame(smycka)});
// pro zkoušení
window.HRA={get CT(){return CT},cas_,get CP(){return CP},p,K,D,get W(){return W},get hra(){return hra},get stav(){return stav},auto,mapa,start,snimek,kresli:()=>R.render(S,cam),jed(m,u,a){auto(a);mapa(m,u);start();ukaz('hud');schop()},bouda,menu};
}
