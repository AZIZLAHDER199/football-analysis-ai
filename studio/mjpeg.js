'use strict';
// HTTP camera ingest stays in the browser. The server never fetches arbitrary URLs.
// Decode at most one image at a time and keep only the latest waiting JPEG.
async function openMJPEG(address) {
  const url=new URL(address,location.href);
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password||!address.trim())
    throw Error('Adresse de caméra invalide. Indiquez une URL HTTP(S) sans mot de passe.');
  const ctrl=new AbortController(), timeout=setTimeout(()=>ctrl.abort(),15000);
  const camera=document.createElement('canvas');
  const ctx=camera.getContext('2d',{alpha:false});
  const state={ctrl,canvas:camera,bytes:0,count:0,dropped:0,sourceTime:null,arrival:null};
  let success,failure,decoding=false,next;
  const started=new Promise((resolve,reject)=>{success=resolve;failure=reject});
  state.stop=()=>{ctrl.abort();clearTimeout(timeout);state.media?.getTracks().forEach(t=>t.stop())};
  async function display(){
    decoding=true;
    while(next&&!ctrl.signal.aborted){
      const frame=next;next=null;
      let bmp;
      try{bmp=await createImageBitmap(frame.blob)}catch{state.dropped++;continue}
      if(ctrl.signal.aborted){bmp.close();break}
      if(!state.media){
        const scale=Math.min(1,1280/bmp.width,800/bmp.height);
        camera.width=Math.round(bmp.width*scale);camera.height=Math.round(bmp.height*scale);
        state.media=camera.captureStream(0);
        clearTimeout(timeout);success(state);
      }
      ctx.drawImage(bmp,0,0,camera.width,camera.height);bmp.close();
      state.arrival=frame.arrival;state.sourceTime=frame.source;
      state.media.getVideoTracks()[0].requestFrame();
      state.count++;
    }
    decoding=false;
  }
  async function receive(){
    const res=await fetch(url,{signal:ctrl.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
    if(!res.ok||!res.body)throw Error('Flux indisponible.');
    const reader=res.body.getReader(),decoder=new TextDecoder('ascii');
    let buffer=new Uint8Array(),pos=0,begin=-1;
    while(!ctrl.signal.aborted){
      const {done,value}=await reader.read();
      if(done)break;
      if(buffer.length+value.length>5*1024*1024)throw Error('Paquet MJPEG trop volumineux ou format incompatible.');
      const merged=new Uint8Array(buffer.length+value.length);
      merged.set(buffer);merged.set(value,buffer.length);buffer=merged;
      while(pos+1<buffer.length){
        if(buffer[pos]===255&&buffer[pos+1]===216)begin=pos;
        if(begin!==-1&&buffer[pos]===255&&buffer[pos+1]===217){
          const header=decoder.decode(buffer.subarray(0,Math.min(begin,1024)));
          const stamp=/X-Onze-Time:\s*([\d.]+)/i.exec(header);
          const source=stamp&&url.origin===location.origin?Number(stamp[1])-performance.timeOrigin:null;
          if(next)state.dropped++;
          next={blob:new Blob([buffer.subarray(begin,pos+2)],{type:'image/jpeg'}),arrival:performance.now(),source};
          if(!decoding)display().catch(()=>ctrl.abort());
          buffer=buffer.slice(pos+2);pos=0;begin=-1;
        }else pos++;
      }
    }
    throw Error('Flux fermé.');
  }
  receive().catch(()=>{
    const err=Error('Flux MJPEG interrompu ou inaccessible. Vérifiez l’adresse et les autorisations CORS.');
    failure(err);if(!ctrl.signal.aborted)state.onError?.(err);state.stop();
  });
  return started;
}
