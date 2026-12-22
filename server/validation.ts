export const json=(data:object,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
export function check(ok:unknown,msg="입력 내용을 확인해 주세요.",status=400):asserts ok{
 if(!ok)throw json({error:msg},status)
}
export function field(s:unknown,max:number){
 check(typeof s==='string'&&s.trim()&&s.length<=max&&!s.includes('\0'))
 return s.trim()
}
export function num(v:unknown){
 const n=Number(v)
 check(Number.isInteger(n)&&n>=1&&n<=99,'번호는 1~99 사이의 숫자로 입력해 주세요.')
 return n
}
export const keyOk=(key:unknown)=>typeof key==='string'&&/^[a-f0-9]{32}$/.test(key)
export function film(d:any,publish:boolean){
 const str=(s:unknown,len:number)=>typeof s==='string'&&s.length<=len&&!s.includes('\0')
 check(d&&Number.isInteger(d.step)&&d.step>=2&&d.step<=11&&Number.isInteger(d.frame)&&d.frame>=0&&d.frame<4&&Number.isInteger(d.color)&&d.color>=0&&d.color<8)
 check(str(d.title,32)&&str(d.label,25)&&str(d.note,80)&&str(d.first,140)&&str(d.date,24))
 check(Array.isArray(d.a)&&d.a.length===4&&d.a.every((row:unknown,i:number)=>Array.isArray(row)&&row.length===[5,4,5,4][i]&&row.every(v=>str(v,120)&&(!publish||v.trim().length))),'네 컷의 콘티를 모두 작성해 주세요.')
 check(Array.isArray(d.pics)&&d.pics.length===4&&d.pics.every((p:any)=>(p===null&&!publish)||(p&&keyOk(p.key)&&[p.z,p.x,p.y].every(Number.isFinite)&&p.z>=1&&p.z<=4&&Math.abs(p.x)<=1&&Math.abs(p.y)<=1)),'사진 네 장을 확인해 주세요.')
 check(Array.isArray(d.stickers)&&d.stickers.length<=20&&d.stickers.every((s:any)=>s&&Number.isInteger(s.t)&&s.t>=0&&s.t<28&&[s.x,s.y].every((v:any)=>Number.isFinite(v)&&v>=0&&v<=1)))
 if(publish)check(d.step===11,'인화한 필름을 제출해 주세요.')
 const {step,frame,color,title,label,note,first,date,a}=d
 const pics=d.pics.map((p:any)=>p?{key:p.key,z:p.z,x:p.x,y:p.y}:null)
 const stickers=d.stickers.map(({t,x,y}:any)=>({t,x,y}))
 return {step,frame,color,title,label,note,first,date,a,pics,stickers}
}
export const keysOf=(doc:any):string[]=>doc?.pics?.flatMap((p:any)=>p?[p.key]:[])||[]
export async function readInput(req:Request){
 check(req.headers.get('content-type')?.includes('application/json'),'허용되지 않는 요청이에요.',403)
 check(req.headers.get('sec-fetch-site')!=='cross-site','새 창에서 다시 열어 주세요.',403)
 const origin=req.headers.get('origin')
 if(origin){
   const expected=req.headers.get('host')||new URL(req.url).host
   const parsed=URL.canParse(origin)?new URL(origin):null
   check(parsed&&/^https?:$/.test(parsed.protocol)&&parsed.host===expected,'사이트를 새로 열어 주세요.',403)
 }
 const max=2100000
 check(Number(req.headers.get('content-length')||0)<=max,'사진 용량이 너무 커요.',413)
 const read=req.body?.getReader()
 check(read)
 const parts:Uint8Array[]=[]
 let size=0
 for(;;){
   const r=await read.read()
   if(r.done)break
   size+=r.value.byteLength
   if(size>max){await read.cancel();throw json({error:'사진 용량이 너무 커요.'},413)}
   parts.push(r.value)
 }
 let input
 try{input=JSON.parse(Buffer.concat(parts).toString())}catch{throw json({error:'올바른 요청인지 확인해 주세요.'},400)}
 check(input&&typeof input.op==='string')
 return input
}
