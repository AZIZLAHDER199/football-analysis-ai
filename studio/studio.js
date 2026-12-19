'use strict';
const $ = id => document.getElementById(id);
const v = $('video'), canvas = $('overlay'), map = $('map');
const icons = {
  plus:'M12 4v16 M4 12h16', close:'M6 6l12 12 M18 6 6 18',
  download:'M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4 M12 3v12m-5-5 5 5 5-5',
  cast:'M3 13V6q0-2 2-2h14q2 0 2 2v12q0 2-2 2h-7 M3 16q4 0 4 4 M3 12q8 0 8 8 M3 20h.1',
  back:'M11 7 6 12l5 5 M18 7l-5 5 5 5',next:'m6 7 5 5-5 5 M13 7l5 5-5 5',
  full:'M3 9V4h5 M16 4h5v5 M21 15v5h-5 M8 20H3v-5',
  target:'M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  play:'M7 4.8Q7 3 9 4L20 11Q21 12 20 13L9 20Q7 21 7 19Z',pause:'M6 5h4v14H6zm8 0h4v14h-4z'
};
function icon(node,id) {
  node.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[id]+'"'+
    (['pause','play'].includes(id)?' style="fill:currentColor;stroke-width:.6"':'')+'/></svg>';
}
document.querySelectorAll('[data-i]').forEach(el=>icon(el,el.dataset.i));
function el(tag,text,cls) {
  const n=document.createElement(tag);
  if(text!=null)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
function select(node,items,prev=node.value) {
  node.replaceChildren(...items.map(([value,label])=>new Option(label,value)));
  if(items.some(([value])=>String(value)===String(prev)))node.value=prev;
}
const colors=['#eef3fb','#68beff','#ffa66a'];
const defaults={names:true,numbers:true,ids:true,boxes:false,ball:true,colors:true,arrows:true,
  probability:false,map:true,heat:false,trails:false};
const labels={names:'Noms',numbers:'Maillots',ids:'ID',boxes:'Cadres',ball:'Ballon',
  colors:'Couleurs',arrows:'Tirs',probability:'Probabilités',map:'Minicarte',heat:'Chaleur',trails:'Trajectoires'};
let show={...defaults}, db, match, key='', summary, roster, current, live=null, sim=false, pending=null;
let chunkCache=new Map(), generation=0, recent=[], chosen='', team='', tracks=new Set(), timer;
let reviewX=null;
let modal='', returnAt=null, selectedPoint=null, points=[], rulers=[], lastDraw=0, fpsTimes=[];
const warn = error=>{ if($('dialog').open)$('error').textContent=error.message||error;
  else toast(error.message||error); };
function toast(text) {
  clearTimeout(timer);$('toast').textContent=text;$('toast').hidden=false;
  timer=setTimeout(()=>$('toast').hidden=true,4500);
}
async function api(path,body,method='POST') {
  let opts={cache:'no-store'};
  if(body!==undefined)opts=body instanceof FormData?{method,body}:{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)};
  const res=await fetch(path,opts);
  if(!res.ok){
    const msg=await res.json().catch(()=>({}));
    throw new Error(typeof msg.detail==='string'?msg.detail:'Requête impossible ('+res.status+')');
  }
  return res.json();
}
function endpoint(path=''){return '/api/match/'+key+path}
function clock(t) {
  if(!isFinite(t))return '—';
  return [Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t%60)].slice(t>=3600?0:1).map(n=>String(n).padStart(2,'0')).join(':');
}
const fmt=(v,digits=1,suffix='')=>Number.isFinite(v)?v.toFixed(digits).replace('.',',')+suffix:'—';
function row(name,...values) {
  const r=el('div',null,'indicator');
  r.append(el('span',name),...values.map(t=>el('strong',t)));
  return r;
}
function toggleControls(){
  $('toggles').replaceChildren();
  for(const [k,label] of Object.entries(labels)){
    const b=el('button',label);
    b.id='toggle-'+k;b.setAttribute('aria-pressed',show[k]);
    b.onclick=()=>{
      show[k]=!show[k];b.setAttribute('aria-pressed',show[k]);
      if(show[k]&&k==='probability')toast('Estimation masquée si les données du tir sont insuffisantes.');
      if(show[k]&&['heat','trails'].includes(k)&&!show.map)$('toggle-map').click();
      draw(true);
    };
    $('toggles').append(b);
  }
}
$('reset').onclick=()=>{show={...defaults};toggleControls();team=chosen='';selectors();draw(true)};
toggleControls();
function tab(id){
  document.querySelectorAll('[data-tab]').forEach(b=>{
    b.classList.toggle('active',b.dataset.tab===id); $(b.dataset.tab).hidden=b.dataset.tab!==id;
  });
  draw(true);
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
function assignForm(){
  const p=roster?.players[$('assign').value];
  $('name').value=p?.name||'';$('number').value=p?.number||'';
}
function selectors(change=false) {
  if(!roster)return;
  colors[1]=roster.color1||'#68beff';colors[2]=roster.color2||'#ffa66a';
  document.documentElement.style.setProperty('--a',colors[1]);
  document.documentElement.style.setProperty('--b',colors[2]);
  $('a').textContent=roster.home;$('b').textContent=roster.away;
  select($('teamFilter'),[['','Deux équipes'],[1,roster.home],[2,roster.away]],team);
  const ids=[...tracks].sort((a,b)=>a-b).map(id=>[id,'ID '+id+(roster.players[id]?.name?' · '+roster.players[id].name:'')]);
  select($('player'),[['','Tous les joueurs'],...ids],chosen);
  select($('assign'),ids,chosen||$('assign').value);
  if(change){
    $('kit1').value=colors[1];$('kit2').value=colors[2];
    $('home').value=roster.home;$('away').value=roster.away;
    assignForm();
    $('roster').replaceChildren();
    for(const [id,p] of Object.entries(roster.players)){
      const b=el('button','#'+id+'  ·  '+p.name+(p.number?'  ·  N° '+p.number:''));
      b.onclick=()=>choose(id);$('roster').append(b);
    }
  }
}
function choose(id) {
  chosen=String(id||'');team='';selectors();assignForm();draw(true);
}
$('player').onchange=e=>choose(e.target.value);
$('teamFilter').onchange=e=>{chosen='';team=e.target.value;selectors();draw(true)};
$('assign').onchange=e=>choose(e.target.value);
async function associate(clear) {
  if(!roster)return;
  const data=structuredClone(roster),id=$('assign').value;
  data.home=$('home').value.trim()||'Équipe A';data.away=$('away').value.trim()||'Équipe B';
  const name=$('name').value.trim(),number=$('number').value.trim();
  data.color1=$('kit1').value;data.color2=$('kit2').value;
  const focus=current?.people.find(p=>p.id==id);
  if(clear)delete data.players[id];
  else if(id&&(name||number)){
    const existing=data.players[id];
    if(!focus&&!existing)throw Error('Revenez à une image où la piste est visible pour confirmer son identité.');
    if(focus?.class==='referee')throw Error('La piste sélectionnée correspond à un arbitre.');
    data.players[id]={name,number,segment:focus?.segment??existing?.segment??1};
  }
  if(!live)roster=await api(endpoint('/roster'),data,'PUT');
  else roster=data;
  selectors(true);draw(true);
  toast(live?'Effectif mis à jour pour cette session':'Effectif enregistré');
}
$('apply').onclick=()=>associate(false).catch(warn);
$('clear').onclick=()=>associate(true).catch(warn);
function visible(p){return (!chosen||p.id==chosen)&&(!team||p.team==team)}
function color(p){return show.colors?(p.class==='referee'?'#ffe178':colors[p.team]||colors[0]):'#fff'}
function label(p) {
  const linked=roster?.players[p.id],list=[];
  const person=p.safe&&linked&&(p.segment||1)===(linked.segment||1)&&linked;
  if(show.numbers&&person?.number)list.push(person.number);
  if(show.names&&person?.name)list.push(person.name);
  if(show.ids)list.push('#'+p.id);
  return list.join('  ');
}
function pin(c,x,y,r,fill,stroke='#0b141a',width=2) {
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function line(c,a,b,color,width){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
}
function tag(c,x,y,text,bg,size,fg='#0e1619'){
  c.font='650 '+size+'px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';
  let w=c.measureText(text).width+size*.82,h=size*1.52;
  x=Math.max(w/2,Math.min(x,c.canvas.width-w/2));y=Math.max(h/2,y);
  c.fillStyle=bg;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,size*.35);c.fill();
  c.fillStyle=fg;c.fillText(text,x,y-size*.03);
}
function arrow(c,from,shot,size,probability=show.probability) {
  const [x,y]=from,[a,b]=shot.end,col={green:'#57f698',red:'#ff615e',yellow:'#ffdd50'}[shot.color];
  c.save();c.translate(x,y);c.rotate(Math.atan2(b-y,a-x));
  const len=Math.hypot(b-y,a-x);
  line(c,[0,0],[len,0],'#09130ba0',size*.52);
  line(c,[0,0],[len,0],col,size*.32);
  c.fillStyle=col;c.beginPath();c.moveTo(len+size*.2,0);c.lineTo(len-size,size*-.55);c.lineTo(len-size,size*.55);c.fill();
  c.restore();
  if(probability){
    const b=shot.probability;
    tag(c,x,y-size*2,b?'But ≈ '+b.low+'–'+b.high+' %':'But ?',''+col,size);
  }
}
function predict(p) {
  if(!live||!p.velocity)return p.bbox;
  const dt=Math.min(.25,Math.max(0,(performance.now()-current.stamp)/1000));
  return p.bbox.map((v,i)=>v+dt*p.velocity[i%2]);
}
function projectPoint(m,x,y){
  const z=m[2][0]*x+m[2][1]*y+m[2][2];
  if(Math.abs(z)<1e-9)return;
  return [(m[0][0]*x+m[0][1]*y+m[0][2])/z,(m[1][0]*x+m[1][1]*y+m[1][2])/z];
}
function inverse(m){
  const [[a,b,c],[d,e,f],[g,h,i]]=m;
  return [[e*i-f*h,c*h-b*i,b*f-c*e],[f*g-d*i,a*i-c*g,c*d-a*f],[d*h-e*g,b*g-a*h,a*e-b*d]];
}
function review(c,r,px){
  if(returnAt===null)return;
  tag(c,102*px,21*px,'Aide visuelle · sans verdict','#ffd875',12*px);
  if(!r.cal.valid)return;
  const x=reviewX??r.people.find(p=>p.id==chosen)?.world?.[0]??r.ball?.world?.[0];
  if(!Number.isFinite(x))return;
  const inv=inverse(r.cal.H),from=projectPoint(inv,x,0),end=projectPoint(inv,x,68);
  if(from&&end){
    line(c,from,end,'#17190099',5*px);
    line(c,from,end,'#ffed42',2*px);
  }
}
function picture(r) {
  const width=r?.width||summary?.width||v.videoWidth||1280,height=r?.height||summary?.height||v.videoHeight||720;
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  const c=canvas.getContext('2d'),px=width/960;
  c.clearRect(0,0,width,height);
  $('pauseLabel').hidden=!r?.pause;
  if(!r||r.pause)return;
  for(const p of r.people){
    if(!visible(p))continue;
    const [x,y,a,b]=predict(p),cx=(x+a)/2,col=color(p);
    if(show.boxes||chosen){
      c.strokeStyle=col;c.lineWidth=px*1.75;c.strokeRect(x,y,a-x,b-y);
    }
    if(show.colors||chosen){
      c.beginPath();c.ellipse(cx,b,Math.max((a-x)*.62,5*px),3*px,0,0,2*Math.PI);
      c.lineWidth=2*px;c.strokeStyle=col;c.stroke();
    }
    const text=label(p);
    if(text)tag(c,cx,y-10*px,text,col,11*px);
  }
  const ball=r.ball;
  if(ball&&show.ball){
    c.setLineDash(ball.predicted?[2*px,3*px]:[]);
    pin(c,...ball.xy,9*px,'transparent','#1a2318',3.7*px);
    pin(c,...ball.xy,9*px,'transparent','#e3ff58',2.1*px);
    c.setLineDash([]);
  }
  if(ball?.shot&&show.arrows)arrow(c,ball.xy,ball.shot,13*px);
  review(c,r,px);
  if(rulers.length===2)line(c,...rulers,'#ffed42',2*px);
  if(rulers.length)pin(c,...rulers[0],4*px,'#ffed42');
}
function offset(e) {
  const node=e.currentTarget,b=node.getBoundingClientRect(),ratio=Math.min(b.width/node.width,b.height/node.height);
  return [(e.clientX-b.left-b.width/2)/ratio+node.width/2,(e.clientY-b.top-b.height/2)/ratio+node.height/2];
}
canvas.onclick=e=>{
  const [x,y]=offset(e);
  if(returnAt!=null&&v.paused){
    if(current?.cal?.valid){
      const pos=projectPoint(current.cal.H,x,y);
      if(pos&&pos[0]>=0&&pos[0]<=105)reviewX=pos[0];else toast('Cliquez à l’intérieur du terrain.');
    }else{
      if(rulers.length===2)rulers=[];
      rulers.push([x,y]);
    }
    draw(true);return;
  }
  const p=current?.people.find(p=>{const [l,t,r,b]=predict(p);return l-6<=x&&r+6>=x&&t-25<=y&&b+6>=y});
  if(p){choose(p.id);tab('team')}else if(chosen)choose('');else $('play').click();
};

// The minimap uses a fixed metric coordinate system, independent of the source resolution.
const mx=x=>24+x*792/105,my=y=>18+y*512/68;
const projectMap=([x,y])=>[mx(x),my(y)];
function pitch(node,valid=true){
  const c=node.getContext('2d');
  c.fillStyle=valid?'#123d35':'#1c262b';c.fillRect(0,0,840,548);
  if(!valid){
    c.strokeStyle='#354047';c.lineWidth=2;
    for(let i=0;i<=6;i++)line(c,[24+i*132,18],[24+i*132,530],'#334048',2);
    for(let i=0;i<=4;i++)line(c,[24,18+i*128],[816,18+i*128],'#334048',2);
    return c;
  }
  c.fillStyle='#a9e8b70b';
  for(let i=0;i<12;i+=2)c.fillRect(24+66*i,18,66,512);
  c.strokeStyle='#a3cec4ae';c.lineWidth=3;
  c.strokeRect(24,18,792,512);
  line(c,[420,18],[420,530],'#a3cec4ae',3);
  c.beginPath();c.arc(420,274,69,0,2*Math.PI);c.stroke();
  pin(c,420,274,5,'#a3cec4ae',null);
  for(let s of [1,-1]){
    c.save();
    if(s<0){c.translate(840,0);c.scale(-1,1)}
    c.strokeStyle='#a3cec4ae';c.lineWidth=3;
    c.strokeRect(24,my(13.84),124.46,303.6);
    c.strokeRect(24,my(24.84),41.48,138);
    c.strokeRect(11,my(30.34),13,55.1);
    c.beginPath();c.arc(mx(11),274,69,-.925,.925);c.stroke();
    pin(c,mx(11),274,4,'#a3cec4ae',null);c.restore();
  }
  return c;
}
function historyOf(r) {
  let samples=live?live.history:[...chunkCache.values()].filter(Array.isArray).flat().sort((a,b)=>a.t-b.t);
  let result=[];
  for(const f of samples){
    if(f.t>r.t||f.t<r.t-10)continue;
    if(f.pause||!f.cal.valid){result=[];continue}
    result.push(f);
  }
  return result;
}
function minimap(r){
  $('field').hidden=!show.map;
  if(!show.map)return;
  const metric=r?.cal?.valid, c=pitch(map,metric);
  $('mapHint').hidden=!!metric;
  $('mapHint').textContent=r?.pause?'Analyse suspendue':r?'Positions dans l’image · sans échelle':'En attente du suivi';
  if(!r||r.pause)return;
  const width=r.width||summary.width,height=r.height||summary.height;
  const pixel=p=>[24+792*(p.bbox[0]+p.bbox[2])/(2*width),18+512*p.bbox[3]/height];
  if(metric&&(show.trails||show.heat)){
    const previous=new Map();
    for(const f of historyOf(r))for(const p of f.people){
      if(!visible(p)||!p.world)continue;
      const [x,y]=projectMap(p.world);
      if(show.heat){
        const g=c.createRadialGradient(x,y,0,x,y,42);
        g.addColorStop(0,'rgba(255,133,66,.14)');g.addColorStop(.6,'rgba(255,217,102,.06)');g.addColorStop(1,'transparent');
        c.fillStyle=g;c.fillRect(x-42,y-42,84,84);
      }
      const prev=previous.get(p.id);
      if(show.trails&&prev&&p.safe&&r.t-f.t<3&&f.t-prev.time<.5){
        c.globalAlpha=.85-(r.t-f.t)*.2;line(c,prev.pt,[x,y],color(p),4);c.globalAlpha=1;
      }
      previous.set(p.id,{pt:[x,y],time:f.t});
    }
  }
  recent=[];
  for(const p of r.people){
    if(!visible(p)||(metric&&!p.world))continue;
    const [x,y]=metric?projectMap(p.world):pixel(p);
    recent.push({id:p.id,x,y});pin(c,x,y,chosen?18:13,color(p),'#081b20',3.5);
    if(chosen&&show.ids)tag(c,x,y-41,'#'+p.id,color(p),24);
  }
  if(show.ball&&r.ball&&(!metric||r.ball.world)){
    const xy=metric?projectMap(r.ball.world):[24+r.ball.xy[0]/width*792,18+r.ball.xy[1]/height*512];
    pin(c,...xy,9,'#f5ff93','#152227',4);
  }
}
map.onclick=e=>{
  const [x,y]=offset(e);
  const p=recent.find(p=>Math.hypot(p.x-x,p.y-y)<26);
  choose(p?.id);
};
function panel(r){
  minimap(r);
  const valid=r?.cal?.valid;
  $('qualityHint').classList.toggle('warn',!valid);
  $('qualityHint').textContent=r?.pause?'Replay ou plan hors jeu · statistiques en pause':
    valid?'Calibration '+r.cal.method+' · indice '+fmt(r.cal.score*100,0)+'/100':
    live?.generic?'Modèle généraliste · positions non calibrées':(r?.cal?.reason||'Calibration indisponible')+' · mesures masquées';
  $('possession').replaceChildren();
  if(!live&&summary?.possession){
    const q=summary.possession;
    $('possession').append(row('Possession approx.',q.team1+' % · '+q.team2+' %'));
  }
  $('playerData').replaceChildren();
  if(chosen){
    const p=r?.people.find(x=>x.id==chosen),s=!live&&summary?.players[chosen];
    $('playerData').append(row('Piste '+chosen,p?(p.safe?(roster?.players[chosen]&&(p.segment||1)!==(roster.players[chosen].segment||1)?'À reconfirmer':'Suivie'):'Identité incertaine'):'Hors champ'));
    if(p?.speed!=null)$('playerData').append(row('Vitesse estimée',fmt(p.speed*3.6,1,' km/h')));
    if(s)$('playerData').append(row('Présence',fmt(s.seconds,1,' s')),row('Distance partielle',s.valid_s?fmt(s.metres,1,' m'):'—'),
        row('Couverture mesurée',fmt(s.valid_s,1,' s')),row('Zones occupées',s.zones.some(Boolean)?s.zones.filter(Boolean).length+' / 12':'—'));
  }
  const stats=r?.shape||{}, a=stats[1],b=stats[2];
  const fields=[['Profondeur','block_height_m',' m'],['Largeur','block_width_m',' m'],['Compacité','compactness_m',' m'],['Surface','occupied_area_m2',' m²']];
  const column=fn=>[1,2].map(i=>fn(stats[i],i));
  const size=i=>r?.pause||!r?'—':r.people.filter(p=>p.team===i&&p.class!=='referee').length;
  $('stats').replaceChildren(row('À l’image',size(1),size(2)),...fields.map(([text,k,u])=>
    row(text,...column(o=>fmt(o?.[k],u===' m'?1:0,u)))),
    row('Centre (x, y) en m',...column(o=>o?fmt(o.centroid_x_m,0)+' · '+fmt(o.centroid_y_m,0):'—')));
  $('statNote').textContent=(a||b?'Estimations sur les joueurs de champ visibles.':'Quatre joueurs de champ calibrés minimum par équipe.')+
    (show.heat?' Densité sur les 10 dernières secondes calibrées.':'');
  $('details').replaceChildren(row('Détecteur',live?.model||summary?.model||'—'),row('Calibration',valid?r.cal.method:'Non validée'),
    row('Erreur de contrôle',fmt(r?.cal?.error_m,2,' m')),row('Repères',r?.cal?.points??'—'),
    row('Ballon',r?.ball?(r.ball.predicted?'Prédit':'Détecté'):'Perdu'),
    row('Tir',r?.ball?.shot?({green:'Cadré possible',yellow:'Incertain',red:'Manqué ou contré'})[r.ball.shot.color]:'—'));
  if(live){
    $('details').append(row('Accélération',live.provider||'—'),row('Images écartées',live.dropped||0),
      row('Détecteur généraliste',live.generic?'Oui · rôles inconnus':'—'));
  }else if(summary){
    const s=summary;
    $('details').append(row('Possession',s.possession?'Estimation disponible':'Données insuffisantes'),
      row('Secondes / min vidéo',fmt(s.source_processing_s,1)),row('Pistes',s.number_of_tracks),row('Durée médiane (détections)',s.median_track_length),
      row('Changements d’équipe bruts',s.raw_team_label_changes),row('Après consolidation',s.team_switches_after_majority_vote),
      row('Ballon détecté',fmt(s.ball_percent_sampled_frames,1,' %')),row('Perte la plus longue',fmt(s.longest_loss,1,' s')),
      row('Plans calibrés',s.calibrated+' / '+s.main),row('Temps analysé',fmt(s.active_s,1,' s')),
      row('Tirs potentiels',s.shot_times.length));
  }
}
function pushTime(times,now){times.push(now);while(times.length&&now-times[0]>3000)times.shift()}
function rate(times){return times?.length>1&&(performance.now()-times.at(-1))<1600?(times.length-1)*1000/(times.at(-1)-times[0]):0}
function metrics(r){
  const items=live?[['Entrée',fmt(rate(fpsTimes),1,' ips')],['Analysées',fmt(rate(live.results),1,' ips')],
    ['Détection',fmt(rate(live.inferred),1,' Hz')],['Latence',fmt(live.delay,0,' ms')],['Traitement',fmt(live.ms,0,' ms')]]:
    [['Présents',r&&!r.pause?r.people.filter(p=>p.class!=='referee').length:'—'],['Temps analysé',clock(summary?.active_s)],
     ['Ballon détecté',fmt(summary?.ball_percent_sampled_frames,1,' %')],['Détection',fmt(summary?.detection_fps,1,' Hz')],
     ['Lecture',fmt(rate(fpsTimes),1,' ips')]];
  $('perf').replaceChildren(...items.map(([name,value])=>{
    const item=el('div',name);item.append(el('strong',value));return item;
  }));
}
async function chunk(n){
  if(!summary||n<0||n>=summary.chunk_count)return;
  if(chunkCache.has(n))return chunkCache.get(n);
  const thisCache=chunkCache;
  const loading=api(endpoint('/frames/'+n)).then(data=>{
    thisCache.set(n,data);
    if(v.paused&&thisCache===chunkCache&&Math.floor(v.currentTime/10)===n)draw(true);
    return data;
  }).catch(err=>{thisCache.delete(n);warn(err)});
  thisCache.set(n,loading);return loading;
}
function sample(t){
  if(!summary)return null;
  const n=Math.min(summary.chunk_count-1,Math.floor(t/10));
  for(let i of chunkCache.keys())if(Math.abs(i-n)>1)chunkCache.delete(i);
  for(let i of [n,n+1,n-1])if(!chunkCache.has(i))chunk(i);
  const frames=chunkCache.get(n);
  if(!Array.isArray(frames))return null;
  const before=chunkCache.get(n-1),after=chunkCache.get(n+1);
  let index=frames.findIndex(o=>o.t>t);
  const a=index===0?(Array.isArray(before)?before.at(-1):frames[0]):index<0?frames.at(-1):frames[index-1];
  const b=index<0?(Array.isArray(after)?after[0]:null):frames[index];
  if(!a||!b||a.pause||b.pause||b.t<=a.t||b.t-a.t>.45)return a;
  const delta=Math.min(1,Math.max(0,(t-a.t)/(b.t-a.t)));
  const interp=(l,r)=>l.map((x,i)=>x+(r[i]-x)*delta);
  return {...a,people:a.people.map(p=>{
    const other=b.people.find(q=>q.id===p.id);
    if(!other||!other.safe)return p;
    return {...p,bbox:interp(p.bbox,other.bbox),world:p.world&&other.world?interp(p.world,other.world):p.world};
  })};
}
function draw(force=false){
  const now=performance.now();
  if(!live&&!summary)return;
  current=live?(live.frame&&now-live.frame.stamp<5000?live.frame:null):sample(v.currentTime);
  picture(current);
  if(force||now-lastDraw>180){panel(current);metrics(current);lastDraw=now}
  $('clock').textContent=clock(live?.isCamera?(now-live.start)/1000:v.currentTime);
  if(!live?.isCamera){
    $('seek').value=v.currentTime;$('seek').style.setProperty('--progress',100*v.currentTime/(v.duration||summary?.duration_s||1)+'%');
  }
  if(returnAt!=null&&!v.seeking&&v.currentTime>=returnAt)finishVAR();
}
function tick(){
  if(!v.paused||live)draw();
  requestAnimationFrame(tick);
}
function onFrame(now,meta){
  pushTime(fpsTimes,now);
  if(live?.ready)capture(live,now,meta);
  v.requestVideoFrameCallback(onFrame);
}
v.requestVideoFrameCallback(onFrame);
v.onpause=v.onplay=()=>{
  icon($('play').firstElementChild,v.paused?'play':'pause');
  $('play').setAttribute('aria-label',v.paused?'Lecture':'Pause');
  draw(true);
};
$('play').onclick=()=>{if(v.paused)v.play().catch(warn);else v.pause()};
$('speed').onchange=e=>{v.playbackRate=+e.target.value};
$('seek').oninput=e=>{v.currentTime=Number(e.target.value);draw(true)};
v.onseeked=()=>{fpsTimes=[];draw(true)};
$('back').onclick=()=>v.currentTime=Math.max(0,v.currentTime-5);
$('next').onclick=()=>v.currentTime=Math.min(v.duration,v.currentTime+5);
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.querySelector('.surface').requestFullscreen()};
function finishVAR(){
  returnAt=null;rulers=[];reviewX=null;$('lineMode').hidden=true;v.playbackRate=+$('speed').value;$('var').classList.remove('active');$('var').textContent='VAR 10 s';
}
$('lineMode').onclick=()=>{v.pause();rulers=[];reviewX=null;toast(current?.cal?.valid?'Cliquez sur le terrain pour déplacer la ligne.':'Sans calibration, placez deux points indicatifs.')};
$('var').onclick=()=>{
  if(returnAt!=null){v.currentTime=returnAt;finishVAR();return}
  returnAt=v.currentTime;if(returnAt<.1)returnAt=Math.min(10,v.duration);
  $('lineMode').hidden=false;$('var').classList.add('active');$('var').textContent='Retour';
  v.currentTime=Math.max(0,returnAt-10);v.playbackRate=.5;v.play().catch(warn);
  toast('Ralenti · cliquez sur Ligne pour choisir le repère. Aucune décision arbitrale.');
};
document.onkeydown=e=>{
  if($('dialog').open||e.target.matches('button,input,select,textarea'))return;
  const k={Space:'play',ArrowLeft:'back',ArrowRight:'next'}[e.code];if(k){e.preventDefault();$(k).click()}
};

