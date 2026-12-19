'use strict';
(() => {
  let data,event,idx=15,playback;
  const kind={matched:'Tir détecté',missed:'Tir manqué par le suivi',false:'Fausse alerte'};
  const side={green:'Vers le cadre',red:'Écart ou obstacle',yellow:'Incertain'};
  function result(e){
    if(e.kind==='false')return 'Aucun tir annoté';
    const what=e.outcome||'';
    return what.includes('GOAL')?'But':what.includes('SAVED')?'Arrêt':what.includes('BLOCKED')?'Contré':
      what.includes('WOODWORK')?'Montant':'Hors cadre';
  }
  function paint(){
    const c=pitch($('tacticalShot'));
    const f=event.frames[idx];
    for(const [team,id,x,y,keeper] of f.people){
      const a=mx(x),b=my(y);
      pin(c,a,b,14,colors[team],keeper?'#fff':'#0a1d1c',keeper?4:2);
      c.fillStyle='#10191d';c.font='bold 14px Segoe UI';c.textAlign='center';c.textBaseline='middle';c.fillText(id,a,b);
    }
    const path=event.frames.slice(Math.max(0,idx-6),idx+1);
    for(let j=1;j<path.length;j++){
      const a=path[j-1].ball,b=path[j].ball;
      if(a&&b)line(c,projectMap(a),projectMap(b),'rgba(255,255,255,.68)',3);
    }
    if(f.ball){
      const xy=projectMap(f.ball);
      if(event.end&&idx===15&&$('showExample').checked){
        arrow(c,xy,{end:projectMap(event.end),color:event.color,probability:event.probability},17,false);
        if($('showChance').checked){
          const b=event.probability;
          tag(c,xy[0],xy[1]-40,b?'But ≈ '+b.low+'–'+b.high+' %':'But ?', '#f0fad6',16);
        }
      }
      pin(c,...xy,8,'#f8ff7e','#161918',3);
    }
    $('shotSeek').value=idx;
    $('shotMinute').textContent=clock(event.time)+'  ·  '+(f.t>=0?'+':'')+fmt(f.t,1,' s');
  }
  function stop(){
    clearTimeout(playback);playback=null;
    $('replayEvent').textContent='Revoir ×0,5';
  }
  function evidence(){
    $('verdict').textContent=kind[event.kind];
    $('verdict').classList.toggle('alert',event.kind!=='matched');
    const b=event.probability;
    $('evidence').replaceChildren(row('Annotation',result(event)),row('Projection',side[event.color]||'—'),
      row('Direction',event.correct==null?'—':event.correct?'Correcte':'Erreur'),
      row('Fréquence de but',b&&$('showChance').checked?b.low+'–'+b.high+' %':'—'));
    if(b&&$('showChance').checked)$('evidence').append(row('Tirs comparables',b.support));
  }
  function go(i){
    stop();
    event=data.events[i];idx=15;
    $('example').value=i;
    $('shotSeek').max=event.frames.length-1;
    evidence();
    paint();
  }
  $('reviewShots').onclick=async()=>{
    if(!live)v.pause();
    try{
      data??=await api('/api/shots');
      const s=data.score;
      $('shotStats').textContent=s.matched+' tirs détectés sur '+s.labelled+' · '+s.false_alarms+' fausses alertes · '+s.correct_direction+' directions correctes sur '+s.decisive+' tranchées · '+s.uncertain+' incertaines';
      select($('example'),data.events.map((e,i)=>[i,clock(e.time)+'  ·  '+kind[e.kind]+'  ·  '+result(e)]));
      openDialog('shotsPane','Étude des tirs');
      go(Math.max(0,data.events.findIndex(e=>e.kind==='matched'&&e.color==='green'&&e.probability)));
    }catch(err){warn(err)}
  };
  $('example').onchange=e=>go(+e.target.value);
  $('showExample').onchange=paint;
  $('showChance').onchange=()=>{evidence();paint()};
  $('shotSeek').oninput=e=>{stop();idx=+e.target.value;paint()};
  $('freeze').onclick=()=>{stop();idx=15;paint()};
  $('dialog').addEventListener('close',stop);
  $('replayEvent').onclick=()=>{
    if(playback){stop();return}
    idx=0;$('replayEvent').textContent='Pause';
    const next=(index=0)=>{
      if(!$('dialog').open||index>=event.frames.length){stop();idx=15;paint();return}
      idx=index;
      paint();playback=setTimeout(()=>next(index+1),idx===15?1400:400);
    };
    next();
  };
})();
