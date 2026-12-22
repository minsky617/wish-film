"use client"
import React,{useEffect,useRef,useState} from 'react'
import {MailCodes} from './mail'
import {Mail,Copy,Download,Eye,EyeOff,KeyRound,Plus,RotateCw,Check} from 'lucide-react'
import {QRCodeCanvas} from 'qrcode.react'
import {User,Modal,Label,Spin,Errors} from './ui'
import {api,saveFile,blobOf} from './film'

type Seat={num:number,studentCode:string,name?:string,revision?:number,sentAt?:number}
export const participation=(seat:{name?:string,revision?:number,sentAt?:number|null})=>!seat.name?'미참여':seat.sentAt?'제출 완료':seat.revision?'작성 중':'참여 완료'
const classroom=(user:User)=>[user.school,user.className,user.title].filter(Boolean).join(' · ')

// Make ten cut-apart passes per A4 sheet. All QR codes point to the shared room only.
async function tickets(user:User,seats:Seat[],qr:HTMLCanvasElement){
 const {PDFDocument}=await import('pdf-lib')
 const pdf=await PDFDocument.create(),c=document.createElement('canvas')
 c.width=1240;c.height=1754
 const g=c.getContext('2d')!,course=classroom(user)
 const instruction='QR을 찍거나 수업 코드로 입장한 뒤 학생 코드를 입력해요.'
 await Promise.all([500,600,700].map(w=>document.fonts.load(w+' 32px Paperlogy, "Noto Sans KR Variable", sans-serif',course+instruction+'수업학생코드번내코드는나만간직해요')))
 pdf.setTitle('WISH FILM · '+user.className+' 학생 코드')
 function print(text:string,x:number,y:number,px:number,weight:number,width:number){
  g.font=weight+' '+px+'px Paperlogy, "Noto Sans KR Variable", sans-serif'
  g.fillText(text,x,y,width)
 }
 for(let start=0;start<seats.length;start+=10){
  g.fillStyle='#ffffff';g.fillRect(0,0,c.width,c.height)
  for(const [j,seat] of seats.slice(start,start+10).entries()){
   g.save();g.translate(42+(j%2)*578,47+Math.floor(j/2)*332)
   g.setLineDash([8,6]);g.lineWidth=2;g.strokeStyle='#ada69c';g.strokeRect(0,0,578,332)
   g.fillStyle='#fffaf0';g.beginPath();g.roundRect(13,13,552,306,20);g.fill()
   g.fillStyle='#33221b';print('WISH FILM',35,53,27,700,200)
   g.textAlign='right';print(seat.num+'번',539,53,28,700,150);g.textAlign='left'
   print(course,35,89,21,600,510)
   g.imageSmoothingEnabled=false;g.drawImage(qr,30,105,143,143)
   print('수업 코드',192,151,25,600,116);print(user.code,335,151,34,700,198)
   g.fillStyle='#c9e6fb';g.beginPath();g.roundRect(179,172,364,64,12);g.fill()
   g.fillStyle='#231916';print('학생 코드',192,214,25,600,116);print(seat.studentCode,335,216,42,700,200)
   print(instruction,35,272,19,500,510)
   g.fillStyle='#315675';print('내 코드는 나만 간직해요.',35,302,20,700,510)
   g.restore()
  }
  const img=await pdf.embedPng(await (await blobOf(c)).arrayBuffer())
  pdf.addPage([595.28,841.89]).drawImage(img,{x:0,y:0,width:595.28,height:841.89})
 }
 return new Blob([new Uint8Array(await pdf.save())],{type:'application/pdf'})
}

