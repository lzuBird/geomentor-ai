/* GeoMentor interface, learner profiles and reporting. */
(function () {
  const K=GeoKnowledge,E=GeoEngine,L=GeoLabs;
  const modules=new Map(K.modules.map(m=>[m.id,m]));
  const key='geomentor.learning.v1',locale='geomentor.locale.v1';
  let storageOK=true;
  function read(name) {
    try{return JSON.parse(localStorage.getItem(name));}
    catch(error){if(error.name!=='SyntaxError')storageOK=false;return null;}
  }
  let lang=read(locale)==='zh'?'zh':'en';
  const t=(en,zh)=>lang==='zh'?zh:en;
  const tr=pair=>t(...pair);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pct=p=>E.percent(p)+'%';
  const qs=E.diagnostic().map(q=>q.id);
  const routes={overview:['Overview','学习首页','⌂'],graph:['Knowledge map','知识图谱','◇'],
    practice:['Diagnostics','智能诊断','◈'],labs:['Geography labs','地理实验室','⌬'],
    tutor:['Study assistant','学习助手','✧'],insights:['Learning report','学习报告','▥']};
  const refs={
    physical:['USGS · Topographic maps','https://www.usgs.gov/faqs/what-a-topographic-map'],
    human:['OpenStax · Demography and Population','https://openstax.org/books/introduction-sociology-3e/pages/20-1-demography-and-population'],
    climate:['NASA · Climate and Earth’s Energy Budget','https://science.nasa.gov/earth/earth-observatory/climate-and-earths-energy-budget/'],
    remote:['USGS · Landsat NDVI','https://www.usgs.gov/landsat-missions/landsat-normalized-difference-vegetation-index'],
    gis:['PROJ · Mercator','https://proj.org/en/stable/operations/projections/merc.html'],
    quant:['Esri · Global Moran’s I','https://pro.arcgis.com/en/pro-app/latest/tool-reference/spatial-statistics/h-how-spatial-autocorrelation-moran-s-i-spatial-st.htm'],
    photo:['USGS · What is an orthoimage?','https://www.usgs.gov/faqs/what-a-digital-orthophoto-quadrangle-doq-or-orthoimage']
  };
  function restore(value) {
    const records=E.sanitizeAttempts(value?.records);
    const x=value?.quiz;
    const byId=new Map(records.map(a=>[a.id,a]));
    const valid=x&&['diagnostic','practice','lab'].includes(x.mode)&&Array.isArray(x.queue)&&Array.isArray(x.results)
      &&x.queue.length===(x.mode==='diagnostic'?qs.length:1)&&x.queue.every((id,i)=>E.questionById.has(id)&&(x.mode!=='diagnostic'||qs[i]===id))
      &&Number.isInteger(x.index)&&x.index>=0&&x.index<x.queue.length&&[x.index,x.index+1].includes(x.results.length)
      &&x.results.every((id,i)=>byId.get(id)?.q===x.queue[i]&&byId.get(id)?.mode===x.mode)&&(!x.done||x.results.length===x.queue.length);
    return {records,quiz:valid?x:null};
  }
  let real=restore(read(key)),sandbox=null,isDemo=false;
  const routeFromHash=()=>Object.hasOwn(routes,location.hash.slice(1))?location.hash.slice(1):'overview';
  let route=routeFromHash(),selectedConcept='contours',selectedLab='terrain',query='',submittedQuery='',confirm=false,status='',selection=null;
  const labState=Object.fromEntries(L.specs.map(s=>[s.id,L.defaults(s)]));
  const root=document.getElementById('main'),current=()=>isDemo?sandbox:real;
  function write(name,value){try{localStorage.setItem(name,JSON.stringify(value));}catch{storageOK=false;}}
  function save(){if(!isDemo)write(key,real);}
  window.addEventListener('storage',event=>{
    if(event.key!==key)return;
    real=restore(read(key));
    if(!isDemo){selection=null;render();}
  });
  function heading(category,title,desc,buttons=''){
    return '<header class="page-head"><div><p class="eyebrow">'+category+'</p><h1>'+title+'</h1><p>'+desc+'</p></div>'+buttons+'</header>';
  }
  const btn=(act,label,style='secondary',data='')=>'<button type="button" class="'+style+'" data-act="'+act+'" '+data+'>'+label+'</button>';
  const dataId=id=>'data-id="'+esc(id)+'"';
  const pill=(v,style='')=>'<span class="badge '+style+'">'+v+'</span>';
  const progress=(val,label)=>'<div class="progress" role="progressbar" aria-label="'+esc(label)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+E.percent(val)+'"><i style="width:'+pct(val)+'"></i></div>';
  const metric=(icon,value,label)=>'<div class="metric"><span class="symbol" aria-hidden="true">'+icon+'</span><div><strong>'+value+'</strong><small>'+label+'</small></div></div>';
  const metrics=m=>'<div class="metric-grid">'+metric('✓',m.accuracy===null?'—':pct(m.accuracy),t('Answer accuracy','答题正确率'))+
    metric('◇',m.coverage+' / 21',t('Skills practiced','已练知识点'))+metric('↗',m.mastered+' / 21',t('Mastery ≥ 75%','掌握概率 ≥ 75%'))+'</div>';
  const name=id=>E.conceptById.get(id)[lang];
  const recName=task=>({review:t('Review','复习'),advance:t('Advance','进阶'),assess:t('Assess','摸底'),practice:t('Practice','巩固'),prerequisite:t('Prerequisite','前置知识')})[task.kind];
  const due=task=>task.days?t('In '+task.days+' day'+(task.days===1?'':'s'),task.days+' 天后'):task.label==='due'?t('Due now','现在到期'):t('Today','今天');
  function taskReason(task,model){
    const s=model.states[task.id];
    const details=[s.primary?t(pct(task.p)+' estimated mastery','掌握概率估计 '+pct(task.p)):s.linked?t('Linked evidence only ('+pct(task.p)+')','仅关联证据（'+pct(task.p)+'）'):t('No direct answers (30% prior)','尚未直接作答（先验 30%）')];
    if(task.errors)details.push(t(task.errors+' error'+(task.errors===1?'':'s')+' in up to 3 recent answers','最近至多 3 题中错了 '+task.errors+' 题'));
    if(task.blocked.length)details.push(t('Build '+task.blocked.map(name).join(', ')+' first (threshold 67%)','先学习'+task.blocked.map(name).join('、')+'（门槛 67%）'));
    else if(task.kind==='advance')details.push(t('Prerequisites are at or above 67%','前置知识均达到 67%'));
    if(task.label==='due')details.push(t('Spaced review is due','已到间隔复习时间'));
    if(task.item)details.push(t('Suggested item level '+task.item.difficulty,'推荐题目难度 '+task.item.difficulty));
    return esc(details.join(' · '));
  }
  function tasks(model,n=4){
    return '<div class="task-list">'+E.recommend(model).tasks.slice(0,n).map(task=>'<article class="task">'+pill(recName(task),'teal')+' '+pill(due(task))+
      '<h3>'+esc(name(task.id))+'</h3><p>'+taskReason(task,model)+'</p><div class="button-row">'+
      btn('drill',t('Practice item','练习题'),'plain',dataId(task.item.id))+btn('graph',t('Open lesson','打开知识点'),'plain',dataId(task.target))+'</div></article>').join('')+'</div>';
  }
  function overview(model){
    const task=E.recommend(model).tasks[0],active=current().quiz?.mode==='diagnostic'&&!current().quiz.done;
    return '<section class="hero"><canvas id="hero-art" width="950" height="395" aria-hidden="true"></canvas><div class="hero-content"><p class="eyebrow">'+
      t('Adaptive geography learning','地理科学自适应学习')+'</p><h1>'+t('Find your way<br>through geography.','找到你的<br>地理学习路径。')+
      '</h1><p>'+t('Map what you know, discover what to revisit, and test ideas in interactive geography labs.','定位所学知识，发现复习重点，在交互实验中检验地理概念。')+
      '</p><div class="button-row">'+btn('start',active?t('Resume diagnostic','继续诊断'):t('Start diagnostic','开始诊断'),'primary')+
      btn('route',t('Explore knowledge map','浏览知识图谱'),'secondary',dataId('graph'))+'</div></div></section>'+metrics(model)+
      '<div class="section-head"><div><h2>'+t('Your learning route','你的学习路径')+'</h2><p>'+t('Seven disciplines connected by prerequisite skills.','七个地理学科，由前置知识连接。')+
      '</p></div>'+btn('route',t('View report ↗','查看报告 ↗'),'plain',dataId('insights'))+'</div>'+
      '<div class="two-col"><section class="panel"><h2>'+t('Next step','下一步')+'</h2><p class="description">'+
      t('Recommendations update after every submitted answer.','每次提交答案后，推荐都会重新计算。')+'</p><div class="feature">'+
      pill(model.total?recName(task):t('Starting point','学习起点'),'teal')+'<h3>'+esc(model.total?name(task.id):t('Find your starting point','了解当前基础'))+
      '</h3><p class="description">'+(model.total?taskReason(task,model):t('Answer seven questions to get a first estimate across the seven disciplines.','完成七道题，初步了解七个学科的基础。'))+
      '</p><div class="button-row">'+(model.total?btn('drill',t('Practice now','立即练习'),'primary',dataId(task.item.id)):btn('start',t('Begin placement','开始摸底'),'primary'))+
      btn('route',t('Open a lab','打开实验'),'secondary',dataId('labs'))+'</div></div></section><section class="panel"><h2>'+t('Explore by discipline','按学科探索')+
      '</h2><div class="module-list">'+K.modules.map(m=>'<button class="module-link" data-act="graph" '+dataId(K.concepts.find(c=>c.module===m.id).id)+
      '><span aria-hidden="true" style="--tone:'+m.color+'">'+m.icon+'</span><span>'+m[lang]+'</span><span>'+t('3 skills','3 个知识点')+' ↗</span></button>').join('')+
      '</div></section></div>';
  }
  function graph(model){
    const c=E.conceptById.get(selectedConcept);
    const uses=K.concepts.filter(x=>x.requires.includes(c.id)).map(x=>x.id);
    const linked=ids=>ids.length?'<div class="related">'+ids.map(id=>btn('graph',esc(name(id)),'',dataId(id))).join('')+'</div>':'<p class="hint">'+t('None in this map','图谱中暂无')+'</p>';
    const readState=id=>{
      const s=model.states[id];
      return pct(model.mastery[id])+' · '+(s.primary?t(s.primary+' answer'+(s.primary===1?'':'s'),s.primary+' 次作答'):s.linked?t('Linked evidence','关联证据'):t('Prior','先验'));
    };
    return heading(t('Explore concepts','探索知识点'),t('Knowledge map','地理知识图谱'),
      t('Arrows lead from prerequisite to dependent skill. Select a node to see the lesson and your evidence.','箭头从前置知识指向后续知识。选择节点可查看讲解与学习证据。'))+
      '<section class="panel"><div class="quiz-top"><h2>'+t('Prerequisite network','前置知识网络')+'</h2>'+pill(t('Scroll the map to see all levels →','滑动图谱可查看所有级别 →'))+
      '</div><div class="graph-wrap" tabindex="0" aria-label="'+t('Scrollable knowledge map','可滚动知识图谱')+'"><div class="graph"><canvas id="graph-edges" aria-hidden="true"></canvas>'+
      '<div class="graph-row heading"><span>'+t('DISCIPLINE','学科')+'</span><span>'+t('FOUNDATION','基础')+'</span><span>'+t('APPLICATION','应用')+'</span><span>'+t('EXTENSION','拓展')+'</span></div>'+
      K.modules.map(m=>'<div class="graph-row"><span class="graph-label">'+m[lang]+'</span>'+K.concepts.filter(x=>x.module===m.id).map(x=>
        '<button id="node-'+x.id+'" class="graph-node" data-act="graph" '+dataId(x.id)+' aria-pressed="'+(x.id===c.id)+'" style="--tone:'+m.color+'">'+
        esc(x[lang])+'<small>'+readState(x.id)+'</small></button>').join('')+'</div>').join('')+'</div></div></section>'+
      '<section class="panel graph-below" id="lesson"><div class="quiz-top"><div><p class="eyebrow">'+modules.get(c.module)[lang]+'</p><h2>'+c[lang]+'</h2></div>'+
      pill(t('Level ','难度 ')+c.level+' · '+readState(c.id),'teal')+'</div><p>'+esc(c.body[lang])+'</p><div class="details-grid">'+
      '<div class="lesson-box"><b>'+t('Worked example','典型例题')+'</b><p>'+esc(c.example[lang])+'</p></div>'+
      '<div class="lesson-box"><b>'+t('Formula or rule','公式或规律')+'</b><p>'+esc(c.formula||t('See concept explanation above.','见上方概念讲解。'))+'</p></div></div>'+
      '<div class="details-grid"><div><h3>'+t('Prerequisites','前置知识')+'</h3>'+linked(c.requires)+'</div><div><h3>'+t('Leads to','关联后续知识')+'</h3>'+linked(uses)+'</div></div>'+
      btn('concept-practice',t('Practice this skill','练习此知识点'),'primary',dataId(c.id))+'</section>';
  }
  function drawGraph(){
    const canvas=document.getElementById('graph-edges');if(!canvas)return;
    const box=canvas.getBoundingClientRect(),dpr=devicePixelRatio||1;
    canvas.width=Math.round(box.width*dpr);canvas.height=Math.round(box.height*dpr);
    const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
    for(const c of K.concepts)for(const dep of c.requires){
      const a=document.getElementById('node-'+dep).getBoundingClientRect(),b=document.getElementById('node-'+c.id).getBoundingClientRect();
      const x1=a.right-box.left,y1=a.top+a.height/2-box.top,x2=b.left-box.left,y2=b.top+b.height/2-box.top;
      const active=c.id===selectedConcept||dep===selectedConcept,mid=x2>x1?Math.min(x1+12,(x1+x2)/2):x1+12;
      ctx.strokeStyle=active?'#248776':'#9eacc9';ctx.lineWidth=active?2:1;ctx.beginPath();
      if(x2>x1){ctx.moveTo(x1,y1);ctx.bezierCurveTo(mid,y1,mid,y2,x2-2,y2);}
      else {
        const ax=a.left+a.width/2-box.left,bx=b.left+b.width/2-box.left,up=y2<y1;
        const ay=(up?a.top:a.bottom)-box.top,by=(up?b.bottom:b.top)-box.top;
        ctx.moveTo(ax,ay);ctx.bezierCurveTo(ax,ay+(up?-14:14),bx,by+(up?14:-14),bx,by);
        ctx.moveTo(bx-3,by+(up?5:-5));ctx.lineTo(bx,by);ctx.lineTo(bx+3,by+(up?5:-5));ctx.stroke();continue;
      }
      ctx.stroke();ctx.beginPath();ctx.moveTo(x2-7,y2-3);ctx.lineTo(x2-2,y2);ctx.lineTo(x2-7,y2+3);ctx.stroke();
    }
  }

  function practice(model){
    const quiz=current().quiz;
    const base=heading(t('Assess & improve','诊断与提升'),t('Adaptive diagnostics','智能诊断'),
      t('Submit an answer to see how evidence changes the estimated mastery of a skill.','提交答案后，查看本次证据如何改变知识点掌握概率。'));
    if(!quiz)return base+'<div class="two-col"><section class="panel"><h2>'+t('Placement check','基础摸底')+'</h2><p>'+
      t('Seven introductory items sample the seven geography disciplines. The result starts a review plan based on your answers.','七道基础题抽查七个学科，系统按实际答题制定初步复习计划。')+
      '</p><div class="button-row" style="margin-top:12px">'+btn('start',t('Start 7-question diagnostic','开始七题诊断'),'primary')+
      '</div></section><section class="panel"><h2>'+t('Recommended practice','推荐练习')+'</h2>'+tasks(model,2)+'</section></div>';
    if(quiz.done){
      const marks=quiz.results.map(id=>current().records.find(r=>r.id===id));
      const correct=marks.filter(a=>a.choice===E.questionById.get(a.q).answer).length;
      return base+'<section class="panel"><p class="eyebrow">'+(quiz.mode==='diagnostic'?t('Diagnostic complete','诊断已完成'):t('Practice complete','练习已完成'))+
        '</p><h2>'+correct+' / '+marks.length+' '+t('correct','答对')+'</h2><p class="description">'+
        t('Review the skill estimates and the evidence behind your next steps.','查看被评估知识点的掌握概率，以及下一步推荐依据。')+'</p>'+
        '<div class="module-bars">'+[...new Set(marks.map(a=>E.questionById.get(a.q).skill))].map(id=>'<div class="module-bar"><span>'+esc(name(id))+
        '</span>'+progress(model.mastery[id],name(id))+'<b>'+pct(model.mastery[id])+'</b></div>').join('')+'</div><div class="button-row" style="margin-top:12px">'+
        btn('route',t('View full report','查看完整报告'),'primary',dataId('insights'))+
        (quiz.mode==='lab'?btn('route',t('Return to lab','返回实验'),'secondary',dataId('labs')):btn('restart',t('New diagnostic','重新诊断')))+
        '</div></section><div class="section-head"><h2>'+t('Your review plan','你的复习计划')+'</h2></div>'+tasks(model,3);
    }
    const q=E.questionById.get(quiz.queue[quiz.index]),aId=quiz.results[quiz.index];
    const rowIndex=current().records.findIndex(a=>a.id===aId);
    const attempt=current().records[rowIndex],step=model.steps[rowIndex],grade=step?.correct;
    const skill=E.conceptById.get(q.skill),answered=!!attempt,shown=answered?attempt.choice:selection,cfg=E.params[q.difficulty-1];
    const label=quiz.mode==='diagnostic'?t('Placement','摸底'):quiz.mode==='lab'?t('Lab check','实验练习'):t('Adaptive practice','自适应练习');
    return base+'<section class="panel quiz"><div class="quiz-top"><div>'+pill(label,'teal')+' '+pill(skill[lang])+' '+pill(t('Difficulty ','难度 ')+q.difficulty)+
      '</div><span class="hint">'+t('Question ','第 ')+(quiz.index+1)+' / '+quiz.queue.length+t('',' 题')+'</span></div>'+
      progress((quiz.index+(answered?1:0))/quiz.queue.length,t('Session progress','本次进度'))+
      '<form id="quiz-form"><fieldset '+(answered?'disabled':'')+'><legend>'+esc(q.prompt[lang])+'</legend>'+
      q.options.map((o,i)=>'<label class="choice '+(answered?(i===q.answer?'good':i===shown?'bad':''):'')+'"><input type="radio" name="choice" value="'+i+'" '+
      (i===shown?'checked':'')+'><span><b>'+String.fromCharCode(65+i)+'.</b> '+esc(o[lang])+'</span></label>').join('')+
      '</fieldset><div id="quiz-feedback" aria-live="polite">'+
      (answered?'<div class="feedback"><strong class="'+(grade?'good-text':'bad-text')+'">'+(grade?t('Correct','回答正确'):t('Incorrect','回答有误'))+'</strong>'+
      '<p>'+esc(q.explanation[lang])+'</p><div class="prob-change"><span>'+t('Estimated mastery','掌握概率估计')+'</span><b id="before-value">'+pct(step.before)+
      '</b><span aria-hidden="true">→</span><b id="after-value">'+pct(step.after)+'</b></div>'+
      '<details><summary class="hint">'+t('How the model updated','查看模型计算依据')+'</summary><p class="hint">'+
      t('Difficulty-adjusted BKT. Guess '+pct(cfg.guess)+', slip '+pct(cfg.slip)+', base learning transition '+pct(cfg.learn)+'. Evidence weight '+step.weight.toFixed(2)+'.',
      '难度修正 BKT。猜对率 '+pct(cfg.guess)+'，失误率 '+pct(cfg.slip)+'，基础学习转移率 '+pct(cfg.learn)+'。证据权重 '+step.weight.toFixed(2)+'。')+
      (q.secondary.length?' '+t('Related evidence also updates '+q.secondary.map(name).join(', ')+'.','同时更新关联知识点 '+q.secondary.map(name).join('、')+'。'):'')+
      '</p></details></div>':'')+'</div><div class="button-row">'+
      (answered?btn('next',quiz.index===quiz.queue.length-1?t('See results','查看结果'):t('Next question','下一题'),'primary'):
      '<button type="submit" class="primary" id="check-answer" '+(selection===null?'disabled':'')+'>'+t('Check answer','提交答案')+'</button>')+
      '</div></form></section>';
  }
  function labs(){
    const spec=L.specs.find(l=>l.id===selectedLab),s=labState[selectedLab];
    return heading(t('Investigate geography','动手探索'),t('Geography labs','地理实验室'),
      t('Change variables, inspect the calculated result and try the related question.','调整变量，观察计算结果，再完成相关练习。'))+
      '<div class="lab-tabs" aria-label="'+t('Choose a lab','选择实验')+'">'+L.specs.map(l=>
      btn('lab',tr(l.title),'secondary',dataId(l.id)+' aria-pressed="'+(l.id===selectedLab)+'"')).join('')+'</div>'+
      '<div class="lab-layout"><section class="panel"><div class="quiz-top"><h2>'+tr(spec.title)+'</h2>'+pill(t('Synthetic inputs','模拟输入'),'teal')+
      '</div><p class="description">'+tr(spec.desc)+'</p><canvas id="lab-canvas" class="lab-canvas" width="760" height="348" role="img" aria-label="'+tr(spec.title)+'"></canvas>'+
      '<div class="readouts" id="lab-readouts" aria-live="polite"></div><p class="hint">'+tr(spec.help)+'</p></section><section class="panel"><h2>'+t('Variables','实验变量')+'</h2>'+
      spec.fields.map(([id,en,zh,min,max,step])=>{
        const lab=t(en,zh);
        return '<div class="lab-control"><label for="variable-'+id+'">'+lab+(typeof min==='number'?'<output id="out-'+id+'" for="variable-'+id+'"></output>':'')+'</label>'+
        (typeof min==='number'?'<input type="range" aria-label="'+lab+'" id="variable-'+id+'" data-var="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+s[id]+'">':
        '<select id="variable-'+id+'" data-var="'+id+'"><option value="plate" '+(s[id]==='plate'?'selected':'')+'>'+t('Equirectangular','等距圆柱')+
        '</option><option value="mercator" '+(s[id]==='mercator'?'selected':'')+'>'+t('Spherical Mercator','球面墨卡托')+'</option></select>')+'</div>';
      }).join('')+'<div class="button-row">'+btn('lab-quiz',t('Try related question','完成关联练习'),'primary',dataId(spec.skill))+
      btn('lab-reset',t('Reset','重置'),'plain')+'</div></section></div>';
  }
  function drawLab(){
    const canvas=document.getElementById('lab-canvas');if(!canvas)return;
    const s=labState[selectedLab],spec=L.specs.find(l=>l.id===selectedLab);
    for(const [id,en,zh,min,max,step,initial,unit] of spec.fields){
      const out=document.getElementById('out-'+id);
      if(out)out.value=(step<1?s[id].toFixed(2):s[id])+unit;
    }
    const values=L.draw(canvas,selectedLab,s,lang);
    document.getElementById('lab-readouts').innerHTML=values.map(([label,v])=>'<div class="readout"><b>'+esc(v)+'</b><small>'+esc(label)+'</small></div>').join('');
    canvas.setAttribute('aria-label',tr(spec.title)+' · '+values.map(([label,v])=>label+' '+v).join(' · '));
  }
  const examples=()=>t(['How do I calculate NDVI?','Why does Mercator distort area?','What is a rain shadow?'],
    ['怎么计算 NDVI？','墨卡托投影为什么产生面积变形？','什么是雨影效应？']);
  function tutor(){
    const hits=submittedQuery?E.retrieve(submittedQuery):[];
    return heading(t('Look up a concept','查阅知识点'),t('Study assistant','地理学习助手'),
      t('Search the offline lessons for definitions, formulas and worked examples.','从离线课程中检索定义、公式和典型例题。'))+
      '<section class="panel"><div class="quiz-top"><h2>'+t('Ask a geography question','输入地理问题')+'</h2>'+pill(t('TF-IDF retrieval','TF-IDF 检索'),'teal')+'</div>'+
      '<p class="description">'+t('The assistant ranks and displays existing lesson passages using lexical retrieval.','助手使用词项检索对已有课程条目进行排序和展示。')+
      '</p><form class="tutor-form" id="tutor-form"><input id="question-input" maxlength="240" required aria-label="'+t('Geography question','地理问题')+
      '" value="'+esc(query)+'" placeholder="'+t('Enter a question or concept','输入问题或知识点')+'"><button class="primary" type="submit">'+t('Search','检索')+
      '</button></form><div class="related">'+examples().map((s,i)=>btn('example',esc(s),'',dataId(i))).join('')+
      '</div><div id="tutor-status" role="status" class="hint">'+(submittedQuery?(hits.length?t(hits.length+' matching lessons',hits.length+' 条相关知识')+
      ' · '+esc(submittedQuery):t('No close match. Try a specific concept, formula name or one of the examples.','没有足够接近的知识条目。请试用具体概念、公式名称或上方示例。')):'')+
      '</div></section>'+hits.map(({c,matched},i)=>'<article class="panel result">'+pill(i===0?t('Top match','最相关'):t('Related lesson','关联知识'),'teal')+
      '<h3>'+esc(c[lang])+'</h3><p>'+esc(c.body[lang])+'</p><div class="details-grid"><div class="lesson-box"><b>'+t('Worked example','典型例题')+
      '</b><p>'+esc(c.example[lang])+'</p></div><div class="lesson-box"><b>'+t('Formula or rule','公式或规律')+'</b><p>'+
      esc(c.formula||t('See the explanation.','见概念讲解。'))+'</p></div></div><p class="hint">'+t('Matched terms','匹配词')+' · '+esc(matched.slice(0,7).join(', '))+
      '</p><p class="hint">'+t('Source · GeoMentor lesson','来源 · GeoMentor 课程')+' <a data-act="graph" '+dataId(c.id)+' href="#graph">'+esc(c[lang])+
      '</a> · <a href="'+refs[c.module][1]+'" target="_blank" rel="noopener">'+esc(refs[c.module][0])+'</a></p></article>').join('');
  }
  const dateLabel=time=>new Date(time).toLocaleString(lang==='zh'?'zh-CN':'en-GB',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
  function recordRows(records){
    return records.map(a=>{
      const q=E.questionById.get(a.q),mode=({diagnostic:t('Diagnostic','诊断'),practice:t('Practice','练习'),lab:t('Lab','实验')})[a.mode];
      return '<tr><td>'+esc(dateLabel(a.time))+'</td><td>'+esc(name(q.skill))+'</td><td>'+mode+' · '+q.difficulty+
        '</td><td>'+(q.answer===a.choice?t('Correct','正确'):t('Incorrect','错误'))+'</td></tr>';
    }).join('');
  }
  const table=rows=>'<div class="table-wrap"><table><thead><tr><th>'+t('Date','时间')+'</th><th>'+t('Skill','知识点')+
    '</th><th>'+t('Activity · level','活动 · 难度')+'</th><th>'+t('Result','结果')+'</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
  function insights(model){
    const rec=E.recommend(model);
    return heading(t('Reflect on practice','回顾学习'),t('Learning report','个人学习报告'),
      t('Review the evidence behind your progress. Records are stored in this browser.','回顾进步与对应的答题证据。学习记录保存在此浏览器。'),
      '<div class="button-row">'+btn('export',t('Export report','导出报告'),'primary')+btn('clear',isDemo?t('Reset simulation','重置模拟'):t('Clear history','清除记录'),'action danger')+'</div>')+
      (confirm?'<div class="confirm"><p>'+(isDemo?t('Reset the simulated profile?','重置模拟学习记录？'):
      t('Clear this browser’s learner history and current session?','清除此浏览器中的学习历史和当前诊断？'))+
      '</p><div class="button-row">'+btn('confirm-clear',t('Confirm','确认'),'action danger')+btn('cancel-clear',t('Cancel','取消'))+'</div></div>':'')+
      (status?'<p role="status" class="status">'+esc(status)+'</p>':'')+metrics(model)+
      '<div class="two-col insights-grid"><section class="panel"><h2>'+t('Mastery by discipline','学科掌握概率')+'</h2><p class="hint">'+
      t('The mean includes the starting prior for skills with no evidence.','平均估计值包含尚无证据知识点的起始先验。')+'</p><div class="module-bars">'+
      model.modules.map(m=>'<div class="module-bar"><span>'+modules.get(m.id)[lang]+'<small>'+m.covered+' / '+m.total+' '+t('practiced','已练')+
      '</small></span>'+progress(m.p,modules.get(m.id)[lang])+'<b>'+pct(m.p)+'</b></div>').join('')+'</div></section>'+
      '<section class="panel"><h2>'+t('Mastery over time','掌握度变化趋势')+'</h2><p class="hint">'+t('Mean estimate across all 21 skills after each answer.','每次答题后 21 个知识点的平均估计值。')+'</p>'+
      (model.total?'<canvas id="trend" class="trend-canvas" role="img" aria-label="'+t('Mastery trend from ','掌握度趋势从 ')+pct(model.trend[0].p)+
      t(' to ',' 至 ')+pct(model.trend.at(-1).p)+'"></canvas>':'<p class="empty">'+t('Complete an answer to start your trend.','提交一道题后会显示变化趋势。')+'</p>')+
      '</section></div><div class="two-col insights-grid"><section class="panel"><h2>'+t('Review plan','复习计划')+'</h2>'+tasks(model,4)+
      '</section><section class="panel"><h2>'+t('Lowest observed mastery','已练知识点中的薄弱项')+'</h2>'+
      (rec.gaps.length?'<div class="module-bars">'+rec.gaps.slice(0,6).map(c=>'<div class="module-bar"><span>'+esc(c[lang])+'</span>'+
      progress(c.p,c[lang])+'<b>'+pct(c.p)+'</b></div>').join('')+'</div>':'<p class="empty">'+t('No direct evidence yet. Start a diagnostic to identify gaps.','暂无直接作答证据。先做诊断以发现薄弱点。')+'</p>')+
      '<div class="section-head"><h2>'+t('Recent answers','最近答题')+'</h2></div>'+
      (model.total?table(recordRows(current().records.slice(-8).reverse())):'<p class="empty">'+t('Your history is empty.','暂无答题记录。')+'</p>')+
      '</section></div>';
  }

  function drawTrend(model){
    const canvas=document.getElementById('trend');if(!canvas)return;
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=devicePixelRatio||1;
    canvas.width=w*dpr;canvas.height=h*dpr;
    const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
    const trend=[{p:E.PRIOR},...model.trend],values=trend.map(a=>a.p);
    const min=Math.max(0,Math.floor((Math.min(...values)-.025)*20)/20),max=Math.min(1,Math.ceil((Math.max(...values)+.025)*20)/20);
    const y=v=>h-25-(h-45)*(v-min)/(max-min),x=i=>35+(w-52)*i/(trend.length-1);
    ctx.font='11px Segoe UI, sans-serif';
    for(let j=0;j<4;j++){
      const val=min+(max-min)*j/3;
      ctx.strokeStyle='#e0e7f3';ctx.beginPath();ctx.moveTo(34,y(val));ctx.lineTo(w-14,y(val));ctx.stroke();
      ctx.fillStyle='#586580';ctx.fillText(pct(val),1,y(val)+4);
    }
    ctx.beginPath();trend.forEach((a,i)=>i?ctx.lineTo(x(i),y(a.p)):ctx.moveTo(x(i),y(a.p)));
    ctx.strokeStyle='#2d8a7a';ctx.lineWidth=2.4;ctx.stroke();
    ctx.beginPath();ctx.arc(x(trend.length-1),y(trend.at(-1).p),4,0,7);ctx.fillStyle='#2d8a7a';ctx.fill();
    ctx.fillStyle='#566580';ctx.fillText(t('Start','起点'),35,h-6);
    ctx.textAlign='right';ctx.fillText(t('Latest answer','最近一次作答'),w-14,h-6);
  }
  function downloadReport(){
    const records=current().records,model=E.trace(records),path=E.recommend(model);
    const title=t('GeoMentor AI · Learning report','GeoMentor AI · 个人学习报告');
    const text='<h1>'+title+'</h1><p>'+esc(new Date().toISOString())+' · '+(isDemo?t('SIMULATED PROFILE','模拟学习记录'):t('Local learner profile','本地学习记录'))+
      '</p><p>'+t('Accuracy','正确率')+' '+(model.accuracy===null?'—':pct(model.accuracy))+' · '+model.correctCount+' / '+model.total+
      ' · '+t('Practiced skills','已练知识点')+' '+model.coverage+' / '+K.concepts.length+' · '+t('Mastery ≥ 75%','掌握概率 ≥ 75%')+' '+model.mastered+
      '</p><h2>'+t('Disciplines and skill estimates','学科与知识点掌握概率')+'</h2><ul>'+
      model.modules.map(m=>'<li>'+esc(modules.get(m.id)[lang])+' · '+pct(m.p)+' ('+m.covered+'/'+m.total+')</li>').join('')+'</ul>'+
      '<table><thead><tr><th>'+t('Skill','知识点')+'</th><th>'+t('Mastery','掌握概率')+'</th><th>'+t('Direct answers','直接答题数')+'</th></tr></thead><tbody>'+
      K.concepts.map(c=>'<tr><td>'+esc(c[lang])+'</td><td>'+pct(model.mastery[c.id])+'</td><td>'+model.states[c.id].primary+'</td></tr>').join('')+
      '</tbody></table><h2>'+t('Suggested review','建议复习内容')+'</h2><ul>'+path.tasks.slice(0,5).map(task=>'<li><b>'+recName(task)+' · '+esc(name(task.id))+
      ' · '+esc(due(task))+'</b><br>'+taskReason(task,model)+'</li>').join('')+'</ul><h2>'+t('Attempt history','答题历史')+'</h2>'+table(recordRows([...records].reverse()))+
      '<h2>'+t('Aggregate mastery trend by answer','逐题总体掌握度趋势')+'</h2><p>'+[E.PRIOR,...model.trend.map(p=>p.p)].map(pct).join(' → ')+'</p><p>'+
      t('Estimates depend on heuristic BKT parameters. The report is for formative practice and has no classroom validation.','估计值取决于启发式 BKT 参数。本报告用于形成性练习，尚未接受真实课堂验证。')+'</p>';
    const html='<!doctype html><html lang="'+t('en','zh-CN')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+
      title+'</title><style>body{max-width:860px;margin:30px auto;padding:0 18px;color:#182449;font:16px system-ui;line-height:1.5}table{border-collapse:collapse;width:100%}td,th{padding:6px;border-bottom:1px solid #dde4ea;text-align:left}li{margin:6px 0}p{overflow-wrap:anywhere}</style></head><body>'+text+'</body></html>';
    const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=(isDemo?'GeoMentor-SIMULATED-':'GeoMentor-learning-')+new Date().toISOString().slice(0,10)+'.html';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
    status=t('Learning report download requested.','已触发学习报告下载。');
  }
  function chrome(){
    document.documentElement.lang=t('en','zh-CN');
    document.getElementById('skip').textContent=t('Skip to content','跳转到主要内容');
    document.getElementById('sidebar').innerHTML='<button class="brand" data-act="route" '+dataId('overview')+'><span class="brandmark" aria-hidden="true">✧</span>'+
      '<span><strong>GeoMentor <em>AI</em></strong><small>'+t('GEOGRAPHY LEARNING STUDIO','地理科学学习空间')+'</small></span></button><div>'+
      '<p class="nav-label">'+t('Workspace','学习空间')+'</p><nav class="nav" aria-label="'+t('Main navigation','主导航')+'">'+
      Object.entries(routes).map(([id,[en,zh,icon]])=>'<button data-act="route" '+dataId(id)+' '+(id===route?'aria-current="page"':'')+'><span class="icon" aria-hidden="true">'+icon+
      '</span>'+t(en,zh)+'</button>').join('')+'</nav></div><p class="sidebar-note"><b>'+t('● Runs offline','● 可离线运行')+
      '</b>'+t('Your answer history stays in this browser.','答题记录保存在此浏览器。')+'</p>';
    document.getElementById('topbar').innerHTML='<div class="crumb"><span>'+t('Learning studio','学习空间')+' &nbsp;/&nbsp; </span><b>'+tr(routes[route])+'</b></div>'+
      '<div class="actions">'+btn('demo',isDemo?t('Exit simulation','退出模拟'):t('Try simulation','试用模拟记录'),'action')+
      btn('lang',t('中文','English'),'action','lang="'+t('zh-CN','en')+'"')+'</div>';
    document.getElementById('banner').innerHTML=(isDemo?'<div class="notice" role="status"><span><b>'+t('Simulated profile','模拟学习记录')+
      '</b> · '+t('Sample answers and new interactions here are separate from your learner history.','此模式中的示例答案和新操作不会计入本地个人记录。')+
      '</span>'+btn('demo',t('Return to my profile','返回个人记录'),'action')+'</div>':'')+
      (storageOK?'':'<div class="notice" role="status">'+t('Local storage is unavailable. Answers remain in this tab until it closes.','本地存储不可用，答题数据仅保留在当前页面。')+'</div>');
    document.getElementById('footer').innerHTML='<span>GeoMentor AI · '+t('Adaptive geography learning','地理科学自适应学习')+
      '</span><span>'+t('Bayesian knowledge tracing · Local-first','贝叶斯知识追踪 · 本地存储')+'</span>';
  }
  const pages={overview,graph,practice,labs,tutor,insights};
  function render(){
    const model=E.trace(current().records);
    chrome();root.innerHTML=pages[route](model);
    if(route==='overview')L.hero(document.getElementById('hero-art'));
    if(route==='graph')drawGraph();
    if(route==='labs')drawLab();
    if(route==='insights')drawTrend(model);
  }
  function navigate(view,focus=true,updateHistory=true){
    const changed=route!==view;
    route=view;confirm=false;status='';
    if(updateHistory&&location.hash!=='#'+view)history.pushState(null,'','#'+view);
    render();
    if(changed&&focus){window.scrollTo(0,0);root.focus({preventScroll:true});}
  }
  window.addEventListener('popstate',()=>{if(location.hash!=='#main')navigate(routeFromHash(),true,false);});
  function start(mode,ids){
    current().quiz={mode,queue:ids,index:0,results:[],done:false};
    selection=null;save();navigate('practice');
    document.querySelector('input[name=choice]')?.focus({preventScroll:true});
  }
  function chooseQuestion(id,mode){
    const item=E.nextQuestion(id,E.trace(current().records));
    if(item)start(mode,[item.id]);
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-act]');if(!button)return;
    const act=button.dataset.act,id=button.dataset.id;
    switch(act){
      case 'route':navigate(id);break;
      case 'lang':
        lang=lang==='en'?'zh':'en';write(locale,lang);status='';render();
        document.querySelector('[data-act="lang"]').focus({preventScroll:true});break;
      case 'demo':
        if(!isDemo)sandbox={records:E.simulated(),quiz:null};
        isDemo=!isDemo;selection=null;confirm=false;status='';render();
        document.querySelector('#topbar [data-act="demo"]').focus({preventScroll:true});break;
      case 'graph': {
        event.preventDefault();
        const wasGraph=route==='graph',offset=document.querySelector('.graph-wrap')?.scrollLeft||0;
        selectedConcept=id;navigate('graph');
        if(wasGraph){
          document.querySelector('.graph-wrap').scrollLeft=offset;
          if(button.classList.contains('graph-node'))document.getElementById('node-'+id).focus({preventScroll:true});
          if(button.closest('.related'))document.getElementById('lesson').scrollIntoView({block:'nearest'});
        }
        break;
      }
      case 'start':
        if(current().quiz?.mode==='diagnostic'&&!current().quiz.done)navigate('practice');
        else start('diagnostic',qs);
        break;
      case 'restart':start('diagnostic',qs);break;
      case 'drill':start('practice',[id]);break;
      case 'concept-practice':chooseQuestion(id,'practice');break;
      case 'lab-quiz':chooseQuestion(id,'lab');break;
      case 'next': {
        const q=current().quiz;
        if(!q||!q.results[q.index])break;
        if(q.index===q.queue.length-1)q.done=true;else q.index++;
        selection=null;save();render();root.focus({preventScroll:true});window.scrollTo(0,0);break;
      }
      case 'lab':selectedLab=id;render();document.querySelector('.lab-tabs [aria-pressed=true]').focus({preventScroll:true});break;
      case 'lab-reset':
        labState[selectedLab]=L.defaults(L.specs.find(l=>l.id===selectedLab));render();
        document.querySelector('[data-act="lab-reset"]').focus({preventScroll:true});break;
      case 'example':query=examples()[Number(id)];submittedQuery=query;render();document.getElementById('question-input').focus({preventScroll:true});break;
      case 'export':downloadReport();render();document.querySelector('[data-act="export"]').focus({preventScroll:true});break;
      case 'clear':confirm=true;status='';render();document.querySelector('[data-act="confirm-clear"]').focus();break;
      case 'cancel-clear':confirm=false;render();document.querySelector('[data-act="clear"]').focus();break;
      case 'confirm-clear':
        if(isDemo)sandbox={records:E.simulated(),quiz:null};else real={records:[],quiz:null};
        selection=null;save();confirm=false;status=t('Profile reset.','学习记录已重置。');render();break;
    }
  });
  root.addEventListener('input',event=>{
    const input=event.target;
    if(input.name==='choice'){selection=Number(input.value);document.getElementById('check-answer').disabled=false;}
    else if(input.dataset.var){labState[selectedLab][input.dataset.var]=input.tagName==='SELECT'?input.value:Number(input.value);drawLab();}
    else if(input.id==='question-input')query=input.value;
  });
  root.addEventListener('click',event=>{
    if(event.target.id!=='lab-canvas'||selectedLab!=='ndvi')return;
    const box=event.target.getBoundingClientRect(),s=labState.ndvi;
    s.px=Math.min(23,Math.max(0,Math.floor((event.clientX-box.left)*24/box.width)));
    s.py=Math.min(12,Math.max(0,Math.floor((event.clientY-box.top)*13/box.height)));
    const val=L.pixelValues(s.px,s.py);
    s.nir=Math.round(val.nir*100)/100;s.red=Math.round(val.red*100)/100;
    document.getElementById('variable-nir').value=s.nir;
    document.getElementById('variable-red').value=s.red;drawLab();
  });
  root.addEventListener('submit',event=>{
    event.preventDefault();
    if(event.target.id==='tutor-form'){
      query=document.getElementById('question-input').value.trim();submittedQuery=query;render();
      document.getElementById('question-input').focus({preventScroll:true});return;
    }
    const profile=current(),quiz=profile.quiz;
    if(event.target.id!=='quiz-form'||!quiz||quiz.done||quiz.results[quiz.index]||selection===null)return;
    const q=E.questionById.get(quiz.queue[quiz.index]),time=Math.max(Date.now(),profile.records.at(-1)?.time||0);
    const id=typeof crypto.randomUUID==='function'?crypto.randomUUID():time+'-'+Math.random().toString(36).slice(2);
    profile.records.push({id,q:q.id,choice:selection,time,mode:quiz.mode});
    quiz.results.push(id);selection=null;save();render();
    document.querySelector('[data-act="next"]').focus({preventScroll:true});
  });
  window.addEventListener('resize',()=>{
    if(route==='graph')drawGraph();
    if(route==='insights')drawTrend(E.trace(current().records));
  });
  render();
})();
