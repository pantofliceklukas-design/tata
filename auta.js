/* Auta: karoserie se počítá z křivek (boční silueta + šířka + profil boku). Osa x = dopředu, y = nahoru, z = k hráči. */
const T3=THREE,LIN=h=>new T3.Color(h).convertSRGBToLinear();
// hladká (monotónní) nebo lomená křivka y=f(x)
function krivka(p,lin){const n=p.length,m=[];for(let i=0;i<n;i++){const s=(a,b)=>(p[b][1]-p[a][1])/(p[b][0]-p[a][0]);
  if(i==0)m[i]=s(0,1);else if(i==n-1)m[i]=s(n-2,n-1);else{const a=s(i-1,i),b=s(i,i+1);m[i]=a*b<=0?0:2*a*b/(a+b)}}
 return x=>{if(x<=p[0][0])return p[0][1];if(x>=p[n-1][0])return p[n-1][1];let i=0;while(x>p[i+1][0])i++;const h=p[i+1][0]-p[i][0],t=(x-p[i][0])/h;
  if(lin)return p[i][1]+(p[i+1][1]-p[i][1])*t;const u=t*t,v=u*t;return(2*v-3*u+1)*p[i][1]+(v-2*u+t)*h*m[i]+(-2*v+3*u)*p[i+1][1]+(v-u)*h*m[i+1]}}
const AUTA=[
{id:'m3',jm:'Model 3',txt:'Tátova. Vyvážená a poslušná.',ab:'Boost',st:[3,3,3],barva:'#50555c',kov:.6,rim:'aero',
 L:[-2.26,2.06],b:[.16,.24],ax:[-1.42,1.46],R:.365,W:.93,B:-.2,ws:.12,rg:-.95,xe:-1.66,vys:1.62,
 bot:[[-2.26,.52],[-2.02,.35],[1.78,.27],[2.06,.33]],sh:[[-2.26,1.02],[-1.6,1.08],[-.5,1.06],[.9,.99],[1.6,.89],[2.06,.76]],
 dk:[[-2.26,1.11],[-1.95,1.15],[-1.5,1.12],[.95,1.06],[1.5,1],[1.86,.88],[2.06,.785]],rf:[[-2.06,1.12],[-1.6,1.31],[-1.05,1.5],[-.35,1.62],[.12,1.6],[.66,1.38],[1.36,1.01]]},
{id:'my',jm:'Model Y',txt:'Umí poskočit. Hodí se na díry.',ab:'Skok',st:[3,2,4],barva:'#b4b8bb',kov:.1,rim:'turbina',bar:1,
 L:[-2.2,2.02],b:[.14,.22],ax:[-1.42,1.46],R:.395,W:.96,B:-.2,ws:.14,rg:-1.25,xe:-1.42,x3:-1.98,vys:1.8,lem:.13,
 bot:[[-2.2,.6],[-1.98,.42],[1.76,.33],[2.02,.42]],sh:[[-2.2,1.19],[-1.5,1.2],[-.5,1.15],[.9,1.07],[1.6,.97],[2.02,.84]],
 dk:[[-2.2,1.27],[-1.8,1.28],[.95,1.14],[1.5,1.09],[1.84,.965],[2.02,.862]],rf:[[-2.2,1.29],[-1.88,1.5],[-1.2,1.71],[-.38,1.8],[.14,1.77],[.68,1.52],[1.34,1.1]]},
{id:'ms',jm:'Model S',txt:'Plaid. Na rovince ji nikdo nechytí.',ab:'Plaid',st:[5,3,2],barva:'#8d0f1c',kov:.5,rim:'ten',
 L:[-2.48,2.24],b:[.17,.26],ax:[-1.5,1.52],R:.39,W:.98,B:-.24,ws:.12,rg:-1.05,xe:-1.82,vys:1.62,
 bot:[[-2.48,.54],[-2.2,.34],[1.95,.26],[2.24,.33]],sh:[[-2.48,1.03],[-1.75,1.1],[-.6,1.06],[.95,.98],[1.75,.88],[2.24,.74]],
 dk:[[-2.48,1.12],[-2.15,1.17],[-1.65,1.13],[1,1.05],[1.7,.99],[2.04,.865],[2.24,.765]],rf:[[-2.3,1.13],[-1.75,1.33],[-1.15,1.51],[-.4,1.62],[.12,1.595],[.7,1.37],[1.46,1.01]]},
{id:'mx',jm:'Model X',txt:'Roztáhne křídla a plachtí.',ab:'Křídla',st:[4,2,4],barva:'#1b3a70',kov:.45,rim:'turbina',kridla:1,lem:.14,
 L:[-2.44,2.2],b:[.15,.25],ax:[-1.5,1.5],R:.42,W:1,B:-.2,ws:.16,rg:-1.4,xe:-1.5,x3:-2.16,vys:1.89,
 bot:[[-2.44,.62],[-2.2,.43],[1.92,.34],[2.2,.43]],sh:[[-2.44,1.2],[-1.7,1.23],[-.5,1.17],[1,1.08],[1.7,.98],[2.2,.84]],
 dk:[[-2.44,1.29],[-2,1.31],[1,1.15],[1.65,1.09],[2.0,.97],[2.2,.862]],rf:[[-2.44,1.32],[-2.05,1.58],[-1.35,1.8],[-.48,1.89],[.14,1.86],[.74,1.58],[1.5,1.11]]},
{id:'ct',jm:'Cybertruck',txt:'Prorazí všechno, co mu stojí v cestě.',ab:'Beran',st:[3,5,1],barva:'#b9babb',kov:.95,rim:'cyber',lin:1,
 L:[-2.85,2.83],b:[0,0],ax:[-1.68,1.93],R:.47,W:1,B:.36,ws:.6,rg:-.62,xe:-.7,vys:2.02,
 bot:[[-2.85,.56],[2.83,.56]],sh:[[-2.85,1.46],[2.83,1.24]],dk:[[-2.85,1.5],[2.83,1.27]],rf:[[-2.85,1.52],[.6,2.02],[2.83,1.28]]},
{id:'cc',jm:'Cybercab',txt:'Bez volantu. Táta si čte noviny.',ab:'Magnet',st:[2,3,3],barva:'#b8944f',kov:.75,rim:'disk',bar:1,dvere:2,lem:.2,
 L:[-2.1,2.04],b:[.13,.2],ax:[-1.42,1.44],R:.405,W:.93,B:-.42,ws:.2,rg:-.75,xe:-1.32,vys:1.64,plna:1,
 bot:[[-2.1,.5],[-1.9,.34],[1.8,.27],[2.04,.34]],sh:[[-2.1,1.1],[-1.5,1.14],[-.4,1.06],[.9,1],[1.5,.95],[2.04,.8]],
 dk:[[-2.1,1.2],[-1.82,1.2],[-1.4,1.17],[.95,1.07],[1.5,1.03],[1.84,.92],[2.04,.825]],rf:[[-1.98,1.2],[-1.5,1.35],[-.9,1.54],[-.25,1.64],[.2,1.6],[.68,1.38],[1.34,1.01]]},
{id:'rd',jm:'Roadster',txt:'Trysky na stlačený vzduch. Opravdu létá!',ab:'Let',st:[5,4,5],barva:'#a3a8ae',kov:.8,rim:'cerny',lin:1,trysky:1,dvere:2,lem:.17,
 L:[-2.12,2.24],b:[.06,.1],ax:[-1.36,1.42],R:.385,W:1.02,B:-.42,ws:.02,rg:-.5,xe:-1.18,vys:1.42,plna:1,
 bot:[[-2.12,.46],[-1.95,.3],[2.02,.2],[2.24,.24]],sh:[[-2.12,1.04],[-1.3,1.1],[-.5,.96],[.75,.96],[1.5,.9],[1.9,.72],[2.24,.5]],
 dk:[[-2.12,1.1],[-1.4,1.17],[-.5,1.02],[1,1],[1.5,.945],[1.9,.75],[2.24,.52]],rf:[[-1.75,1.13],[-.42,1.4],[.02,1.42],[1.5,.88]]}];

