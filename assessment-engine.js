(function(root,factory){
  const engine=factory();
  if(typeof module==='object'&&module.exports) module.exports=engine;
  else root.IQAssessment=engine;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function score(config,answers){
    if(!config||!Array.isArray(config.categories)||!config.categories.length) throw Error('Invalid assessment');
    const ids=config.categories.flatMap(c=>c.questions.map(q=>q.id));
    if(new Set(ids).size!==ids.length||config.categories.some(c=>!c.questions.length||!Number.isFinite(c.weight)||c.weight<=0)||config.categories.reduce((n,c)=>n+c.weight,0)!==100) throw Error('Invalid assessment configuration');
    if(!answers||ids.some(id=>!Object.hasOwn(answers,id)||![0,1,2].includes(answers[id]))) throw Error('Complete every question before calculating results');
    const categories=config.categories.map(c=>{
      const raw=c.questions.reduce((n,q)=>n+answers[q.id],0)/(2*c.questions.length)*100;
      return {id:c.id,label:c.label,score:Math.round(raw),weighted:raw*c.weight/100,recommendation:c.recommendation};
    });
    const overall=Math.round(categories.reduce((n,c)=>n+c.weighted,0));
    const priorities=config.categories.flatMap(c=>c.questions.filter(q=>answers[q.id]<2).map(q=>({id:q.id,category:c.label,action:q.action,value:answers[q.id],weight:c.weight}))).sort((a,b)=>a.value-b.value||b.weight-a.weight);
    return {overall,categories,priorities,tier:overall>=85?'Strong reported practices':overall>=65?'Room to strengthen':'Improvement priorities identified'};
  }
  const foodSafe={
    id:'foodsafe-readiness-v1',
    categories:[
      {id:'monitoring',label:'Monitoring routines',weight:25,recommendation:'Standardize checks and make missed checks visible to managers.',questions:[
        {id:'m1',text:'Do you have a routine for recording required temperature checks?',action:'Define who records required temperature checks and when.'},
        {id:'m2',text:'Can managers identify missed checks before the shift ends?',action:'Review missed checks during every shift.'},
        {id:'m3',text:'Are monitoring responsibilities assigned to specific employees?',action:'Assign responsibility for each monitoring task.'},
        {id:'m4',text:'Do you regularly verify that monitoring devices are functioning accurately?',action:'Establish a verification schedule for monitoring devices.'}
      ]},
      {id:'records',label:'Documentation',weight:25,recommendation:'Consolidate records in an accessible, consistent system.',questions:[
        {id:'d1',text:'Can a manager retrieve recent records without searching multiple binders or apps?',action:'Centralize recent records in one accessible place.'},
        {id:'d2',text:'Are records consistently dated and attributable to the person completing them?',action:'Capture dates and responsible team members for each record.'},
        {id:'d3',text:'Do you have a consistent record retention process?',action:'Document your retention and retrieval process.'},
        {id:'d4',text:'Are records reviewed for completeness rather than simply collected?',action:'Schedule a regular review for incomplete records.'}
      ]},
      {id:'training',label:'Training & accountability',weight:20,recommendation:'Make training completion and ongoing coaching measurable.',questions:[
        {id:'t1',text:'Do new employees receive documented food safety training before working independently?',action:'Document role-specific onboarding before independent work.'},
        {id:'t2',text:'Do managers have visibility into training completion?',action:'Track required training completion and gaps.'},
        {id:'t3',text:'Are food safety responsibilities reinforced during routine coaching?',action:'Include food safety practices in shift coaching.'},
        {id:'t4',text:'Do employees know how to report a concern to a manager?',action:'Communicate a clear escalation and reporting process.'}
      ]},
      {id:'corrective',label:'Corrective action',weight:15,recommendation:'Assign ownership and verify closure of identified issues.',questions:[
        {id:'c1',text:'Are identified food safety issues documented with an assigned owner?',action:'Assign an owner to each documented issue.'},
        {id:'c2',text:'Do managers record the corrective actions taken?',action:'Capture the action taken for each reported issue.'},
        {id:'c3',text:'Do managers verify that corrective actions are completed?',action:'Add independent closure verification to your process.'},
        {id:'c4',text:'Do you review recurring issues to identify process improvements?',action:'Review recurring findings and assign prevention steps.'}
      ]},
      {id:'readiness',label:'Internal review readiness',weight:15,recommendation:'Use consistent internal reviews and track follow-through.',questions:[
        {id:'r1',text:'Do you conduct scheduled internal food safety reviews?',action:'Create a recurring internal review schedule.'},
        {id:'r2',text:'Do reviewers use a consistent checklist appropriate to the operation?',action:'Standardize the internal review checklist.'},
        {id:'r3',text:'Can leadership quickly see open findings across the operation?',action:'Create a central view of outstanding findings.'},
        {id:'r4',text:'Do internal review findings include supporting documentation where appropriate?',action:'Document evidence for findings when appropriate.'}
      ]}
    ]
  };
  return {score,foodSafe};
});
