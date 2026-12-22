// Run only against your isolated local preview. This creates two fake teacher accounts and a temporary room.
import assert from 'node:assert/strict'
import {randomInt} from 'node:crypto'
const base=process.env.BASE||'http://127.0.0.1:3000'
assert.match(base,/^http:\/\/(127\.0\.0\.1|localhost):\d+$/)
const health=await fetch(base+'/api/health')
assert.equal((await health.json()).status,'ready','Run npm run local first')
async function api(op,data={},session='',manager='',expect=200){
 const r=await fetch(base+'/api',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',Origin:base,
   'X-Wish-Session':session,'X-Wish-Desk':manager},body:JSON.stringify({op,...data})})
 if(op==='image'&&r.ok)return Buffer.from(await r.arrayBuffer())
 const val=await r.json()
 assert.equal(r.status,expect,op+' '+(val.error||'wrong status'))
 return val
}
const pin=String(randomInt(100000,1000000))
const first=await api('newDesk',{pin})
const {manager}=await api('deskLogin',{prefix:first.prefix,pin})
const other=await api('newDesk',{pin})
const {code,token}=await api('create',{school:'시연학교',title:'진로와직업',className:'연습반',count:2},'',manager)
const staff=(op,body={},status=200)=>api(op,body,token,manager,status)
try{
 assert.equal((await api('myRooms',{},'',manager)).rooms[0].code,code)
 assert.equal((await api('myRooms',{},'',other.manager)).rooms.length,0)
 await api('switchRoom',{code},'',other.manager,403)
 const {seats}=await staff('roster')
 assert.equal(seats.length,2)
 assert.equal((await staff('extend',{last:3})).seats.length,3)
 assert.match(seats[0].studentCode,/^01-\d{4}$/)
 const join=(studentCode,name)=>api('join',{code,studentCode,name})
 assert.equal((await join(seats[0].studentCode)).needName,true)
 const a=await join(seats[0].studentCode,'시연1')
 const b=await join(seats[1].studentCode,'시연2')
 console.log('OK · 교사 권한 분리와 학생 코드 입장')
 const jpg='data:image/jpeg;base64,/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAkACADASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAj/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAQF/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8ApUBhLQAAAAAAAAAH/9k='
 const upload=async()=>({...(await api('upload',{jpg},a.token)),x:0,y:0,z:1})
 const pics=await Promise.all([upload(),upload(),upload(),upload()])
 const firstPhoto=pics[0].key
 const doc={step:9,frame:0,color:2,title:'시연',label:'별',first:'',note:'잘했어',date:'2027. 01. 01',
   pics,stickers:[{x:.5,y:.5,t:8}],a:[5,4,5,4].map(n=>Array(n).fill('실천하기'))}
 await api('save',{doc,revision:0},a.token)
 await api('save',{doc,revision:0},a.token,'',409)
 await api('image',{key:firstPhoto},b.token,'',404)
 await api('save',{doc,revision:0},b.token,'',409)
 await staff('image',{key:firstPhoto,num:1},404)
 await staff('view',{num:1},404)
 const again=await join(seats[0].studentCode)
 assert.equal(again.revision,1)
 assert.deepEqual(again.draft,doc)
 console.log('OK · 초안 복원, 중복 저장 방지, 타인 비공개')
 doc.step=11
 await api('submit',{doc,revision:1},again.token)
 const view=()=>staff('view',{num:1})
 assert.equal((await view()).visibility,'all')
 assert.equal((await staff('image',{key:firstPhoto,num:1})).toString('base64'),jpg.slice(23))
 doc.pics[0]=await upload()
 await api('save',{doc,revision:2},a.token)
 assert.equal((await view()).doc.pics[0].key,firstPhoto)
 await staff('image',{key:doc.pics[0].key,num:1},404)
 await staff('close',{closed:true})
 await api('submit',{doc,revision:3},a.token,'',409)
 await staff('close',{closed:false})
 await api('submit',{doc,revision:3},a.token)
 assert.deepEqual((await view()).doc,doc)
 await staff('image',{key:firstPhoto,num:1},404)
 assert.equal((await api('myRooms',{},'',manager)).rooms[0].submitted,1)
 console.log('OK · 네 컷 제출, 마감, 재개, 사진 교체와 재제출')
 const newCode=(await staff('reissue',{num:1,previous:seats[0].studentCode})).seats[0].studentCode
 assert.notEqual(newCode,seats[0].studentCode)
 await api('join',{code,studentCode:seats[0].studentCode},'','',403)
 await api('image',{key:doc.pics[0].key},again.token,'',401)
 assert.equal((await join(newCode)).revision,4)
 await api('logout',{},b.token)
 await api('roster',{},b.token,'',401)
 console.log('OK · 번호 재발급과 이전 세션 종료, 기존 작업 보존')
}finally{
 await staff('delete',{pass:pin})
 await api('lookup',{code},'','',404)
 await api('lockDesk',{},'',manager)
 await api('myRooms',{},'',manager,401)
 console.log('OK · 임시 수업 삭제 및 관리 종료')
}
