"use client"
import React,{useEffect,useState} from 'react'
import {BookOpenText,HelpCircle,Play,Volume2,VolumeX,Presentation,LogIn} from 'lucide-react'
import {Modal,Mark,Field,Errors,Label,Spin,User} from './ui'
import {Guide} from './guide'
import {api} from './film'
import Student,{Personal} from './student'
import Teacher from './teacher'
import {Manager,TeacherGate} from './manager'
import {DisplayPrinter,StarPaper} from './print'

function StudentEntry({initial,close,start}:{initial:string,close:()=>void,start:(u:User)=>void}){
 const [issued,setIssued]=useState(false),[digits,setDigits]=useState(''),[seat,setSeat]=useState(0)
 const [code,setCode]=useState(initial),[num,setNum]=useState(''),[name,setName]=useState(''),[pass,setPass]=useState('')
 const [old,change]=useState(false),[error,fail]=useState(''),[busy,wait]=useState(false),[room,setRoom]=useState('')
 async function lookup(){wait(true);fail('')
 try{const r=await api('lookup',{code});setRoom([r.className,r.title].filter(Boolean).join(' · '));setIssued(!!r.issued);if(r.closed)change(true)}catch(e:any){fail(e.message)}finally{wait(false)}}
 useEffect(()=>{if(initial)void lookup()},[])
 const needCode=!room
 async function go(e:React.FormEvent){e.preventDefault();if(busy)return
 if(needCode){await lookup();return}
 if(issued&&room&&digits.length!==6){fail('학생 코드 6자리를 입력해 주세요.');return}
 wait(true);fail('')
 try{
  const op=issued?'join':(old?'login':'register')
  const r=await api(op,op==='join'?{code,studentCode:digits,name:seat?name:''}:{code,num,name,pass})
  if(r.needName){setSeat(r.num);setName('');return}
  start(r)
 }catch(e:any){fail(e.message)}finally{wait(false)}
 }
 return <Modal close={busy?undefined:close}><Label>STUDENT</Label>
 <h2>{room||'수업 참여하기'}</h2>
 {room&&<div className="roomMeta">수업 코드 {code}</div>}
 {room&&!issued&&<div className="tabs">{['처음 참여하기','이어서 하기'].map((t,i)=><button disabled={busy} key={t} className={old===(i===1)?'active':''} onClick={()=>{change(i===1);setPass('');fail('')}}>{t}</button>)}</div>}
 <form onSubmit={go} className="form">
 {needCode&&<p>선생님이 알려 준 수업 코드 6자리를 입력해 주세요.</p>}
 {needCode&&<Field label="수업 코드" type="num" placeholder="숫자 6자리" max={6} value={code} change={setCode} auto/>}
 {room&&issued&&(!seat?<><p className="joinHelp">선생님이 나눠 준 나만의 학생 코드를 입력해요. 처음 시작할 때와 이어서 할 때 같은 코드를 써요.</p>
 <label className="field">학생 코드<input className="seatEntry" autoFocus autoComplete="off" required inputMode="numeric" placeholder="00-0000" value={digits.length<=2?digits:digits.slice(0,2)+'-'+digits.slice(2)} onChange={e=>setDigits(e.target.value.replace(/\D/g,'').slice(0,6))}/></label>
 <p className="hint">앞 두 자리는 출석 번호예요. 7번이라면 07로 시작해요.<br/>숫자만 입력해도 돼요.</p></>:<>
 <div className="seatWelcome"><strong>{seat}번</strong> 처음 참여하는 번호예요.</div>
 <Field label="이름 또는 닉네임" max={16} value={name} change={setName} auto placeholder="선생님이 알아볼 수 있는 이름"/>
 <button type="button" className="textLink" onClick={()=>{setSeat(0);setDigits('');setName('');fail('')}}>학생 코드 다시 입력</button></>)}
 {room&&!issued&&<><Field label="출석 번호" placeholder="예시) 12" value={num} type="num" max={3} change={setNum}/>{!old&&<Field label="이름 또는 닉네임" placeholder="선생님이 알아볼 수 있는 이름" value={name} max={16} change={setName}/>}</>}
 {room&&!issued&&<><Field label={'개인 비밀번호'+(old?'':' 설정')} type="password" max={80} placeholder={old?'비밀번호 입력':'4자 이상'} value={pass} change={setPass}/>
 {!old&&<p className="hint">사진과 콘티는 수업방에 자동 저장돼요. 같은 번호와 비밀번호로 이어서 만들 수 있어요.</p>}</>}
 <Errors error={error}/>
 <button className="btn primary full" disabled={busy}>{busy?<Spin/>:needCode?'수업 확인하기':issued?seat?'참여하기':'학생 코드로 입장하기':old?'이어서 하기':'참여하기'}</button>
 {room&&<button className="textLink" type="button" onClick={()=>{setRoom('');setCode('');setPass('');setDigits('');setName('');setIssued(false);setSeat(0);fail('');change(false)}}>다른 수업 코드 입력</button>}
 </form></Modal>
}
let audio:AudioContext|undefined
export function chime(long=false){
 try{if(localStorage.getItem('wf-sound')!=='1')return
 if(!audio)audio=new AudioContext()
 const ctx=audio;ctx.resume().catch(()=>{})
 ;(long?[523,659,784,1047]:[745]).forEach((freq,i)=>{const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.115;osc.connect(g);g.connect(ctx.destination);osc.frequency.value=freq;g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.0001,t+(long?.38:.1));osc.start(t);osc.stop(t+.4)})}catch{}
}
export default function App(){
 const [mode,setMode]=useState('home'),[panel,open]=useState(''),[user,setUser]=useState<User|null>(null),[join,setJoin]=useState(''),[sound,toggle]=useState(false),[demo,setDemo]=useState(false)
 const [help,showHelp]=useState<'student'|'teacher'|null>(null)
 const teacherGuide=mode==='home'||mode==='manager'||mode==='teacher'
 const [access,setAccess]=useState<{manager:string,prefix:string}|null>(null)
 const [target,setTarget]=useState<{code:string,save:string}>()
 function closeEntry(){open('');setJoin('');history.replaceState({},'',location.pathname)}
 function unlock(a:{manager:string,prefix:string}){
  if(join)setTarget({code:join,save:new URLSearchParams(location.search).get('save')||''})
  setAccess(a);closeEntry();setUser(null);setMode('manager')
 }
 function lock(){if(access)void api('lockDesk',{},'',access.manager).catch(()=>{});setAccess(null);setTarget(undefined);setMode('home');closeEntry();setUser(null)}
 function start(u:User){setTarget(undefined);closeEntry();setUser(u);setMode(u.num===0?'teacher':'student')}
 function back(){
 window.scrollTo(0,0)
 if(demo){setMode('teacher');setDemo(false);return}
 if(user)api('logout',{},user.token).catch(()=>{})
 setUser(null);setMode(access?'manager':'home');open('');setJoin('');history.replaceState({},'',location.pathname)
 }
 useEffect(()=>{const c=new URLSearchParams(location.search).get('join');const teacherCode=new URLSearchParams(location.search).get('teacher');if(c){setJoin(c);open('student')}else if(teacherCode&&/^\d{6}$/.test(teacherCode)){setJoin(teacherCode);open('teacher')}
 toggle(localStorage.getItem('wf-sound')==='1')
 const beep=(e:Event)=>{if((e.target as Element)?.closest?.('button'))chime()}
 document.addEventListener('click',beep);return()=>document.removeEventListener('click',beep)},[])
 return <div className={'site '+(mode==='home'?'landing':'inside')}>
 <StarPaper/><header><Mark/><nav><button title={sound?'소리 끄기':'소리 켜기'} aria-label={sound?'소리 끄기':'소리 켜기'} className="sound" onClick={()=>{toggle(!sound);localStorage.setItem('wf-sound',sound?'0':'1')}}>{sound?<Volume2/>:<VolumeX/>}</button>
 {teacherGuide?<button className="guide manualEntry" aria-haspopup="dialog" onClick={()=>showHelp('teacher')}><BookOpenText/>교사용 매뉴얼</button>
 :<button className="guide" aria-haspopup="dialog" onClick={()=>showHelp('student')}><HelpCircle/>이용 방법</button>}
 {mode==='home'&&<button className="guide teacherEntry" onClick={()=>open('teacher')}><Presentation/>교사용 <span aria-hidden="true">ㅣ</span> 수업 관리</button>}
 </nav></header>
 {mode==='home'?<main className="hero">
 <div className="left">
 <div className="logotype"><span className="script">Coming True</span><div className="masthead">WISH FILM</div></div>
  <h1>1년 뒤, 내가 꿈꾸는 모습을 담은<br/><span>나만의 인생네컷 만들기</span></h1>
 <div className="homeActions">
 <button className="btn primary start" onClick={()=>setMode('personal')} aria-label="START 개인 체험"><Play fill="currentColor" size={26} strokeWidth={3}/> START</button>
 <div className="row">
 <button className="btn" onClick={()=>open('student')}><LogIn size={21}/>수업 참여하기</button>
 <button className="btn" aria-haspopup="dialog" onClick={()=>showHelp('student')}><HelpCircle size={21}/>이용 방법</button>
 </div>
 </div>
 </div>
 <DisplayPrinter lead="boy" frozen={!!panel||!!help}/>
 </main>:mode==='manager'&&access?<Manager access={access} exit={lock} start={start} target={target}/>:mode==='teacher'&&user?<Teacher user={user} leave={back} demo={()=>{setUser({...user,newRoom:false,openStage:false,openExport:false,openMail:false});setDemo(true);setMode('student')}}/>:mode==='personal'?<Personal leave={back} celebrate={()=>chime(true)}/>:user?<Student user={demo?null:user} demo={demo} leave={back} celebrate={()=>chime(true)}/>:null}
 {panel==='teacher'&&<TeacherGate close={closeEntry} finish={unlock} initial={join}/>}
 {panel==='student'&&<StudentEntry close={closeEntry} start={start} initial={join}/>}
 {help&&<Guide audience={help} close={()=>showHelp(null)} openManager={mode==='home'?()=>{showHelp(null);open('teacher')}:undefined}/>} 
 </div>
}
