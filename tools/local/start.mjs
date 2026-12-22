// Local preview only. Vercel never imports this file.
import {existsSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {spawn,spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const root=fileURLToPath(new URL('../../',import.meta.url))
process.chdir(root)
if(process.env.VERCEL)throw Error('Run npm run local only on a local computer.')
if(!existsSync('tools/local/node_modules/embedded-postgres/package.json')){
 const r=spawnSync(process.execPath,[process.env.npm_execpath,'ci','--prefix','tools/local','--include=optional','--no-audit','--no-fund'],{stdio:'inherit'})
 if(r.status!==0)process.exit(1)
}
const {default:EmbeddedPostgres}=await import('embedded-postgres')
const dir=join(root,'.wish-local')
mkdirSync(dir,{recursive:true,mode:0o700})
function localKey(file){
 const f=join(dir,file)
 if(!existsSync(f))writeFileSync(f,randomBytes(32).toString('hex'),{flag:'wx',mode:0o600})
 return readFileSync(f,'utf8').trim()
}
const password=localKey('pg-password')
const dbDir=join(dir,'db'),port=55439
const user='wish_local'
const pg=new EmbeddedPostgres({
 databaseDir:dbDir,user,password,port,persistent:true,
 authMethod:'scram-sha-256',initdbFlags:['--encoding=UTF8','--locale=C'],
 postgresFlags:['-h','127.0.0.1','-c','unix_socket_directories=','-c','shared_buffers=32MB'],onLog:m=>{if(/FATAL|PANIC/.test(m)&&!m.includes('administrator command'))console.error(m)},onError:m=>console.error(String(m).slice(0,250))})
if(!existsSync(join(dbDir,'PG_VERSION')))await pg.initialise()
await pg.start()
const env={...process.env,DATABASE_URL:'postgresql://'+user+':'+password+'@127.0.0.1:'+port+'/postgres',WISH_SECRET:localKey('wish-secret'),NEXT_TELEMETRY_DISABLED:'1'}
console.log('연습용 PostgreSQL 준비 완료. 이 기기의 .wish-local 폴더에만 저장합니다.')
const mode=process.argv.includes('--production')?'start':'dev'
const server=spawn(process.execPath,['node_modules/next/dist/bin/next',mode,'--hostname','127.0.0.1','--port',process.env.PORT||'3000'],{env,stdio:'inherit'})
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{if(!server.killed)server.kill(signal)})
await new Promise(resolve=>server.once('close',resolve))
await pg.stop()
process.exitCode=server.exitCode??0
