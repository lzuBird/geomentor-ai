const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {browser,sleep}=require('./cdp.cjs');
const site=path.resolve(__dirname,'..');
const options=process.env.GEOMENTOR_WORK?{profileRoot:path.resolve(process.env.GEOMENTOR_WORK)}:{};
const screenshotFolder=process.env.GEOMENTOR_SHOTS?path.join(site,'screenshots'):null;
const output=process.env.GEOMENTOR_WORK?path.resolve(process.env.GEOMENTOR_WORK):null;
async function run(){
  const b=await browser(options);
  const {click,js,send,capture,metrics}=b;
  const checks=[];
  const pass=s=>{checks.push(s);console.log('PASS '+s);};
  const nav=id=>click('.nav [data-id="'+id+'"]');
  const act=id=>click('#main [data-act="'+id+'"]');
  const shown=selector=>js(s=>document.querySelector(s)?.textContent.trim(),selector);
  const load=()=>b.nav(path.join(site,'index.html'));
  const change=(name,value)=>js((n,v)=>{
    const input=document.querySelector('[data-var="'+n+'"]');input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}));
  },name,value);
  const answer=async (selector)=>{
    const choice=await js(({selector})=>{
      const quiz=JSON.parse(localStorage.getItem('geomentor.learning.v1')).quiz;
      const q=GeoEngine.questionById.get(quiz.queue[quiz.index]);
      return selector==='correct'?q.answer:(q.answer+1)%4;
    },{selector});
    await click('input[type=radio][value="'+choice+'"]');
    await click('#check-answer');
  };
  const headers=()=>js(()=>({width:document.documentElement.clientWidth,body:document.documentElement.scrollWidth}));
  async function shot(name){
    if(screenshotFolder)await capture(path.join(screenshotFolder,name+'.png'));
  }
  try{
    console.log((await b.version()).product);
    if(screenshotFolder)await fs.mkdir(screenshotFolder,{recursive:true});
    await metrics(1440,960);
    // Network emulation blocks external HTTP traffic while local file assets remain available.
    await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await load();
    assert.match(await shown('h1'),/Find your way/);
    assert.match(await shown('.metric-grid'),/0 \/ 21/);
    assert.equal(await js(()=>localStorage.getItem('geomentor.learning.v1')),null);
    await shot('01-overview');pass('Fresh direct file URL, offline, zero learner records');
    await nav('graph');
    await js(()=>history.back());await b.waitFor('.hero');
    await js(()=>history.forward());await b.waitFor('.graph-node');
    pass('Browser back and forward preserve the overview and knowledge map routes');
    assert.equal(await js(()=>document.querySelectorAll('.graph-node').length),21);
    await click('#node-ndvi');
    assert.equal(await shown('#lesson h2'),'NDVI');
    assert.match(await shown('#lesson'),/Spectral reflectance/);
    await shot('02-knowledge-map');pass('Graph renders 21 selectable nodes and shows the NDVI prerequisite and lesson');
    await nav('overview');await act('start');
    assert.equal(await js(()=>document.querySelector('#check-answer').disabled),true);
    await answer('correct');
    assert.equal(await shown('#before-value'),'30%');assert.equal(await shown('#after-value'),'63%');
    await click('.feedback summary');assert.equal(await js(()=>document.querySelector('.feedback details').open),true);
    await shot('03-live-bkt');
    await click('[data-act="next"]');await answer('incorrect');
    assert.equal(await shown('#after-value'),'16%');
    await send('Page.reload');
    await b.waitFor('#after-value');
    assert.equal(await shown('#after-value'),'16%');
    assert.equal(await js(()=>JSON.parse(localStorage.getItem('geomentor.learning.v1')).records.length),2);
    pass('Real quiz clicks score correct and incorrect branches, change 30% to 63% / 16%, and survive reload');
    for(let i=2;i<7;i++){
      await act('next');await answer(i===2||i===5?'incorrect':'correct');
    }
    await act('next');
    assert.match(await shown('main h2'),/4 \/ 7 correct/);
    assert.match(await shown('.task-list'),/estimated mastery/);
    assert.match(await shown('.task-list'),/recent answer/);
    pass('Seven-item diagnosis completes and ranks evidenced review tasks');
    await nav('labs');
    const grade=await shown('#lab-readouts');
    await change('height',300);
    assert.notEqual(await shown('#lab-readouts'),grade);
    assert.match(await shown('#lab-readouts'),/400 m/);
    await click('.lab-tabs [data-id=projection]');
    const distance=await shown('.readout b');
    await change('mode','mercator');
    assert.equal(await shown('.readout b'),distance);
    assert.match(await shown('#lab-readouts'),/1\.84×/);
    await click('.lab-tabs [data-id=ndvi]');
    await change('nir',.60);await change('red',.20);assert.match(await shown('#lab-readouts'),/0\.500/);
    await shot('04-ndvi-lab');
    await change('nir',0);await change('red',0);assert.match(await shown('#lab-readouts'),/Undefined/);
    const {x,y,w,h}=await b.point('#lab-canvas');
    await b.mouseClick(x-w*.36,y-h*.31);
    assert.doesNotMatch(await shown('#lab-readouts'),/Undefined/);
    await act('lab-reset');assert.match(await shown('#lab-readouts'),/0\.459/);
    await act('lab-quiz');await answer('correct');await act('next');
    assert.match(await shown('main h2'),/1 \/ 1 correct/);
    await click('#main [data-act=route][data-id=labs]');
    assert.match(await shown('h1'),/Geography labs/);
    await click('.lab-tabs [data-id=photo]');
    assert.match(await shown('#lab-readouts'),/1 : 10,000/);
    await change('altitude',2400);assert.match(await shown('#lab-readouts'),/1 : 16,000/);
    await click('.lab-tabs [data-id=climate]');
    assert.match(await shown('#lab-readouts'),/895 mm/);
    await change('rain',2);assert.match(await shown('#lab-readouts'),/1,790 mm/);
    pass('All five interactive labs, pixel selection/reset and exercise linkage');
    await nav('tutor');
    await click('.related [data-id="0"]');
    assert.equal(await shown('.result h3'),'NDVI');
    assert.match(await shown('.result'),/Worked example/);
    await shot('05-study-assistant');
    await js(()=>{
      const input=document.querySelector('#question-input');input.value='zzqv <img src=x onerror=alert(3)> lampshade';
      input.form.requestSubmit();
    });
    assert.match(await shown('#tutor-status'),/No close match/);
    assert.equal(await js(()=>document.querySelectorAll('img[src=x]').length),0);
    pass('Grounded offline retrieval and graceful unknown-query behavior');
    await nav('insights');
    assert.match(await shown('.metric-grid'),/63%/);
    assert.match(await shown('.metric-grid'),/8 \/ 21/);
    assert.ok(await js(()=>!!document.querySelector('#trend')));
    const original=await js(()=>localStorage.getItem('geomentor.learning.v1'));
    await click('#topbar [data-act=demo]');assert.match(await shown('#banner'),/Simulated profile/);
    await shot('06-learning-report');
    await act('clear');await act('confirm-clear');
    assert.equal(await js(()=>localStorage.getItem('geomentor.learning.v1')),original);
    await click('#topbar [data-act=demo]');
    assert.equal(await js(()=>localStorage.getItem('geomentor.learning.v1')),original);
    pass('Dashboard aggregates attempts, renders trend and isolates simulated data from learner history');
    if(output){
      const downloads=path.join(output,'browser-downloads');
      await fs.mkdir(downloads,{recursive:true});
      await send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloads,eventsEnabled:true});
      await act('export');
      const completed=()=>b.events.some(e=>e.method==='Browser.downloadProgress'&&e.params.state==='completed');
      for(let i=0;i<50&&!completed();i++)await sleep(100);
      assert.ok(completed());
      const file=(await fs.readdir(downloads)).find(x=>x.startsWith('GeoMentor-learning-')&&x.endsWith('.html'));
      assert.ok(file);
      const html=await fs.readFile(path.join(downloads,file),'utf8');
      assert.match(html,/5 \/ 8/);assert.match(html,/Suggested review/);assert.match(html,/Aggregate mastery trend/);
      pass('Actual HTML download completed and contents include score, review plan and trend');
    }
    await metrics(390,844,true);
    await click('#topbar [data-act=lang]');
    assert.equal(await js(()=>document.documentElement.lang),'zh-CN');
    assert.equal(await shown('h1'),'个人学习报告');
    for(const id of ['overview','graph','practice','labs','tutor','insights']){
      await nav(id);
      const size=await headers();assert.ok(size.body<=size.width,id+' horizontal overflow '+JSON.stringify(size));
    }
    await nav('tutor');await click('.related [data-id="0"]');
    assert.match(await shown('.result'),/归一化|NDVI/);
    if(output){await nav('overview');await capture(path.join(output,'mobile-zh.png'));}
    await send('Page.reload');await b.waitFor('h1');
    assert.equal(await js(()=>document.documentElement.lang),'zh-CN');
    pass('390 px mobile profile, Chinese navigation and lookup across all six views, language persists');
    await metrics(320,720,true);
    for(const id of ['overview','graph','practice','labs','tutor','insights']){
      await nav(id);
      const size=await headers();assert.ok(size.body<=size.width,id+' horizontal overflow '+JSON.stringify(size));
    }
    pass('320 px mobile profile keeps all six views inside the viewport');
    await metrics(1440,960);await nav('insights');
    await act('clear');await act('cancel-clear');
    assert.equal(await js(()=>JSON.parse(localStorage.getItem('geomentor.learning.v1')).records.length),8);
    await act('clear');await act('confirm-clear');
    assert.equal(await js(()=>JSON.parse(localStorage.getItem('geomentor.learning.v1')).records.length),0);
    pass('Clear history supports cancel and persists confirmation');
    const exceptions=b.events.filter(e=>e.method==='Runtime.exceptionThrown');
    const outbound=b.events.filter(e=>e.method==='Network.requestWillBeSent'&&/^https?:/.test(e.params.request.url));
    assert.deepEqual(exceptions,[]);assert.deepEqual(outbound,[]);
    pass('No uncaught browser exceptions or outbound HTTP/HTTPS requests');
    console.log(checks.length+' browser checks passed');
  }finally{await b.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
