(function(){
  'use strict';
  const {score,foodSafe}=window.IQAssessment;
  const questions=foodSafe.categories.flatMap(c=>c.questions.map(q=>({...q,category:c.label})));
  const el=id=>document.getElementById(id);
  const answers=Object.create(null);
  let index=0,result=null;
  const show=id=>['intro','quiz','results'].forEach(key=>{el(key).hidden=key!==id;});
  function renderQuestion(){
    show('quiz');
    const q=questions[index];
    el('section-name').textContent=q.category;
    el('count').textContent=(index+1)+' / '+questions.length;
    const completed=Object.keys(answers).length;
    el('progress').setAttribute('aria-valuenow',completed);
    el('progress').querySelector('span').style.width=(completed/questions.length*100)+'%';
    el('question').textContent=q.text;
    el('question-form').querySelectorAll('input').forEach(input=>{input.checked=Number(input.value)===answers[q.id];});
    el('next').textContent=index===questions.length-1?'See my results':'Next question';
    el('back').textContent=index===0?'Back to start':'Previous question';
    (el('question-form').querySelector('input:checked')||el('question-form').querySelector('input')).focus();
  }
  function renderResults(){
    result=score(foodSafe,answers);
    show('results');el('overall').textContent=result.overall+'%';el('tier').textContent=result.tier;
    const categories=el('categories');categories.replaceChildren();
    for(const c of result.categories){
      const section=document.createElement('div');section.className='category';
      const label=document.createElement('div');label.className='category-label';
      const name=document.createElement('strong');name.textContent=c.label;
      const val=document.createElement('span');val.textContent=c.score+'%';
      label.append(name,val);
      const bar=document.createElement('div');bar.className='progress';bar.setAttribute('aria-hidden','true');
      const fill=document.createElement('span');fill.style.width=c.score+'%';bar.append(fill);
      const note=document.createElement('p');note.className='note';note.textContent=c.score===100?'Maintain and periodically review these reported practices.':c.recommendation;
      section.append(label,bar,note);categories.append(section);
    }
    const list=el('priorities');list.replaceChildren();
    const actions=result.priorities.slice(0,3).map(p=>p.action);
    if(!actions.length) actions.push('Maintain your practices and periodically verify them through internal review.');
    for(const action of actions){const li=document.createElement('li');li.textContent=action;list.append(li);}
    el('result-heading').focus();
  }
  el('start').addEventListener('click',()=>renderQuestion());
  el('back').addEventListener('click',()=>{if(index===0){show('intro');el('start').focus();return;}index--;renderQuestion();});
  el('question-form').addEventListener('submit',e=>{
    e.preventDefault();
    const radio=e.currentTarget.querySelector('input:checked');if(!radio)return;
    answers[questions[index].id]=Number(radio.value);
    if(index<questions.length-1){index++;renderQuestion();}else renderResults();
  });
  el('print-report').addEventListener('click',()=>window.print());
  el('start-over').addEventListener('click',()=>{
    Object.keys(answers).forEach(k=>delete answers[k]);index=0;result=null;el('lead-form').reset();el('send').disabled=false;el('start-over').disabled=false;el('send-status').textContent='';show('intro');el('start').focus();
  });
  const utm=new URLSearchParams(location.search);
  const sourceFields={'utm-source':'utm_source','utm-medium':'utm_medium','utm-campaign':'utm_campaign'};
  const safeTag=value=>String(value||'').replace(/[^a-zA-Z0-9_.-]/g,'').slice(0,80);
  el('lead-form').addEventListener('submit',async e=>{
    e.preventDefault();if(!result)return;
    const form=e.currentTarget;
    if(!form.reportValidity())return;
    const data=new FormData(form);
    data.set('overall-score',String(result.overall));
    data.set('category-scores',result.categories.map(c=>c.id+':'+c.score).join(','));
    for(const [field,key] of Object.entries(sourceFields))data.set(field,safeTag(utm.get(key)));
    el('send').disabled=true;el('start-over').disabled=true;el('send-status').textContent='Submitting your request…';
    try{
      const response=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(data).toString()});
      if(!response.ok)throw Error('Submission failed');
      el('send-status').textContent='Thank you. Your follow-up request was submitted.';
    }catch{
      el('send-status').textContent='Your request could not be confirmed. Please try again, or contact andrew@foodsafeiq.com. Your report remains available.';
      el('send').disabled=false;
    }finally{el('start-over').disabled=false;}
  });
})();
