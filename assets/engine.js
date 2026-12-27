/* Client-side scoring, knowledge tracing, recommendations and lexical retrieval. */
(function (root) {
  const {modules,concepts} = root.GeoKnowledge;
  const questions = root.GeoQuestions;
  const conceptById = new Map(concepts.map(c=>[c.id,c]));
  const questionById = new Map(questions.map(q=>[q.id,q]));
  const DAY = 86400000;
  const PRIOR = 0.30;
  const READY = 0.67;
  const PRACTICED = 0.75;
  const params = [
    {guess:.28,slip:.09,learn:.12},
    {guess:.23,slip:.15,learn:.10},
    {guess:.19,slip:.22,learn:.08}
  ];
  const difficulty = level=>params[level-1];
  const percent = n=>Math.round(n*100);
  const mean = ns=>ns.reduce((sum,n)=>sum+n,0)/Math.max(1,ns.length);
  const initial = ()=>Object.fromEntries(concepts.map(c=>[c.id,{p:PRIOR,last:null,primary:0,linked:0,streak:0,recent:[],items:{}}]));
  function elapsed(last,now) {return last===null ? 0 : Math.max(0,(now-last)/DAY);}
  function effective(skill,now) {
    const stability = 10+4*Math.min(6,skill.streak)+2*Math.min(8,Object.keys(skill.items).length);
    return Math.max(.01,skill.p*Math.exp(-.23*elapsed(skill.last,now)/stability));
  }
  function bkt(prior,correct,level,weight=1) {
    const {guess,slip,learn}=difficulty(level);
    const learnedLikelihood = (correct?1-slip:slip)**weight;
    const unlearnedLikelihood = (correct?guess:1-guess)**weight;
    const posterior = prior*learnedLikelihood/(prior*learnedLikelihood+(1-prior)*unlearnedLikelihood);
    return posterior+(1-posterior)*learn*weight;
  }
  function interval(skill) {
    if(skill.last===null) return 0;
    if(skill.recent.at(-1)===false || skill.p<.45) return 1;
    return Math.min(14,2+2*skill.streak);
  }
  function trace(attempts,now=Date.now()) {
    const states=initial(), trend=[], steps=[];
    let correctCount=0;
    for (const a of attempts) {
      const q=questionById.get(a.q);
      const correct=a.choice===q.answer;
      const main=states[q.skill];
      const before=effective(main,a.time);
      const weight=1/(1+.70*(main.items[q.id]||0));
      main.p=bkt(before,correct,q.difficulty,weight);
      main.last=a.time;
      main.primary++;
      main.streak=correct ? main.streak+1 : 0;
      main.items[q.id]=(main.items[q.id]||0)+1;
      main.recent=[...main.recent,correct].slice(-3);
      for (const id of q.secondary) {
        const linked=states[id];
        linked.p=bkt(effective(linked,a.time),correct,q.difficulty,.25*weight);
        linked.last=a.time;
        linked.linked++;
      }
      if(correct) correctCount++;
      steps.push({q:q.id,skill:q.skill,before,after:main.p,correct,weight,time:a.time});
      trend.push({p:mean(Object.values(states).map(s=>effective(s,a.time))),time:a.time});
    }
    const mastery=Object.fromEntries(concepts.map(c=>[c.id,effective(states[c.id],now)]));
    const coverage=concepts.filter(c=>states[c.id].primary>0).length;
    const mastered=concepts.filter(c=>states[c.id].primary>0&&mastery[c.id]>=PRACTICED).length;
    return {states,mastery,coverage,mastered,trend,steps,correctCount,total:attempts.length,
      accuracy:attempts.length ? correctCount/attempts.length : null,
      modules:modules.map(m=>{
        const skills=concepts.filter(c=>c.module===m.id);
        return {id:m.id,p:mean(skills.map(c=>mastery[c.id])),covered:skills.filter(c=>states[c.id].primary>0).length,total:skills.length};
      })
    };
  }
  function diagnostic() {
    const ids=['contours-1','density-1','lapse-1','reflectance-1','coordinates-1','sampling-1','scale-1'];
    return ids.map(id=>questionById.get(id));
  }
  function nextQuestion(id,model,excluded=[]) {
    const s=model.states[id],p=model.mastery[id];
    const concept=conceptById.get(id);
    const cap=concept.requires.some(dep=>model.mastery[dep]<READY) ? 2 : 3;
    const rank=q=>{
      const {guess,slip}=difficulty(q.difficulty);
      const predicted = p*(1-slip)+(1-p)*guess;
      const challenge=Math.abs(predicted-.65);
      const seen=s.items[q.id]||0;
      const target=p>=.76?3:p>=.47?2:1;
      return (seen ? .75+seen*.05 : 0)+challenge+.14*Math.abs(q.difficulty-target)+(q.difficulty>cap?.42:0);
    };
    return questions.filter(q=>q.skill===id&&!excluded.includes(q.id)).sort((a,b)=>rank(a)-rank(b)||a.id.localeCompare(b.id))[0];
  }
  function recommend(model,now=Date.now()) {
    const {states,mastery}=model;
    const lag=id=>elapsed(states[id].last,now);
    const gaps=concepts.filter(c=>states[c.id].primary>0)
      .map(c=>({...c,p:mastery[c.id]})).sort((a,b)=>a.p-b.p||a.id.localeCompare(b.id));
    const all=concepts.map(c=>{
      const s=states[c.id],p=mastery[c.id];
      const blocked=c.requires.filter(dep=>mastery[dep]<READY);
      const unlocked=c.requires.length>0&&!blocked.length;
      const errors=s.recent.filter(value=>!value).length;
      const late=s.last!==null ? Math.max(0,lag(c.id)-interval(s)) : 0;
      const unlocks=concepts.filter(k=>k.requires.includes(c.id)&&mastery[k.id]<READY).length;
      const score=(s.primary ? .86*(1-p)+.22*errors : .46)+.04*Math.min(4,unlocks)
        +.17*Math.min(3,late)+(unlocked&&!s.primary?.24:0)-.63*blocked.length;
      const kind=blocked.length?'prerequisite':(!s.primary ? (unlocked?'advance':'assess') : (errors||p<READY||late>0?'review':'practice'));
      const target=[...blocked].sort((a,b)=>mastery[a]-mastery[b])[0]||c.id;
      const label=s.last===null?'today':(late>0?'due':(interval(s)-lag(c.id)<=.05?'due':'scheduled'));
      const days=label==='scheduled'?Math.max(1,Math.ceil(interval(s)-lag(c.id))):0;
      return {id:c.id,target,p,kind,score,blocked,errors,days,label,primary:s.primary,item:nextQuestion(target,model)};
    }).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
    return {tasks:all,gaps};
  }
  function sanitizeAttempts(value) {
    if(!Array.isArray(value))return [];
    const ids=new Set();
    let last=0;
    return value.filter(a=>{
      const q=a&&questionById.get(a.q);
      if(!q||typeof a.id!=='string'||ids.has(a.id)||!Number.isInteger(a.choice)||a.choice<0||a.choice>=q.options.length||
        !Number.isFinite(a.time)||a.time<last||a.time>8640000000000000||!['diagnostic','practice','lab'].includes(a.mode)) return false;
      ids.add(a.id);last=a.time;return true;
    }).map(({id,q,choice,time,mode})=>({id,q,choice,time,mode}));
  }
  function simulated(now=Date.now()) {
    const rows=[
      ['contours-1',1],['density-1',1],['lapse-1',1],['reflectance-1',1],['coordinates-1',1],
      ['sampling-1',0],['scale-1',1],['ndvi-2',0],['ndvi-1',1],['climograph-2',0],
      ['contours-2',1],['projection-1',1],['migration-1',1],['reflectance-2',1],
      ['climograph-1',0],['scale-2',1],['ndvi-3',0],['density-2',1]
    ];
    return rows.map(([id,right],i)=>{
      const q=questionById.get(id);
      return {id:'simulated-'+i,q:id,choice:right?q.answer:(q.answer+1)%4,time:now-(rows.length-1-i)*DAY*.27,mode:i<7?'diagnostic':'practice'};
    });
  }
  const stop = new Set('a an the is are was were of to for in on at and or how why what when which it do does i use can could explain calculate meaning mean formula me you about should show difference between'.split(' '));
  const chineseStops = new Set(['什么','如何','怎么','计算','什么是','请问','一下','区别','公式','意思','是什么','怎样','为什么','比较']);
  function terms(value) {
    const normalized=value.normalize('NFKC').toLowerCase()
      .replace(/什么是|是什么意思|是什么|怎么计算|如何计算|请问|请解释|有什么区别|为什么/g,' ');
    const words=normalized.match(/[a-z][a-z0-9]+/g)||[];
    const han=normalized.match(/\p{Script=Han}+/gu)||[];
    return words.filter(w=>!stop.has(w)).concat(han.flatMap(w=>w.length===1?[w]:
      [...w].slice(1).map((ch,i)=>w[i]+ch).filter(pair=>!chineseStops.has(pair))));
  }
  const index=concepts.map(c=>{
    const title=terms(c.en+' '+c.zh+' '+c.keywords);
    const tokens=[...terms(c.body.en+' '+c.body.zh+' '+c.example.en+' '+c.example.zh+' '+c.formula),...title,...title,...title];
    const map=new Map();
    for(const term of tokens) map.set(term,(map.get(term)||0)+1);
    return {c,map,title:new Set(title)};
  });
  const df=new Map();
  for(const {map} of index)for(const word of map.keys()) df.set(word,(df.get(word)||0)+1);
  const idf=word=>1+Math.log((index.length+1)/((df.get(word)||0)+1));
  const magnitude=ns=>Math.sqrt(ns.reduce((n,v)=>n+v*v,0));
  const w=(tf,word)=>(1+Math.log(tf))*idf(word);
  const docs=index.map(d=>({...d,norm:magnitude([...d.map].map(([word,tf])=>w(tf,word)))}));
  function retrieve(value) {
    const words=[...new Set(terms(value.slice(0,240)))];
    if(!words.length)return [];
    const queryNorm=magnitude(words.map(idf));
    return docs.map(({c,map,title,norm})=>{
      const matches=words.filter(word=>map.has(word));
      const dot=matches.reduce((n,word)=>n+idf(word)*w(map.get(word),word),0);
      const name=words.some(word=>terms(c.en+' '+c.zh).includes(word)&&idf(word)>=1.4);
      const titleShare=matches.filter(word=>title.has(word)).length/words.length;
      return {c,matched:matches,score:dot/(norm*queryNorm)+.30*titleShare+(name?.08:0)};
    }).filter(hit=>hit.score>=.14).sort((a,b)=>b.score-a.score).slice(0,3);
  }
  root.GeoEngine={DAY,PRIOR,READY,PRACTICED,params,percent,mean,conceptById,questionById,bkt,effective,trace,interval,diagnostic,nextQuestion,recommend,sanitizeAttempts,simulated,retrieve};
})(globalThis);
