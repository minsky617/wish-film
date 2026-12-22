import {database,configured} from '@/server/db'
export const dynamic='force-dynamic'
export const runtime='nodejs'
export async function GET(){
 const send=(status:string)=>Response.json({status},{status:status==='ready'?200:503,headers:{'Cache-Control':'no-store'}})
 if(!configured())return send('setup_required')
 try{
   await (await database()).query('select 1')
   return send('ready')
 }catch(err){
   return send(err instanceof Error&&err.message==='CONFIG_WRONG_KEY'?'key_mismatch':'database_unavailable')
 }
}