export function Roster({user,url,close,focus=0,startMail=false}:{user:User,url:string,close:()=>void,focus?:number,startMail?:boolean}){
 const [mail,showMail]=useState(startMail),[sending,lock]=useState(false)
 const [rows,put]=useState<Seat[]>([]),[busy,wait]=useState(true),[error,fail]=useState(''),[message,tell]=useState('')
 const [shown,reveal]=useState(0),[all,unmask]=useState(false),[replace,select]=useState<Seat|null>(null)
 const [adding,extend]=useState(false),[last,change]=useState(''),[copied,copy]=useState(0)
 const [filter,find]=useState(focus?String(focus):'')
 const qr=useRef<HTMLCanvasElement>(null)
 async function run(op:string){
  wait(true);fail('');tell('');copy(0)
  try{
   const data=await api(op==='pdf'?'roster':op,{num:replace?.num,previous:replace?.studentCode,last},user.token)
   put(data.seats)
   if(op==='pdf'){
    const file=await tickets(user,data.seats,qr.current!)
    saveFile(file,'WISH_FILM_학생코드_'+user.code+'.pdf')
    tell('배부용 PDF를 저장했어요. 출석 번호별로 잘라 나눠 주세요.')
   }else if(op==='reissue'&&replace){
    reveal(replace.num);select(null);unmask(false)
    tell(replace.num+'번 코드를 새로 발급했어요. 이 학생에게만 새 코드를 알려 주세요.')
   }else if(op==='extend'){
    tell((rows.length+1)+'번부터 '+data.seats.length+'번까지 추가했어요.')
    change('');find('');extend(false)
   }
  }catch(e:any){fail(e.message||'다시 시도해 주세요.')}finally{wait(false)}
 }
 useEffect(()=>{void run('roster')},[])
 const available=rows.filter(r=>!filter.trim()||Number(filter)===r.num||r.name?.includes(filter.trim()))
 return <Modal wide close={busy||sending?undefined:close}>
 <div className="roster">
 <div hidden><QRCodeCanvas ref={qr} size={512} level="M" marginSize={4} value={url}/></div>
 <Label>TEACHER ONLY</Label><h2>학생 코드 관리</h2>
 <p className="rosterTitle">{user.className} · {user.title}　/　수업 코드 {user.code}</p>
 {mail?<MailCodes user={user} back={()=>showMail(false)} lock={lock}/>:replace?<div className="reissue"><KeyRound size={30}/><h3>{replace.num}번 {replace.name} 학생 코드를 바꿀까요?</h3>
 <p>이전 코드는 사용할 수 없고, 접속 중인 기기에서는 다시 입장해야 해요. 저장한 콘티와 사진, 제출물은 그대로 남아요.</p>
 <div className="navButtons"><button disabled={busy} className="btn" onClick={()=>{select(null);fail('')}}>취소</button><button disabled={busy} className="btn primary" onClick={()=>run('reissue')}>새 코드 발급하기</button></div></div>:<>
 <aside className="notice privateInfo"><span aria-hidden="true">🔒</span><div><b>학생 코드는 출석 번호 2자리와 개인 번호 4자리로 구성돼요.</b><p>화면 공유를 멈춘 뒤 코드를 확인하고, 배부용 PDF는 학생별로 잘라 나눠 주세요.</p></div></aside>
 <div className="rosterTop"><span>발급 {rows.length}명 · 참여 {rows.filter(r=>r.name).length}명</span>
 <button className="btn small mailBtn" disabled={busy||!rows.length} onClick={()=>{showMail(true);unmask(false);reveal(0);tell('')}}><Mail size={18}/>이메일로 받기</button>
 <button className="btn small primary" disabled={busy||!rows.length} onClick={()=>run('pdf')}><Download size={18}/>학생 코드 배부용 PDF</button></div>
 <div className="seatSearch"><input aria-label="출석 번호 또는 이름 검색" placeholder="출석 번호 또는 이름 검색" value={filter} onChange={e=>find(e.target.value)}/>
 <button className="simple" disabled={busy} onClick={()=>{unmask(!all);reveal(0)}}>{all?<EyeOff size={17}/>:<Eye size={17}/>}{all?'전체 가리기':'전체 보기'}</button></div>
 {rows.length>0&&<div className="seatRows">
 {available.map(r=><div className="seatRow" key={r.num}><div className="seatName"><b>{r.num}번 {r.name}</b><span>{participation(r)}</span></div>
 <button className="passcode" disabled={all||busy} aria-label={r.num+'번 코드 '+(all||shown===r.num?'가리기':'보기')} onClick={()=>reveal(shown===r.num?0:r.num)}>{all||shown===r.num?r.studentCode:r.studentCode.slice(0,3)+'••••'}{!all&&(shown===r.num?<EyeOff size={15}/>:<Eye size={15}/>)}</button>
 <button className="seatCopy" aria-label={r.num+'번 학생 코드 복사'} disabled={busy} onClick={async()=>{try{await navigator.clipboard.writeText(r.studentCode);copy(r.num);tell(r.num+'번 학생 코드만 복사했어요.')}catch{reveal(r.num);tell('표시된 코드를 직접 복사해 주세요.')}}}>{copied===r.num?<Check size={17}/>:<Copy size={17}/>}<span>복사</span></button>
 <button className="seatNew" disabled={busy} aria-label={r.num+'번 학생 코드 재발급'} onClick={()=>{select(r);fail('');tell('')}}><RotateCw size={15}/>재발급</button></div>)}
 {!available.length&&<p className="hint center">해당하는 학생이 없어요.</p>}
 </div>}
 {adding?<form className="moreSeats" onSubmit={e=>{e.preventDefault();if(!busy)void run('extend')}}><label>{rows.length+1}번부터 <input aria-label="추가할 마지막 번호" inputMode="numeric" maxLength={2} required value={last} onChange={e=>change(e.target.value.replace(/\D/g,''))}/> 번까지</label><button className="simple" type="button" disabled={busy} onClick={()=>extend(false)}>취소</button><button className="btn small primary" disabled={busy}>발급하기</button></form>:rows.length>0&&rows.length<99&&<button className="textLink addSeats" disabled={busy} onClick={()=>{extend(true);change(String(rows.length+1));tell('')}}><Plus size={17}/>학생 코드 추가 발급</button>}
 </>}
 {busy&&<div className="center"><Spin/></div>}
 <Errors error={error}/>{error&&!rows.length&&<button className="simple" onClick={()=>run('roster')}>다시 불러오기</button>}
 {message&&<p role="status" className="seatAlert">{message}</p>}
 {!replace&&!mail&&<button className="btn small full" disabled={busy} onClick={close}>수업관리 페이지로 이동</button>}
 </div></Modal>
}
