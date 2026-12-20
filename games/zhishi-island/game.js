/* 知识小岛：游戏逻辑与界面 */
(function(){
const N=Scene.N,KEY='knowledge-island.v1';
const $=id=>document.getElementById(id);
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
function h(tag,attrs,...kids){
  const e=document.createElement(tag);
  for(const k in(attrs||{})){
    if(k==='class')e.className=attrs[k];
    else if(k.startsWith('on'))e.addEventListener(k.slice(2),attrs[k]);
    else if(attrs[k]!==false&&attrs[k]!=null)e.setAttribute(k,attrs[k]);
  }
  kids.flat().forEach(c=>{if(c!=null)e.append(c.nodeType?c:document.createTextNode(c))});
  return e;
}

/* ---------- 存档 ---------- */
function fresh(){
  const land=Array.from({length:N},()=>Array(N).fill(false)),items=Array.from({length:N},()=>Array(N).fill(null));
  for(let y=4;y<=6;y++)for(let x=4;x<=6;x++)land[y][x]=true;
  items[5][5]='house';
  return{land,items,bells:50,grade:3,name:'我的小岛',stats:{ans:0,ok:0,streak:0,best:0,day:''}};
}
let S=fresh(),preview={season:'real',phase:'real',weather:'real'};
function load(){
  try{
    const r=JSON.parse(localStorage.getItem(KEY)||'null');
    if(r&&r.land&&r.land.length===N&&r.items&&r.items.length===N)S=Object.assign(fresh(),r);
  }catch(e){}
}
let saveT=0;
function save(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},200)}

/* ---------- 现实时间 → 季节 / 昼夜 / 天气 ---------- */
function env(){
  const d=new Date(),m=d.getMonth();
  let se=m>=2&&m<=4?0:m>=5&&m<=7?1:m>=8&&m<=10?2:3;
  if(preview.season!=='real')se=+preview.season;
  const rise=[6,5.5,6.2,7][se],set=[18.5,19,17.8,17][se];
  let hr=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600;
  if(preview.phase==='day')hr=12;else if(preview.phase==='dusk')hr=set;else if(preview.phase==='night')hr=1;
  let light=1;
  if(hr<rise-.5||hr>set+.5)light=0;else if(hr<rise+.5)light=hr-(rise-.5);else if(hr>set-.5)light=set+.5-hr;
  const key=d.getFullYear()+'-'+(m+1)+'-'+d.getDate();let n=0;
  for(const ch of key)n=(n*31+ch.charCodeAt(0))%1000;
  const roll=n%100;
  let weather=se===3?(roll<35?'snow':'clear'):(roll<20?'rain':'clear');
  if(preview.weather!=='real')weather=preview.weather;
  return{season:se,light,weather,hour:hr,date:d,phase:light>.8?'白天':light>.3?'黄昏':'夜晚'};
}
const WTXT={clear:'晴',rain:'下雨',snow:'下雪'};

/* ---------- 岛屿数据 ---------- */
const landCount=()=>S.land.flat().filter(Boolean).length;
const itemCount=()=>S.items.flat().filter(v=>v&&v!=='house').length;
const LV=[0,6,16,32,56,90],LN=['荒芜小岛','绿意小岛','花园岛','乐园岛','梦幻岛','传说之岛'];
const score=()=>(landCount()-9)*2+itemCount();
function level(){const s=score();let l=0;LV.forEach((v,i)=>{if(s>=v)l=i});return l+1}
const expandCost=()=>40+8*(landCount()-9);
const itemById=id=>ITEMS.find(i=>i.id===id);
let lastLv=level(),tool=null;