function mrizka(rows,cols,f,mat,flip){ // f(i,j)->[x,y,z]
 const p=[],ix=[];for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)p.push(...f(i,j));
 for(let i=0;i<cols-1;i++)for(let j=0;j<rows-1;j++){const a=i*rows+j,b=a+rows;flip?ix.push(a,a+1,b,b,a+1,b+1):ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new T3.BufferGeometry;g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return new T3.Mesh(g,mat)}
const tvar=p=>{const s=new T3.Shape;p.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));s.closePath();return s};
// kartáčovaný nerez
let _nerez=null;const nerez=()=>{if(_nerez)return _nerez;const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#d8d8d6';g.fillRect(0,0,512,512);
 for(let i=0;i<26;i++){const x=Math.random()*512,w=30+Math.random()*120,l=g.createLinearGradient(x,0,x+w,0),v=Math.random()<.5?'255,250,240':'95,100,108';l.addColorStop(0,`rgba(${v},0)`);l.addColorStop(.5,`rgba(${v},.16)`);l.addColorStop(1,`rgba(${v},0)`);g.fillStyle=l;g.fillRect(x,0,w,512)}
 for(let i=0;i<2600;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'50,55,60'},${Math.random()*.09})`;g.fillRect(Math.random()*512,Math.random()*512,1,30+Math.random()*160)}
 const t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;t.encoding=T3.sRGBEncoding;t.anisotropy=8;return _nerez=t};

function postavAuto(S){
 const G=new T3.Group,body=new T3.Group;G.add(body);const lin=S.lin,ct=S.id=='ct',flat=ct;
 const lak=new T3.MeshPhysicalMaterial({color:LIN(S.barva),metalness:S.kov*.55,roughness:.3,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:.95,flatShading:flat,side:2});
 const cerna=new T3.MeshStandardMaterial({color:LIN('#0b0d10'),roughness:.22,metalness:.1,envMapIntensity:.55,side:2}),
  plast=new T3.MeshStandardMaterial({color:LIN('#1d2024'),roughness:.78,side:2}),
  tma=new T3.MeshBasicMaterial({color:LIN('#0a0b0d'),side:2}),
  sklo=new T3.MeshStandardMaterial({color:LIN('#0f1a21'),transparent:true,opacity:.78,roughness:.03,metalness:.3,envMapIntensity:1.5,depthWrite:false,side:2}),
  cire=new T3.MeshStandardMaterial({color:LIN('#8fb0c0'),transparent:true,opacity:.26,roughness:.02,metalness:.2,envMapIntensity:1.8,depthWrite:false,side:2}),
  chrom=new T3.MeshStandardMaterial({color:LIN('#c9ced4'),metalness:.9,roughness:.22}),
  interier=new T3.MeshStandardMaterial({color:LIN(ct||S.id=='cc'||S.id=='rd'?'#2c2f34':'#dcdad5'),roughness:.75}),
  svetlo=new T3.MeshBasicMaterial({color:'#ffffff',side:2}),zadni=new T3.MeshBasicMaterial({color:LIN('#ff1b2a'),side:2}),
  spara=new T3.MeshBasicMaterial({color:LIN('#08090b'),side:2,transparent:true,opacity:.8});
 const add=(m,sh=true)=>{m.castShadow=sh;m.receiveShadow=true;body.add(m);return m},bezs=m=>{m.castShadow=false;body.add(m);return m};
 const kvadr=(w,h,d,m,x,y,z,o={})=>{const b=new T3.Mesh(new T3.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.rotation.set(o.rx||0,o.ry||0,o.rz||0);return add(b,!!o.st)};
 const bot=krivka(S.bot,lin),sh=krivka(S.sh,lin),dk=krivka(S.dk,lin),rf=krivka(S.rf,lin),[x0,x1]=S.L,[bT,bN]=S.b,Ra=S.R+.065,hub=S.R;
 let bok,sx=S.B+.44;
 const kridla=[];

 if(ct){ /* ---------- Cybertruck: rovné plechy podle skutečné siluety ---------- */
  const ocel=new T3.MeshStandardMaterial({color:LIN(S.barva),map:nerez(),metalness:.6,roughness:.62,envMapIntensity:.8,flatShading:true,side:2});
  const zs=krivka([[-2.85,.95],[-2.42,1],[2.64,1],[2.83,.93]],1),zt=krivka([[-2.85,.88],[.6,.74],[2.83,.85]],1),lift=y=>Math.min(1,Math.max(0,y));
  bok=(x,y)=>y<=sh(x)?zs(x)-.075*(1.3-y):zs(x)-.075*(1.3-sh(x))+(zt(x)-zs(x))*lift((y-sh(x))/Math.max(.02,rf(x)-sh(x)));
  const plech=(p,s,m,diry=[],e=0)=>{const o=tvar(p);o.holes=diry.map(q=>new T3.Path(q.map(v=>new T3.Vector2(...v))));let g=new T3.ShapeGeometry(o);const a=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i);uv.setXY(i,x*.32,y*.32);a.setZ(i,s*(bok(x,y)+e))}g=g.toNonIndexed();g.computeVertexNormals();return add(new T3.Mesh(g,m))};
  const [cR,cF]=S.ax,obl=(c,z,p)=>[[c+p,.56],[c+.46,1.13],[c-.46,1.13],[c-z,.56]];
  // spodní plech s lichoběžníkovými výřezy
  const spod=[[x0,sh(x0)],[-2.42,sh(-2.42)],[2.64,sh(2.64)],[x1,sh(x1)],[x1-.01,.78],[cF+.71,.78],[cF+.46,1.13],[cF-.46,1.13],[cF-.86,.56],[cR+.86,.56],[cR+.46,1.13],[cR-.46,1.13],[cR-.74,.78],[x0+.02,.78]];
  const T=x=>rf(x)-.055,D=x=>sh(x)+.035,xp=S.B;
  const oZ=[[-.72,D(-.72)],[xp-.035,D(xp)],[xp-.035,T(xp)],[-.62,T(-.62)]],oP=[[xp+.035,D(xp)],[1.62,D(1.62)],[1.62,T(1.62)],[.6,T(.6)-.012],[xp+.035,T(xp)]],oT=[[1.66,D(1.66)],[2.38,D(2.38)+.02],[1.66,T(1.66)]];
  const pas_=[[-.78,D(-.78)-.012],[2.5,D(2.5)],[.6,T(.6)+.012],[-.64,T(-.64)+.012]];
  for(const s of[1,-1]){plech(spod,s,ocel);plech([[x0,sh(x0)],[-2.42,sh(-2.42)],[2.64,sh(2.64)],[x1,sh(x1)],[x1,rf(x1)],[.6,rf(.6)],[x0,rf(x0)]],s,ocel,[oZ,oP,oT]);
   bezs(plech(pas_,s,cerna,[oZ,oP,oT],.004));bezs(plech(oZ,s,s>0?sklo:cire,[],-.012));bezs(plech(oT,s,sklo,[],-.012));if(s<0)bezs(plech(oP,s,cire,[],-.012));
   // spáry dveří, kliky (tlačítka), hrana ramene
   for(const x of[-.75,xp,1.56])bezs(plech([[x-.007,.57],[x+.007,.57],[x+.007,sh(x)+.02],[x-.007,sh(x)+.02]],s,spara,[],.009));
   for(const x of[xp-.17,1.36])bezs(plech([[x,sh(x)-.09],[x+.1,sh(x)-.09],[x+.1,sh(x)-.055],[x,sh(x)-.055]],s,cerna,[],.006));
   {const n=24,m=mrizka(2,n,(i,j)=>{const x=x0+(x1-x0)*i/(n-1);return[x,sh(x)-.008+j*.016,s*(bok(x,sh(x))+.004)]},new T3.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.35,side:2}));bezs(m)}
   bezs(plech([[x0+.1,.79],[x0+.13,.79],[x0+.13,sh(x0)-.02],[x0+.1,sh(x0)-.02]],s,spara,[],.004));
   // plastové lemy blatníků
   for(const[c,z,p]of[[cR,.74,.86],[cF,.86,.71]]){const y0=c==cR?.78:.56,y1=c==cR?.56:.78,o=[[c-z,c==cR?.78:.56],[c-.46,1.13],[c+.46,1.13],[c+p,y1],[c+p-.03,y1-.1],[c+p-.17,y1-.1],[c+.375,.995],[c-.375,.995],[c-z+.17,y0-.1],[c-z+.03,y0-.1]];
    const m=new T3.Mesh(new T3.ExtrudeGeometry(tvar(o),{depth:.09,bevelEnabled:true,bevelSize:.012,bevelThickness:.018,bevelSegments:1}),plast);m.position.z=s>0?.965:-1.055;add(m);
    const w=new T3.Mesh(new T3.ShapeGeometry(tvar([[c-z+.05,.4],[c-.42,1.1],[c+.42,1.1],[c+p-.05,.4]])),tma);w.position.set(0,0,s*.6);bezs(w)}
   kvadr(1.98,.17,.1,plast,(cR+cF)/2+.0,.475,s*.93);
   // koncové světlo a obrysovka na boku
   kvadr(.05,.07,.03,zadni,x0+.1,.72,s*.985);kvadr(.05,.05,.03,new T3.MeshBasicMaterial({color:LIN('#ff9a1f')}),x1-.13,.72,s*.955)}
  // vrch: kapota, čelní sklo, střecha, roleta korby
  const deska=(a,b,m,e=0,n=2)=>{const q=mrizka(2,n,(i,j)=>{const x=a+(b-a)*i/(n-1);return[x,rf(x)+e,(j?-1:1)*(zt(x)-.002)]},m);const g=q.geometry.toNonIndexed();g.computeVertexNormals();const u=[],p=g.attributes.position;for(let i=0;i<p.count;i++)u.push(p.getX(i)*.32,p.getZ(i)*.32);g.setAttribute('uv',new T3.Float32BufferAttribute(u,2));q.geometry=g;return add(q)};
  deska(1.92,x1,ocel);bezs(deska(.6,1.92,cire,.0));deska(-.62,.6,cerna);deska(x0+.06,-.62,plast,-.03);deska(x0,x0+.06,ocel);
  for(let i=0;i<26;i++){const x=x0+.12+i*.083;kvadr(.062,.02,zt(x)*2-.1,cerna,x,rf(x)-.018,0,{rz:Math.atan(.145)})}
  for(const s of[1,-1]){const r=mrizka(2,30,(i,j)=>{const x=x0+(2.0-x0)*i/29;return[x,rf(x)+.004,s*(zt(x)-j*.055)]},ocel);add(r)}
  const st=kvadr(.05,.02,1.2,svetlo,1.93,rf(1.93)+.012,0);st.visible=false;
  // předek: hrana, světelná lišta, nárazník
  const cel=(x,ys,za,zb,m,b=.05)=>add(mrizka(2,5,(i,j)=>{const q=i/2-1;return[x+b*(1-Math.abs(q)),ys[j],-q*(j?zb:za)]},m));
  cel(x1,[.78,1.12],.865,.89,ocel);cel(x1+.004,[1.12,1.185],.89,.9,cerna);const li=cel(x1+.012,[1.192,1.225],.9,.905,svetlo);li.castShadow=false;cel(x1,[1.225,1.285],.9,.85,ocel);
  for(const s of[1,-1])bezs(plech([[x1-.3,sh(x1-.3)-.045],[x1,sh(x1)-.045],[x1,sh(x1)-.02],[x1-.3,sh(x1-.3)-.032]],s,svetlo,[],.007));
  const naraz=(p,y,h)=>{const g=new T3.ExtrudeGeometry(tvar(p),{depth:h,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:1});g.rotateX(-Math.PI/2);const m=new T3.Mesh(g,plast);m.position.y=y;add(m)};
  naraz([[2.2,.9],[2.72,.93],[2.92,.78],[2.97,.4],[2.97,-.4],[2.92,-.78],[2.72,-.93],[2.2,-.9]],.47,.3);kvadr(.05,.07,1.1,tma,2.965,.6,0);for(const s of[1,-1])kvadr(.06,.045,.24,svetlo,2.925,.67,s*.66,{ry:s*.35});
  naraz([[-2.35,.93],[-2.86,.93],[-2.97,.78],[-2.97,-.78],[-2.86,-.93],[-2.35,-.93]],.5,.27);
  cel(x0,[.78,1.4],.94,.95,ocel,-.02);const zl=cel(x0-.01,[1.4,1.445],.95,.95,zadni,-.02);zl.castShadow=false;cel(x0,[1.445,1.52],.95,.88,ocel,-.02);
  kvadr(4.6,.16,1.5,plast,0,.52,0);kvadr(2.2,.05,1.7,plast,.75,1.3,0);
 }else{ /* ---------- oblá auta (a hranatý Roadster) ---------- */
  const prof=lin?krivka([[0,.92],[.12,.985],[.5,1],[1,.9]],1):krivka([[0,.9],[.12,.972],[.4,1],[.7,.99],[.79,.997],[.93,.962],[1,.905]]);
  const px=krivka([[0,.62],[.2,.92],[.5,1],[.8,.94],[1,.72]]);
  const plan=x=>{const a=x1-1.05,b=x0+.85;return lin?(x>a?1-.17*((x-a)/(x1-a))**1.5:x<b?1-.05*((b-x)/(b-x0)):1):x>a?1-.2*Math.pow((x-a)/(x1-a),2.2):x<b?1-.15*Math.pow((b-x)/(b-x0),2.2):1};
  const tt=(x,y)=>Math.min(1,Math.max(0,(y-bot(x))/(sh(x)-bot(x))));
  bok=(x,y)=>{const t=tt(x,y);let z=S.W*plan(x)*prof(t);for(const c of S.ax){const d=Math.hypot(x-c,y-hub)-Ra;if(d>-.01)z+=(lin?.045:.032)*Math.exp(-d*d*(lin?26:34))*(t<.88?1:(1-t)*8.3)}return z};
  // bod na povrchu; za hranou x1/x0 se plocha stáčí kolem čumáku/zádě
  const P=(u,y,e=0)=>{const k=u>x1?[x1,bN,1]:u<x0?[x0,bT,-1]:null;if(!k)return[u,y,bok(u,y)+e];const s=Math.min(1,Math.abs(u-k[0])/k[1]),n=lin?1.5:2.3,t=tt(k[0],y),z=bok(k[0],y)*Math.pow(1-Math.pow(s,n),1/n);return[k[0]+k[2]*(k[1]*s*px(t)+e*s),y,z+e*(1-s)]};
  const dolni=x=>{let y=bot(x);for(const c of S.ax){const d=Math.abs(x-c);if(d<Ra)y=Math.max(y,hub+Math.sqrt(Ra*Ra-d*d))}return y};
  let xs=[];for(let i=0;i<=80;i++)xs.push(x0+(x1-x0)*i/80);for(const c of S.ax){xs=xs.filter(x=>Math.abs(x-c)>Ra+.004);xs.push(c-Ra-.002,c+Ra+.002);for(let i=0;i<=26;i++)xs.push(c-Math.cos(i/26*Math.PI)*Ra)}xs.sort((a,b)=>a-b);
  const kon=[];for(let i=1;i<=14;i++)kon.push(Math.sin(i/14*Math.PI/2));const us=kon.map(s=>x0-bT*s).reverse().concat(xs,kon.map(s=>x1+bN*s)),cx=u=>Math.min(x1,Math.max(x0,u));
  const lem=S.lem||.07,hr_=(x)=>Math.max(dolni(x),bot(x)+lem);
  for(const s of[1,-1]){add(mrizka(18,us.length,(i,j)=>{const u=us[i],x=cx(u),a=hr_(x),y=a+(sh(x)-a)*j/17,p=P(u,y);p[2]*=s;return p},lak,s<0));
   add(mrizka(5,us.length,(i,j)=>{const u=us[i],x=cx(u),a=dolni(x),y=a+(hr_(x)-a)*j/4,p=P(u,y);p[2]*=s;return p},plast,s<0))}
  const pal=(uu,m)=>add(mrizka(17,uu.length,(i,j)=>{const u=uu[i],x=cx(u),p=P(u,sh(x)),q=j/8-1,c=Math.sqrt(Math.max(0,1-Math.pow(u>x1?(u-x1)/bN:u<x0?(x0-u)/bT:0,2)));return[p[0],sh(x)+(dk(x)-sh(x))*c*(1-Math.pow(Math.abs(q),lin?2:2.4)),-q*p[2]]},m));
  const cab=[S.rf[0][0]+.12,S.rf[S.rf.length-1][0]-.1];pal(us.filter(x=>x>=cab[1]-.02),lak);pal(us.filter(x=>x<=cab[0]+.06),lak);pal(us.filter(x=>x>=cab[0]&&x<=cab[1]),plast);
  {const m=new T3.Mesh(new T3.BoxGeometry(x1-x0-.3,.12,S.W*1.55),plast);m.position.set(0,Math.max(bot(0)+.06,.31),0);add(m)}
  for(const c of S.ax)for(const s of[1,-1]){const w=new T3.Mesh(new T3.CylinderGeometry(Ra+.005,Ra+.005,.4,28,1,true,Math.PI/2-.15,Math.PI+.3),plast);w.rotation.x=Math.PI/2;w.position.set(c,hub,s*(S.W-.24));bezs(w);const d=new T3.Mesh(new T3.CircleGeometry(Ra,24),tma);d.position.set(c,hub,s*(S.W-.43));bezs(d);
   if(S.id=='mx'||S.id=='my')bezs(mrizka(2,27,(i,j)=>{const a=-.12+(Math.PI+.24)*i/26,r=Ra-.004+j*.045,x=c+Math.cos(a)*r,y=Math.max(bot(x),hub+Math.sin(a)*r);return[x,y,s*(bok(x,y)+.005)]},plast))}
  // proužek / plocha na povrchu, i přes roh
  const pas=(pts,w,mat,eps=.005)=>{for(const s of[1,-1]){const q=[];for(let i=0;i<pts.length-1;i++)for(let k=0;k<8;k++){const t=k/8;q.push([pts[i][0]+(pts[i+1][0]-pts[i][0])*t,pts[i][1]+(pts[i+1][1]-pts[i][1])*t])}q.push(pts[pts.length-1]);
    bezs(mrizka(2,q.length,(i,j)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,p=P(q[i][0]-(b[1]-a[1])/l*w*(j-.5),q[i][1]+(b[0]-a[0])/l*w*(j-.5),eps);p[2]*=s;return p},mat))}};
  const plocha=(pts,mat,eps=.008)=>{const top=krivka(pts.map(p=>[p[0],p[1]])),dn=krivka(pts.map(p=>[p[0],p[2]])),a=pts[0][0],b=pts[pts.length-1][0];for(const s of[1,-1])bezs(mrizka(6,30,(i,j)=>{const u=a+(b-a)*(i/29),y=dn(u)+(top(u)-dn(u))*j/5,p=P(u,y,eps);p[2]*=s;return p},mat))};
  const y0=bot(0)+lem+.03,xA=S.B+1.2,xB=S.B,h1=x=>sh(cx(x));
  pas([[xA-.03,sh(xA)-.01],[xA+.03,.78],[xA-.02,y0]],.013,spara);pas([[xB,sh(xB)-.01],[xB-.015,.78],[xB-.03,y0]],.013,spara);
  if(S.dvere!=2){const c=S.ax[0]+Ra;pas([[xB-1.05,sh(xB-1)-.01],[xB-1.04,.95],[c+.06,.7],[c+.09,y0]],.013,spara);pas([[xB-.9,sh(xB-.8)-.115],[xB-.68,sh(xB-.6)-.115]],.03,spara)}
  pas([[xB+.1,sh(xB)-.115],[xB+.32,sh(xB+.3)-.115]],.03,spara);pas([[S.ax[0]+Ra+.05,y0-.005],[S.ax[1]-Ra-.05,y0-.005]],.011,spara);
  if(!lin){pas([[x0+.35,sh(x0+.35)-.2],[-.6,sh(-.6)-.22],[1.1,sh(1.1)-.22],[1.55,sh(1.55)-.19]],.006,new T3.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.2,side:2}),.004);
   pas([[S.ax[1]-Ra-.17,sh(1)-.2],[S.ax[1]-Ra-.07,sh(1)-.19]],.028,cerna)}
  // světla vpředu
  const N=x1+bN,ty=sh(x1);
  if(S.bar){plocha([[x1-.38,h1(x1-.38)-.028,h1(x1-.38)-.045],[x1,ty-.03,ty-.075],[N,ty-.03,ty-.075]],cerna,.006);plocha([[x1-.36,h1(x1-.36)-.03,h1(x1-.36)-.044],[x1,ty-.036,ty-.058],[N,ty-.036,ty-.058]],svetlo,.011);plocha([[x1-.2,ty-.14,ty-.15],[x1+.04,ty-.13,ty-.2],[x1+bN*.75,ty-.14,ty-.19]],cerna,.006);plocha([[x1-.02,ty-.145,ty-.185],[x1+bN*.55,ty-.15,ty-.18]],svetlo,.011)}
  else if(S.id=='rd'){plocha([[x1-.62,h1(x1-.62)-.02,h1(x1-.62)-.03],[x1-.1,h1(x1-.1)-.015,h1(x1-.1)-.13],[x1+.03,ty-.01,ty-.09]],cerna,.007);plocha([[x1-.34,h1(x1-.34)-.03,h1(x1-.34)-.05],[x1-.06,h1(x1-.06)-.03,h1(x1-.06)-.075]],svetlo,.013);plocha([[x1-.25,bot(x1)+.14,bot(x1)+.04],[x1,bot(x1)+.17,bot(x1)+.02],[N,bot(x1)+.17,bot(x1)+.02]],cerna,.008)}
  else{plocha([[x1-.56,h1(x1-.56)-.035,h1(x1-.56)-.05],[x1-.2,h1(x1-.2)-.03,h1(x1-.2)-.115],[x1+.02,ty-.03,ty-.13],[x1+bN*.62,ty-.075,ty-.13]],cerna,.006);plocha([[x1-.46,h1(x1-.46)-.042,h1(x1-.46)-.055],[x1-.1,h1(x1-.1)-.042,h1(x1-.1)-.066],[x1+bN*.55,ty-.082,ty-.1]],svetlo,.012);plocha([[x1-.2,h1(x1-.2)-.085,h1(x1-.2)-.105],[x1+bN*.3,ty-.095,ty-.118]],svetlo,.012)}
  if(S.id!='rd'){plocha([[x1+bN*.25,bot(x1)+.12,bot(x1)+.07],[N,bot(x1)+.14,bot(x1)+.04]],cerna,.007);pas([[x1+.02,bot(x1)+.17],[x1+.05,bot(x1)+.3]],.02,spara)}
  // zadní světla
  const K=x0-bT,tz=sh(x0);if(S.bar||S.id=='rd'){plocha([[K,tz-.04,tz-.085],[x0,tz-.04,tz-.085],[x0+.26,h1(x0+.26)-.05,h1(x0+.26)-.075]],zadni,.009)}else{plocha([[x0-bT*.8,tz-.06,tz-.16],[x0,tz-.03,tz-.17],[x0+.34,h1(x0+.34)-.055,h1(x0+.34)-.085]],cerna,.006);plocha([[x0-bT*.75,tz-.07,tz-.1],[x0,tz-.045,tz-.085],[x0+.3,h1(x0+.3)-.06,h1(x0+.3)-.08]],zadni,.012);plocha([[x0-bT*.75,tz-.12,tz-.15],[x0+.06,tz-.11,tz-.155]],zadni,.012)}
  plocha([[K,bot(x0)+.16,bot(x0)+.02],[x0+.05,bot(x0)+.13,bot(x0)+.02]],plast,.008);
  // kabina
  const yb=sh(0),zb=S.W*(lin?.86:.875),k=lin?.5:.42,zk=y=>zb-k*(y-yb),rx0=S.rf[0][0],rx1=S.rf[S.rf.length-1][0],tl=lin?.045:.05;
  const pr=[];for(let i=0;i<=60;i++)pr.push(rx0+(rx1-rx0)*i/60);if(lin){S.rf.forEach(q=>pr.push(q[0]));pr.sort((a,b)=>a-b)}
  // celé okno (DLO) s ostrým koncem vzadu, z něj dílčí skla
  const xe=S.x3??S.xe,lo=x=>sh(x)+.03+(x<xe+.5?Math.pow((xe+.5-x)/.5,2)*.07:0),hi=x=>rf(x)-tl-(x>S.ws?.012+Math.min(.03,(x-S.ws)*.03):0);
  const okno=(a,b,e=0)=>{const u=[],d=[];for(let i=0;i<=30;i++){const x=a+(b-a)*i/30,l=lo(x)-e,h=hi(x)+e;if(h>l+.012){u.push([x,h]);d.push([x,l])}}return u.concat(d.reverse())};
  const o1=okno(xB+.045,rx1),o2=okno(S.xe,xB-.045),o3=S.x3?okno(S.x3,S.xe-.055):[],dlo=okno(xe-.03,rx1,.022);
  const sklon=(g,s,e=0)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,s*(zk(p.getY(i))+e));g.computeVertexNormals();return g};
  const diry=()=>[o1,o2,o3].filter(q=>q.length>3).map(q=>new T3.Path(q.map(v=>new T3.Vector2(...v))));
  for(const s of[1,-1]){const o=tvar(pr.map(x=>[x,rf(x)]).concat([[rx1,sh(rx1)-.06],[rx0,sh(rx0)-.06]]));o.holes=diry();add(new T3.Mesh(sklon(new T3.ShapeGeometry(o),s),lak));bezs(new T3.Mesh(sklon(new T3.ShapeGeometry(o),s,-.04),cerna));
   const r=tvar(dlo);r.holes=diry();bezs(new T3.Mesh(sklon(new T3.ShapeGeometry(r),s,.005),cerna));
   for(const[q,i]of[[o1,0],[o2,1],[o3,1]])if(q.length>3&&(i||s<0))bezs(new T3.Mesh(sklon(new T3.ShapeGeometry(tvar(q)),s,-.012),s<0?cire:sklo))}
  const strecha=(a,b,m,e=0)=>{const xx=pr.filter(x=>x>=a-1e-6&&x<=b+1e-6);if(xx.length<2)return;return add(mrizka(13,xx.length,(i,j)=>{const x=xx[i],y=rf(x),z=zk(y)*(1-e),q=j/6-1;return[x,y+(lin?.012:.05)*(1-Math.pow(Math.abs(q),2.4)),-q*z]},m),m!==cire)};
  const blizko=v=>pr.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a),kr=blizko(S.ws),kz=blizko(S.rg);
  strecha(kr,rx1,cire);strecha(kz,kr,S.id=='cc'?lak:cerna);strecha(rx0,kz,S.plna?lak:sklo);
  for(const s of[1,-1])bezs(mrizka(3,pr.length,(i,j)=>{const x=pr[i],y=rf(x);return[x,y+[-.028,.006,.012][j],s*(zk(y)+[.008,.004,-.035][j])]},lak,s<0));
  if(S.trysky){ // Roadster: křídlo, sání za dveřmi, trysky, zadní žebra
   const k1=mrizka(3,2,(i,j)=>[[-2.42,-2.2,-1.92][j],[1.42,1.36,1.33][j],i?-1:1],lak);add(k1);const k2=mrizka(3,2,(i,j)=>[[-2.42,-2.2,-1.92][j],[1.39,1.33,1.32][j],i?-1:1],cerna);add(k2);
   for(const s of[1,-1]){const e=new T3.Mesh(new T3.ExtrudeGeometry(tvar([[-2.46,1.44],[-1.9,1.35],[-1.96,1.22],[-2.36,1.24]]),{depth:.025,bevelEnabled:false}),lak);e.position.z=s*1-.012;add(e);const n=new T3.Mesh(new T3.ExtrudeGeometry(tvar([[-2.2,1.34],[-2.05,1.33],[-1.75,1.1],[-1.95,1.1]]),{depth:.03,bevelEnabled:false}),cerna);n.position.z=s*.55-.015;add(n)}
   plocha([[-.98,.9,.44],[-.72,.86,.5],[-.36,.7,.62]],cerna,.012);plocha([[-.9,.82,.74],[-.5,.75,.7]],lak,.03);plocha([[-.92,.66,.6],[-.55,.66,.62]],lak,.03);
   for(let i=0;i<4;i++){const t=new T3.Mesh(new T3.CylinderGeometry(.085,.06,.14,16,1,true),chrom);t.rotation.z=Math.PI/2;t.position.set(-2.22,.68,-.48+i*.32);add(t)}
   for(let i=0;i<5;i++){const x=-.72-i*.17;kvadr(.1,.02,.9,cerna,x,rf(x)+.03,0,{rz:.32})}}
  if(!lin&&S.id!='cc')bezs(mrizka(2,11,(i,j)=>{const q=i/5-1,z=S.W*.82*q;return[x0-.02+Math.pow(Math.abs(q),2)*.1+j*.1,dk(x0+.1)+.03-Math.pow(Math.abs(q),2.4)*.06-j*.012,z]},S.id=='mx'||S.id=='ms'?cerna:lak));
 }

 /* ---------- společné: interiér, zrcátka, křídla, trysky, kola ---------- */
 const sill=sh(sx)+(ct?.035:.03),hr=rf(sx)-sill,dX=S.B+1.24;
 for(const z of[.42,-.42]){const g=new T3.Group,o=new T3.Mesh(new T3.BoxGeometry(.13,hr*.8,.46),interier);o.position.y=hr*.36;const h=new T3.Mesh(new T3.BoxGeometry(.1,hr*.24,.26),interier);h.position.set(-.03,hr*.84,0);g.add(o,h);g.position.set(S.B+.08,sill-.06,z);g.rotation.z=.2;body.add(g)}
 kvadr(.34,.08,S.W*1.5,interier,dX,sh(dX)+.02,0);kvadr(.03,.22,.42,cerna,dX-.13,sh(dX)+.16,-.02,{rz:.15});{const l=new T3.Mesh(new T3.PlaneGeometry(.38,.18),new T3.MeshBasicMaterial({color:LIN('#4aa8e8')}));l.position.set(dX-.148,sh(dX)+.16,-.02);l.rotation.y=-Math.PI/2;body.add(l)}
 if(S.id!='cc'){const v=new T3.Mesh(new T3.TorusGeometry(.14,.022,8,24),cerna);v.position.set(S.B+.98,sill+.1,.42);v.rotation.y=Math.PI/2-.35;body.add(v);
  for(const s of[1,-1]){const g=new T3.Group,o=ct?new T3.Mesh(new T3.ExtrudeGeometry(tvar([[-.11,-.05],[.06,-.06],[.13,.01],[.02,.075],[-.11,.07]]),{depth:.2,bevelEnabled:true,bevelSize:.01,bevelThickness:.01,bevelSegments:1}),cerna):new T3.Mesh(new T3.SphereGeometry(.1,18,12),lak);if(ct)o.position.z=s>0?.04:-.24;else{o.scale.set(.8,.58,1.05);o.position.z=s*.13}const n=new T3.Mesh(new T3.BoxGeometry(.05,.03,.16),cerna);n.position.set(.02,-.045,s*.04);g.add(o,n);const mx=ct?1.72:dX+.02;g.position.set(mx,sh(mx)+(ct?.1:.085),s*(bok(mx,sh(mx)+(ct?.1:0))-(ct?.0:.03)));body.add(g)}}
 if(S.kridla)for(const s of[1,-1]){const h=new T3.Group;h.position.set(S.B-.72,rf(S.B-.72)-.02,s*(S.W*.875-.42*(rf(S.B-.72)-sh(0))-.05));const p=[[-.52,0],[.5,.0],[.5,-.98],[-.2,-1.0],[-.52,-.62]];
   const a=new T3.Mesh(new T3.ExtrudeGeometry(tvar(p),{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),lak);a.castShadow=true;const o=new T3.Mesh(new T3.PlaneGeometry(.8,.42),cerna);o.position.set(0,-.34,s>0?.08:-.03);if(s<0){o.rotation.y=Math.PI}h.add(a,o);h.scale.setScalar(1.25);h.visible=false;body.add(h);kridla.push([h,s])}
 const proud=new T3.MeshBasicMaterial({color:LIN('#8fd0ff'),transparent:true,opacity:.42,depthWrite:false,side:2,toneMapped:false}),tr=[];
 const jet=(x,y,z,dir,r,l)=>{const g=new T3.Group;for(const[a,b]of[[1,1],[.5,.7]]){const c=new T3.Mesh(new T3.CylinderGeometry(r*a,r*.25*a,l*b,14,1,true),proud);c.position.y=-l*b/2;c.scale.y=-1;g.add(c)}g.position.set(x,y,z);if(dir=='z')g.rotation.z=-Math.PI/2;g.visible=false;body.add(g);tr.push([g,dir])};
 if(S.trysky){for(const x of[-1.75,-.55,.55,1.85])for(const z of[.75,-.75])jet(x,.28,z,'d',.14,1.5);for(let i=0;i<4;i++)jet(-2.27,.68,-.48+i*.32,'z',.12,1.3)}else for(const z of[.5,-.5])jet(x0-bT-.02,.55,z,'z',.16,1.5);
 // kola
 const kola=[],guma=new T3.MeshStandardMaterial({color:LIN('#141618'),roughness:.88}),rm=new T3.MeshStandardMaterial({color:LIN({aero:'#4a4f56',turbina:'#6b7077',ten:'#26292e',cyber:'#2a2d31',disk:'#b8944f',cerny:'#2d3035'}[S.rim]),metalness:.7,roughness:.34,envMapIntensity:1.2}),rl=new T3.MeshStandardMaterial({color:LIN('#aeb4bb'),metalness:.85,roughness:.25});
 const R=S.R,sir=ct?.29:.25,rr=R*(ct?.62:.76),pf=[[rr,-sir/2],[R-.045,-sir/2-.006],[R-.012,-sir/2+.03],[R,-sir/2+.07],[R,sir/2-.07],[R-.012,sir/2-.03],[R-.045,sir/2+.006],[rr,sir/2]].map(p=>new T3.Vector2(...p));
 for(const c of S.ax)for(const s of[1,-1]){const w=new T3.Group,o=new T3.Group;w.position.set(c,hub,s*(S.W-.145));w.add(o);G.add(w);if(s<0)w.rotation.y=Math.PI;const pr=(g,m,z=0,rx=0)=>{const q=new T3.Mesh(g,m);q.position.z=z;q.rotation.x=rx;o.add(q);return q};
  pr(new T3.LatheGeometry(pf,44),guma,0,Math.PI/2).castShadow=true;pr(new T3.TorusGeometry(R-.07,.004,4,44),plast,sir/2+.004);
  pr(new T3.CylinderGeometry(rr,rr,sir*.96,36,1,true),new T3.MeshStandardMaterial({color:LIN('#1c1f23'),metalness:.5,roughness:.5,side:2}),0,Math.PI/2);pr(new T3.TorusGeometry(rr-.008,.012,8,40),rm,sir/2-.006);
  const br=new T3.Mesh(new T3.CylinderGeometry(rr*.76,rr*.76,.03,30),chrom);br.rotation.x=Math.PI/2;w.add(br);const za=new T3.Mesh(new T3.CircleGeometry(rr,24),tma);za.position.z=-.03;w.add(za);const tm=new T3.Mesh(new T3.BoxGeometry(.09,rr*.8,.09),new T3.MeshStandardMaterial({color:LIN(S.id=='ms'||S.id=='rd'?'#d11a2a':'#50555c'),roughness:.5}));tm.position.set(-rr*.55,.02,.02);w.add(tm);
  if(ct)for(let i=0;i<30;i++){const q=new T3.Mesh(new T3.BoxGeometry(.045,.022,sir*.98),guma);const a=i/30*Math.PI*2;q.position.set(Math.cos(a)*(R-.008),Math.sin(a)*(R-.008),0);q.rotation.z=a+Math.PI/2;o.add(q)}
  const pap=(n,a,b,off,z=.02,ro=0,m=rm)=>{for(let i=0;i<n;i++){const q=new T3.Mesh(new T3.ExtrudeGeometry(tvar([[-a/2,.03],[a/2,.03],[b/2+off,rr-.006],[-b/2+off,rr-.006]]),{depth:.025,bevelEnabled:true,bevelSize:.006,bevelThickness:.008,bevelSegments:2}),m);q.position.z=sir/2-.05+z;q.rotation.z=i/n*Math.PI*2+ro;o.add(q)}};
  if(S.rim=='aero'){pap(5,.08,.17,.06);pap(5,.012,.014,-.03,.026,.0,rl);pap(5,.03,.06,-.02,.005,.62)}if(S.rim=='turbina'){pap(9,.035,.08,.08);pap(9,.008,.01,.045,.022,0,rl)}if(S.rim=='ten'){pap(5,.03,.034,.05);pap(5,.03,.034,-.05);pap(5,.022,.026,0,0,.63)}if(S.rim=='cerny'){pap(5,.06,.1,.05);pap(5,.02,.03,-.05,.0,.3)}
  if(S.rim=='cyber'){pap(7,.06,.085,.035);pap(7,.06,.085,-.035);pr(new T3.CylinderGeometry(.13,.14,.05,7),rm,sir/2-.005,Math.PI/2)}
  if(S.rim=='disk'){pr(new T3.CylinderGeometry(rr*1.02,rr*1.02,.03,44),rm,sir/2-.01,Math.PI/2);pr(new T3.TorusGeometry(rr*.62,.005,6,40),plast,sir/2+.006);pr(new T3.ConeGeometry(rr*.6,.03,40),rm,sir/2+.012,Math.PI/2)}
  pr(new T3.CylinderGeometry(.045,.05,.04,16),S.rim=='disk'?rm:cerna,sir/2-.003,Math.PI/2);kola.push({w,o,s,x:c})}
 return{G,body,kola,kridla,tr,S,sx,sill,hr,hub,bok:S.W,brzdy:zadni}}
// odlesky: malé studio s oblohou
function prostredi(R,nebe,zem,slunce){const s=new T3.Scene,c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,0,256);l.addColorStop(0,nebe[0]);l.addColorStop(.47,nebe[1]);l.addColorStop(.5,zem[0]);l.addColorStop(1,zem[1]);g.fillStyle=l;g.fillRect(0,0,512,256);
 g.fillStyle=slunce;g.filter='blur(6px)';g.fillRect(60,20,120,34);g.fillRect(300,34,150,22);g.fillRect(200,92,20,30);const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;
 s.add(new T3.Mesh(new T3.SphereGeometry(20,32,16),new T3.MeshBasicMaterial({map:t,side:1})));const p=new T3.PMREMGenerator(R),e=p.fromScene(s,.01).texture;p.dispose();return e}
