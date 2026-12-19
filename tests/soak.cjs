/* MJPEG test over localhost, real football video replayed by a timed camera source. */
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||path.resolve('.venv/node_modules/playwright-core'));
const url='http://127.0.0.1:'+process.env.ONZE_PORT;
const duration=Number(process.argv[2]||900);
const out=path.resolve('outputs/validation','stream-'+duration+'s-'+Date.now());
fs.mkdirSync(out,{recursive:true});
function write(name,data){fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(data,null,2))}
const stats=values=>{
  const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);
  const p=q=>sorted[Math.floor(q*(sorted.length-1))];
  return {n:sorted.length,median:p(.5),p95:p(.95),max:p(1),min:p(0)};
};
async function test(){
  const browser=await chromium.launch({executablePath:process.env.CHROME||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless:true,args:['--disable-background-networking','--autoplay-policy=no-user-gesture-required']});
  const page=await browser.newPage({viewport:{width:1366,height:950},locale:'fr-FR'});
  const errors=[],start=Date.now();
  const results=[];
  let last=0;
  try{
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',m=>{if(m.type()==='error')console.log(m.text())});
    await page.goto(url);
    await page.waitForFunction(()=>current?.people?.length);
    await page.exposeFunction('collect',event=>{
      results.push(event);
      fs.appendFileSync(path.join(out,'samples.jsonl'),JSON.stringify(event)+'\n');
      if(event.t-last>30000||results.length===1){
        last=event.t;
        const snapshot={elapsed:(event.t-results[0].t)/1000,last:event,samples:results.length,errors};
        write('progress',snapshot);console.log('Live',JSON.stringify(snapshot));
      }
    });
    await page.evaluate(()=>document.addEventListener('onze:sample',e=>{
      const start=e.detail;window.firstLive??=start.t;
      requestAnimationFrame(t=>window.collect({...start,toPaint:performance.now()-start.stamp,sourceStamped:live?.network?.sourceTime!=null}));
    }));
    await page.click('#camera');await page.selectOption('#liveSource','network');
    const mode=process.env.ONZE_TEST_MODE||'fixed';
    await page.selectOption('#mode',mode);
    await page.fill('#streamURL',url+'/fixture.mjpg');
    await page.click('#go');
    await page.waitForFunction(()=>live?.frame!=null,null,{timeout:90000});
    await page.screenshot({path:path.join(out,'first.png'),fullPage:true});
    await page.waitForFunction(seconds=>performance.now()-window.firstLive>=seconds*1000,duration,{timeout:1000*duration+30000,polling:1000});
    await page.screenshot({path:path.join(out,'last.png'),fullPage:true});
    await page.click('#camera');
    const first=results[0],end=results.at(-1),seconds=(end.t-first.t)/1000;
    const summary={
      started:new Date(start),source:'HTTP MJPEG localhost · replayed real footage, paced at 12 fps',model:end.model,
      mode,duration_s:seconds,count:results.length,received:end.source-first.source,analysed_fps:(results.length-1)/seconds,
      inference_hz:results.slice(1).filter(r=>r.inferred).length/seconds,paused:results.filter(r=>r.paused).length,
      calibrated:results.filter(r=>r.calibrated).length,measured_balls:results.filter(r=>r.measuredBall).length,
      input_fps:(end.source-first.source)/seconds,dropped_server:end.dropped,dropped_decode:end.skipped,
      skipped_sampling:end.source-first.source-results.length+1,stamped:results.every(e=>e.sourceStamped),
      detected_people:stats(results.map(r=>r.people)),detected_ball:results.filter(r=>r.ball).length,
      ms_processing:stats(results.map(e=>e.ms)),ms_capture_to_paint:stats(results.map(e=>e.toPaint)),
      first_minute_ms:stats(results.filter(r=>r.t<first.t+60000).map(r=>r.toPaint)),
      last_minute_ms:stats(results.filter(r=>r.t>end.t-60000).map(r=>r.toPaint)),
      gaps_ms:stats(results.slice(1).map((r,i)=>r.t-results[i].t)),max_pending:Math.max(...results.map(e=>e.in_flight)),errors
    };
    write('summary',summary);console.log(JSON.stringify(summary));
    assert(summary.duration_s>=duration-1);
    assert(summary.inference_hz>0&&results.some(r=>r.people>0));
    if(mode==='tv'&&duration>30)assert(summary.paused>0&&summary.paused<results.length);
    assert(summary.stamped&&summary.ms_capture_to_paint.p95<=5000&&summary.max_pending<=2);
    assert.deepEqual(errors,[]);
  }catch(e){
    write('failure',{error:e.message,errors,n:results.length});
    await page.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});
    throw e;
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
