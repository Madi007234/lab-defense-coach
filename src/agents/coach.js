import {arr,str,summary} from '../core/input.js'
const prompts=[
 t=>'Explain '+t+' in plain language. What problem does it solve?',
 t=>'Describe how you would verify '+t+' in a practical demo. What result would you expect?',
 t=>'What failure would you check first when '+t+' is not working, and why?'
]
export function coach(input){
 const topics=arr(input.topics,'topics',40).map(t=>str(t,'topic',100))
 const findings=[...new Set(topics)].map((t,i)=>({title:t,detail:prompts[i%prompts.length](t),status:'question'}))
 return summary('Practice defense',{Questions:findings.length},findings,'Answer without notes first. Then verify with your course materials; these are practice prompts, not official exam questions.')
}
