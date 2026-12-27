const test=require('node:test');
const assert=require('node:assert/strict');
for(const f of ['knowledge','questions','engine','calculations','labs']) require('../assets/'+f+'.js');
const K=GeoKnowledge,Q=GeoQuestions,E=GeoEngine,C=GeoCalc,L=GeoLabs;
const base=Date.UTC(2026,11,27),attempt=(q,correct,i=0)=>({id:'test-'+i,q:q.id,choice:correct?q.answer:(q.answer+1)%4,time:base+i*1000,mode:'practice'});
const approx=(actual,expected,epsilon=1e-8)=>assert.ok(Math.abs(actual-expected)<epsilon,actual+' differs from '+expected);
test('21 noncyclic skills, all module assignments, 63 complete bilingual items',()=>{
  assert.equal(K.modules.length,7);assert.equal(K.concepts.length,21);assert.equal(Q.length,63);
  assert.equal(new Set(Q.map(q=>q.id)).size,63);
  assert.equal(new Set(K.concepts.map(c=>c.id)).size,21);
  for(const m of K.modules)assert.equal(K.concepts.filter(c=>c.module===m.id).length,3);
  function visit(id,ancestors=[]){
    assert.ok(!ancestors.includes(id));const c=E.conceptById.get(id);assert.ok(c);
    for(const p of c.requires)visit(p,[...ancestors,id]);
  }
  for(const c of K.concepts){
    visit(c.id);
    assert.deepEqual(Q.filter(q=>q.skill===c.id).map(q=>q.difficulty),[1,2,3]);
    assert.ok(c.en&&c.zh&&c.body.en&&c.body.zh&&c.example.en&&c.example.zh);
  }
  for(const q of Q){
    assert.ok(q.prompt.en&&q.prompt.zh&&q.explanation.en&&q.explanation.zh);
    assert.equal(q.options.length,4);assert.ok(q.answer>=0&&q.answer<4);
    assert.equal(new Set(q.options.map(x=>x.en)).size,4);
    assert.ok(q.options.every(o=>o.en&&o.zh));
    for(const id of q.secondary)assert.ok(E.conceptById.get(q.skill).requires.includes(id));
  }
});
test('answer keys match independent per-item expected correct options; all responses graded',()=>{
  const expected={
    contours:['Points at the same elevation','The area with the closest contours','25%'],
    watershed:['A drainage outlet','A ridge or drainage divide','It includes the tributary catchment'],
    erosion:['Sediment settles and accumulates','The inside of the bend','Closer to the inflow'],
    density:['Population ÷ total area','400 people/km²','Their population-to-area ratios are equal'],
    migration:['Arrivals minus departures','−120','+300'],
    central:['Minimum demand to sustain a service','It needs greater demand and draws from farther away','A river with only one bridge'],
    lapse:['Air at 500 m is warmer than at 100 m','15 °C','5 °C/km'],
    climograph:['Monthly precipitation totals','30 °C','Same annual total, different seasonality'],
    'rain-shadow':['It expands and cools','East','Warming raises saturation vapor pressure'],
    reflectance:['35% of incident radiant energy reflected under the defined conditions','Near-infrared reflectance relative to red','Use corrected, comparable surface reflectance products'],
    ndvi:['Near infrared and red','0.50','Treat it as undefined or mask it'],
    resolution:['5 m','400 m²','The grid is finer, but no new details are observed'],
    coordinates:['0°','2°','One half'],
    projection:['Relative area','Local scale increases with latitude magnitude','4'],
    overlay:['Intersection','14 km²','Verify both CRS definitions and transform to a suitable common CRS'],
    sampling:['Sample sites separately from each land-cover class','35','Systematic spacing aligns with periodic variation'],
    correlation:['Strong negative linear association','+1','Weak linear association can coexist with strong nonlinear structure'],
    moran:['Nearby sites tend to have similar values','Alternating high and low cells like a checkerboard','To compare it with a reference distribution under a specified null'],
    scale:['Focal length and height above ground','1:8,000','300 m'],
    parallax:['Overlapping views of the same point','It doubles','1.25'],
    ortho:['Image displacement caused by tilt and terrain relief','It provides heights to model terrain displacement','A surface model including building heights']
  };
  for(const q of Q){
    const answer=expected[q.skill][q.difficulty-1];
    assert.equal(q.options[q.answer].en,answer,q.id);
    for(let option=0;option<4;option++){
      const record={...attempt(q,true),choice:option};
      assert.equal(E.trace([record],base).steps[0].correct,q.options[option].en===answer,q.id);
    }
  }
});
test('reference Bayes and learning transition values; difficulty-specific likelihoods',()=>{
  approx(E.bkt(.30,true,1),.6322388059701493);
  approx(E.bkt(.30,false,1),.1647457627118644);
  for(let k=1;k<=3;k++){
    const {guess,slip,learn}=E.params[k-1];
    const posterior=.63*(1-slip)/(.63*(1-slip)+.37*guess);
    approx(E.bkt(.63,true,k),posterior+(1-posterior)*learn);
  }
});
test('repeat evidence, related evidence, decay, bounds and chronological trend',()=>{
  const q=E.questionById.get('ndvi-3');
  const records=[attempt(q,true),attempt(q,true,1),attempt(q,false,2)];
  const model=E.trace(records,base+2000);
  assert.equal(model.states.ndvi.primary,3);
  assert.equal(model.states.reflectance.linked,3);
  assert.equal(model.states.reflectance.primary,0);
  assert.equal(model.mastery.contours,.30);
  assert.equal(model.trend.length,3);
  assert.equal(model.correctCount,2);
  assert.equal(model.steps[1].weight,1/1.7);
  assert.ok(model.steps[2].after<model.steps[2].before);
  const later=E.trace(records,base+40*E.DAY);
  assert.ok(later.mastery.ndvi<model.mastery.ndvi);
  assert.equal(later.mastery.contours,.30);
  for(const p of Object.values(later.mastery))assert.ok(p>0&&p<=1);
});
test('recommendations respond to errors, blocked prerequisites, readiness, due dates and item exposure',()=>{
  const q=E.questionById.get('contours-1');
  const cold=E.trace([],base),low=E.trace([attempt(q,false)],base),high=E.trace([attempt(q,true),attempt(E.questionById.get('contours-2'),true,1)],base+1000);
  assert.equal(E.recommend(low,base).tasks[0].id,'contours');
  assert.equal(E.recommend(low,base).tasks[0].kind,'review');
  const find=(m,id,now=base)=>E.recommend(m,now).tasks.find(task=>task.id===id);
  assert.equal(find(cold,'watershed').target,'contours');
  assert.equal(find(high,'watershed').kind,'advance');
  assert.equal(find(low,'contours',base).days,1);
  assert.equal(find(low,'contours',base+E.DAY*2).label,'due');
  assert.notEqual(E.nextQuestion('contours',low).id,q.id);
  assert.equal(E.nextQuestion('contours',low,['contours-2','contours-3']).id,q.id);
  assert.equal(E.recommend(low,base).gaps.length,1);
});
test('balanced seven-item diagnostic, sanitized storage and reproducible synthetic records',()=>{
  assert.equal(new Set(E.diagnostic().map(q=>E.conceptById.get(q.skill).module)).size,7);
  const q=E.diagnostic()[0],a=attempt(q,true),b=attempt(q,false,1);
  assert.deepEqual(E.sanitizeAttempts([a,{...a},null,{...b,choice:9},{...b,q:'unknown'},b]),[a,b]);
  assert.deepEqual(E.simulated(base),E.simulated(base));
  assert.equal(E.trace(E.simulated(base),base).total,18);
});
test('retrieval ranks bilingual lessons and rejects unrelated text',()=>{
  for(const [q,id] of [['how to calculate NDVI?','ndvi'],['如何计算 NDVI','ndvi'],['为什么等高线密集','contours'],
    ['墨卡托投影为什么产生面积变形','projection'],['What is a rain shadow?','rain-shadow'],
    ['焦距与像片比例尺','scale'],['global Moran I spatial weights','moran']])assert.equal(E.retrieve(q)[0]?.c.id,id,q);
  assert.deepEqual(E.retrieve('zzqv quantum banana lampshade'),[]);
});
test('all five labs match analytical or tabulated cases',()=>{
  assert.equal(L.specs.length,5);
  approx(C.ndvi(.6,.2),.5);assert.equal(C.ndvi(0,0),null);assert.equal(C.ndvi(0,1),-1);assert.equal(C.ndvi(1,0),1);
  approx(C.haversine(0,0,0,90),Math.PI*C.R/2);
  approx(C.haversine(0,179,0,-179),2*C.RAD*C.R);
  approx(C.haversine(0,0,0,180),Math.PI*C.R);
  approx(C.projection(60,10,'mercator').factor,2);
  approx(C.projection(0,10,'mercator').y,0);
  approx(C.terrain(.54,.48,180),280);
  approx(C.terrainSlope(180,230).grade,100*180*(1-Math.exp(-1.6*(230/360)**2))/230);
  assert.deepEqual(C.photo(150,1500,30),{denominator:10000,groundMeters:300});
  assert.deepEqual([C.climate(0,1).total,C.climate(0,1).range],[895,19]);
  assert.equal(C.climate(3,2).total,1790);
  assert.equal(C.climate(3,2).range,19);
});
