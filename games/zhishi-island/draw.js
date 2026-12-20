/* 小岛场景绘制：全部用 Canvas 画，颜色随季节、昼夜、天气变化 */
(function(){
const N=11;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const x=hex(a),y=hex(b);return `rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join(',')})`};
const GRASS=['#93d46c','#63c04c','#c8b455','#e9f2f5'];
const GRASS2=['#82c75b','#54ad3f','#b9a244','#d3e2e8'];
const SAND=['#f3e0a8','#f1d98f','#ecd197','#e4e1d8'];
const SEA=['#4cb8e2','#3fb0e8','#4aa6c9','#78b0c6'];
const hash=(x,y,k)=>{let h=(x*374761393+y*668265263+(k||0)*2147483647)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295};
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function sh(c,cx,cy,s,k){const kk=k||1;c.fillStyle='rgba(18,48,34,.10)';c.beginPath();c.ellipse(cx,cy+.32*s,.35*s*kk,.115*s*kk,0,0,7);c.fill();c.fillStyle='rgba(18,48,34,.17)';c.beginPath();c.ellipse(cx,cy+.3*s,.27*s*kk,.085*s*kk,0,0,7);c.fill()}
function circ(c,x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()}

function tree(c,cx,cy,s,e,t,kind){
  sh(c,cx,cy,s);
  const w=Math.sin(t*1.3+cx*.05)*.012*s;
  c.fillStyle='#8a5a34';c.fillRect(cx-.05*s,cy-.04*s,.1*s,.34*s);c.fillStyle='rgba(255,220,180,.45)';c.fillRect(cx-.035*s,cy-.04*s,.025*s,.34*s);
  const se=e.season;
  if(se===3){
    c.strokeStyle='#7b5230';c.lineWidth=.045*s;c.lineCap='round';
    [[0,-.05,-.2,-.3],[0,-.05,.2,-.28],[0,-.05,0,-.38],[-.1,-.2,-.26,-.22],[.1,-.18,.25,-.16]].forEach(p=>{c.beginPath();c.moveTo(cx+p[0]*s,cy+p[1]*s);c.lineTo(cx+p[2]*s+w,cy+p[3]*s);c.stroke()});
    circ(c,cx-.2*s+w,cy-.3*s,.06*s,'#fff');circ(c,cx+.2*s+w,cy-.28*s,.06*s,'#fff');circ(c,cx+w,cy-.38*s,.07*s,'#fff');
    return;
  }
  let a,b;
  if(kind==='sakura'&&se===0){a='#f7bcd2';b='#f198b9'}
  else if(kind==='maple'&&se===2){a='#d8432a';b='#f08a2b'}
  else if(kind==='maple'&&se===0){a='#8fcf6a';b='#6fbf55'}
  else {a=['#6fc45a','#2f8f3f','#e0782a'][se];b=['#58b04a','#247a35','#c8431f'][se]}
  circ(c,cx-.15*s+w,cy-.02*s,.18*s,b);circ(c,cx+.15*s+w,cy-.02*s,.18*s,b);
  const tg=c.createRadialGradient(cx-.09*s+w,cy-.3*s,.04*s,cx+w,cy-.16*s,.31*s);
  tg.addColorStop(0,mix('#ffffff',a,.5));tg.addColorStop(.55,a);tg.addColorStop(1,b);
  circ(c,cx+w,cy-.18*s,.25*s,tg);
  circ(c,cx-.11*s+w,cy-.31*s,.065*s,'rgba(255,255,255,.38)');circ(c,cx+.13*s+w,cy-.1*s,.045*s,'rgba(255,255,255,.2)');
  if(se===1&&!kind)[[-.15,-.14],[.13,-.22],[.03,-.03],[-.05,-.3]].forEach(p=>circ(c,cx+p[0]*s+w,cy+p[1]*s,.028*s,'#ff8a5c'));
  if(kind==='sakura'&&se===0)[[-.19,-.22],[.17,-.3],[.06,-.09],[-.02,-.36]].forEach(p=>circ(c,cx+p[0]*s+w,cy+p[1]*s,.03*s,'#fff0f5'));
}
function flower(c,cx,cy,s,e,t){
  sh(c,cx,cy,s,.8);
  const cols=[['#ff8fb1','#ffd35c','#ffffff'],['#ff6b6b','#ffd93b','#b388ff'],['#f2a03d','#c0503a','#e8c25a'],null][e.season];
  const pts=[[-.16,.05],[.14,0],[0,.16],[.02,-.12]];
  pts.forEach((p,i)=>{
    const x=cx+p[0]*s,y=cy+p[1]*s+Math.sin(t*2+i)*.01*s;
    if(!cols){circ(c,x,y+.04*s,.1*s,'#ffffff');circ(c,x+.03*s,y+.02*s,.025*s,'#d94b4b');return}
    c.strokeStyle='#3f8f3a';c.lineWidth=.03*s;c.beginPath();c.moveTo(x,y+.1*s);c.lineTo(x,y);c.stroke();
    for(let j=0;j<5;j++){const pa=j/5*6.283+i*1.3;circ(c,x+Math.cos(pa)*.045*s,y+Math.sin(pa)*.045*s,.042*s,cols[i%3])}circ(c,x,y,.032*s,'#fff3b0');circ(c,x-.01*s,y-.01*s,.012*s,'#f2b63d');
  });
}
function sunflower(c,cx,cy,s,e,t){
  sh(c,cx,cy,s,.8);const w=e.season===3;
  c.strokeStyle=w?'#8a7a52':'#3f8f3a';c.lineWidth=.05*s;c.beginPath();c.moveTo(cx,cy+.3*s);c.lineTo(cx,cy-.12*s);c.stroke();
  c.fillStyle=w?'#8a7a52':'#4fae48';c.beginPath();c.ellipse(cx-.12*s,cy+.12*s,.1*s,.045*s,-.5,0,7);c.fill();
  const y=cy-.18*s+(w?.07*s:0);
  for(let i=0;i<10;i++){const a=i/10*6.283+t*.1;circ(c,cx+Math.cos(a)*.14*s,y+Math.sin(a)*.14*s,.055*s,w?'#b79b4c':'#ffcc1f')}
  circ(c,cx,y,.1*s,w?'#4a3a22':'#7a4a1c');
  if(w)circ(c,cx,y-.1*s,.07*s,'#fff');
}
function snowman(c,cx,cy,s,e){
  if(e.season!==3){ // 不是冬天：融化成水洼
    c.fillStyle='rgba(120,180,220,.75)';c.beginPath();c.ellipse(cx,cy+.15*s,.3*s,.14*s,0,0,7);c.fill();
    c.fillStyle='#333';rr(c,cx-.1*s,cy+.1*s,.2*s,.05*s,3);c.fill();c.fillStyle='#e8743b';c.beginPath();c.moveTo(cx+.12*s,cy+.15*s);c.lineTo(cx+.28*s,cy+.17*s);c.lineTo(cx+.12*s,cy+.2*s);c.fill();return;
  }
  sh(c,cx,cy,s);circ(c,cx,cy+.14*s,.2*s,'#fff');circ(c,cx,cy-.1*s,.15*s,'#fff');
  c.fillStyle='#333';rr(c,cx-.12*s,cy-.34*s,.24*s,.12*s,3);c.fill();c.fillRect(cx-.17*s,cy-.23*s,.34*s,.03*s);
  circ(c,cx-.05*s,cy-.13*s,.015*s,'#222');circ(c,cx+.05*s,cy-.13*s,.015*s,'#222');
  c.fillStyle='#e8743b';c.beginPath();c.moveTo(cx,cy-.1*s);c.lineTo(cx+.14*s,cy-.07*s);c.lineTo(cx,cy-.05*s);c.fill();
  c.fillStyle='#d94b4b';c.fillRect(cx-.14*s,cy-.03*s,.28*s,.04*s);
}
function bush(c,cx,cy,s,e){
  sh(c,cx,cy,s);const g=['#4fae48','#2f8f3f','#9a8a3c','#7aa58a'][e.season];
  circ(c,cx-.14*s,cy+.1*s,.16*s,g);circ(c,cx+.14*s,cy+.1*s,.16*s,g);circ(c,cx,cy,.2*s,mix(g,'#ffffff',.12));
  circ(c,cx-.07*s,cy-.09*s,.07*s,'rgba(255,255,255,.3)');circ(c,cx+.1*s,cy-.04*s,.045*s,'rgba(255,255,255,.18)');
  if(e.season===3){circ(c,cx,cy-.12*s,.1*s,'#fff');circ(c,cx-.14*s,cy,.07*s,'#fff')}
  else if(e.season<2)[[-.1,.05],[.1,.12],[.02,-.06]].forEach(p=>circ(c,cx+p[0]*s,cy+p[1]*s,.025*s,e.season?'#ff5a5a':'#ffffff'));
}
function bench(c,cx,cy,s,e){
  sh(c,cx,cy,s,1.1);c.fillStyle='#6b4528';c.fillRect(cx-.28*s,cy+.1*s,.06*s,.18*s);c.fillRect(cx+.22*s,cy+.1*s,.06*s,.18*s);
  c.fillStyle='#b9824f';rr(c,cx-.32*s,cy+.02*s,.64*s,.1*s,3);c.fill();rr(c,cx-.32*s,cy-.16*s,.64*s,.08*s,3);c.fill();rr(c,cx-.32*s,cy-.06*s,.64*s,.07*s,3);c.fill();
  c.strokeStyle='rgba(90,55,25,.35)';c.lineWidth=Math.max(1,.012*s);[-.12,-.025,.07].forEach(dy=>{c.beginPath();c.moveTo(cx-.29*s,cy+dy*s);c.lineTo(cx+.29*s,cy+dy*s);c.stroke()});
  if(e.season===3){c.fillStyle='#fff';rr(c,cx-.32*s,cy-.19*s,.64*s,.05*s,3);c.fill()}
}
function lamp(c,cx,cy,s,e){
  sh(c,cx,cy,s,.7);c.fillStyle='#3d4a4a';c.fillRect(cx-.025*s,cy-.28*s,.05*s,.56*s);rr(c,cx-.08*s,cy+.24*s,.16*s,.06*s,3);c.fill();
  const on=e.light<.6;
  if(on){const hg=c.createRadialGradient(cx,cy-.32*s,0,cx,cy-.32*s,.42*s);hg.addColorStop(0,'rgba(255,227,138,.55)');hg.addColorStop(1,'rgba(255,227,138,0)');c.fillStyle=hg;c.fillRect(cx-.42*s,cy-.74*s,.84*s,.84*s)}
  circ(c,cx,cy-.32*s,.09*s,on?'#ffe38a':'#c9d6d6');circ(c,cx-.03*s,cy-.35*s,.03*s,'rgba(255,255,255,.75)');
  if(on)e.lights.push({x:cx,y:cy-.32*s,r:s*1.5});
}
function fence(c,cx,cy,s,e){
  c.fillStyle='#fffaf0';c.strokeStyle='#cbbf9f';c.lineWidth=1;
  for(let i=-2;i<=2;i++){rr(c,cx+i*.15*s-.04*s,cy-.1*s,.08*s,.34*s,[3,3,0,0]);c.fill();c.stroke()}
  c.fillStyle='#e6dcc0';c.fillRect(cx-.36*s,cy,.72*s,.05*s);c.fillRect(cx-.36*s,cy+.14*s,.72*s,.05*s);
  if(e.season===3){c.fillStyle='#fff';for(let i=-2;i<=2;i++)c.fillRect(cx+i*.15*s-.04*s,cy-.13*s,.08*s,.04*s)}
}
function pond(c,cx,cy,s,e,t){
  const ice=e.season===3;
  if(ice)c.fillStyle='#cfe6ee';else{const pg=c.createRadialGradient(cx-.12*s,cy-.06*s,.05*s,cx,cy+.04*s,.45*s);pg.addColorStop(0,'#7fd0ef');pg.addColorStop(1,'#2f8fc4');c.fillStyle=pg}
  c.beginPath();c.ellipse(cx,cy+.04*s,.4*s,.3*s,0,0,7);c.fill();
  if(!ice){c.fillStyle=`rgba(255,255,255,${.35+.3*Math.sin(t*2.4)})`;c.beginPath();c.ellipse(cx-.16*s,cy-.08*s,.09*s,.03*s,-.4,0,7);c.fill()}
  c.strokeStyle=ice?'#fff':'rgba(255,255,255,.55)';c.lineWidth=.03*s;c.beginPath();c.ellipse(cx,cy+.04*s,.4*s,.3*s,0,0,7);c.stroke();
  if(!ice){const r=((t*.5)%1)*.2*s;c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;c.beginPath();c.ellipse(cx-.08*s,cy,r,r*.7,0,0,7);c.stroke();
    if(e.season===1){circ(c,cx+.14*s,cy+.1*s,.07*s,'#3f9a4a');circ(c,cx+.14*s,cy+.1*s,.025*s,'#ff9bbb')}}
}
function tent(c,cx,cy,s,e,t){
  sh(c,cx,cy,s,1.3);c.fillStyle='#e8743b';c.beginPath();c.moveTo(cx,cy-.3*s);c.lineTo(cx+.36*s,cy+.28*s);c.lineTo(cx-.36*s,cy+.28*s);c.fill();
  c.fillStyle='#f7a15f';c.beginPath();c.moveTo(cx,cy-.3*s);c.lineTo(cx+.36*s,cy+.28*s);c.lineTo(cx+.08*s,cy+.28*s);c.fill();
  c.fillStyle='#5a2d14';c.beginPath();c.moveTo(cx,cy-.02*s);c.lineTo(cx+.12*s,cy+.28*s);c.lineTo(cx-.12*s,cy+.28*s);c.fill();
  const fw=Math.sin((t||0)*5)*.02*s;c.strokeStyle='#8a5a34';c.lineWidth=Math.max(1.5,.02*s);c.beginPath();c.moveTo(cx,cy-.3*s);c.lineTo(cx,cy-.44*s);c.stroke();
  c.fillStyle='#ffd35c';c.beginPath();c.moveTo(cx,cy-.44*s);c.lineTo(cx+.15*s,cy-.4*s+fw);c.lineTo(cx,cy-.35*s);c.fill();
}
function fountain(c,cx,cy,s,e,t){
  sh(c,cx,cy,s,1.3);c.fillStyle='#b9c3c8';c.beginPath();c.ellipse(cx,cy+.1*s,.4*s,.26*s,0,0,7);c.fill();
  c.fillStyle=e.season===3?'#dff0f5':'#58b9e6';c.beginPath();c.ellipse(cx,cy+.08*s,.33*s,.2*s,0,0,7);c.fill();
  c.fillStyle='#b9c3c8';c.fillRect(cx-.04*s,cy-.2*s,.08*s,.26*s);
  if(e.season!==3)for(let i=0;i<8;i++){const p=((t*.9+i/8)%1),a=(i/8-.5)*2;circ(c,cx+a*.22*s*p,cy-.22*s+(p*p*.5-.28*p)*s*.9,.025*s,'rgba(160,220,255,.9)')}
}
function windmill(c,cx,cy,s,e,t){
  sh(c,cx,cy,s,1.2);c.fillStyle='#e9dcc3';c.beginPath();c.moveTo(cx-.16*s,cy+.3*s);c.lineTo(cx-.1*s,cy-.14*s);c.lineTo(cx+.1*s,cy-.14*s);c.lineTo(cx+.16*s,cy+.3*s);c.fill();
  c.fillStyle='#c4573b';c.beginPath();c.moveTo(cx-.14*s,cy-.14*s);c.lineTo(cx,cy-.3*s);c.lineTo(cx+.14*s,cy-.14*s);c.fill();
  c.save();c.translate(cx,cy-.14*s);c.rotate(t*.8);c.fillStyle='#fffaf0';c.strokeStyle='#bfae8a';
  for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.fillRect(-.02*s,0,.04*s,.34*s);rr(c,.02*s,.06*s,.1*s,.26*s,2);c.fill();c.stroke()}
  c.restore();circ(c,cx,cy-.14*s,.04*s,'#6b4528');
  c.fillStyle='#8a5a34';rr(c,cx-.05*s,cy+.13*s,.1*s,.17*s,[4,4,0,0]);c.fill();
  c.fillStyle=e.light<.6?'#ffd966':'#9fd3ea';c.fillRect(cx-.035*s,cy-.02*s,.07*s,.07*s);
}
function house(c,cx,cy,s,e){
  sh(c,cx,cy,s,1.4);c.fillStyle='#f6ead0';rr(c,cx-.3*s,cy-.06*s,.6*s,.38*s,4);c.fill();
  if(e.season===3)c.fillStyle='#f4f8fa';else{const rg=c.createLinearGradient(cx,cy-.34*s,cx,cy-.02*s);rg.addColorStop(0,'#ef7355');rg.addColorStop(1,'#c9452f');c.fillStyle=rg}
  c.beginPath();c.moveTo(cx-.38*s,cy-.04*s);c.lineTo(cx,cy-.34*s);c.lineTo(cx+.38*s,cy-.04*s);c.fill();
  c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=Math.max(1.5,.02*s);c.beginPath();c.moveTo(cx-.3*s,cy-.1*s);c.lineTo(cx,cy-.33*s);c.stroke();
  if(e.season===3){c.fillStyle='#e2574a';c.fillRect(cx-.38*s,cy-.05*s,.76*s,.025*s)}
  c.fillStyle='#8a5a34';rr(c,cx-.06*s,cy+.12*s,.12*s,.2*s,[4,4,0,0]);c.fill();circ(c,cx+.035*s,cy+.23*s,.014*s,'#ffd35c');
  [-.24,.14].forEach(dx=>{c.fillStyle='#fffaf0';c.fillRect(cx+(dx-.012)*s,cy+.028*s,.124*s,.124*s);c.fillStyle=e.light<.6?'#ffd966':'#9fd3ea';c.fillRect(cx+dx*s,cy+.04*s,.1*s,.1*s);c.strokeStyle='rgba(120,90,60,.55)';c.lineWidth=Math.max(1,.012*s);c.beginPath();c.moveTo(cx+(dx+.05)*s,cy+.04*s);c.lineTo(cx+(dx+.05)*s,cy+.14*s);c.moveTo(cx+dx*s,cy+.09*s);c.lineTo(cx+(dx+.1)*s,cy+.09*s);c.stroke()});
  c.fillStyle='rgba(150,140,120,.55)';[0,1].forEach(i=>{c.beginPath();c.ellipse(cx+(i?.03:-.02)*s,cy+(.37+i*.09)*s,.07*s,.028*s,0,0,7);c.fill()});
  if(e.light<.6)e.lights.push({x:cx,y:cy+.1*s,r:s*1.2});
  c.fillStyle='#8a4a3a';c.fillRect(cx+.16*s,cy-.3*s,.07*s,.14*s);
  if(e.season===3||e.weather==='snow'){}
}
window.ITEMS=[
  {id:'tree',n:'大树',cost:12,lvl:1,d:tree},
  {id:'flower',n:'花丛',cost:8,lvl:1,d:flower},
  {id:'bush',n:'灌木',cost:6,lvl:1,d:bush},
  {id:'fence',n:'篱笆',cost:5,lvl:1,d:fence},
  {id:'bench',n:'长椅',cost:22,lvl:1,d:bench},
  {id:'lamp',n:'路灯',cost:30,lvl:2,d:lamp},
  {id:'pond',n:'小池塘',cost:45,lvl:2,d:pond},
  {id:'tent',n:'帐篷',cost:70,lvl:3,d:tent},
  {id:'fountain',n:'喷泉',cost:130,lvl:4,d:fountain},
  {id:'windmill',n:'风车',cost:160,lvl:4,d:windmill},
  {id:'sakura',n:'樱花树',cost:35,lvl:1,season:0,d:(c,x,y,s,e,t)=>tree(c,x,y,s,e,t,'sakura')},
  {id:'sunflower',n:'向日葵',cost:20,lvl:1,season:1,d:sunflower},
  {id:'maple',n:'枫树',cost:35,lvl:1,season:2,d:(c,x,y,s,e,t)=>tree(c,x,y,s,e,t,'maple')},
  {id:'snowman',n:'雪人',cost:25,lvl:1,season:3,d:snowman}
];
window.SEASON_NAMES=['春','夏','秋','冬'];
const IT={};ITEMS.forEach(i=>IT[i.id]=i);IT.house={d:house};

