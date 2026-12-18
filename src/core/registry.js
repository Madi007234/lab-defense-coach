import {InputError,obj} from './input.js'
import {coach} from '../agents/coach.js'
const rows=[
 ['coach','Defense Coach','Study','Turn study topics into practical oral defense questions.','◫',coach]
]
export const agents=rows.map(([id,name,category,description,icon])=>({id,name,category,description,icon}))
export function run(id,input){
 if(id!==agents[0].id)throw new InputError('Unknown workflow.')
 return coach(obj(input))
}