function showNotice(text,retry=false) {
  $('jobProgress').hidden=true;
  $('notice').textContent=text;$('notice').hidden=!text;
  if(retry){
    const b=el('button','Reprendre');$('notice').append(b);
    b.onclick=async()=>{
      try{await api(endpoint('/resume'),{});await loadMatch(key)}catch(err){warn(err)}
    };
  }
}
async function library(next){
  db=await api('/api/library');modelState(db.deployment);$('reviewShots').hidden=!db.replays;
  select($('library'),db.jobs.map(j=>[j.key,j.label]),next);
  if(db.jobs.length)await loadMatch($('library').value);
  else{
    showNotice('Importez une vidéo pour commencer ou ouvrez la caméra.');
    $('save').disabled=$('calibrate').disabled=true;
  }
}
$('library').onchange=e=>loadMatch(e.target.value).catch(warn);
function syncDuration(){
  $('duration').textContent=clock(v.duration||summary?.duration_s);
  $('seek').max=v.duration||summary?.duration_s||1;
}
v.ondurationchange=syncDuration;
function controls(isCamera=false){
  for(const id of ['seek','back','next','speed','var'])$(id).disabled=isCamera||!!live;
  $('save').disabled=!!live||!summary;
  $('calibrate').disabled=live?live.mode!=='fixed':!summary;
  $('duration').hidden=isCamera;
  $('camera').classList.toggle('active',!!live||sim);
  $('camera').lastChild.textContent=live||sim?'Quitter':'Quasi-direct';
  $('liveBadge').hidden=!live&&!sim;
  $('library').disabled=!!live;
  $('open').disabled=!!live;
}
async function loadMatch(id,at=0) {
  const jobId=++generation;
  clearTimeout(pending);
  stopLive();
  v.pause();finishVAR();key=id;v.removeAttribute('src');v.load();showNotice('');
  sim=false;summary=current=null;chosen=team='';fpsTimes=[];recent=[];chunkCache=new Map();
  $('eventsBar').hidden=true;$('eventsBar').replaceChildren();
  $('segments').replaceChildren();$('save').disabled=$('calibrate').disabled=true;
  $('trackingMsg').hidden=true;$('pauseLabel').hidden=true;
  picture(null);
  const m=await api(endpoint());
  if(jobId!==generation)return;
  match=m;roster=m.roster;summary=m.summary;controls();
  $('type').textContent=m.demo?'Démo · hors ligne':'Hors ligne';
  $('dimension').textContent='';
  $('engine').textContent='';
  if(m.state!=='done'||!summary){
    const error=['error','interrupted'].includes(m.state);
    showNotice((m.state==='interrupted'?'Traitement interrompu':m.message||'Préparation')+' · '+fmt(m.progress*100,0,' %')+(m.eta_s?' · fin de détection estimée dans '+clock(m.eta_s):''),error);
    tracks=new Set();selectors(true);panel(null);metrics(null);
    $('jobProgress').hidden=error;$('jobProgress').value=m.progress||0;
    if(!error)pending=setTimeout(()=>{if(jobId===generation)loadMatch(id).catch(warn)},3000);
    return;
  }
  tracks=new Set(Object.keys(summary.players).map(Number));selectors(true);
  const s=summary;
  $('engine').textContent=s.model+'  ·  '+(s.mode==='tv'?'Calibration TV':'Caméra fixe');
  $('dimension').textContent=s.width+' × '+s.height+'  ·  '+fmt(s.fps,1,' ips');
  if(s.model?.startsWith('yolo11n'))showNotice('Aperçu expérimental · modèle généraliste. Maillots, arbitres et gardiens peuvent être confondus.');
  for(const seg of s.replay_segments||[]){
    if(seg.label==='main')continue;
    const mark=el('span');mark.style.left=100*seg.start_s/s.duration_s+'%';
    mark.style.width=100*(seg.end_s-seg.start_s+1/s.detection_fps)/s.duration_s+'%';
    $('segments').append(mark);
  }
  for(const t of s.shot_times){
    const mark=el('b');mark.style.left=100*t/s.duration_s+'%';$('segments').append(mark);
    const action=el('button','Tir ?  '+clock(t),'sub');
    action.onclick=()=>{v.pause();v.currentTime=t+.01};
    $('eventsBar').append(action);$('eventsBar').hidden=false;
  }
  v.src=endpoint('/media');v.playbackRate=+$('speed').value;
  v.onloadedmetadata=()=>{syncDuration();if(at)v.currentTime=at};
  await chunk(Math.floor(at/10));draw(true);
}
function openDialog(which,title){
  modal=which;$('title').textContent=title;$('error').textContent='';
  for(const name of ['importPane','livePane','exportPane','calPane','shotsPane'])$(name).hidden=name!==which;
  $('settings').hidden=!['importPane','livePane'].includes(which);
  $('dialog').classList.toggle('large',['calPane','shotsPane'].includes(which));
  $('dialog').showModal();
}
$('close').onclick=()=>$('dialog').close();
$('open').onclick=()=>{ $('mode').value='tv';openDialog('importPane','Nouvelle analyse') };
$('camera').onclick=()=>{
  if(live||sim){
    stopLive();sim=false;
    if(key)loadMatch(key).catch(warn);
    else location.reload();
  }else{
    $('mode').value='fixed';openDialog('livePane','Quasi-direct');
  }
};
$('save').onclick=()=>{
  $('exportPane').replaceChildren();
  const full=el('button','Créer la vidéo affichée · MP4','primary wide');
  full.id='customVideo';
  const clip=el('button','Extrait de 10 s'+(chosen?' · piste '+chosen:''),'sub wide');
  clip.id='clip';
  const status=el('p','Avec les options et filtres actuels. Le ralenti et la ligne de révision sont exclus.','note');
  status.id='filmStatus';
  $('exportPane').append(full,clip,status);
  async function renderClip(short){
    full.disabled=clip.disabled=true;
    const base=endpoint('/film'),start=Math.max(0,Math.min(summary.duration_s-10,v.currentTime-5));
    const opts={options:show,team:+team||null,player:+chosen||null,start:short?start:0,end:short?Math.min(start+10,summary.duration_s):null};
    try{
      let task=await api(base,opts);
      while(['queued','running'].includes(task.state)){
        status.textContent=task.message+' · '+fmt(task.progress*100,0,' %');
        await new Promise(resolve=>setTimeout(resolve,1800));
        task=await api(base+'/'+task.ref);
      }
      if(task.state!=='done')throw Error(task.message);
      const link=el('a','Télécharger · '+task.message,'link');
      link.id='filmLink';link.href=base+'/'+task.ref+'/download';link.download='Onze.mp4';
      status.replaceChildren(link);
      if(!$('dialog').open)toast('Vidéo prête. Ouvrez Exporter et choisissez les mêmes réglages pour la télécharger.');
    }catch(error){status.textContent=error.message}
    finally{full.disabled=clip.disabled=false}
  }
  full.onclick=()=>renderClip(false);clip.onclick=()=>renderClip(true);
  const files={'annotated.mp4':'Vidéo initiale · MP4','rapport.html':'Rapport du staff · HTML','contact_sheet.jpg':'Planche de contrôle · JPG',
    'tracks.csv':'Suivi consolidé · CSV','raw.csv':'Détections brutes · CSV','positions.csv':'Positions et vitesses · CSV',
    'summary.json':'Synthèse tactique · JSON','stats.json':'Statistiques détaillées · JSON','tracker.json':'Diagnostic du suivi · JSON'};
  if(Object.keys(roster.players).length){
    files['roster.json']='Effectif · JSON';files['names.json']='Noms par piste · JSON';
  }
  for(const [filename,label] of Object.entries(files)){
    const link=el('a',label,'link'),i=el('i');icon(i,'download');i.dataset.i='download';link.append(i);
    link.href=endpoint('/download/'+filename);link.download=filename;
    $('exportPane').append(link);
  }
  $('exportPane').append(el('p','Les données brutes conservent les détections avant filtrage. Les mesures en mètres couvrent seulement les intervalles calibrés.','note'));
  openDialog('exportPane','Exporter le match');
};
$('go').onclick=async()=>{
  const go=$('go');go.disabled=true;go.textContent='Préparation…';
  $('error').textContent='';
  try{
    const mode=$('mode').value;
    if(modal==='livePane'){
      const source=$('liveSource').value;
      if(['file','simulation'].includes(source)&&!summary)throw Error('Choisissez d’abord une vidéo analysée.');
      if(source==='simulation'){
        sim=true;controls();$('type').textContent='Simulation';
        $('liveBadge').textContent='Simulation · analyse précalculée';
        v.currentTime=0;v.playbackRate=1;await v.play();
      }else await startLive(mode,source);
    }else{
      let status;
      const file=$('file').files[0],fast=$('model').value==='fast';
      if(file){
        const data=new FormData();data.append('file',file);
        status=await api('/api/import?mode='+mode+'&fast='+fast,data);
      }else{
        const url=$('link').value.trim();
        if(!url)throw Error('Sélectionnez une vidéo ou indiquez un lien.');
        status=await api('/api/youtube',{url,start:+$('start').value,duration:+$('length').value,mode,fast});
      }
      $('file').value='';$('link').value='';
      await library(status.key);
    }
    $('dialog').close();
  }catch(err){warn(err)}finally{go.disabled=false;go.textContent='Démarrer'}
};
function editPoints(){
  const c=pitch($('ref')),node=$('shot'),s=node.getContext('2d');
  s.drawImage(shotImage,0,0);
  for(const [x,y] of db.landmarks){
    const idx=points.findIndex(p=>p.x===x&&p.y===y);
    const chosen=selectedPoint?.[0]===x&&selectedPoint[1]===y;
    pin(c,mx(x),my(y),chosen?14:10,chosen?'#fff':'#c6fc6b');
    if(idx>=0)tag(c,mx(x),my(y),String(idx+1),'#fff',17);
  }
  points.forEach(({u,v},i)=>tag(s,u*node.width,v*node.height,String(i+1),'#ccf767',node.width/42));
  $('tip').textContent=points.length+' repères · '+(selectedPoint?'Placez le point sur la vidéo.':'Choisissez un repère sur le terrain.');
  $('validate').disabled=points.length<5;
  $('auto').hidden=!!live||(!summary?.manual?.length&&summary?.mode==='fixed');
}
let shotImage;
$('calibrate').onclick=()=>{
  if(!v.videoWidth)return;
  if(!live)v.pause();
  points=structuredClone(live?live.points:summary.manual);selectedPoint=null;
  const node=$('shot');node.width=v.videoWidth;node.height=v.videoHeight;
  shotImage=el('canvas');shotImage.width=node.width;shotImage.height=node.height;
  shotImage.getContext('2d').drawImage(v,0,0);
  openDialog('calPane','Calibration manuelle');editPoints();
};
$('ref').onclick=e=>{
  const [x,y]=offset(e);
  const d=([a,b])=>Math.hypot(mx(a)-x,my(b)-y);
  const nearest=[...db.landmarks].sort((a,b)=>d(a)-d(b))[0];
  if(d(nearest)>40||points.some(p=>p.x===nearest[0]&&p.y===nearest[1]))return;
  selectedPoint=nearest;editPoints();
};
$('shot').onclick=e=>{
  if(!selectedPoint)return;
  const [x,y]=offset(e);
  points.push({x:selectedPoint[0],y:selectedPoint[1],u:x/$('shot').width,v:y/$('shot').height});
  selectedPoint=null;editPoints();
};
$('undo').onclick=()=>{if(!selectedPoint)points.pop();selectedPoint=null;editPoints()};
async function calibrate(p){
  $('validate').disabled=$('auto').disabled=true;
  $('error').textContent='';$('tip').textContent='Validation de la géométrie…';
  try{
    if(live){
      await api('/api/geometry',{points:p,width:v.videoWidth,height:v.videoHeight});
      live.ws.send(JSON.stringify({points:p}));live.points=structuredClone(p);
    }else{
      const at=v.currentTime;
      await api(endpoint('/calibrate'),p);
      await loadMatch(key,at);
    }
    $('dialog').close();toast('Calibration mise à jour');
  }catch(err){warn(err)}finally{$('validate').disabled=points.length<5;$('auto').disabled=false}
}
$('validate').onclick=()=>calibrate(points);
$('auto').onclick=()=>calibrate([]);

