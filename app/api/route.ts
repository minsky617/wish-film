import {database,transaction,configError} from '@/server/db'
import {check,field,num,json,keyOk,film,keysOf,readInput} from '@/server/validation'
import {token,id,hashed,digits,hashPin,verifyPin,protect,reveal} from '@/server/secrets'
import {makeSuffix,fillSeats,studentCode} from './class-codes'
import {ipAddress} from '@vercel/functions'

export const runtime='nodejs'
export const maxDuration=60

export async function POST(req:Request){
 try{
   const b=await readInput(req)
   const op=b.op
   const db=await database()
   const ip=ipAddress(req)||'local'
   const deskKey=hashed('desk/'+(req.headers.get('x-wish-desk')||''))
   const sessionKey=hashed('session/'+(req.headers.get('x-wish-session')||''))
   async function one(sql:string,...params:unknown[]){
     return (await db.query(sql,params)).rows[0]
   }
   async function limit(key:string,max:number){
     const r=await one(`insert into wish_film.limits as l values($1,1,now()+interval '10 min')
       on conflict(id) do update set hits=case when l.expires<now() then 1 else l.hits+1 end,
       expires=case when l.expires<now() then excluded.expires else l.expires end returning hits`,hashed('rate/'+key))
     check(r.hits<=max,'요청이 많아요. 10분 후 다시 시도해 주세요.',429)
   }
   async function authorize(desk:string,prefix:string,created=false){
     const manager=token()
     await db.query(`insert into wish_film.desk_sessions values($1,$2,now()+interval '8 hours')`,[hashed('desk/'+manager),desk])
     return json({manager,prefix,created})
   }
   async function owner(){
     const d=await one(`select t.id, t.pin, t.prefix from wish_film.desk_sessions s
       join wish_film.desks t on t.id=s.desk where s.token=$1 and s.expires>now()`,deskKey)
     check(d,'관리 시간이 끝났어요. 관리번호로 다시 입장해 주세요.',401)
     return d
   }
   const wrong='수업 코드 또는 관리번호를 다시 확인해 주세요.'
   async function proof(d:any,pin:string){
     const attempt='pin/'+d.id
     await limit(attempt,8)
     check(await verifyPin(pin,d.pin),wrong,403)
     await db.query('delete from wish_film.limits where id=$1',[hashed('rate/'+attempt)])
   }
   async function teacherRoom(code:string,desk:string){
     const session=token()
     const row=await one(`with joined as (
       insert into wish_film.sessions (token,code,num,expires,parent)
       select $1,r.code,0,s.expires,s.token from wish_film.rooms r join wish_film.desk_sessions s on s.desk=r.desk
       where r.code=$2 and r.desk=$3 and s.token=$4 and s.expires>now() returning code
     ) select r.code,school,title,class_name as "className",seats as count,closed
       from wish_film.rooms r join joined using(code)`,hashed('session/'+session),code,desk,deskKey)
     check(row,'내 수업 목록을 새로고침해 주세요.',403)
     return json({...row,num:0,token:session,manager:req.headers.get('x-wish-desk')})
   }
   if(['newDesk','deskLogin','join','upgradeDesk'].includes(op)&&Math.random()<0.1){
     await db.query(`delete from wish_film.sessions where expires<now();
       delete from wish_film.desk_sessions where expires<now();
       delete from wish_film.limits where expires<now();`)
   }
   if(op==='newDesk'){
     await limit('create-desk/'+ip,15)
     const pin=field(b.pin,6)
     check(/^\d{6}$/.test(pin),'뒷자리는 숫자 6자리로 정해 주세요.')
     const salt=await hashPin(pin)
     for(let i=0;i<8;i++){
       const d=await one(`insert into wish_film.desks(id,prefix,pin) values($1,$2,$3)
          on conflict do nothing returning id,prefix`,id(),digits(),salt)
       if(d)return await authorize(d.id,d.prefix,true)
     }
     throw json({error:'관리번호를 다시 발급해 주세요.'},409)
   }
   if(op==='deskLogin'||op==='upgradeDesk'){
     await limit('desk-login/'+ip,45)
     const restoring=op==='upgradeDesk', full=field(b.pin,12)
     const prefix=restoring?full.slice(0,6):field(b.prefix,6)
     const pin=restoring?full.slice(6):full
     check(/^\d{6}$/.test(prefix)&&/^\d{6}$/.test(pin),'관리번호를 확인해 주세요.')
     const d=await one('select * from wish_film.desks where prefix=$1',prefix)
     if(!d){await hashPin(pin);throw json({error:wrong},403)}
     await proof(d,pin)
     if(restoring)check(await one('select code from wish_film.rooms where code=$1 and desk=$2',field(b.code,6),d.id),wrong,403)
     return await authorize(d.id,d.prefix)
   }
   if(op==='lockDesk'){
     await db.query('delete from wish_film.desk_sessions where token=$1',[deskKey])
     return json({ok:true})
   }
   if(op==='myRooms'){
     const d=await owner()
     const rooms=await db.query(`select r.code,r.title,r.school,r.class_name as "className",r.closed,r.seats,
       (extract(epoch from r.created)*1000)::float8 as created,count(s.num)::int as joined,count(s.sent_at)::int as submitted
       from wish_film.rooms r left join wish_film.students s on s.code=r.code
       where r.desk=$1 group by r.code order by r.created desc`,[d.id])
     return json({rooms:rooms.rows})
   }
   if(op==='switchRoom')return await teacherRoom(field(b.code,6),(await owner()).id)
   if(op==='create'){
     const d=await owner()
     await limit('room/'+d.id,30)
     const school=field(b.school,48),title=field(b.title,42),cl=field(b.className,32),count=num(b.count)
     const keys=fillSeats([],count)
     for(let n=0;n<8;n++){
       const code=digits(100000)
       const added=await one(`insert into wish_film.rooms(code,desk,school,class_name,title,seats,seat_keys)
         values($1,$2,$3,$4,$5,$6,$7) on conflict do nothing returning code`,code,d.id,school,cl,title,count,protect(code,keys))
       if(added)return await teacherRoom(code,d.id)
     }
     throw json({error:'잠시 후 다시 만들어 주세요.'},409)
   }
   if(op==='lookup'||op==='join'){
     const code=field(b.code,6)
     check(/^\d{6}$/.test(code),'수업 코드 6자리를 확인해 주세요.')
     await limit('join-ip/'+ip,600)
     const room=await one('select * from wish_film.rooms where code=$1',code)
     check(room,'수업을 찾을 수 없어요. 코드를 다시 확인해 주세요.',404)
     const info={title:room.title,closed:room.closed,className:room.class_name,issued:true}
     if(op==='lookup')return json(info)
     const typed=field(b.studentCode,16).replace(/[\s-]/g,'')
     check(/^\d{6}$/.test(typed),'학생 코드 6자리를 확인해 주세요.')
     const seat=num(typed.slice(0,2)),suffix=typed.slice(2)
     const attempt='seat/'+code+'/'+seat
     await limit(attempt,10)
     check(reveal(code,room.seat_keys)[seat-1]===suffix,'학생 코드가 맞지 않아요. 선생님께 확인해 주세요.',403)
     const session=token()
     return await transaction(async c=>{
       const {rows:[fresh]}=await c.query('select closed,seat_keys from wish_film.rooms where code=$1 for share',[code])
       check(fresh&&fresh.seat_keys===room.seat_keys,'학생 코드를 다시 확인해 주세요.',409)
       await c.query('delete from wish_film.limits where id=$1',[hashed('rate/'+attempt)])
       const read=async()=>(await c.query('select name,draft,revision,sent_at from wish_film.students where code=$1 and num=$2',[code,seat])).rows[0]
       let u=await read()
       if(!u){
         check(!fresh.closed,'참여가 마감된 수업이에요.')
         if(!b.name)return json({needName:true,num:seat})
         await c.query('insert into wish_film.students(code,num,name) values($1,$2,$3) on conflict do nothing',[code,seat,field(b.name,16)])
         u=await read()
       }
       await c.query(`insert into wish_film.sessions(token,code,num,expires) values($1,$2,$3,now()+interval '1 day')`,[hashed('session/'+session),code,seat])
       return json({...info,closed:fresh.closed,token:session,code,num:seat,name:u.name,draft:u.draft,
          revision:u.revision,sentAt:u.sent_at?.getTime()??null,visibility:u.sent_at?'all':'private'})
     })
   }
   const s=await one(`select r.code,r.desk,r.seats,r.title,s.num,s.parent from wish_film.sessions s
      join wish_film.rooms r on s.code=r.code where s.token=$1 and s.expires>now()`,sessionKey)
   check(s,'입장 시간이 지났어요. 같은 수업에 다시 들어와 주세요.',401)
   const {code,num:seat}=s
   if(op==='logout'){
     await db.query('delete from wish_film.sessions where token=$1',[sessionKey])
     return json({ok:true})
   }
   if(op==='image'){
     const ownerNum=seat||num(b.num)
     check(keyOk(b.key))
     const photo=await one(`select p.data from wish_film.photos p join wish_film.students st using(code,num)
       where p.code=$1 and p.num=$2 and p.id=$3 and
       ($4::boolean or (st.sent->'pics') @> jsonb_build_array(jsonb_build_object('key',p.id)))`,code,ownerNum,b.key,seat>0)
     check(photo,'사진을 찾을 수 없어요.',404)
     return new Response(new Uint8Array(photo.data),{headers:{'Content-Type':'image/jpeg','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
   }
   if(!seat){
     if(['roster','reissue','extend'].includes(op)){
       return await transaction(async c=>{
         const {rows:[room]}=await c.query('select seat_keys from wish_film.rooms where code=$1 for update',[code])
         check(room,'종료된 수업이에요.',404)
         const keys=reveal(code,room.seat_keys)
         if(op==='reissue'){
           const n=num(b.num)
           check(n<=keys.length&&studentCode(n,keys[n-1])===b.previous,'이미 바뀐 번호예요. 목록을 새로고침해 주세요.',409)
           keys[n-1]=makeSuffix(keys)
           await c.query('delete from wish_film.sessions where code=$1 and num=$2',[code,n])
           await c.query('delete from wish_film.limits where id=$1',[hashed('rate/seat/'+code+'/'+n)])
         }
         if(op==='extend'){
           const last=num(b.last)
           check(last>keys.length,'현재 학생 수보다 큰 번호를 입력해 주세요.')
           fillSeats(keys,last)
         }
         if(op!=='roster')await c.query('update wish_film.rooms set seats=$1,seat_keys=$2 where code=$3',[keys.length,protect(code,keys),code])
         const {rows}=await c.query('select num,name,revision,sent_at from wish_film.students where code=$1',[code])
         return json({seats:keys.map((suffix,i)=>{
           const u=rows.find(row=>row.num===i+1)
           return {num:i+1,studentCode:studentCode(i+1,suffix),name:u?.name,revision:u?.revision,sentAt:u?.sent_at?.getTime()}
         })})
       })
     }
     if(op==='list'){
       const rows=await db.query('select num,name,revision,sent_at from wish_film.students where code=$1 order by num',[code])
       const room=await one('select closed,seats,title from wish_film.rooms where code=$1',code)
       return json({...room,count:room.seats,rows:rows.rows.map(v=>({num:v.num,name:v.name,revision:v.revision,
         sentAt:v.sent_at?.getTime()??null,visibility:v.sent_at?'all':'private'}))})
     }
     if(op==='view'){
       const student=await one('select name,sent,sent_at from wish_film.students where code=$1 and num=$2',code,num(b.num))
       check(student?.sent,'아직 제출하지 않았어요.',404)
       return json({doc:student.sent,name:student.name,visibility:'all',sentAt:student.sent_at.getTime()})
     }
     if(op==='close'){
       check(typeof b.closed==='boolean')
       await db.query('update wish_film.rooms set closed=$1 where code=$2',[b.closed,code])
       return json({closed:b.closed})
     }
     if(op==='delete'){
       const d=await owner()
       check(d.id===s.desk&&deskKey===s.parent,'내 수업에서 다시 시도해 주세요.',403)
       await proof(d,field(b.pass,6))
       const deleted=await db.query('delete from wish_film.rooms where code=$1 and desk=$2',[code,d.id])
       check(deleted.rowCount,'이미 종료된 수업이에요.',404)
       return json({ok:true})
     }
   }else{
     if(op==='upload'){
       await limit('image/'+code+'/'+seat,70)
       check(typeof b.jpg==='string'&&b.jpg.length<=1900000&&b.jpg.startsWith('data:image/jpeg;base64,/9j/'),'다른 사진을 선택해 주세요.')
       const data=Buffer.from(b.jpg.slice(23),'base64')
       check(data.length>=50&&data[0]===255&&data[1]===216&&data.at(-2)===255&&data.at(-1)===217,'올바른 JPEG 사진인지 확인해 주세요.')
       const key=id()
       await transaction(async c=>{
         const {rows:[u]}=await c.query('select draft,sent from wish_film.students where code=$1 and num=$2 for update',[code,seat])
         check(u,'다시 입장해 주세요.',401)
         // Keep a short grace period for uploads in other tabs and interrupted autosaves.
         await c.query(`delete from wish_film.photos where code=$1 and num=$2 and not(id=any($3::text[]))
           and created < now()-interval '1 hour'`,[code,seat,[...keysOf(u.draft),...keysOf(u.sent)]])
         const n=(await c.query('select count(*)::int as n from wish_film.photos where code=$1 and num=$2',[code,seat])).rows[0].n
         check(n<32,'저장되지 않은 사진이 많아요. 잠시 후 다시 시도해 주세요.',429)
         await c.query('insert into wish_film.photos(code,num,id,data) values($1,$2,$3,$4)',[code,seat,key,data])
       })
       return json({key})
     }
     if(op==='save'||op==='submit'){
       const publish=op==='submit', content=film(b.doc,publish), refs=[...new Set(keysOf(content))]
       check(Number.isInteger(b.revision)&&b.revision>=0)
       check(!publish||b.visibility===undefined||b.visibility==='all','네 컷을 모두 제출해 주세요.')
       return await transaction(async c=>{
         const {rows:[room]}=await c.query('select closed from wish_film.rooms where code=$1 for share',[code])
         check(room,'종료된 수업이에요.',404)
         check(!publish||!room.closed,'제출이 마감됐어요. 내 작품은 저장할 수 있어요.',409)
         const {rows:[u]}=await c.query(`select draft,sent,revision from wish_film.students where code=$1 and num=$2
           and exists(select 1 from wish_film.sessions where token=$3 and expires>now()) for update`,[code,seat,sessionKey])
         check(u,'코드가 변경됐어요. 다시 입장해 주세요.',401)
         check(b.revision===u.revision,'다른 창에서 변경한 내용이 있어요. 다시 입장해 주세요.',409)
         if(refs.length){
           const files=await c.query('select id from wish_film.photos where code=$1 and num=$2 and id=any($3::text[])',[code,seat,refs])
           check(files.rowCount===refs.length,'사진을 다시 확인해 주세요.',409)
         }
         const {rows:[next]}=await c.query(`update wish_film.students set draft=$1::jsonb,
           sent=case when $2 then $1::jsonb else sent end, sent_at=case when $2 then now() else sent_at end,
           revision=revision+1 where code=$3 and num=$4 returning revision,sent_at`,[content,publish,code,seat])
         const keep=new Set([...refs,...(publish?[]:keysOf(u.sent))])
         const old=[...keysOf(u.draft),...keysOf(u.sent)].filter(key=>!keep.has(key))
         if(old.length)await c.query('delete from wish_film.photos where code=$1 and num=$2 and id=any($3::text[])',[code,seat,old])
         return json({revision:next.revision,sentAt:publish?next.sent_at.getTime():undefined})
       })
     }
   }
   throw json({error:'해당 권한으로 이용할 수 없어요.'},403)
 }catch(error){
   if(error instanceof Response)return error
   const message=error instanceof Error?error.message:''
   if(message.startsWith('CONFIG_'))return json({error:configError},503)
   const code=String((error as {code?:string})?.code||'')
   console.error('[wish] classroom operation failed',/^[A-Z0-9_]{3,18}$/.test(code)?code:'DB_ERROR')
   return json({error:'수업 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.'},503)
 }
}
