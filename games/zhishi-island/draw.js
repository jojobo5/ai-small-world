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
function sh(c,cx,cy,s,k){c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(cx,cy+.3*s,.28*s*(k||1),.09*s*(k||1),0,0,7);c.fill()}
function circ(c,x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()}

function tree(c,cx,cy,s,e,t,kind){
  sh(c,cx,cy,s);
  const w=Math.sin(t*1.3+cx*.05)*.012*s;
  c.fillStyle='#8a5a34';c.fillRect(cx-.05*s,cy-.04*s,.1*s,.34*s);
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
  circ(c,cx+w,cy-.18*s,.25*s,a);circ(c,cx-.08*s+w,cy-.26*s,.1*s,mix('#ffffff',a,.7));
}
function flower(c,cx,cy,s,e,t){
  sh(c,cx,cy,s,.8);
  const cols=[['#ff8fb1','#ffd35c','#ffffff'],['#ff6b6b','#ffd93b','#b388ff'],['#f2a03d','#c0503a','#e8c25a'],null][e.season];
  const pts=[[-.16,.05],[.14,0],[0,.16],[.02,-.12]];
  pts.forEach((p,i)=>{
    const x=cx+p[0]*s,y=cy+p[1]*s+Math.sin(t*2+i)*.01*s;
    if(!cols){circ(c,x,y+.04*s,.1*s,'#ffffff');circ(c,x+.03*s,y+.02*s,.025*s,'#d94b4b');return}
    c.strokeStyle='#3f8f3a';c.lineWidth=.03*s;c.beginPath();c.moveTo(x,y+.1*s);c.lineTo(x,y);c.stroke();
    circ(c,x,y,.07*s,cols[i%3]);circ(c,x,y,.03*s,'#fff3b0');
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
  if(e.season===3){circ(c,cx,cy-.12*s,.1*s,'#fff');circ(c,cx-.14*s,cy,.07*s,'#fff')}
  else if(e.season<2)[[-.1,.05],[.1,.12],[.02,-.06]].forEach(p=>circ(c,cx+p[0]*s,cy+p[1]*s,.025*s,e.season?'#ff5a5a':'#ffffff'));
}
function bench(c,cx,cy,s,e){
  sh(c,cx,cy,s,1.1);c.fillStyle='#6b4528';c.fillRect(cx-.28*s,cy+.1*s,.06*s,.18*s);c.fillRect(cx+.22*s,cy+.1*s,.06*s,.18*s);
  c.fillStyle='#b9824f';rr(c,cx-.32*s,cy+.02*s,.64*s,.1*s,3);c.fill();rr(c,cx-.32*s,cy-.16*s,.64*s,.08*s,3);c.fill();rr(c,cx-.32*s,cy-.06*s,.64*s,.07*s,3);c.fill();
  if(e.season===3){c.fillStyle='#fff';rr(c,cx-.32*s,cy-.19*s,.64*s,.05*s,3);c.fill()}
}
function lamp(c,cx,cy,s,e){
  sh(c,cx,cy,s,.7);c.fillStyle='#3d4a4a';c.fillRect(cx-.025*s,cy-.28*s,.05*s,.56*s);rr(c,cx-.08*s,cy+.24*s,.16*s,.06*s,3);c.fill();
  const on=e.light<.6;circ(c,cx,cy-.32*s,.09*s,on?'#ffe38a':'#c9d6d6');
  if(on)e.lights.push({x:cx,y:cy-.32*s,r:s*1.5});
}
function fence(c,cx,cy,s,e){
  c.fillStyle='#fffaf0';c.strokeStyle='#cbbf9f';c.lineWidth=1;
  for(let i=-2;i<=2;i++){rr(c,cx+i*.15*s-.04*s,cy-.1*s,.08*s,.34*s,[3,3,0,0]);c.fill();c.stroke()}
  c.fillStyle='#e6dcc0';c.fillRect(cx-.36*s,cy,.72*s,.05*s);c.fillRect(cx-.36*s,cy+.14*s,.72*s,.05*s);
  if(e.season===3){c.fillStyle='#fff';for(let i=-2;i<=2;i++)c.fillRect(cx+i*.15*s-.04*s,cy-.13*s,.08*s,.04*s)}
}
function pond(c,cx,cy,s,e,t){
  const ice=e.season===3;c.fillStyle=ice?'#cfe6ee':'#3e9fd0';c.beginPath();c.ellipse(cx,cy+.04*s,.4*s,.3*s,0,0,7);c.fill();
  c.strokeStyle=ice?'#fff':'rgba(255,255,255,.55)';c.lineWidth=.03*s;c.beginPath();c.ellipse(cx,cy+.04*s,.4*s,.3*s,0,0,7);c.stroke();
  if(!ice){const r=((t*.5)%1)*.2*s;c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;c.beginPath();c.ellipse(cx-.08*s,cy,r,r*.7,0,0,7);c.stroke();
    if(e.season===1){circ(c,cx+.14*s,cy+.1*s,.07*s,'#3f9a4a');circ(c,cx+.14*s,cy+.1*s,.025*s,'#ff9bbb')}}
}
function tent(c,cx,cy,s){
  sh(c,cx,cy,s,1.3);c.fillStyle='#e8743b';c.beginPath();c.moveTo(cx,cy-.3*s);c.lineTo(cx+.36*s,cy+.28*s);c.lineTo(cx-.36*s,cy+.28*s);c.fill();
  c.fillStyle='#f7a15f';c.beginPath();c.moveTo(cx,cy-.3*s);c.lineTo(cx+.36*s,cy+.28*s);c.lineTo(cx+.08*s,cy+.28*s);c.fill();
  c.fillStyle='#5a2d14';c.beginPath();c.moveTo(cx,cy-.02*s);c.lineTo(cx+.12*s,cy+.28*s);c.lineTo(cx-.12*s,cy+.28*s);c.fill();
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
}
function house(c,cx,cy,s,e){
  sh(c,cx,cy,s,1.4);c.fillStyle='#f6ead0';rr(c,cx-.3*s,cy-.06*s,.6*s,.38*s,4);c.fill();
  c.fillStyle=e.season===3?'#f4f8fa':'#d9553f';c.beginPath();c.moveTo(cx-.38*s,cy-.04*s);c.lineTo(cx,cy-.34*s);c.lineTo(cx+.38*s,cy-.04*s);c.fill();
  if(e.season===3){c.fillStyle='#e2574a';c.fillRect(cx-.38*s,cy-.05*s,.76*s,.025*s)}
  c.fillStyle='#8a5a34';rr(c,cx-.06*s,cy+.12*s,.12*s,.2*s,[4,4,0,0]);c.fill();
  c.fillStyle=e.light<.6?'#ffd966':'#9fd3ea';c.fillRect(cx-.24*s,cy+.04*s,.1*s,.1*s);c.fillRect(cx+.14*s,cy+.04*s,.1*s,.1*s);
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
    c.fillStyle=mix('#14305a',SEA[se],L);c.fillRect(0,0,W,W);
    // 海浪
    c.lineWidth=2;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      if(st.land[y][x])continue;
      for(let k=0;k<2;k++){const hx=hash(x,y,k),hy=hash(y,x,k+3);
        const a=.15+.25*Math.sin(t*1.2+hx*9);c.strokeStyle=`rgba(255,255,255,${a*(.4+L*.6)})`;
        c.beginPath();c.arc(x*T+T*(.2+.6*hx),y*T+T*(.2+.6*hy),T*.1,3.6,5.8);c.stroke()}
    }
    const land=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&st.land[y][x];
    const sand=mix('#3a3f52',SAND[se],.35+L*.65),g1=mix('#2a4a3a',GRASS[se],.4+L*.6);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      if(!st.land[y][x])continue;
      const u=land(x,y-1),d=land(x,y+1),l=land(x-1,y),r=land(x+1,y),R=T*.38,m=T*.13;
      const rad=[(!u&&!l)?R:0,(!u&&!r)?R:0,(!d&&!r)?R:0,(!d&&!l)?R:0];
      c.fillStyle=sand;rr(c,x*T-(l?1:0),y*T-(u?1:0),T+(l?1:0)+(r?1:0)+0,T+(u?1:0)+(d?1:0),rad);c.fill();
      const gx=x*T+(l?0:m),gy=y*T+(u?0:m),gw=T-(l?0:m)-(r?0:m)+(r?1:0),gh=T-(u?0:m)-(d?0:m)+(d?1:0);
      c.fillStyle=g1;rr(c,gx-(l?1:0),gy-(u?1:0),gw+(l?1:0),gh+(u?1:0),rad.map(v=>v?v*.7:0));c.fill();
    }
    c.fillStyle=mix('#1f3a30',GRASS2[se],.4+L*.6);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!st.land[y][x])continue;
      for(let k=0;k<3;k++){const px=x*T+T*(.2+.6*hash(x,y,k)),py=y*T+T*(.2+.6*hash(y,x,k+7));
        c.beginPath();c.ellipse(px,py,T*.06,T*.025,0,0,7);c.fill()}}
    // 物件（按行排序，小人也参与排序）
    const list=[];
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const id=st.items[y][x];if(id)list.push({y:y+.5,f:()=>IT[id].d(c,x*T+T/2,y*T+T/2,T,env,t)})}
    list.push({y:ch.y+.5,f:()=>this.char(c,ch,T,t)});
    list.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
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
  },
  char(c,ch,T,t){
    const x=(ch.x+.5)*T,y=(ch.y+.5)*T,b=ch.moving?Math.abs(Math.sin(t*9))*T*.04:0;
    c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x,y+T*.26,T*.14,T*.05,0,0,7);c.fill();
    c.fillStyle='#ef6f5a';rr(c,x-T*.1,y-T*.02-b,T*.2,T*.26,[T*.08,T*.08,T*.03,T*.03]);c.fill();
    circ(c,x,y-T*.12-b,T*.11,'#ffd9b0');c.fillStyle='#5a3a24';c.beginPath();c.arc(x,y-T*.14-b,T*.11,3.2,6.2);c.fill();
    circ(c,x-T*.04,y-T*.11-b,T*.014,'#222');circ(c,x+T*.04,y-T*.11-b,T*.014,'#222');
  }
};
})();
