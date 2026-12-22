"use client"
import React,{useState,useEffect,useRef} from "react"
import {Lesson} from "./lesson"
import {RevealFilm,PresentationHint} from "./reveal"
import {RoomCard} from "./invite"
import {Roster,participation} from "./roster"
import {QRCodeSVG} from 'qrcode.react'
import {House,Copy,Maximize2,Monitor,KeyRound,FileArchive,Download,Play,Check,X,RefreshCcw,Lock,Unlock,UsersRound,Trash2,Settings,Image,Presentation,MousePointerClick} from 'lucide-react'
import {api,Art,Images,images,clearImages,cuts,saveFile,renderArt,blobOf,notePDF} from './film'
import {Errors,Film,Spin,User,Modal,Downloads,Notes,Label,Field,Mark,stamp} from './ui'
type Row={num:number,name:string,sentAt:number|null,visibility:string,revision:number}
const scope=(v:string)=>v==='all'?'네 컷 발표':'이전 제출 · '+(v==='private'?'교사만 열람':cuts[Number(v)]?.ko+' 발표')
async function fetchDoc(user:User,r:Row){
 const data=await api('view',{num:r.num},user.token)
 const m=await images(data.doc,user.token,r.num)
 return {d:data.doc as Art,m,v:data.visibility as string}
}
function Work({user,r,view,zoom=-1,reload}:{user:User,r:Row,view:string,zoom?:number,reload?:()=>void}){
 const [pack,put]=useState<{d:Art,m:Images,v:string}|null>(null),[error,fail]=useState(''),[repeat,again]=useState(0)
 const holder=useRef<HTMLDivElement>(null)
 useEffect(()=>{
 let alive=true,imgs:Images={}
 async function obtain(){try{const a=await fetchDoc(user,r);imgs=a.m;if(alive)put(a);else clearImages(a.m)}catch(e:any){if(alive)fail(e.message)}}
 const o=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){o.disconnect();obtain()}},{rootMargin:'150px'})
 if(holder.current)o.observe(holder.current)
 return()=>{alive=false;o.disconnect();clearImages(imgs)}
 },[repeat])
 if(error)return <span className="center pad">{error} <button className="textLink" onClick={()=>{fail('');again(repeat+1)}}>다시 열기</button></span>
 if(!pack)return <div className="loading" ref={holder}><Spin/></div>
 const {d,m,v}=pack
 if(view==='stage'){
  if(v==='all'&&r.visibility==='all')return <RevealFilm key={zoom} d={d} m={m} large zoom={zoom}/>
  // Preserve earlier photo-only choices, including when the class list predates a resubmission.
  const allowed=v==='all'?r.visibility:v
  return /^[0-3]$/.test(allowed)?<Film d={d} m={m} mode={allowed}/>:<p>발표하지 않는 작품이에요.</p>
 }
 return <><Film d={d} m={m}/>{view==='view'&&<div className="stack"><Downloads who={r.num+'_'+r.name} d={d} m={m}/><Notes doc={d}/></div>}</>
}
export default function Teacher({user,leave,demo}:{user:User,leave:()=>void,demo:()=>void}){
 const [rows,set]=useState<Row[]>([]),[closed,close]=useState(!!user.closed),[error,fail]=useState(''),[modal,show]=useState(user.openStage?'stage':user.openMail&&user.count?'roster':user.newRoom||user.openExport?'card':''),[copied,copy]=useState(false),[view,choose]=useState<Row|null>(null),[busy,wait]=useState(false),[progress,progressTo]=useState(''),[index,select]=useState(0),[zoom,focus]=useState(-1),[pass,pw]=useState(''),[message,tell]=useState(''),[refresh,spin]=useState(false)
 const [total,size]=useState(user.count||0)
 const [checking,check]=useState(!!user.openStage)
 const latestList=useRef(0)
 const roster:Row[]=total?Array.from({length:total},(_,i)=>rows.find(r=>r.num===i+1)||{num:i+1,name:'',revision:0,visibility:'private',sentAt:null}):rows
 const slot=useRef<HTMLDivElement>(null),title=user.title
 const [full,fullscreen]=useState(false),[windowed,showWindowed]=useState(false)
 const projecting=modal==='join'||modal==='stage'||modal==='ended'
 useEffect(()=>{
  if(!projecting){showWindowed(false);return}
  const current=slot.current
  const changed=()=>fullscreen(!!current&&document.fullscreenElement===current)
  changed()
  document.addEventListener('fullscreenchange',changed)
  return()=>document.removeEventListener('fullscreenchange',changed)
 },[projecting])
 async function toggleScreen(){
  showWindowed(false)
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else await slot.current?.requestFullscreen()
  }catch{showWindowed(!document.fullscreenElement)}
 }
 function finishStage(){
  if(document.fullscreenElement===slot.current)void document.exitFullscreen().catch(()=>{})
  showWindowed(false)
  if(modal==='stage'&&curr)show('ended');else pop('')
 }
 const url=location.origin+'/?join='+user.code
 const list=rows.filter(r=>r.sentAt),stage=list.filter(r=>r.visibility==='all'||/^[0-3]$/.test(r.visibility)),curr=stage[index]
 const next=(i:number)=>{if(i>=0&&i<stage.length){select(i);focus(-1)}}
 async function update(){
  const request=++latestList.current
  try{
   const data=await api('list',{},user.token)
   if(request!==latestList.current)return
   set(data.rows);size(data.count||0);close(data.closed)
  }catch(e:any){if(request===latestList.current)fail(e.message)}
 }
 async function checkStage(){
  check(true);fail('')
  try{await update()}finally{check(false)}
 }
 useEffect(()=>{
  // Keep the order fixed while presenting, even if a new submission arrives.
  if(modal==='stage'&&!stage.length)void checkStage()
  if(modal)return
  void update()
  const t=setInterval(()=>{if(!document.hidden)void update()},9000)
  return()=>{clearInterval(t);latestList.current++}
 },[modal])
 useEffect(()=>{if(modal!=='stage')return
 const key=(e:KeyboardEvent)=>{if(e.key==='ArrowRight')next(index+1);if(e.key==='ArrowLeft')next(index-1)}
 document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)},[modal,index,stage.length])
 function pop(what:string,r:Row|null=null){fail('');pw('');tell('');choose(r);show(what);if(what==='stage'){select(r?Math.max(0,stage.findIndex(a=>a.num===r.num)):0);focus(-1);check(!stage.length)}}
 async function operate(fn:()=>Promise<any>){if(busy)return;wait(true);fail('')
 try{await fn()}catch(e:any){fail(e.message)}finally{wait(false);progressTo('')}}
 function bigQR(size:number){return <div className="qr"><QRCodeSVG value={url} size={size} level="M" marginSize={3} title="학생 참여 QR코드"/></div>}
 const [bundle,packZip]=useState<Blob|null>(null)
 async function zip(){
 packZip(null);pop('zip')
 const {zipSync}=await import('fflate')
 const all:Record<string,Uint8Array>={}
 for(let i=0;i<list.length;i++){
 const r=list[i];progressTo((i+1)+' / '+list.length)
 const {d,m}=await fetchDoc(user,r)
 try{const who=String(r.num).padStart(2,'0')+'_'+r.name.replace(/[^가-힣ㄱ-ㅎa-zA-Z0-9_-]/g,'_')
 all[who+'/WISH_FILM.png']=new Uint8Array(await(await blobOf(await renderArt(d,m))).arrayBuffer())
 all[who+'/WISH_NOTE.pdf']=new Uint8Array(await(await notePDF(d,who,m)).arrayBuffer())}finally{clearImages(m)}
 }
 packZip(new Blob([new Uint8Array(zipSync(all,{level:0}))],{type:'application/zip'}))
 }
 const [section,tab]=useState(0)
 return <main className="workspace teach">
 <div className="toolbar" inert={projecting}><button className="simple" onClick={leave}><House size={18}/>{user.manager?'내 수업 목록':'수업 나가기'}</button><div className="middle">교사용 수업 관리 페이지</div><button className="simple" onClick={()=>pop('manage')}><Settings size={19}/>수업 관리</button></div>
 <section className="page" inert={projecting} style={projecting?{display:'none'}:undefined}>
 {user.school&&<p className="schoolName">{[user.school,user.className].filter(Boolean).join(" · ")}</p>}<div className="tTitle"><h2>{title}</h2><span className={'caption '+(closed?'':'c3')}>{closed?'제출 마감':'수업 진행 중'}</span></div>
 <Errors error={error}/>
 <div className="teacherLayout">
 <aside className="panel room center">
 <Label>CLASS CODE</Label><div className="code">{user.code}</div>{bigQR(190)}
 <p className="hint">다음 수업에도 같은 코드를 사용해요.</p>
 <button className="btn yellow small" onClick={()=>pop('join')}><Maximize2 size={18}/>입장 화면 띄우기</button>
 <button className="btn small" onClick={async()=>{try{await navigator.clipboard.writeText(url);copy(true);setTimeout(()=>copy(false),2600)}catch{pop('link')}}}>{copied?<Check size={18}/>:<Copy size={18}/>}{copied?'링크를 복사했어요':'참여 링크 복사'}</button>
 {total>0&&<button className="btn small seatManager" onClick={()=>pop('roster')}><KeyRound size={18}/>학생 코드 관리</button>}
 <button className="btn primary small" onClick={()=>pop("card")}><Download size={18}/>수업 정보 저장</button>
 <Lesson practice={demo}/>
 </aside>
 <div className="classbox">
 <div className="actions"><button className="btn primary" onClick={()=>pop('stage')} disabled={busy}><Presentation size={21}/>발표 시작하기</button><button className="btn" onClick={()=>operate(zip)} disabled={busy||!list.length}>{progress?<Spin/>:<FileArchive size={20}/>}{progress||'전체 다운로드'}</button></div>
 <div className="panel gallery">
 <div className="galleryHead"><div className="subtabs">{['결과물',total?'학급 명단':'참여 학생'].map((s,i)=><button key={i} className={section===i?'active':''} onClick={()=>tab(i)}>{s} {i?(total?rows.length+'/'+total:rows.length):list.length}</button>)}</div><button className="icon" aria-label="새로고침" onClick={()=>{spin(true);fail('');update().finally(()=>spin(false))}}><RefreshCcw className={refresh?'spinner':''}/></button></div>
 {section===0?<>{list.length?<><p className="hint">제출 {list.length}명{list.length!==stage.length?'　발표 가능 '+stage.length+'명':''}</p>
 <div className="tiles">{list.map(r=><article key={r.num+'-'+r.sentAt}><button className="thumb" aria-label={r.num+'번 결과물 보기'} onClick={()=>pop('view',r)}><Work r={r} user={user} view="thumb"/></button>
 <button className="studentName" onClick={()=>pop('view',r)}>{r.num}번 {r.name}</button>{r.visibility==='all'?<button className="presentOne" onClick={()=>pop('stage',r)} aria-label={r.num+'번부터 발표'}><Presentation size={16}/>이 학생부터 발표</button>:<span className="hint">{scope(r.visibility)}</span>}</article>)}</div></>:<div className="empty"><img src="/favicon.svg" alt=""/><h3>첫 번째 필름을 기다리고 있어요</h3><p>학생이 제출하면 인생네컷과 콘티가 여기에 모여요.</p><button className="textLink" onClick={()=>tab(1)}>{total?'학급 명단 확인하기':'참여 학생 확인하기'}</button></div>}</>:roster.length?<div>{total>0&&<p className="rosterStats">미참여 {total-rows.length}명　참여 {rows.length}명　제출 {list.length}명</p>}{roster.map(r=><div className="roll" key={r.num}><strong>{r.num}번 {r.name}</strong><span className={r.sentAt?'sentStatus':r.name?'activeStatus':'idleStatus'}>{participation(r)}</span>{total?<button className="simple" aria-label={r.num+'번 학생 코드 확인'} onClick={()=>pop('roster',r)}><KeyRound size={16}/>코드 확인</button>:<button aria-label={r.name+' 비밀번호 재설정'} className="simple" onClick={()=>pop('reset',r)}><KeyRound size={17}/>비밀번호 재설정</button>}</div>)}</div>:<div className="empty"><UsersRound size={46}/><h3>아직 참여한 학생이 없어요</h3><p>QR코드나 참여 링크를 공유해 주세요.</p></div>}
 </div>
 </div></div></section>
 {modal==='zip'&&<Modal close={busy?undefined:()=>{packZip(null);pop('')}}><Label>WISH FILM</Label><h2>{busy?'작품을 모으고 있어요':bundle?'저장할 준비가 됐어요':'다시 시도해 주세요'}</h2><div className="form center"><Errors error={error}/>{busy?<p role="status"><Spin/>　{progress}</p>:bundle?<><p>학생별로 인생네컷과 콘티 PDF를 담았어요.</p><button className="btn primary" onClick={()=>{saveFile(bundle,'WISH_FILM_'+user.code+'.zip');packZip(null);pop('')}}><Download size={20}/>ZIP 파일 저장하기</button></>:<button className="btn" onClick={()=>operate(zip)}>다시 시도</button>}</div></Modal>}
 {modal==='link'&&<Modal close={()=>pop('')}><h2>참여 링크</h2><input readOnly value={url} onFocus={e=>e.target.select()}/></Modal>}
 {modal==='view'&&view&&<Modal wide close={()=>pop('')}><Label>WISH FILM</Label><h2>{view.num}번 {view.name}</h2><p className="hint">{stamp(view.sentAt!)} 제출　{scope(view.visibility)}</p>{stage.some(r=>r.num===view.num)&&<button className="btn yellow small startHere" onClick={()=>pop('stage',view)}><Presentation size={18}/>이 학생부터 발표</button>}<div className="submitted"><Work user={user} r={view} view="view"/></div></Modal>}
 {modal==="card"&&<RoomCard user={{...user,count:total}} url={url} close={()=>pop("")} codes={()=>pop('roster')} mail={()=>pop('mail')}/>}
 {(modal==="roster"||modal==="mail")&&<Roster startMail={modal==='mail'} user={user} url={url} close={()=>pop("")} focus={view?.num}/>}
 {projecting&&<div className="stage" ref={slot} role="region" aria-label={modal==='join'?'수업 입장':'결과물 발표'}><div className="stageBar"><Mark/>{modal==='stage'&&curr?.visibility==='all'&&<span className="stageHint"><MousePointerClick size={19} aria-hidden="true"/><PresentationHint/></span>}<button className="simple" onClick={finishStage}><X size={21}/>{modal==='stage'&&curr?'발표 마치기':'닫기'}</button></div>
 {modal==='join'?<div className="joinDisplay center"><h2>{[user.className,title].filter(Boolean).join(" · ")}</h2>{bigQR(380)}<p>QR코드를 찍거나 수업 코드를 입력하세요.{total>0&&<><br/>그다음 나만의 학생 코드로 입장하세요.</>}</p><div className="code">{user.code}</div></div>:modal==='ended'?<div className="center"><h2>{title}</h2><p>발표가 끝났어요. 화면 공유를 종료한 뒤 제출함으로 돌아가세요.</p><button className="btn" onClick={()=>pop('')}>제출함으로 돌아가기</button></div>:curr?<div className="stageArt filmShow" key={curr.num+'-'+curr.sentAt}><Work user={user} r={curr} view="stage" zoom={zoom}/></div>:<div className="empty stageWaiting" role="status">
  {checking?<><Spin/><p>제출한 작품을 확인하고 있어요.</p></>:<>
   <Presentation size={48} aria-hidden="true"/>
   <h2>{error?'작품을 불러오지 못했어요':list.length?'발표할 수 있는 작품이 없어요':'첫 번째 필름을 기다리고 있어요'}</h2>
   <p>{error||(list.length?'이전에 교사만 볼 수 있도록 제출한 작품은 발표에서 제외돼요.':'학생이 ‘선생님께 제출하기’를 누른 뒤 아래 버튼을 눌러 주세요.')}</p>
   <button className="btn yellow" onClick={()=>void checkStage()}><RefreshCcw size={19}/>제출 확인하고 발표하기</button>
  </>}
 </div>}
 <div className="stageBottom">{modal==='stage'&&curr&&<><div className="row"><button className="btn small" disabled={!index} onClick={()=>next(index-1)}>이전</button><span>{index+1} / {stage.length}</span><button className="btn small" disabled={index===stage.length-1} onClick={()=>next(index+1)}>다음</button></div>{curr.visibility==='all'&&<div className="frames">{['전체','W','I','S','H'].map((t,i)=><button key={t} aria-pressed={zoom===i-1} title={i?cuts[i-1].ko+' 확대':'네 컷 전체 보기'} className={zoom===i-1?'on':''} onClick={()=>focus(i-1)}>{t}</button>)}</div>}</>}
 {windowed&&<span role="status" className="windowedHint">전체 화면 전환이 제한돼 현재 창에서 보여 드려요.</span>}
 {document.fullscreenEnabled&&<button className="simple" onClick={toggleScreen}><Maximize2 size={20}/>{full?'전체 화면 종료':'전체 화면'}</button>}</div></div>}
 {modal==='manage'&&<Modal close={()=>pop('')}><Label>TEACHER</Label><h2>수업 관리</h2><div className="form"><p>제출을 마감하면 학생은 자신의 작품을 저장할 수 있지만 새로 참여하거나 제출할 수 없어요.</p><button className="btn yellow" disabled={busy} onClick={()=>operate(async()=>{const r=await api('close',{closed:!closed},user.token);close(r.closed);pop('')})}>{closed?<Unlock size={21}/>:<Lock size={21}/>}{closed?'제출 다시 열기':'제출 마감하기'}</button><button className="textLink" onClick={()=>pop('delete')}><Trash2 size={17}/>수업과 자료 삭제</button><Errors error={error}/></div></Modal>}
 {(modal==='delete'||modal==='reset')&&<Modal close={()=>pop('')}><h2>{view?view.num+'번 '+view.name:'수업 삭제'}</h2><div className="form"><p>{view?'학생 본인을 확인한 뒤 새 비밀번호를 정해 주세요. 이전 기기에서 편집 중이라면 먼저 저장하고 나오세요.':'제출함과 학생의 작성 내용, 사진을 모두 삭제해요. 되돌릴 수 없으니 필요한 작품은 먼저 내려받으세요.'}</p><Field type="password" label={view?'새 개인 비밀번호':user.manager?'직접 정한 관리번호 뒷자리 입력':'삭제하려면 교사용 비밀번호 입력'} value={pass} change={pw} max={80}/><Errors error={error}/>{message?<p>{message}</p>:<button className="btn primary" disabled={busy} onClick={()=>operate(async()=>{await api(modal,{pass,num:view?.num},user.token,user.manager);if(view){tell('비밀번호를 변경했어요. 새 비밀번호로 다시 입장해 주세요.');pw('')}else leave()})}>{view?'비밀번호 변경':'수업 영구 삭제'}</button>}</div></Modal>}
 </main>
}