/* ---------- 顶部界面 ---------- */
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),1800)}
function updateUI(){
  const e=env(),l=level();
  const bel=$('bells');
  if(updateUI._b!==undefined&&updateUI._b!==S.bells){const pill=bel.parentElement;pill.classList.remove('pop');void pill.offsetWidth;pill.classList.add('pop')}
  updateUI._b=S.bells;bel.textContent=S.bells;
  $('lvl').textContent='Lv.'+l;
  $('nm').textContent=S.name+' · '+LN[l-1];
  const lo=LV[l-1],hi=LV[l]??LV[LV.length-1]+1;
  $('prog').style.width=Math.min(100,(score()-lo)/(hi-lo)*100)+'%';
  const bar=$('tool');
  if(!tool)bar.hidden=true;
  else{
    bar.hidden=false;
    $('toolTxt').textContent=tool==='expand'?`开垦：点虚线格子，每格 ${expandCost()} 铃钱`
      :tool==='remove'?'收起物件：点击物件，返还一半铃钱'
      :`放置${itemById(tool).n}：点空草地，每个 ${itemById(tool).cost} 铃钱`;
  }
  if(l>lastLv){toast('岛屿升级啦！'+LN[l-1]);}
  lastLv=l;
}
function tick(){
  const e=env(),d=e.date,p=n=>String(n).padStart(2,'0');
  $('clock').textContent=p(d.getHours())+':'+p(d.getMinutes());
  const w=['日','一','二','三','四','五','六'][d.getDay()];
  const pv=preview.season!=='real'||preview.phase!=='real'||preview.weather!=='real';
  $('date').textContent=`${d.getMonth()+1}月${d.getDate()}日 周${w} · ${e.phase} · ${WTXT[e.weather]}${pv?'（预览）':''}`;
  $('season').textContent=SEASON_NAMES[e.season]+'天';
}

/* ---------- 小人 ---------- */
const ch={x:5,y:6,tx:5,ty:6,wait:1,moving:false};
function stepChar(dt){
  if(ch.wait>0){ch.wait-=dt;ch.moving=false;return}
  const dx=ch.tx-ch.x,dy=ch.ty-ch.y,d=Math.hypot(dx,dy);
  if(d<.05){ch.wait=1+Math.random()*2.5;
    const spots=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(S.land[y][x]&&!S.items[y][x])spots.push([x,y]);
    if(spots.length){const s=spots[rnd(0,spots.length-1)];ch.tx=s[0];ch.ty=s[1]}return}
  const sp=1.1*dt,nx=ch.x+dx/d*sp,ny=ch.y+dy/d*sp,ix=Math.round(nx),iy=Math.round(ny);
  if(S.land[iy]&&S.land[iy][ix]&&!(S.items[iy][ix]&&S.items[iy][ix]!=='house'?false:false)){ch.x=nx;ch.y=ny;ch.moving=true}
  else{ch.tx=Math.round(ch.x);ch.ty=Math.round(ch.y);ch.moving=false}
}

/* ---------- 画面循环 ---------- */
const cv=$('c'),ctx=cv.getContext('2d');cv.width=cv.height=660;
let last=performance.now();
function frame(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;
  stepChar(dt);
  Scene.draw(ctx,S,env(),now/1000,dt,ch,tool);
  requestAnimationFrame(frame);
}

/* ---------- 点击小岛 ---------- */
cv.addEventListener('pointerdown',ev=>{
  const r=cv.getBoundingClientRect(),x=Math.floor((ev.clientX-r.left)/r.width*N),y=Math.floor((ev.clientY-r.top)/r.height*N);
  if(x<0||y<0||x>=N||y>=N)return;
  const land=S.land[y][x],it=S.items[y][x];
  if(tool==='expand'){
    const adj=[[1,0],[-1,0],[0,1],[0,-1]].some(d=>S.land[y+d[1]]&&S.land[y+d[1]][x+d[0]]);
    if(land||!adj||x<1||y<1||x>N-2||y>N-2){toast('只能开垦小岛旁边的格子');return}
    const c=expandCost();
    if(S.bells<c){toast(`还差 ${c-S.bells} 铃钱，去答题赚吧`);return}
    S.bells-=c;S.land[y][x]=true;toast('开垦成功！');
  }else if(tool==='remove'){
    if(!it||it==='house'){toast('点击要收起的物件');return}
    const b=Math.floor(itemById(it).cost/2);S.bells+=b;S.items[y][x]=null;toast(`收起了，返还 ${b} 铃钱`);
  }else if(tool){
    if(!land||it){toast('请点空的草地');return}
    const t=itemById(tool);
    if(S.bells<t.cost){toast(`还差 ${t.cost-S.bells} 铃钱，去答题赚吧`);return}
    S.bells-=t.cost;S.items[y][x]=tool;
  }else if(it){toast(it==='house'?(S.name+'的小屋'):itemById(it).n);}
  else if(!land){toast('点“开垦”可以扩大小岛');}
  save();updateUI();
});
$('toolDone').addEventListener('click',()=>{tool=null;updateUI()});