/* ---------- 粒子：雨、雪、花瓣、落叶、萤火虫 ---------- */
let P=[];
function spawn(kind,W){
  const r=Math.random;
  if(kind==='rain')return{k:kind,x:r()*W,y:-10,vx:-60,vy:620+r()*200,s:1};
  if(kind==='snow')return{k:kind,x:r()*W,y:-10,vx:(r()-.5)*30,vy:50+r()*60,s:2+r()*2.5,p:r()*6};
  if(kind==='petal')return{k:kind,x:r()*W,y:-10,vx:20+r()*30,vy:35+r()*25,s:3+r()*2,p:r()*6,col:'#f9bfd3'};
  if(kind==='leaf')return{k:kind,x:r()*W,y:-10,vx:15+r()*30,vy:40+r()*30,s:4+r()*2,p:r()*6,col:['#e0782a','#c8431f','#e8b030'][Math.floor(r()*3)]};
  return{k:'fly',x:r()*W,y:r()*W,vx:0,vy:0,s:2.2,p:r()*6};
}
function particles(c,env,W,dt,t){
  const want={rain:env.weather==='rain'?120:0,snow:env.weather==='snow'?90:0,
    petal:env.season===0&&env.weather==='clear'?16:0,leaf:env.season===2&&env.weather!=='rain'?14:0,
    fly:env.season===1&&env.light<.5?18:0};
  for(const k in want){const n=P.filter(p=>p.k===k).length;if(n<want[k]&&Math.random()<.5)P.push(spawn(k,W));}
  P=P.filter(p=>!(want[p.k]===0));
  for(const p of P){
    if(p.k==='fly'){p.x+=Math.cos(t*.7+p.p)*18*dt;p.y+=Math.sin(t*.9+p.p*2)*14*dt;}
    else{p.x+=p.vx*dt+(p.k==='rain'?0:Math.sin(t*2+p.p)*12*dt);p.y+=p.vy*dt}
    if(p.y>W+10||p.x>W+20||p.x<-20){Object.assign(p,spawn(p.k,W));if(p.k==='fly'){}}
    if(p.k==='rain'){c.strokeStyle='rgba(190,215,255,.75)';c.lineWidth=1.5;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+p.vx*.025,p.y-p.vy*.025);c.stroke()}
    else if(p.k==='fly'){const a=.5+.5*Math.sin(t*3+p.p);c.fillStyle=`rgba(255,240,120,${.35+.6*a})`;c.beginPath();c.arc(p.x,p.y,p.s+a*1.5,0,7);c.fill()}
    else{c.fillStyle=p.k==='snow'?'#fff':p.col;c.beginPath();c.ellipse(p.x,p.y,p.s,p.k==='snow'?p.s:p.s*.6,p.p+t,0,7);c.fill()}
  }
}

