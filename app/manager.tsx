"use client"
import React,{useEffect,useRef,useState} from 'react'
import {FolderOpen,LogOut,KeyRound,Plus,RefreshCcw,Eye,EyeOff,Copy,Check,Settings,Presentation} from 'lucide-react'
import {Errors,Label,Modal,Spin,Field,User} from './ui'
import {Lesson} from './lesson'
import {api} from './film'
import {Roster} from './roster'
import {RoomCard} from './invite'

const device='wf-teacher-prefix', former='wf-recent-class'
function cached(key:string){try{const item=localStorage.getItem(key)||'';return /^\d{6}$/.test(item)?item:''}catch{return ''}}
function remember(prefix:string){
 try{localStorage.removeItem(former);if(prefix)localStorage.setItem(device,prefix);else localStorage.removeItem(device)}catch{}
}
type Access={manager:string,prefix:string}
type Issue=Access&{created?:boolean}
type Room={code:string,className:string,title:string,school:string,closed:number,seats:number,joined:number,submitted:number,created:number}

function Digits({value,set,label,placeholder,max=6,auto=false,min=6,login=false}:{value:string,set:(v:string)=>void,label:string,placeholder:string,max?:number,min?:number,auto?:boolean,login?:boolean}){
 const [visible,see]=useState(false)
 return <label className="field handExample">{label}<span className="passEntry"><input type={visible?'text':'password'} inputMode="numeric" autoComplete={login?'current-password':'new-password'} placeholder={placeholder} required autoFocus={auto} minLength={min} value={value} onChange={e=>set(e.target.value.replace(/\D/g,'').slice(0,max))}/><button type="button" aria-label={visible?'번호 숨기기':'번호 보기'} onClick={()=>see(!visible)}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button></span></label>
}
export function TeacherGate({close,finish,initial}:{close:()=>void,finish:(a:Access)=>void,initial:string}){
 const [mode,go]=useState<'enter'|'first'|'restore'|'issued'>('enter')
 const [prefix,setPrefix]=useState(()=>cached(device))
 const [pin,write]=useState(''),[again,repeat]=useState(''),[oldCode,edit]=useState(initial)
 const [created,issued]=useState<Access|null>(null),[busy,wait]=useState(false),[error,fail]=useState(''),[copied,copy]=useState(false)
 const saved=!!prefix,setup=mode==='first',restore=mode==='restore'
 function reset(next:'enter'|'first'|'restore'){go(next);write('');repeat('');fail('')}
 async function submit(e:React.FormEvent){
  e.preventDefault();if(busy)return
  if(setup&&pin!==again){fail('두 번호가 달라요. 같은 숫자 6자리를 입력해 주세요.');return}
  wait(true);fail('')
  try{
   const upgrade=restore
   const r:Issue=setup?await api('newDesk',{pin}):upgrade?await api('upgradeDesk',{pin,code:oldCode}):await api('deskLogin',{prefix:prefix||pin.slice(0,6),pin:prefix?pin:pin.slice(6)})
   remember(r.prefix)
   if(r.created){issued(r);go('issued');repeat('')}else finish(r)
  }catch(e:any){fail(e.message)}finally{wait(false)}
 }
 if(created)return <Modal close={()=>finish(created)}><Label>TEACHER</Label><h2>관리번호가 생겼어요!</h2>
  <div className="form gate"><p>다른 기기에서는 발급된 앞번호와 직접 정한 뒷번호를 이어서 입력하세요.</p>
  <div className="issuedNumber"><div><small>발급된 앞번호</small><b>{created.prefix}</b></div><div><small>직접 정한 뒷번호</small><b>{'•'.repeat(pin.length)}</b></div></div>
  <button className="simple numberCopy" onClick={async()=>{try{await navigator.clipboard.writeText(created.prefix+pin);copy(true)}catch{fail('앞번호와 직접 정한 뒷번호를 따로 기록해 주세요.')}}}>{copied?<Check size={17}/>:<Copy size={17}/>}{copied?'전체 관리번호를 복사했어요':'전체 관리번호 복사'}</button>
  <aside className="notice"><span>🔒</span><p>관리번호는 학생에게 공유하지 마세요.<br/>이 브라우저에는 앞번호만 기억해요.</p></aside><Errors error={error}/>
  <button className="btn primary" onClick={()=>finish(created)}>내 수업으로 이동</button></div></Modal>
 return <Modal close={busy?undefined:close}><Label>TEACHER</Label><h2>{setup?'관리번호 만들기':restore?'다른 번호로 수업 가져오기':'교사용 수업 관리'}</h2>
 <form className="form gate" onSubmit={submit}>
 {setup?<><p>앞번호 6자리는 자동으로 발급돼요.<br/>이 기기에서 사용할 뒷번호 6자리를 정해 주세요.</p>
 <Digits auto label="관리번호 뒷자리" value={pin} set={write} placeholder="숫자 6자리"/>
 <Digits label="뒷자리 확인" value={again} set={repeat} placeholder="한 번 더 입력해 주세요"/>
 <aside className="notice"><span>🔒</span><p>뒷번호는 다시 찾을 수 없어요. 따로 기록해 주세요.</p></aside></>:restore?<><p>수업 코드 하나와 그 수업의 관리번호를 입력하세요. 같은 관리번호로 만든 반이 모두 표시돼요.</p>
 <Field label="가져올 수업 코드" type="num" placeholder="숫자 6자리" max={6} value={oldCode} change={edit}/>
 <Digits label="해당 수업의 전체 관리번호" min={12} max={12} value={pin} set={write} placeholder="앞번호와 뒷번호 12자리" login/>
 </>:<><p>{saved?'이 브라우저에서는 직접 정한 번호만 입력하세요.':'관리번호로 내 수업과 학생 코드를 한곳에서 관리해요.'}</p>
 <Digits login auto label={saved?'교사용 관리번호':'전체 관리번호'} placeholder={saved?'직접 정한 뒷번호':'앞번호와 뒷번호를 이어서 입력해 주세요'} min={saved?6:12} max={saved?6:12} value={pin} set={write}/>
 </>}
 <Errors error={error}/>
 <button disabled={busy} className="btn primary full">{busy?<Spin/>:setup?'관리번호 발급받기':restore?'다른 번호로 수업 가져오기':'관리자 페이지 입장'}</button>
 {mode==='enter'?<>
 {saved&&<button disabled={busy} type="button" className="textLink" onClick={()=>{setPrefix('');reset('enter')}}>다른 관리번호로 입장</button>}
 <div className="gateLinks">
 <small className="firstVisit">처음이라면?</small>
 <button type="button" disabled={busy} className="btn yellow full" onClick={()=>reset('first')}>관리번호 만들기</button>
 {!saved&&<button type="button" className="textLink" disabled={busy} onClick={()=>reset('restore')}>다른 번호로 수업 가져오기</button>}</div>
 </>:<button disabled={busy} className="textLink" type="button" onClick={()=>reset('enter')}>관리번호 입력으로 돌아가기</button>}
 </form></Modal>
}
function CreateRoom({manager,finish,close,schoolName}:{manager:string,finish:(user:User)=>void,close:()=>void,schoolName:string}){
 const [school,setSchool]=useState(schoolName),[className,setClass]=useState(''),[title,setTitle]=useState(''),[count,setCount]=useState('')
 const [error,fail]=useState(''),[busy,wait]=useState(false)
 async function send(e:React.FormEvent){
  e.preventDefault();if(busy)return
  if(!Number(count)||Number(count)>99){fail('학생 수를 1~99명으로 입력해 주세요.');return}
  wait(true);fail('')
  try{finish({...await api('create',{title,school,className,count},'',manager),newRoom:true})}catch(e:any){fail(e.message)}finally{wait(false)}
 }
 return <Modal close={busy?undefined:close}><Label>NEW CLASS</Label><h2>수업 만들기</h2>
 <form onSubmit={send} className="form makeRoom">
 <aside className="notice"><span aria-hidden="true">📢</span><p>학급별로 수업을 열면 수업 코드와 학생 코드가 함께 발급돼요.</p></aside>
 <Field label="학교명" placeholder="예시) 위시중학교" max={48} value={school} change={setSchool} auto={!schoolName}/>
 <div className="classFields"><Field label="학급명" placeholder="예시) 2학년 3반" max={32} value={className} change={setClass} auto={!!schoolName}/><Field label="학생 수" type="num" max={2} placeholder="예시) 28" value={count} change={setCount}/></div>
 <p className="countTip">{Number(count)?'1번부터 '+Number(count)+'번까지 학생 코드가 발급돼요.':'빈 번호가 있다면 마지막 출석 번호를 입력해 주세요.'}</p>
 <Field label="수업명(과목명)" placeholder="예시) 진로와직업" value={title} change={setTitle}/>
 <Errors error={error}/><button className="btn primary full" disabled={busy}>{busy?<Spin/>:'수업 만들고 코드 발급하기'}</button>
 </form></Modal>
}
export function Manager({access,start,exit,target}:{access:Access,start:(u:User)=>void,exit:()=>void,target?:{code:string,save:string}}){
 const {manager,prefix}=access
 const [rows,set]=useState<Room[]>([]),[error,fail]=useState(''),[busy,wait]=useState(true)
 const [modal,show]=useState(''),[user,pick]=useState<User|null>(null)
 const landing=useRef(target)
 async function update(){
  wait(true);fail('')
  try{
   const {rooms}=await api('myRooms',{},'',manager);set(rooms)
   if(landing.current){
    const {code,save}=landing.current;landing.current=undefined
    if(rooms.some((r:Room)=>r.code===code))await enter(code,save==='mail'?'mail':save==='sheet'?'card':'room')
    else fail('이 관리번호에 연결된 수업만 볼 수 있어요.')
   }
  }catch(e:any){fail(e.message)}finally{wait(false)}
 }
 useEffect(()=>{void update()},[manager])
 async function enter(code:string,action:string){
  wait(true);fail('')
  try{const u=await api('switchRoom',{code},'',manager);if(action==='room'||action==='stage'){start({...u,openStage:action==='stage'});return}
   pick(u);show(action)
  }catch(e:any){fail(e.message)}finally{wait(false)}
 }
 function dismiss(){if(user)void api('logout',{},user.token).catch(()=>{});pick(null);show('');void update()}
 const url=user?location.origin+'/?join='+user.code:''
 return <main className="workspace teach">
 <div className="toolbar managerBar"><button className="simple" onClick={update} disabled={busy}><RefreshCcw size={16}/>새로고침</button><div className="middle">교사용 수업 관리 페이지</div><button className="simple" onClick={()=>show('settings')}><Settings size={17}/>관리 설정</button></div>
 <section className="page myDesk">
 <div className="deskHead"><div><Label>MY CLASSES</Label><h2>내 수업 <small>{rows.length}</small></h2></div><div><Lesson/><button className="btn small primary" onClick={()=>show('new')}><Plus size={19}/>수업 만들기</button></div></div>
 <Errors error={error}/>
 {busy&&!rows.length?<div className="loading"><Spin/></div>:!rows.length&&!error?<div className="deskEmpty"><img src="/favicon.svg" alt=""/><h3>첫 수업을 만들어 보세요!</h3><p>학급별로 수업을 만들면 여기에 수업 코드와 제출 현황이 표시돼요.</p></div>:null}
 <div className="classGrid">{rows.map(r=><article className="deskCard" key={r.code}>
 <div className="deskStrip"><span className={'caption c'+(r.closed?2:3)}>{r.closed?'제출 마감':'진행 중'}</span><span>{r.school}</span></div>
 <strong>{r.className||r.title}</strong>{r.className&&<span>{r.title}</span>}
 <div className="numberBand">수업 코드 <b>{r.code}</b></div>
 <div className="deskLine"><span>참여 {r.joined}{r.seats?' / '+r.seats:''}명</span><span>제출 {r.submitted}명</span></div>
 <div className="roomButtons">{r.seats>0&&<button className="btn small" disabled={busy} onClick={()=>enter(r.code,'roster')}><KeyRound size={16}/>학생 코드 관리</button>}
 <button className="btn small primary" disabled={busy} onClick={()=>enter(r.code,'room')}><FolderOpen size={17}/>수업 관리</button></div>
 <button className="btn small yellow classPresent" disabled={busy} onClick={()=>enter(r.code,'stage')}><Presentation size={18}/>결과물 발표</button>
 </article>)}</div>
 <div className="deskHelp"><p>‘수업 관리’에서 제출물을 확인하고, ‘결과물 발표’에서 출석 번호순으로 발표해요.</p><button className="btn small yellow deskExit" onClick={exit}><LogOut size={18}/>나가기</button></div>
 </section>
 {modal==='new'&&<CreateRoom manager={manager} schoolName={rows[0]?.school||''} close={()=>show('')} finish={u=>{pick(u);show('card');void update()}}/>}
 {modal==='card'&&user&&<RoomCard user={user} url={url} close={dismiss} codes={()=>show('roster')} mail={()=>show('mail')}/>}
 {(modal==='roster'||modal==='mail')&&user&&<Roster user={user} url={url} close={dismiss} startMail={modal==='mail'}/>}
 {modal==='settings'&&<Modal close={()=>show('')}><Label>TEACHER</Label><h2>관리 설정</h2><div className="form">
 <div className="issuedNumber"><div><small>관리번호 앞자리</small><b>{prefix}</b></div><div><small>뒷자리</small><span>직접 정한 번호</span></div></div>
 <p>다른 기기에서 입장할 때는 두 번호를 이어서 입력하세요.</p>
 <button className="textLink" onClick={()=>{remember('');exit()}}>이 기기에서 앞번호 지우고 나가기</button></div></Modal>}
 </main>
}
