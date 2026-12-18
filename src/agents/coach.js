import {InputError,arr,str,summary} from '../core/input.js'
const modes={
 foundation:{label:'Foundation',seconds:60,prompt:t=>'Explain '+t+' in plain language. What problem does it solve?',criteria:['Define the idea accurately.','Give one concrete example.','Explain why it matters.']},
 demo:{label:'Demo',seconds:90,prompt:t=>'Describe how you would verify '+t+' in a practical demo. What result would you expect?',criteria:['State the starting conditions.','Show an observable check.','Name the expected result.']},
 challenge:{label:'Challenge',seconds:120,prompt:t=>'What failure would you check first when '+t+' is not working, and why?',criteria:['Name a plausible failure.','Justify why it comes first.','Explain how you would confirm or rule it out.']}
}
const order=Object.keys(modes)
export function coach(input){
 const topics=arr(input.topics,'topics',40).map(t=>str(t,'topic',100))
 const mode=input.mode===undefined?'mixed':input.mode
 if(typeof mode!=='string'||(mode!=='mixed'&&!Object.hasOwn(modes,mode)))throw new InputError('Practice mode must be mixed, foundation, demo, or challenge.')
 const count=input.questionsPerTopic===undefined?1:input.questionsPerTopic
 if(!Number.isInteger(count)||count<1||count>3)throw new InputError('Questions per topic must be an integer between 1 and 3.')
 const seen=new Set()
 const unique=topics.filter(t=>{
  const key=t.normalize('NFKC').toLowerCase()
  if(seen.has(key))return false
  seen.add(key)
  return true
 })
 const selected=mode==='mixed'?null:order.indexOf(mode)
 const findings=unique.flatMap((t,i)=>Array.from({length:count},(_,j)=>{
  const kind=order[((selected===null?i:selected)+j)%order.length]
  const f=modes[kind]
  return {title:t,detail:f.prompt(t),status:'question',kind,modeLabel:f.label,seconds:f.seconds,checklist:[...f.criteria]}
 }))
 const seconds=findings.reduce((sum,f)=>sum+f.seconds,0)
 return {...summary('Practice defense',{Questions:findings.length,Topics:unique.length,'Practice time':Math.floor(seconds/60)+'m '+(seconds%60)+'s'},findings,'Answer without notes first, then verify with your course materials. The checklist is for self-review, not grading or official answers.'),session:{mode,questionsPerTopic:count,seconds}}
}
