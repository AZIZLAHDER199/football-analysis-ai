/* Run from the project root with node tests/browser.cjs. Use a fresh browser profile. */
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||path.resolve('.venv/node_modules/playwright-core'));
const url='http://127.0.0.1:'+(process.env.ONZE_PORT||'8765');
const root=path.resolve('outputs/validation/browser');
fs.mkdirSync(root,{recursive:true});
async function check(){
  const browser=await chromium.launch({
    executablePath:process.env.CHROME||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless:true,args:['--autoplay-policy=no-user-gesture-required','--disable-background-networking']
  });
  const page=await browser.newPage({viewport:{width:1440,height:980},locale:'fr-FR',acceptDownloads:true});
  const errors=[],checks=[];
  const report=k=>{checks.push(k);console.log('PASS '+k)};
  const shot=name=>page.screenshot({path:path.join(root,name+'.png'),fullPage:true});
  page.on('console',m=>{if(m.type()==='error')console.log('Console',m.text().slice(0,220))});
  page.on('pageerror',err=>{console.log(err);errors.push(err.message)});
  page.on('response',res=>{if(res.status()>=400)console.log('HTTP',res.status(),res.url())});
  page.setDefaultTimeout(12000);
  let restore;
  try{
    await page.goto(url);
    await page.waitForFunction(()=>document.querySelector('#video').readyState>=2&&current?.people?.length>0);
    await shot('wide');
    report('Initial video, tracks and pitch');
    await page.click('#play');
    await page.waitForFunction(()=>v.currentTime>.55);
    await page.click('#play');
    assert.equal(await page.evaluate(()=>v.paused),true);
    await page.selectOption('#speed','1.5');
    assert.equal(await page.evaluate(()=>v.playbackRate),1.5);
    await page.click('#next');await page.waitForFunction(()=>v.currentTime>=5);
    await page.click('#back');
    await page.selectOption('#speed','1');
    await page.evaluate(()=>{v.currentTime=4.2});
    await page.waitForFunction(()=>!v.seeking&&current?.people.some(p=>p.safe));
    report('Play, pause, speed, seek and navigation');
    for(const btn of await page.locator('#toggles button').all()){
      const state=await btn.getAttribute('aria-pressed');
      await btn.click();
      assert.notEqual(await btn.getAttribute('aria-pressed'),state);
      await btn.click();
    }
    report('Eleven immediate display toggles');
    if(await page.locator('#reviewShots').isVisible()){
      await page.click('#reviewShots');
      await page.waitForFunction(()=>document.querySelector('#example').options.length>0);
      assert.equal(await page.locator('#example option').count(),27);
      await shot('shots');
      await page.click('#showChance');
      assert(!(await page.locator('#evidence').textContent()).includes('%'));
      await page.click('#showExample');
      await page.click('#replayEvent');
      await page.waitForFunction(()=>+document.querySelector('#shotSeek').value<15);
      await page.click('#showChance');
      assert(+await page.locator('#shotSeek').inputValue()<15);
      await page.click('#freeze');
      assert.equal(await page.locator('#shotSeek').inputValue(),'15');
      await page.click('#close');report('Labelled shots, uncertainty, replay, arrow and probability controls');
    }
    await page.click('#toggle-heat');await page.click('#toggle-trails');await shot('tactics');
    const prior=await page.evaluate(()=>roster);
    restore=async()=>{const resp=await page.request.put(url+'/api/match/clean/roster',{data:prior});assert(resp.ok())};
    const id=await page.evaluate(()=>current.people.find(p=>p.safe).id);
    await page.click('[data-tab="team"]');
    await page.selectOption('#assign',String(id));
    await page.fill('#name','Essai technique');await page.fill('#number','11');
    await page.fill('#home','Collectif 1');
    await page.fill('#away','Collectif 2');
    await page.fill('#kit1','#86bbff');
    await page.click('#apply');
    await page.waitForFunction(id=>roster.players[id]?.name==='Essai technique',id);
    assert.match(await page.evaluate(id=>label(current.people.find(p=>p.id===id)),id),/Essai technique/);
    assert.doesNotMatch(await page.evaluate(id=>label({id,safe:false}),id),/Essai technique/);
    await page.click('#toggle-names');
    assert.doesNotMatch(await page.evaluate(id=>label({id,safe:true}),id),/Essai technique/);
    await page.click('#toggle-names');
    assert.equal(await page.evaluate(()=>colors[1]),'#86bbff');
    assert.equal(await page.evaluate(id=>label({id,safe:true,segment:3000}),id),'#'+id);
    await shot('roster');
    const result=await page.request.get(url+'/api/match/clean');
    assert.equal((await result.json()).roster.players[id].number,'11');
    await page.click('#save');
    for(const file of ['rapport.html','tracks.csv','positions.csv','raw.csv','stats.json','contact_sheet.jpg','summary.json','annotated.mp4']){
      const link=await page.locator('a[download="'+file+'"]').getAttribute('href');
      const res=await page.request.get(url+link,{headers:{Range:'bytes=0-4095'}});
      assert(res.ok(),file);
      assert((await res.body()).length>50);
      if(file==='rapport.html')assert((await res.text()).includes('Essai technique'));
    }
    if(process.env.ONZE_EXPORT==='1'){
      await page.click('#clip');
      await page.waitForSelector('#filmLink',{timeout:160000});
      const video=await page.request.get(url+await page.locator('#filmLink').getAttribute('href'));
      assert(video.ok());
      fs.writeFileSync(path.join(root,'verified-clip.mp4'),await video.body());
      report('Custom ten-second player video export');
    }
    await page.click('#close');
    await restore();restore=null;
    report('Manual identity, privacy gates, persisted roster and 8 exports');
    await page.selectOption('#library','tv');
    await page.waitForFunction(()=>key==='tv'&&v.readyState>=2&&current?.pause);
    assert(await page.locator('#pauseLabel').isVisible());
    await shot('broadcast');
    await page.evaluate(()=>v.currentTime=12);await page.waitForFunction(()=>!v.seeking&&current?.people.length>0);
    await page.click('#var');await page.waitForFunction(()=>returnAt!==null&&v.playbackRate===.5);
    await page.click('#var');await page.click('#play');
    report('Broadcast pauses and slow-motion review');
    await page.selectOption('#library','clean');
    await page.waitForFunction(()=>key==='clean'&&current?.people.length);
    await page.setViewportSize({width:390,height:844});await shot('mobile');
    assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
    await page.setViewportSize({width:1366,height:900});
    report('Mobile layout');
    await page.click('#camera');await page.selectOption('#liveSource','simulation');await page.click('#go');
    await page.waitForFunction(()=>sim&&v.currentTime>.2);
    assert.match(await page.locator('#liveBadge').innerText(),/simulation/i);
    await page.click('#camera');
    await page.waitForFunction(()=>!sim&&current?.people.length);
    report('Explicit recorded simulation');
    await page.click('#camera');await page.selectOption('#liveSource','file');await page.click('#go');
    await page.waitForFunction(()=>live?.results?.length>=5,null,{timeout:45000});
    await shot('live');
    console.log(await page.evaluate(()=>({count:live.results.length,latency:live.delay,model:live.model,people:live.frame.people.length})));
    await page.click('#camera');
    await page.waitForFunction(()=>!live&&current?.people.length);
    report('Real WebSocket inference on video and return to offline mode');
    assert.deepEqual(errors,[]);
    report('No unhandled browser errors');
    fs.writeFileSync(path.join(root,'passed.json'),JSON.stringify({date:new Date(),checks,errors},null,2));
  }catch(e){
    await shot('failure').catch(()=>{});
    console.error('State',await page.evaluate(()=>({notice:document.querySelector('#notice')?.textContent,tracking:document.querySelector('#trackingMsg')?.textContent,video:document.querySelector('#video')?.error?.message,dialog:document.querySelector('#error')?.textContent})).catch(()=>null));
    throw e;
  }finally{
    if(restore)await restore();
    await browser.close();
  }
}
check().catch(e=>{console.error(e);process.exitCode=1});