/* ---------- 弹层 ---------- */
const sheet=$('sheet'),card=$('card');
function open(...kids){card.replaceChildren(...kids);sheet.hidden=false;card.scrollTop=0}
function close(){sheet.hidden=true;card.replaceChildren();updateUI()}
sheet.addEventListener('pointerdown',e=>{if(e.target===sheet)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden)close()});

/* ---------- 答题 ---------- */
let sub='all',recent=[];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
function pick(){
  const keys=Object.keys(SUBJECTS),k=sub==='all'?keys[rnd(0,keys.length-1)]:sub;
  let q;
  if(k==='ma'){q=genMath(Math.max(1,S.grade-rnd(0,1)))}
  else{
    let pool=BANK.map((b,i)=>[b,i]).filter(([b,i])=>b[0]===k&&Math.abs(b[1]-S.grade)<=1);
    const fresh=pool.filter(([b,i])=>!recent.includes(i));if(fresh.length)pool=fresh;
    if(!pool.length)pool=BANK.map((b,i)=>[b,i]).filter(([b])=>b[0]===k);
    const [b,i]=pool[rnd(0,pool.length-1)];recent.push(i);if(recent.length>30)recent.shift();q=b;
  }
  const opts=shuffle([q[3],...q[4]]);
  return{k,q:q[2],opts,ans:opts.indexOf(q[3]),right:q[3],exp:q[5]};
}
function today(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function quiz(){
  const q=pick(),st=S.stats;
  const chips=h('div',{class:'row'},[['all','全部'],...Object.keys(SUBJECTS).map(k=>[k,SUBJECTS[k].n])].map(([k,n])=>
    h('button',{class:'pill'+(sub===k?' on':''),onclick:()=>{sub=k;quiz()}},n)));
  const box=h('div',{class:'opts'}),fb=h('div',{class:'fb',hidden:true}),acts=h('div',{class:'acts',hidden:true},
    h('button',{class:'alt',onclick:close},'回小岛'),h('button',{onclick:quiz},'下一题'));
  q.opts.forEach((o,i)=>{
    const b=h('button',{class:'opt',onclick:()=>{
      box.classList.add('done');st.ans++;
      let msg;
      if(i===q.ans){
        st.ok++;st.streak++;st.best=Math.max(st.best,st.streak);
        const base=8+S.grade*2,bonus=Math.min(st.streak-1,5)*2,first=st.day!==today()?20:0;
        const got=base+bonus+first;S.bells+=got;st.day=today();
        b.classList.add('ok');
        msg=`答对了！+${got} 铃钱`+(bonus?`（连对奖励 +${bonus}）`:'')+(first?'（今日首次答对 +20）':'')+'\n'+q.exp;
        toast('+'+got+' 铃钱');
      }else{
        st.streak=0;b.classList.add('no');box.children[q.ans].classList.add('ok');
        msg=`再想想～正确答案：${q.right}\n${q.exp}`;
      }
      fb.classList.toggle('ok',i===q.ans);fb.classList.toggle('no',i!==q.ans);
      fb.textContent=msg;fb.style.whiteSpace='pre-line';fb.hidden=false;acts.hidden=false;
      save();updateUI();
    }},o);
    box.append(b);
  });
  open(h('h2',{},'答题赚铃钱'),
    h('p',{class:'sub'},`${S.grade}年级 · 连对 ${st.streak} 题 · 答错不扣分`),
    chips,
    h('div',{class:'q'},h('span',{class:'tag',style:'background:'+SUBJECTS[q.k].c},SUBJECTS[q.k].n),q.q),
    box,fb,acts);
}

/* ---------- 商店 ---------- */
function shop(){
  const e=env(),l=level(),grid=h('div',{class:'shop'});
  ITEMS.forEach(t=>{
    let lock='';
    if(t.season!=null&&t.season!==e.season)lock='仅限'+SEASON_NAMES[t.season]+'天';
    else if(t.lvl>l)lock=`岛屿 Lv.${t.lvl} 解锁`;
    const c=h('canvas',{width:120,height:120});
    const g=c.getContext('2d');g.fillStyle=['#93d46c','#63c04c','#c8b455','#e9f2f5'][e.season];g.fillRect(0,0,120,120);
    Scene.drawItem(g,t.id,60,60,100,{season:e.season,light:1,weather:'clear',lights:[]},0);
    grid.append(h('button',{class:'it',disabled:!!lock,onclick:()=>{tool=t.id;close()}},c,h('b',{},t.n),h('small',{},lock||t.cost+' 铃钱')));
  });
  open(h('h2',{},'小岛商店'),
    h('p',{class:'sub'},`你有 ${S.bells} 铃钱。点物件后，在小岛的空草地上点击放置。`),
    grid,
    h('div',{class:'acts',style:'margin-top:12px'},h('button',{class:'alt',onclick:()=>{tool='remove';close()}},'收起物件'),h('button',{onclick:close},'完成')));
}

/* ---------- 设置 / 更多 ---------- */
function more(){
  const st=S.stats,rate=st.ans?Math.round(st.ok/st.ans*100)+'%':'—';
  const sel=(id,opts,val,fn)=>{const s=h('select',{id},opts.map(([v,n])=>h('option',{value:v,selected:String(v)===String(val)},n)));s.addEventListener('change',()=>fn(s.value));return s};
  const name=h('input',{type:'text',id:'nameIn',maxlength:'10',value:S.name});
  name.addEventListener('input',()=>{S.name=name.value.trim()||'我的小岛';save();updateUI()});
  let armed=false;
  const reset=h('button',{class:'btn alt',onclick:()=>{
    if(!armed){armed=true;reset.textContent='再点一次，清空小岛和铃钱';return}
    S=fresh();ch.x=ch.tx=5;ch.y=ch.ty=6;tool=null;lastLv=1;save();close();toast('已重新开始');
  }},'重新开始');
  open(h('h2',{},'更多'),
    h('p',{class:'sub'},'进度保存在这台设备的浏览器里。'),
    h('div',{class:'stats'},h('div',{},h('b',{},st.ans),h('span',{},'答题数')),h('div',{},h('b',{},rate),h('span',{},'正确率')),h('div',{},h('b',{},st.best),h('span',{},'最高连对'))),
    h('label',{class:'f',for:'nameIn'},'小岛名字'),name,
    h('label',{class:'f',for:'gradeSel'},'年级（题目难度）'),
    sel('gradeSel',[1,2,3,4,5,6].map(g=>[g,g+'年级']),S.grade,v=>{S.grade=+v;save();updateUI()}),
    h('label',{class:'f',for:'seaSel'},'预览季节（测试用，默认跟随现实）'),
    sel('seaSel',[['real','现实时间'],[0,'春天'],[1,'夏天'],[2,'秋天'],[3,'冬天']],preview.season,v=>{preview.season=v;tick()}),
    h('label',{class:'f',for:'phSel'},'预览时间'),
    sel('phSel',[['real','现实时间'],['day','白天'],['dusk','黄昏'],['night','夜晚']],preview.phase,v=>{preview.phase=v;tick()}),
    h('label',{class:'f',for:'wSel'},'预览天气'),
    sel('wSel',[['real','现实天气规律'],['clear','晴'],['rain','下雨'],['snow','下雪']],preview.weather,v=>{preview.weather=v;tick()}),
    h('div',{style:'height:14px'}),reset,h('div',{style:'height:8px'}),h('button',{class:'btn',onclick:close},'完成'));
}

/* ---------- 启动 ---------- */
$('bQuiz').addEventListener('click',quiz);
$('bShop').addEventListener('click',shop);
$('bExp').addEventListener('click',()=>{tool=tool==='expand'?null:'expand';updateUI()});
$('bMore').addEventListener('click',more);
load();lastLv=level();ch.x=ch.tx=5;ch.y=ch.ty=6;
tick();updateUI();setInterval(tick,1000);
requestAnimationFrame(frame);
})();
