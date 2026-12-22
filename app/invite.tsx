"use client"
import React,{useRef,useState,useEffect} from 'react'
import {Download,Mail,FileSpreadsheet,ExternalLink,KeyRound,UsersRound,UserRound,FileText} from 'lucide-react'
import {QRCodeCanvas} from 'qrcode.react'
import {saveSheet,hasGoogle,warmGoogle} from './google'
import {Modal,Label,User,Spin,Errors} from './ui'
import {saveFile,blobOf} from './film'

async function invitation(user:User,url:string,qr:HTMLCanvasElement){
 const {PDFDocument,PDFName,PDFString}=await import('pdf-lib')
 const canvas=document.createElement('canvas')
 canvas.width=1240;canvas.height=1754
 const ctx=canvas.getContext('2d')!
 const ink='#371909',cream='#fffcf3',blue='#b9def8'
 const text=[[user.school,user.className].filter(Boolean).join(' · ')||'수업 참여 안내',user.title,'수업 코드','카메라로 QR코드를 찍고 수업에 참여하세요.','또는 첫 화면에서 ‘수업 참여하기’를 누르고 수업 코드를 입력하세요.','학생 참여 링크',user.count?'다음 화면에서 선생님이 나눠 준 학생 코드 6자리를 입력하세요.':'활동 순서   |   프레임 고르기 · 콘티 쓰기 · 사진 넣기 · 필름 꾸미기']
 await Promise.all([document.fonts.load('600 48px Paperlogy, "Noto Sans KR Variable", sans-serif',text.join('')),document.fonts.load('800 92px Outfit','WISH FILM 0123456789')])
 ctx.textAlign='center';ctx.textBaseline='middle'
 function write(s:string,y:number,px:number,color=ink,latin=false){
  ctx.fillStyle=color
  do{ctx.font=latin?'800 '+px+'px Outfit':'600 '+px+'px Paperlogy, "Noto Sans KR Variable", sans-serif';px-=1}while(ctx.measureText(s).width>1040&&px>16)
  ctx.fillText(s,620,y,1040)
 }
 function box(x:number,y:number,w:number,h:number,r:number,fill:string){
  ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 box(0,0,1240,1754,0,ink);box(38,38,1164,1678,50,cream)
 write('WISH FILM',146,97,ink,true)
 write(text[0],279,44);write(text[1],365,70)
 box(316,454,608,608,32,'white')
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(qr,332,470,576,576)
 box(169,1110,902,177,44,blue)
 ctx.textAlign='left';ctx.font='600 46px Paperlogy, sans-serif';ctx.fillStyle=ink;ctx.fillText(text[2],255,1200)
 ctx.textAlign='right';ctx.font='800 113px Outfit';ctx.fillText(user.code,990,1201)
 ctx.textAlign='center';write(text[3],1356,42);write(text[4],1419,35);write(text[6],1500,34,'#704a33')
 write(text[5],1566,32);write(url,1625,31,'#195c8d',true)
 const pdf=await PDFDocument.create()
 pdf.setTitle('WISH FILM '+user.code)
 const page=pdf.addPage([595.28,841.89])
 const bg=await pdf.embedPng(await(await blobOf(canvas)).arrayBuffer())
 page.drawImage(bg,{x:0,y:0,width:595.28,height:841.89})
 const ann=pdf.context.obj({Type:'Annot',Subtype:'Link',Rect:[32,35,564,104],Border:[0,0,0],A:{Type:'Action',S:'URI',URI:PDFString.of(url)}})
 page.node.set(PDFName.of('Annots'),pdf.context.obj([pdf.context.register(ann)]))
 return new Blob([new Uint8Array(await pdf.save())],{type:'application/pdf'})
}

export function RoomCard({user,url,close,codes,mail}:{user:User,url:string,close:()=>void,codes:()=>void,mail:()=>void}){
 const qr=useRef<HTMLCanvasElement>(null)
 const [pending,set]=useState(''),[problem,alert]=useState(''),[href,receive]=useState('')
 useEffect(()=>{void warmGoogle().catch(()=>{})},[])
 async function run(fn:'pdf'|'sheet'){
  if(pending)return
  set(fn);alert('')
  try{
   if(fn==='pdf'){
    saveFile(await invitation(user,url,qr.current!),'WISH_FILM_수업안내_'+user.code+'.pdf')
   }else receive(await saveSheet(user))
  }catch(e:any){alert(fn==='pdf'?'PDF를 만들 수 없어요. 잠시 후 다시 시도해 주세요.':'저장 상태를 확인할 수 없어요. Google 계정과 내 드라이브를 확인해 주세요.')}
  finally{set('')}
 }
 return <Modal close={pending?undefined:close}>
 <div className="roomCard">
 <Label>CLASS CODE</Label>
 <h2>{user.newRoom?'수업이 열렸어요!':'수업 정보 저장'}</h2>
 <div className="ticket"><div className="ticketText">
 {(user.school||user.className)&&<span>{[user.school,user.className].filter(Boolean).join(" · ")}</span>}<h3>{user.title}</h3>
 <small>수업 코드</small><div className="code">{user.code}</div>
 </div>
 <QRCodeCanvas ref={qr} value={url} size={576} level="M" marginSize={4} title="학생 참여 QR코드" style={{width:"100%",height:"auto"}} className="joinQR"/>
 </div>
 <div className="ticketActions">
 {!!user.count&&<>
 <button className="btn small seatManager" disabled={!!pending} onClick={codes}><KeyRound size={18}/>학생 코드 관리</button>
 <button className="btn small mailBtn" disabled={!!pending} onClick={mail} aria-label="수업·학생 코드 이메일로 받기"><Mail size={18}/>코드 이메일로 받기</button>
 </>}
 <button className="btn small" onClick={()=>run('pdf')} disabled={!!pending} aria-label="수업 안내장 PDF 저장">{pending==='pdf'?<Spin/>:<Download size={18}/>}안내장 PDF 저장</button>
 {href?<a className="btn small" href={href} target="_blank" rel="noopener noreferrer"><ExternalLink size={18}/>저장한 구글 시트 열기</a>
 :hasGoogle&&<button className="btn small" disabled={!!pending} onClick={()=>run('sheet')}>{pending==='sheet'?<Spin/>:<FileSpreadsheet size={18}/>}구글 시트에 저장</button>}
 </div>
 <Errors error={problem}/>
 <aside className="notice codeNotice" aria-label="수업 코드 배부와 저장 안내">
 <p><b><UsersRound size={16}/>전체 공유</b><span>QR코드와 수업 코드를 학급 전체에 알려 주세요.</span></p>
 {!!user.count&&<p><b><UserRound size={16}/>개별 배부</b><span>학생 코드 {user.count}개를 출석 번호에 맞춰 하나씩 나눠 주세요.</span></p>}
 <p><b><FileText size={16}/>저장 안내</b><span>{user.count?'안내장에는 학생 코드가 없어요.':'안내장에는 관리번호와 학생 정보가 포함되지 않아요.'}</span></p>
 </aside>
 <button disabled={!!pending} className="btn yellow small" onClick={close}>확인</button>
 </div>
 </Modal>
}