/* ---------- 主绘制 ---------- */
window.Scene={N,
  drawItem(c,id,cx,cy,s,env,t){env.lights=env.lights||[];IT[id].d(c,cx,cy,s,env,t)},
  draw(c,st,env,t,dt,ch,tool,hoverOK){
    const W=c.canvas.width,T=W/N,se=env.season,L=env.light;env.lights=[];
    c.clearRect(0,0,W,W);
    const sg=c.createLinearGradient(0,0,0,W);
    sg.addColorStop(0,mix('#0d2148',mix(SEA[se],'#ffffff',.3),.25+L*.75));
    sg.addColorStop(.55,mix('#14305a',SEA[se],L));
    sg.addColorStop(1,mix('#0a1836',mix(SEA[se],'#0b5f86',.45),.25+L*.75));
    c.fillStyle=sg;c.fillRect(0,0,W,W);
    // 星星（夜里在海面上闪烁，陆地会盖住岛上的部分）
    if(L<.55)for(let i=0;i<80;i++){const sx=hash(i,7,1)*W,sy=hash(3,i,2)*W,tw=.35+.65*Math.abs(Math.sin(t*1.6+i*1.7));
      c.fillStyle=`rgba(255,255,240,${Math.min(.9,(0.55-L)*1.5*tw)})`;c.beginPath();c.arc(sx,sy,.8+hash(i,i,3)*1.7,0,7);c.fill()}
    // 太阳 / 月亮光晕（右上角海面，岛屿开垦不到的角落）
    const sunX=W*.88,sunY=W*.1;
    if(L>.25){const og=c.createRadialGradient(sunX,sunY,0,sunX,sunY,W*.36);
      og.addColorStop(0,`rgba(255,216,120,${.5*L})`);og.addColorStop(1,'rgba(255,216,120,0)');c.fillStyle=og;c.fillRect(0,0,W,W);
      const sd=c.createRadialGradient(sunX-W*.015,sunY-W*.015,0,sunX,sunY,W*.048);
      sd.addColorStop(0,'#fff9dd');sd.addColorStop(1,'#ffd35c');circ(c,sunX,sunY,W*.045,sd)}
    if(L<.75){const mg=c.createRadialGradient(sunX,sunY,0,sunX,sunY,W*.3);
      mg.addColorStop(0,`rgba(195,218,255,${.42*(1-L)})`);mg.addColorStop(1,'rgba(195,218,255,0)');c.fillStyle=mg;c.fillRect(0,0,W,W);
      circ(c,sunX,sunY,W*.04,'#f2f6ff');circ(c,sunX-W*.013,sunY-W*.008,W*.009,'#d7e1f2');circ(c,sunX+W*.014,sunY+W*.012,W*.007,'#d7e1f2');circ(c,sunX+W*.006,sunY-W*.018,W*.005,'#d7e1f2')}
    // 海浪
    c.lineWidth=2;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      if(st.land[y][x])continue;
      for(let k=0;k<2;k++){const hx=hash(x,y,k),hy=hash(y,x,k+3);
        const a=.15+.25*Math.sin(t*1.2+hx*9);c.strokeStyle=`rgba(255,255,255,${a*(.4+L*.6)})`;
        c.beginPath();c.arc(x*T+T*(.2+.6*hx),y*T+T*(.2+.6*hy),T*.1,3.6,5.8);c.stroke()}
    }
    for(let i=0;i<52;i++){const px=hash(i,11,5)*W,py=hash(13,i,6)*W,tw=Math.sin(t*2.2+i*2.39);
      if(tw<.25)continue;const a=(tw-.25)*.75*(.35+L*.65),r=2.5+3*tw;
      c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=1.4;c.lineCap='round';c.beginPath();
      c.moveTo(px-r,py);c.lineTo(px+r,py);c.moveTo(px,py-r);c.lineTo(px,py+r);c.stroke()}
    const land=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&st.land[y][x];
    const sand=mix('#3a3f52',SAND[se],.35+L*.65),g1=mix('#2a4a3a',GRASS[se],.4+L*.6);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      if(!st.land[y][x])continue;
      const u=land(x,y-1),d=land(x,y+1),l=land(x-1,y),r=land(x+1,y),R=T*.38,m=T*.13;
      const rad=[(!u&&!l)?R:0,(!u&&!r)?R:0,(!d&&!r)?R:0,(!d&&!l)?R:0];
      c.fillStyle=sand;rr(c,x*T-(l?1:0),y*T-(u?1:0),T+(l?1:0)+(r?1:0)+0,T+(u?1:0)+(d?1:0),rad);c.fill();
      const gx=x*T+(l?0:m),gy=y*T+(u?0:m),gw=T-(l?0:m)-(r?0:m)+(r?1:0),gh=T-(u?0:m)-(d?0:m)+(d?1:0);
      c.fillStyle=g1;rr(c,gx-(l?1:0),gy-(u?1:0),gw+(l?1:0),gh+(u?1:0),rad.map(v=>v?v*.7:0));c.fill();
      if((x+y)%2===0){c.fillStyle=se===3?'rgba(120,160,190,.07)':'rgba(255,255,230,.07)';rr(c,gx-(l?1:0),gy-(u?1:0),gw+(l?1:0),gh+(u?1:0),rad.map(v=>v?v*.7:0));c.fill()}
    }
    // 海岸泡沫：沿着靠海的沙滩边轻轻起伏
    c.strokeStyle=`rgba(255,255,255,${(.3+.18*Math.sin(t*2))*(.4+L*.6)})`;c.lineWidth=2.5;c.lineCap='round';
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!st.land[y][x])continue;const wob=Math.sin(t*2+x*1.3+y)*1.6;
      c.beginPath();
      if(!land(x,y-1)){c.moveTo(x*T+5,y*T+3.5+wob);c.quadraticCurveTo(x*T+T/2,y*T+1.5+wob,(x+1)*T-5,y*T+3.5+wob)}
      if(!land(x,y+1)){c.moveTo(x*T+5,(y+1)*T-3.5-wob);c.quadraticCurveTo(x*T+T/2,(y+1)*T-1.5-wob,(x+1)*T-5,(y+1)*T-3.5-wob)}
      if(!land(x-1,y)){c.moveTo(x*T+3.5+wob,y*T+5);c.quadraticCurveTo(x*T+1.5+wob,y*T+T/2,x*T+3.5+wob,(y+1)*T-5)}
      if(!land(x+1,y)){c.moveTo((x+1)*T-3.5-wob,y*T+5);c.quadraticCurveTo((x+1)*T-1.5-wob,y*T+T/2,(x+1)*T-3.5-wob,(y+1)*T-5)}
      c.stroke()}
    c.fillStyle=mix('#1f3a30',GRASS2[se],.4+L*.6);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!st.land[y][x])continue;
      for(let k=0;k<3;k++){const px=x*T+T*(.2+.6*hash(x,y,k)),py=y*T+T*(.2+.6*hash(y,x,k+7));
        c.beginPath();c.ellipse(px,py,T*.06,T*.025,0,0,7);c.fill()}
      if(se<3){c.strokeStyle=mix('#1f3a30',GRASS2[se],.25+L*.6);c.lineWidth=1.4;c.lineCap='round';
        for(let k=0;k<5;k++){const px=x*T+T*(.14+.72*hash(x*3,y,k+11)),py=y*T+T*(.2+.68*hash(y*3,x,k+17)),sw=Math.sin(t*1.8+px*.05)*1.6;
          c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+sw,py-T*.05,px+sw*1.6,py-T*.09);c.stroke()}}
      if(se<2&&hash(x,y,23)>.68){const px=x*T+T*(.25+.5*hash(x,y,29)),py=y*T+T*(.3+.45*hash(y,x,31));
        circ(c,px,py,2.6,se===0?'#ffb7cf':'#fff3b0');circ(c,px,py,1.1,'#f2a03d')}}
    // 物件（按行排序，小人也参与排序）
    const list=[];
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const id=st.items[y][x];if(id)list.push({y:y+.5,f:()=>IT[id].d(c,x*T+T/2,y*T+T/2,T,env,t)})}
    list.push({y:ch.y+.5,f:()=>this.char(c,ch,T,t)});
    list.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
    if(env.weather!=='rain')for(let i=0;i<3;i++){
      const cxx=((t*(7+i*2.5)+i*W*.48)%(W*1.55))-W*.28,cyy=W*(.16+i*.32)+Math.sin(t*.3+i*2)*9;
      c.fillStyle=`rgba(28,58,78,${.05+.07*L})`;
      [[0,0,.15],[.11,.02,.11],[-.11,.025,.1]].forEach(p=>{c.beginPath();c.ellipse(cxx+p[0]*W+15,cyy+p[1]*W+19,p[2]*W,p[2]*W*.42,0,0,7);c.fill()});
      c.fillStyle=`rgba(255,255,255,${.05+.11*L})`;
      [[0,0,.15],[.11,.02,.11],[-.11,.025,.1]].forEach(p=>{c.beginPath();c.ellipse(cxx+p[0]*W,cyy+p[1]*W,p[2]*W,p[2]*W*.42,0,0,7);c.fill()})}
    // 工具提示
    c.lineWidth=3;
    if(tool==='expand'){c.strokeStyle=`rgba(255,255,255,${.55+.35*Math.sin(t*4)})`;c.setLineDash([8,6]);
      for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++)if(!st.land[y][x]&&(land(x-1,y)||land(x+1,y)||land(x,y-1)||land(x,y+1))){rr(c,x*T+4,y*T+4,T-8,T-8,10);c.stroke()}
      c.setLineDash([])}
    else if(tool&&tool!=='remove'){c.strokeStyle=`rgba(255,255,255,${.5+.3*Math.sin(t*4)})`;c.setLineDash([6,6]);
      for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(st.land[y][x]&&!st.items[y][x]){rr(c,x*T+6,y*T+6,T-12,T-12,8);c.stroke()}c.setLineDash([])}
    else if(tool==='remove'){c.strokeStyle='rgba(255,90,90,.9)';
      for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(st.items[y][x]){rr(c,x*T+5,y*T+5,T-10,T-10,8);c.stroke()}}
    particles(c,env,W,dt,t);
    // 夜色
    if(L<1){c.fillStyle=`rgba(14,24,70,${.58*(1-L)})`;c.fillRect(0,0,W,W)}
    if(env.weather!=='clear'){c.fillStyle=`rgba(90,100,120,${env.weather==='rain'?.16:.08})`;c.fillRect(0,0,W,W)}
    // 灯光
    if(L<.7)for(const o of env.lights){const g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,o.r);
      g.addColorStop(0,`rgba(255,226,140,${.75*(1-L)})`);g.addColorStop(1,'rgba(255,226,140,0)');c.fillStyle=g;c.fillRect(o.x-o.r,o.y-o.r,o.r*2,o.r*2)}
    if(L>.12&&L<.88){c.fillStyle=`rgba(255,138,66,${.13*(1-Math.abs(L-.5)*2)})`;c.fillRect(0,0,W,W)}
    const vg=c.createRadialGradient(W/2,W/2,W*.42,W/2,W/2,W*.78);
    vg.addColorStop(0,'rgba(8,28,38,0)');vg.addColorStop(1,'rgba(8,28,38,.17)');c.fillStyle=vg;c.fillRect(0,0,W,W);
  },
  char(c,ch,T,t){
    const x=(ch.x+.5)*T,y=(ch.y+.5)*T,b=ch.moving?Math.abs(Math.sin(t*9))*T*.04:0;
    c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x,y+T*.26,T*.14,T*.05,0,0,7);c.fill();
    c.fillStyle='#ef6f5a';rr(c,x-T*.1,y-T*.02-b,T*.2,T*.26,[T*.08,T*.08,T*.03,T*.03]);c.fill();
    circ(c,x,y-T*.12-b,T*.11,'#ffd9b0');c.fillStyle='#5a3a24';c.beginPath();c.arc(x,y-T*.14-b,T*.11,3.2,6.2);c.fill();
    circ(c,x-T*.04,y-T*.11-b,T*.014,'#222');circ(c,x+T*.04,y-T*.11-b,T*.014,'#222');
    circ(c,x-T*.07,y-T*.07-b,T*.022,'rgba(255,140,140,.55)');circ(c,x+T*.07,y-T*.07-b,T*.022,'rgba(255,140,140,.55)');
    c.strokeStyle='#8a4a34';c.lineWidth=Math.max(1.2,T*.014);c.lineCap='round';c.beginPath();c.arc(x,y-T*.085-b,T*.035,.35,2.79);c.stroke();
    c.strokeStyle='rgba(255,225,190,.6)';c.beginPath();c.arc(x-T*.02,y-T*.15-b,T*.07,3.6,4.9);c.stroke();
    c.fillStyle='#4a5a6a';c.beginPath();c.ellipse(x-T*.055,y+T*.245-b*.4,T*.045,T*.022,0,0,7);c.fill();
    c.beginPath();c.ellipse(x+T*.055,y+T*.245-b*.4,T*.045,T*.022,0,0,7);c.fill();
  }
};
})();