function stopLive(){
  const session=live;live=null;
  if(!session)return;
  session.ws?.close();session.network?.stop();
  v.srcObject?.getTracks().forEach(t=>t.stop());
  v.srcObject=null;v.loop=false;v.onended=null;
  $('trackingMsg').hidden=true;
}
function capture(session,now,meta){
  if(session.encoding||v.paused||session.ws.readyState!==WebSocket.OPEN||
     now-session.last<session.period||session.ws.bufferedAmount>300000||!v.videoWidth)return;
  const stamp=session.network?.sourceTime??session.network?.arrival??meta.captureTime??now;
  if(!Number.isFinite(stamp)||now-stamp>1800||stamp<=session.lastStamp)return;
  session.lastStamp=stamp;
  session.pending=session.pending.filter(t=>now-t<5000);
  if(session.pending.length>=2)return;
  session.last=now;session.encoding=true;
  const input=session.input,scale=Math.min(1,1280/v.videoWidth,800/v.videoHeight);
  const width=Math.round(v.videoWidth*scale),height=Math.round(v.videoHeight*scale);
  if(width!==input.width||height!==input.height){input.width=width;input.height=height}
  input.getContext('2d').drawImage(v,0,0,width,height);
  input.toBlob(data=>{
    session.encoding=false;
    if(live!==session||!data||session.ws.readyState!==WebSocket.OPEN||performance.now()-stamp>1200)return;
    const header=new ArrayBuffer(8);
    new DataView(header).setFloat64(0,stamp,true);
    session.ws.send(new Blob([header,data]));
    session.pending.push(stamp);pushTime(session.sent,performance.now());
  },'image/jpeg',.87);
}
async function startLive(mode,source){
  const isCamera=source!=='file';
  let stream,network;
  if(source==='network'){
    network=await openMJPEG($('streamURL').value.trim());
    stream=network.media;
  }else if(source==='screen'){
    try{stream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:25,max:30}},audio:false})}
    catch{throw Error('Partage non autorisé. Choisissez la fenêtre de votre diffusion.')}
  }else if(isCamera){
    if(!navigator.mediaDevices)throw Error('Caméra indisponible sur ce navigateur.');
    try{stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720}},audio:false})}
    catch{throw Error('Caméra indisponible ou accès refusé. Essayez la vidéo actuelle.')}
  }
  clearTimeout(pending);generation++;v.pause();finishVAR();
  const session=live={mode,isCamera,network,lastStamp:-Infinity,start:performance.now(),input:el('canvas'),pending:[],history:[],
    points:!isCamera&&mode==='fixed'?summary.manual:[],results:[],inferred:[],sent:[],period:200,last:-Infinity};
  v.playbackRate=1;v.onloadedmetadata=syncDuration;
  if(isCamera){v.removeAttribute('src');v.srcObject=stream}
  else{v.currentTime=0;v.loop=true}
  if(stream){
    const ended=()=>{
      if(live!==session)return;
      session.error='Source interrompue. Quittez le quasi-direct pour la reconnecter.';
      session.ws?.close();
    };
    stream.getVideoTracks()[0].onended=ended;
    if(network)network.onError=ended;
  }
  $('type').textContent='Quasi-direct';$('dimension').textContent='';
  $('liveBadge').textContent=network?'Flux MJPEG · inférence locale':source==='screen'?'Fenêtre partagée · inférence locale':isCamera?'Caméra · inférence locale':'Fichier enregistré · inférence en direct';
  $('trackingMsg').textContent='Chargement du moteur…';$('trackingMsg').hidden=false;
  $('eventsBar').hidden=true;$('segments').replaceChildren();
  $('engine').textContent=db.light+'  ·  '+(mode==='fixed'?'Caméra fixe':'Diffusion TV');
  chosen=team='';tracks=new Set();
  roster={home:roster?.home||'Équipe A',away:roster?.away||'Équipe B',color1:colors[1],color2:colors[2],players:{}};
  selectors(true);fpsTimes=[];controls(isCamera);showNotice('');
  const ws=session.ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/live');
  ws.onopen=()=>ws.send(JSON.stringify({mode,points:session.points}));
  ws.onclose=()=>{
    if(live!==session)return;
    session.ready=false;v.pause();session.frame=null;
    $('trackingMsg').hidden=false;
    $('trackingMsg').textContent=session.error||'Moteur déconnecté. Quittez le quasi-direct pour recommencer.';
  };
  ws.onmessage=event=>{
    if(live!==session)return;
    const r=JSON.parse(event.data);
    if(r.error){session.error=r.error;warn(r.error);return}
    if(r.ready){
      session.ready=true;
      v.play().catch(warn);
      $('trackingMsg').textContent='Première détection…';
      return;
    }
    const now=performance.now();
    session.pending=session.pending.filter(t=>t>r.stamp);
    const delay=now-r.stamp;
    session.period=Math.min(1300,Math.max(75,.72*session.period+.28*1.14*(r.inferred?r.inference_ms:200)));
    if(delay>5000){
      $('trackingMsg').hidden=false;$('trackingMsg').textContent='Retard supérieur à 5 s · résultats périmés écartés';return;
    }
    $('trackingMsg').hidden=true;
    if(session.generic!==r.generic){
      session.generic=r.generic;
      if(r.generic)showNotice('Aperçu expérimental · détection généraliste. Peu de ballons et aucune distinction des rôles.');
    }
    Object.assign(session,{model:r.model,provider:r.provider,dropped:r.dropped,ms:r.inference_ms,frame:r});
    session.history.push(r);session.history=session.history.filter(f=>r.t-f.t<10.5).slice(-150);
    const count=tracks.size;
    for(const p of r.people)tracks.add(p.id);
    if(count!==tracks.size)selectors();
    pushTime(session.results,now);if(r.inferred)pushTime(session.inferred,now);draw(true);
    session.delay=performance.now()-r.stamp;
    document.dispatchEvent(new CustomEvent('onze:sample',{detail:{t:performance.now(),stamp:r.stamp,ms:r.inference_ms,delay:session.delay,people:r.people.length,paused:r.pause,calibrated:r.cal.valid,inferred:r.inferred,measuredBall:!!r.ball&&!r.ball.predicted,ball:!!r.ball,bytes:session.ws.bufferedAmount,in_flight:session.pending.length,input:rate(fpsTimes),processed:rate(session.results),model:r.model,dropped:r.dropped,source:session.network?.count,skipped:session.network?.dropped}}));
    $('dimension').textContent=r.width+' × '+r.height;
  };
}
$('liveSource').onchange=()=>{$('networkOptions').hidden=$('liveSource').value!=='network'};
v.onerror=()=>{if(v.getAttribute('src'))showNotice('Vidéo indisponible dans ce navigateur. Vérifiez la source MP4 et le codec H.264.')};
let modelPoll;
function modelState(state){
  if(!state)return;
  clearTimeout(modelPoll);
  $('modelStatus').textContent=state.message;
  $('installPanel').hidden=state.state==='active';
  $('verifyModel').disabled=state.state==='busy';
  if(state.state==='busy')modelPoll=setTimeout(()=>api('/api/model').then(modelState).catch(warn),8000);
  if(state.state==='active'){
    db.light='football11n.onnx';
    $('model').options[1].textContent='Rapide · Football11n validé';
  }
}
$('verifyModel').onclick=async()=>{
  const file=$('bundle').files[0];
  if(!file){toast('Choisissez football11n.zip.');return}
  const data=new FormData();data.append('file',file);
  try{modelState(await api('/api/model',data))}catch(e){warn(e)}
};
library().catch(warn);
requestAnimationFrame(tick);
