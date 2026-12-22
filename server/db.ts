import { Pool, type PoolClient } from 'pg'
import { attachDatabasePool } from '@vercel/functions'
import { schema } from './schema'
import { hashed } from './secrets'

type State = {pool?:Pool, init?:Promise<void>}
const globalDB = globalThis as typeof globalThis & {wishDb?:State}
const state=globalDB.wishDb ??= {}
export const configError = '수업 서버 설정을 확인해 주세요. 개인 체험은 START로 이용할 수 있어요.'

export function databaseUrl(){
 return process.env.DATABASE_URL || process.env.POSTGRES_URL || ''
}
export function configured(){
 return /^postgres(?:ql)?:\/\//.test(databaseUrl()) && /^[a-f0-9]{64}$/i.test(process.env.WISH_SECRET||'')
}

function getPool(){
 if(!configured())throw Error('CONFIG_MISSING')
 if(!state.pool){
   const url=new URL(databaseUrl())
   const local=['localhost','127.0.0.1','[::1]'].includes(url.hostname)
   if(!local){
     for(const k of ['sslmode','sslrootcert','sslkey','sslcert','ssl','uselibpqcompat'])url.searchParams.delete(k)
   }
   const p=new Pool({connectionString:url.toString(),max:5,connectionTimeoutMillis:10000,
     idleTimeoutMillis:5000,allowExitOnIdle:true,...(!local?{ssl:{rejectUnauthorized:true}}:{})})
   p.on('error',()=>console.error('[wish] idle connection closed'))
   if(process.env.VERCEL)attachDatabasePool(p)
   state.pool=p
 }
 return state.pool
}
export async function transaction<T>(job:(c:PoolClient)=>Promise<T>){
 const c=await getPool().connect()
 try{
   await c.query('BEGIN')
   const value=await job(c)
   await c.query('COMMIT')
   return value
 }catch(error){await c.query('ROLLBACK').catch(()=>{}); throw error}
 finally{c.release()}
}
async function initialize(pool:Pool){
 const stamp=hashed('wish-film-v1/key-check')
 const existing=await pool.query("select to_regclass('wish_film.settings') as relation")
 if(!existing.rows[0].relation){
   await transaction(async c=>{
     await c.query('select pg_advisory_xact_lock(1962031711)')
     const check=await c.query("select to_regclass('wish_film.settings') as relation")
     if(!check.rows[0].relation){
       await c.query(schema)
       await c.query('insert into wish_film.settings(version,key_check) values (1,$1)',[stamp])
     }
   })
 }
 const version=await pool.query('select key_check from wish_film.settings where version=1')
 if(version.rows[0]?.key_check!==stamp)throw Error('CONFIG_WRONG_KEY')
}
export async function database(){
 const pool=getPool()
 state.init ??= initialize(pool).catch(e=>{state.init=undefined;throw e})
 await state.init
 return pool
}
