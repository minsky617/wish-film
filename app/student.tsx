"use client"
import React,{useState,useEffect,useRef} from 'react'
import {House,CloudCheck,Check,Plus,Camera,ImagePlus,RefreshCcw,Trash2,Printer,Send,BookOpen,Save,PenLine,Undo2,ArrowLeft,Lightbulb,CloudUpload,ZoomIn,Paintbrush,Presentation,ScanLine} from 'lucide-react'
import {api,Art,Images,Pic,photoScale,photo,load,paint,blank,resumeArt,colors,cuts,stickers,frames,layout,images,clearImages} from './film'
import {Label,Errors,Spin,User,Modal,Field,CutBadge,Downloads,Notes,stamp} from './ui'

import {StickerBoard} from './stickerBoard'
import {PrintFilm,SampleGallery} from './print'
import {Prep,Answers,ShootGuide} from './workbook'
import {RevealFilm,FilmShow} from './reveal'
import {LocalDraft,readLocal,writeLocal} from './drafts'

function Mini({n}:{n:number}){
 const {w,h,slots,cw,ch}=layout(n)
 return <svg className="mini" width={w} height={h} viewBox={'0 0 '+w+' '+h} aria-hidden="true"><rect width={w} height={h} fill="#fffcf5"/>{slots.map(([x,y],i)=><g key={i}><rect x={x} y={y} width={cw} height={ch} fill={['#bbdef7','#ffedab','#dfd3f7','#bdecd8'][i]} stroke="#211d1d" strokeWidth="3"/><text x={x+cw/2} y={y+ch/2} dominantBaseline="central" textAnchor="middle" fill="#251f1b" style={{fontFamily:'Lilita One',fontSize:Math.min(ch,cw)*.48}}>{'WISH'[i]}</text></g>)}<text x={w/2} y={h-(h-slots[3][1]-ch)/2} textAnchor="middle" dominantBaseline="central" fontFamily="Lilita One" fontSize={Math.min(w,h)*.06}>WISH FILM</text></svg>
}
function Crop({f,img,pic,change}:{f:number,img:string,pic:Pic,change?:(v:Pic)=>void}){
 const canvas=useRef<HTMLCanvasElement>(null),drag=useRef<any>(null),photoRef=useRef<HTMLImageElement|null>(null)
 const {cw,ch}=layout(f)
 useEffect(()=>{let valid=true;load(img).then(i=>{if(canvas.current&&valid){const c=canvas.current;photoRef.current=i;paint(c.getContext('2d')!,i,pic,0,0,c.width,c.height)}});return()=>{valid=false}},[img,pic,f])
 return <canvas ref={canvas} width={cw} height={ch} style={{aspectRatio:cw+'/'+ch,touchAction:change?'none':'auto',cursor:change?'grab':'pointer'}} onPointerDown={e=>{if(!change)return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,pic}}} onPointerMove={e=>{
 const v=drag.current,i=photoRef.current;if(!change||!v||!i)return
 const {width:w,height:h}=e.currentTarget.getBoundingClientRect();const sc=photoScale(pic,w,h,i)
 const clamp=(n:number)=>Math.min(1,Math.max(-1,n))
 change({...pic,x:i.width*sc-w>1?clamp(v.pic.x+2*(e.clientX-v.x)/(i.width*sc-w)):0,y:i.height*sc-h>1?clamp(v.pic.y+2*(e.clientY-v.y)/(i.height*sc-h)):0})
 }} onLostPointerCapture={()=>drag.current=null} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}/>
}
function CropControls({f,src,pic,update}:{f:number,src:string,pic:Pic,update:(p:Pic)=>void}){
 return <>
 <div className="crop"><Crop f={f} img={src} pic={pic} change={update}/></div>
 <div className="range"><ZoomIn size={21}/><input aria-label="사진 크기" type="range" min={1} max={4} step={.01} value={pic.z} onChange={e=>update({...pic,z:Number(e.target.value)})}/><button aria-label="원래 크기로" onClick={()=>update({...pic,x:0,y:0,z:1})}><RefreshCcw size={18}/></button></div>
 <p className="hint center">사진을 끌어서 위치를 맞춰 보세요.</p></>
}
function AdjustPhotos({d,m,apply,close}:{d:Art,m:Images,apply:(pics:Art['pics'])=>void,close:()=>void}){
 const [pics,set]=useState(d.pics),[index,select]=useState(()=>d.pics.findIndex(Boolean))
 const pic=pics[index]
 return <Modal close={close} labelledBy="adjustTitle"><Label>{frames[d.frame].name} 프레임</Label><h2 id="adjustTitle">사진 위치 조정</h2>
 <div className="stack adjustShots"><div className="shotTabs">{cuts.map((c,i)=><button type="button" key={i} className={'c'+i} disabled={!pics[i]} aria-label={c.ko+' 조정'} aria-pressed={index===i} onClick={()=>select(i)}>{c.tag[0]}</button>)}</div>
 <strong aria-live="polite">{cuts[index].ko}</strong>
 {pic&&<CropControls key={index} f={d.frame} pic={pic} src={m[pic.key]} update={p=>set(current=>current.map((v,i)=>i===index?p:v))}/>}
 <div className="row"><button className="btn small" onClick={close}>취소</button><button className="btn small primary" onClick={()=>apply(pics)}><Check size={18}/>조정 완료</button></div></div></Modal>
}
function FrameSwitch({frame,select,adjust}:{frame:number,select:(n:number)=>void,adjust?:()=>void}){
 return <div className="frameSwitch">
 <div className="switchHead"><h3>프레임 변경</h3><button disabled={!adjust} onClick={adjust} type="button"><ScanLine size={17}/>사진 위치 조정</button></div>
 <div className="frameChoices" role="group" aria-label="프레임 변경">{frames.map((f,i)=>
 <button key={i} type="button" aria-label={f.name+' 프레임'} aria-pressed={i===frame} onClick={()=>select(i)}>
 <span className={'shapeIcon shape'+i} aria-hidden="true">{cuts.map(c=><i key={c.tag}/>)}</span>{f.name}
 </button>)}</div>
 </div>
}
function Picture({d,m,i,user,cancel,apply,remove,edit}:{d:Art,m:Images,i:number,user:User|null,cancel:()=>void,apply:(p:Pic,url:string)=>void,remove:()=>void,edit:()=>void}){
 const [pic,update]=useState<Pic>(d.pics[i]||{key:'',z:1,x:0,y:0})
 const [src,set]=useState(m[pic.key]||''),[busy,wait]=useState(false),[error,fail]=useState('')
 const camera=useRef<HTMLInputElement>(null),gallery=useRef<HTMLInputElement>(null)
 const [taking,take]=useState(false),video=useRef<HTMLVideoElement>(null)
 const cams=useRef<MediaStream|null>(null)
 function stop(){cams.current?.getTracks().forEach(t=>t.stop());cams.current=null;take(false)}
 useEffect(()=>()=>{cams.current?.getTracks().forEach(t=>t.stop())},[])
 async function shoot(){fail('')
 try{if(!navigator.mediaDevices?.getUserMedia){camera.current?.click();return}
 const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false})
 if(!camera.current){stream.getTracks().forEach(t=>t.stop());return}
 cams.current=stream;take(true);requestAnimationFrame(()=>{if(video.current)video.current.srcObject=stream})
 }catch{fail('카메라 권한을 확인하거나 저장된 사진을 올려 주세요.')}}
 function capture(){
 const v=video.current!;if(!v.videoWidth)return
 const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d')!.drawImage(v,0,0)
 c.toBlob(b=>{if(b)void pick(new File([b],'shot.jpg',{type:'image/jpeg'}))},'image/jpeg',.95);stop()
 }
 async function pick(file?:File){
 if(!file)return;fail('');wait(true)
 try{set(await photo(file));update({key:'',z:1,x:0,y:0})}catch(e:any){fail(e.message)}finally{wait(false)}}
 async function save(){
 if(!src||busy)return
 wait(true);fail('')
 try{const key=pic.key||(user?(await api('upload',{jpg:src},user.token)).key:crypto.randomUUID());apply({...pic,key},src)}
 catch(e:any){fail(e.message)}finally{wait(false)}}
 return <Modal close={busy?undefined:cancel}><Label>CUT 0{i+1}　{cuts[i].tag}</Label><h2>{cuts[i].ko}</h2>
 <div className="prompt"><span>{d.a[i].at(-1)}</span><button onClick={edit} disabled={busy||taking} aria-label="콘티 수정"><PenLine size={18}/></button></div>
 <input ref={gallery} type="file" accept="image/*" hidden onChange={e=>{pick(e.target.files?.[0]);e.target.value=''}}/>
 <input ref={camera} type="file" accept="image/*" capture="user" hidden onChange={e=>{pick(e.target.files?.[0]);e.target.value=''}}/>
 {taking?<div className="stack"><video ref={video} autoPlay playsInline muted style={{width:'100%',maxHeight:'40vh'}}/><button className="btn primary" onClick={capture}>찰칵! 촬영하기</button><button className="textLink" onClick={stop}>취소</button></div>:<div className="stack">
 {src&&<CropControls f={d.frame} src={src} pic={pic} update={update}/>}
 <div className="row"><button className="btn small" disabled={busy} onClick={shoot}><Camera size={19}/> 사진 촬영</button><button className="btn small" disabled={busy} onClick={()=>gallery.current?.click()}><ImagePlus size={19}/>{src?'사진 교체':'사진 업로드'}</button></div>
 {src&&<button className="btn primary" disabled={busy} onClick={save}>{busy?<Spin/>:<Check size={20}/>}이 사진으로 결정</button>}
 {d.pics[i]&&<button className="textLink" disabled={busy} onClick={remove}><Trash2 size={17}/>사진 삭제</button>}
 </div>}<Errors error={error}/></Modal>
}
type Events={leave:()=>void,celebrate:()=>void}

export function Personal(props:Events){
 const [draft,loadDraft]=useState<LocalDraft|null>(null),[stage,stageTo]=useState('loading'),[message,tell]=useState('')
 useEffect(()=>{let active=true
 readLocal().then(local=>{if(active){loadDraft(local);stageTo(local?'resume':'edit')}}).catch(()=>{if(active)stageTo('blocked')})
 return()=>{active=false}
 },[])
 async function restart(){
  if(!draft)return
  stageTo('loading')
  try{await writeLocal(draft.version,null);loadDraft(null);stageTo('edit')}
  catch(e:any){tell(e.message);stageTo('resume')}
 }
 if(stage==='edit'||stage==='blocked')return <Student key={draft?.version||'blank'} user={null} demo={false} local={draft} unavailable={stage==='blocked'} {...props}/>
 if(!draft||stage==='loading')return <main className="workspace center"><Spin/></main>
 const step=['','','프레임 고르기','콘티 짜기','성취의 순간','몰입의 순간','성장의 순간','행복의 순간','사진 넣기','필름 꾸미기','인화하기','완성한 필름'][draft.doc.step]
 return <main className="workspace resumePage"><div>
 <Label>WISH FILM</Label><h2>{stage==='resume'?'이어서 만들까요?':'새로 시작할까요?'}</h2>
 {stage==='resume'?<><p>이 브라우저에 저장한 개인 체험이 있어요.</p><p className="hint">{stamp(draft.when)} · {step}</p>
 <div className="navButtons"><button className="btn" onClick={()=>stageTo('reset')}>새로 만들기</button><button className="btn primary" onClick={()=>stageTo('edit')}>이어서 하기</button></div>
 <button className="textLink" onClick={props.leave}>첫 화면으로</button></>:<>
 <p>이 기기에 저장된 콘티와 사진이 지워져요.</p>
 <div className="navButtons"><button className="btn" onClick={()=>stageTo('resume')}>취소</button><button className="btn yellow" onClick={restart}>지우고 새로 만들기</button></div></>}
 <Errors error={message}/></div></main>
}

export default function Student({user,demo,leave,celebrate,local,unavailable=false}:Events&{user:User|null,demo:boolean,local?:LocalDraft|null,unavailable?:boolean}){
 const personal=!user&&!demo,canSave=!demo&&!unavailable
 const localVersion=useRef(local?.version||'')
 const [d,setD]=useState<Art>(()=>user?.draft?resumeArt(user.draft):local?resumeArt(local.doc):blank(user?.name||'')),[m,setM]=useState<Images>(local?.images||{}),[error,fail]=useState(''),[modal,show]=useState(''),[example,ex]=useState(false),[chosen,select]=useState(-1),[pending,wait]=useState<false|'save'|'submit'|'discard'>(false),[retry,retryLoad]=useState(0)
 const busy=!!pending
 const [loaded,ready]=useState(!user?.draft?.pics.some(Boolean)),[sent,sentAt]=useState(user?.sentAt||0),[status,saved]=useState('저장 완료'),[editReturn,ret]=useState(0),[tool,choose]=useState<number|null>(null)
 const [activeSticker,focusSticker]=useState<number|null>(null)
 const rev=useRef(user?.revision||0),serial=useRef<Promise<any>>(Promise.resolve()),persisted=useRef(d),latest=useRef(d),maps=useRef(m)
 maps.current=m;latest.current=d
 const who=user?user.num+'_'+user.name:d.label.trim()
 const patch=(v:Partial<Art>)=>{setD(prev=>({...prev,...v}));if(canSave)saved('저장 중…')}
 const step=d.step,ci=step-4,cut=cuts[ci],filled=d.pics.filter(Boolean).length,complete=filled===4
 useEffect(()=>{let alive=true
 if(user?.draft&&!loaded)images(user.draft,user.token,user.num).then(data=>{if(alive){setM(data);ready(true);fail('')}else clearImages(data)}).catch(e=>fail(e.message))
 return()=>{alive=false}},[retry])
 useEffect(()=>()=>clearImages(maps.current),[])
 function sync(doc:Art,submit=false){
 if(!canSave)return Promise.resolve()
 const snapshot=maps.current
 serial.current=serial.current.catch(()=>{}).then(async()=>{
 if(!submit&&persisted.current===doc){if(latest.current===doc)saved('저장 완료');return}
 if(user){
  const r=await api(submit?'submit':'save',{doc,revision:rev.current},user.token)
  rev.current=r.revision
  if(submit)sentAt(r.sentAt)
 }else{
  localVersion.current=await writeLocal(localVersion.current,doc,snapshot)
 }
 persisted.current=doc
 if(latest.current===doc)saved('저장 완료')
 }).catch(e=>{saved('저장 실패');throw e})
 return serial.current
 }
 useEffect(()=>{if(!canSave||persisted.current===d||!loaded||busy)return
 const t=setTimeout(()=>{sync(d).catch(e=>fail(e.message))},personal?170:420)
 return()=>clearTimeout(t)},[d,loaded,busy])
 useEffect(()=>{
 const flush=()=>{if(document.hidden&&loaded&&canSave&&!busy&&latest.current!==persisted.current)sync(latest.current).catch(e=>fail(e.message))}
 const protect=(e:BeforeUnloadEvent)=>{if(canSave?latest.current!==persisted.current:latest.current.step>2){e.preventDefault();e.returnValue=''}}
 document.addEventListener('visibilitychange',flush)
 window.addEventListener('beforeunload',protect)
 return()=>{document.removeEventListener('visibilitychange',flush);window.removeEventListener('beforeunload',protect)}
 },[canSave,loaded,busy])
 async function discard(){
 if(busy)return
 wait('discard');fail('')
 try{await serial.current.catch(()=>{});if(localVersion.current)await writeLocal(localVersion.current,null);leave()}
 catch(e:any){fail(e.message);wait(false)}
 }
 useEffect(()=>{window.scrollTo(0,0);ex(false);choose(null);focusSticker(null)
 },[step])
 function go(step:number){fail('');patch({step});show('');select(-1)}
 function edit(i:number){ret(step);go(4+i)}
 async function commit(submit:boolean){if(busy)return
 wait(submit?'submit':'save');fail('')
 try{await sync(d,submit);if(submit)show('done');else leave()}
 catch(e:any){fail(e.message)}finally{wait(false)}}
 function prepareSubmit(){
 if(d.a[2].some(v=>!v.trim())){edit(2);fail('SKILL 질문이 바뀌었어요. 실천할 일 세 가지를 완성해 주세요.');return}
 if(d.a[3].some(v=>!v.trim())){edit(3);fail('HEART에서 말과 행동을 나눠 적어 주세요. 이전 답변은 행동 칸에 남겨 두었어요.');return}
 if(complete&&!busy)void commit(true)
 }
 const finished=step===11&&canSave
 const common=<div className="toolbar">
 {finished?<span className="finishStatus" role="status">{personal?<Save size={17}/>:<CloudCheck size={18}/>}{personal&&status==='저장 완료'?'기기에 저장됨':status}</span>:<button className="simple" onClick={()=>show('leave')}><House size={18}/>{demo?'체험 종료':canSave?'저장하고 나가기':'처음으로'}</button>}
 <div className="middle">{demo?'교사 체험':user?[user.className,user.title].filter(Boolean).join(' · '):'개인 체험'}</div>
 {step===11?<button className="showFilmBtn" disabled={busy} onClick={()=>show('present')}><Presentation size={19}/><span>발표 모드</span></button>:canSave?<button aria-live="polite" onClick={()=>{fail('');sync(d).catch(e=>fail(e.message))}} className="simple">{personal?<Save size={17}/>:status==='저장 완료'?<CloudCheck size={19}/>:<CloudUpload size={19}/>}{status==='저장 실패'?'다시 저장':personal&&status==='저장 완료'?(localVersion.current?'기기에 저장됨':'자동 저장 켜짐'):status}</button>:<span className="stepCount">{demo?'STEP '+(step-1):'임시 저장 불가'}</span>}
 </div>
 const next=(t:string,n:number,prev?:number,disabled=false)=><div className="navButtons">{prev&&<button className="btn" onClick={()=>go(prev)}>이전</button>}<button disabled={disabled} className="btn primary" onClick={()=>go(n)}>{t}</button></div>

 if(!loaded)return <main className="workspace center stack"><h2>사진 불러오는 중</h2><Errors error={error}/>{error?<><button className="btn" onClick={()=>retryLoad(retry+1)}>다시 불러오기</button><button onClick={leave}>나가기</button></>:<Spin/>}</main>
 if(step===10)return <main className="workspace justPrint"><PrintFilm d={d} m={m} finish={()=>{patch({step:11});celebrate()}}/></main>
 return <main className={cut?'workspace storyboard':'workspace'}>{common}<Errors error={error}/>{unavailable&&<Errors error="이 브라우저에서는 임시 저장이 어려워요. 활동을 마치면 필름과 콘티를 내려받으세요."/>}
 {step===2&&<section className="page center"><Label>PICK</Label><h2>프레임 고르기</h2><p className="sub">1년 뒤, 내가 꿈꾸는 네 순간을 담을 프레임을 골라 보세요.</p>
 <div className="options">{frames.map((f,n)=><button className={'option panel '+(d.frame===n?'selected':'')} key={n} onClick={()=>patch({frame:n})} aria-pressed={d.frame===n}><div className="drawing"><Mini n={n}/></div><h3>{f.name} 프레임</h3><span>{f.hint}{n===0?' 9:16':n===1?' 16:9':''}</span>{d.frame===n&&<i><Check size={21} strokeWidth={3}/></i>}</button>)}</div>
 {personal&&canSave&&<aside className="notice storageNotice"><span aria-hidden="true">🔔</span><p>작업은 이 브라우저에 자동 저장돼요. <wbr/>공용 기기에서는 활동 후 작업을 지워 주세요.</p></aside>}{next('NEXT',3)}</section>}
 {step===3&&<section className="page center imaginePage"><Label>IMAGINE</Label><h2>네 컷의 콘티 짜기</h2><div className="dialogue"><p className="speech">처음엔 무슨 포즈 하지?</p><p className="speech">마지막은 다 같이 하트 할까?</p></div><p>사진을 찍기 전에 네 칸을 어떻게 채울지 미리 고민하곤 하죠.<br/>1년 뒤의 나를 담을 네 컷은 어떨까요?</p>
 <p className="planLead">바라는 모습, 실천할 행동, 사진으로 남기고 싶은 순간을 떠올리며<br/>나만의 촬영 계획인 ‘콘티’를 만들어 봐요.</p>
 <div className="sequence">{cuts.map((c,i)=><div className={'panel c'+i} key={i}><b>{c.tag[0]}</b><h3>{c.ko}</h3><span>{c.title}</span></div>)}</div>
 {next('콘티 작성하기',4,2)}</section>}
 {cut&&<section className="page qpage" key={ci}>
 <div className="cutSteps" aria-label="콘티 순서">{cuts.map((v,i)=><button key={i} disabled={i>ci&&d.a.slice(0,i).some(a=>a.some(s=>!s.trim()))} onClick={()=>go(i+4)} aria-current={i===ci?'step':undefined} className={i===ci?'here':''}><em>0{i+1}</em>{v.tag}{i!==ci&&d.a[i].every(s=>s.trim())&&<Check size={15}/>}</button>)}</div>
 <form className="panel questions" onSubmit={e=>{e.preventDefault();if(!d.a[ci].every(x=>x.trim())){fail('빈칸에 나의 생각을 적어 주세요.');return}if(editReturn){go(editReturn);ret(0)}else if(ci===3){go(8);if(!d.pics.some(Boolean))show('prep')}else go(step+1)}}>
 <div className="folioTitle"><div><div className="folioNumber">WISH FILM　 /　 CUT 0{ci+1}</div><h2>{cut.ko}</h2><p className="cutIntro">{cut.hint}</p></div>
 <div className="photoSlip" aria-hidden="true">{cuts.map((c,i)=><img key={c.tag} className={i===ci?'selected':''} src={'/cuts/robot-'+(i+1)+'.webp'} alt=""/>)}</div></div>
 {cut.q.map((q,qi)=><div className="qbox" key={q}><div className="qHead"><span className={'caption c'+ci}>{['TO BE','TO DO','TO HAVE'][qi]}</span><h3>{q}</h3></div>
 <Answers ci={ci} qi={qi} d={d} example={example} onChange={(n,value)=>patch({a:d.a.map((r,i)=>i===ci?r.map((v,j)=>j===n?value:v):r)})}/></div>)}
 <div className="bottom"><button type="button" className="simple" onClick={()=>ex(!example)}><Lightbulb size={18}/>{example?'예시 접기':'예시 보기'}</button><div className="row"><button className="btn small" type="button" onClick={()=>go(step-1)}>이전</button><button type="submit" className="btn primary small">{editReturn?'수정 완료':ci===3?'콘티 완성하기':'NEXT'}</button></div></div>
 </form></section>}
 {step===8&&<section className="page split shooting"><div className="stack"><div><Label>SHOOT</Label><h2>내 인생네컷 찍기</h2></div>
 <ShootGuide frame={d.frame} guide={()=>show('methods')} examples={()=>show('samples')}/>
 <FrameSwitch frame={d.frame} adjust={filled?()=>show('adjust'):undefined} select={frame=>{if(frame!==d.frame)patch({frame})}}/>
 <div className="shootActions">
 <button className="btn small" onClick={()=>go(7)}><ArrowLeft size={19}/>이전으로 돌아가기</button>
 <button className="btn small" onClick={()=>show('review')}><BookOpen size={19}/>나의 콘티 보기</button>
 </div></div>
 <div className="boardWithTip">{!d.pics.some(Boolean)&&<div className="uploadTip handwriting"><span aria-hidden="true">↘</span> 빈칸을 클릭해 사진을 추가해 보세요!</div>}<div className={'photoBoard f'+d.frame} style={{gridTemplateColumns:'repeat('+frames[d.frame].cols+',minmax(0,1fr))'}}>{cuts.map((c,i)=><button className={'slot c'+i} style={{aspectRatio:layout(d.frame).cw+'/'+layout(d.frame).ch}} key={i} onClick={()=>select(i)} aria-label={c.tag+' 사진 '+(d.pics[i]?'편집':'추가')}>{d.pics[i]?<Crop key={d.pics[i]!.key} f={d.frame} img={m[d.pics[i]!.key]} pic={d.pics[i]!}/>:<><Plus/><b>{c.tag}</b><span>{c.ko}</span></>}</button>)}<strong>WISH FILM</strong></div>
 <div className="shootAdvance">
 {complete?<span className="fourReady" role="status"><Check size={17}/>사진 4장 완료</span>:<button className="btn small addPhoto" onClick={()=>select(d.pics.findIndex(p=>!p))}><ImagePlus size={17}/>사진 추가 <span aria-live="polite">{filled}/4</span></button>}
 <button className="btn small primary" disabled={!complete} onClick={()=>go(9)}>NEXT</button>
 </div></div></section>}
 {chosen>=0&&<Picture d={d} m={m} user={user} i={chosen} cancel={()=>select(-1)} edit={()=>edit(chosen)} remove={()=>{patch({pics:d.pics.map((p,i)=>i===chosen?null:p)});select(-1)}} apply={(p,url)=>{setM({...m,[p.key]:url});patch({pics:d.pics.map((a,i)=>i===chosen?p:a)});select(-1)}}/>}
 {step===9&&<section className="page split edit"><div className="stack">
 <div><Label>EDIT</Label><h2>나의 필름 꾸미기</h2></div>
 <div className="switchHead"><h3 className="colorTitle">프레임 컬러</h3><button type="button" onClick={()=>{choose(null);focusSticker(null);show('adjust')}}><ScanLine size={17}/>사진 위치 조정</button></div>
 <div className="swatches">{colors.map((c,i)=><button key={i} aria-label={['노랑','분홍','하늘','민트','보라','아이보리','검정','산호'][i]+' 프레임 컬러'} aria-pressed={d.color===i} style={{background:c,color:i===6?'white':undefined}} onClick={()=>patch({color:i})}>{d.color===i&&<Check size={19}/>}</button>)}</div>
 <div className="editFields"><Field label="필름 제목" value={d.title} change={title=>patch({title})} max={22} placeholder="WISH FILM"/><Field label="이름 또는 닉네임" max={14} value={d.label} change={label=>patch({label})} placeholder="나의 이름"/></div>
 <Field label="모두 이룬 미래의 나에게 한 마디!" value={d.note} placeholder="예시) 결국 해냈네, 나!" max={38} change={note=>patch({note})}/>
 <div className="stickerTray"><div className="trayHead"><h3 className="stickerTitle">스티커 <small>{d.stickers.length} / 20</small></h3>
 <button type="button" className="simple" disabled={!d.stickers.length} onClick={()=>{patch({stickers:d.stickers.filter((_,i)=>i!==(activeSticker??d.stickers.length-1))});focusSticker(null);choose(null)}}>{activeSticker===null?<><Undo2 size={17}/>마지막 취소</>:<><Trash2 size={17}/>선택 삭제</>}</button></div>
 <div className="stickers">{stickers.map((s,i)=><button key={s} title={s} disabled={d.stickers.length>=20} aria-pressed={tool===i+8} onClick={()=>{focusSticker(null);choose(tool===i+8?null:i+8);if(tool!==i+8&&matchMedia('(max-width: 740px)').matches)document.querySelector('.stickerBoard')?.scrollIntoView({block:'center',behavior:'smooth'})}}><img src={'/stickers/'+i+'.png'} alt={s} draggable={false}/></button>)}</div>
 <p className="hint" aria-live="polite">{tool!==null?'필름에서 붙일 곳을 눌러 주세요.':d.stickers.length?'붙인 스티커는 손가락이나 마우스로 끌어 옮겨요.':'스티커를 고른 뒤 필름에서 붙일 곳을 눌러요.'}</p></div>
 <div className="navButtons"><button className="btn" onClick={()=>go(8)}>이전</button><button className="btn primary" onClick={()=>go(10)}><Printer size={21}/> PRINT</button></div></div>
 <StickerBoard key={d.frame} d={d} m={m} tool={tool} choose={choose} selected={activeSticker} select={focusSticker} save={items=>patch({stickers:items})}/></section>}

 {step===11&&<section className={'page split finish finalFrame'+d.frame} style={{'--preview-width':(60*frames[d.frame].w/frames[d.frame].h)+'svh'} as React.CSSProperties}>
 <RevealFilm d={d} m={m}/>
 <div className="finishSide"><Label>COME TRUE</Label><h2>1년 뒤의 나를 만나다</h2>
 <p>오늘 상상한 네 컷이<br/>1년 뒤, 진짜 나의 인생네컷이 되기를!</p>
 <Downloads who={who} d={d} m={m}/>
 {user&&<div className="submitBlock">
 <button className="btn yellow full sendFilm" onClick={prepareSubmit} disabled={busy||!complete}>{pending==='submit'?<Spin/>:<Send size={18}/>}{pending==='submit'?'제출 중…':sent?'다시 제출하기':'선생님께 제출하기'}</button>
 <p>네 컷과 콘티를 모두 제출해요.<br/>발표할 때 사진에 마우스를 올리거나 터치하면 콘티가 보여요.</p>
 </div>}
 {user&&!!sent&&<p className="hint">마지막 제출　{stamp(sent)}<br/>수정한 내용은 다시 제출해야 선생님께 전달돼요.</p>}
 <div className="decorateAgain">
 <button className="btn small" disabled={busy} onClick={()=>go(9)}><Paintbrush size={17} strokeWidth={1.9} aria-hidden="true"/>다시 꾸미기</button>
 {canSave&&<button className="btn small exitFilm" disabled={busy} onClick={()=>commit(false)}>{pending==='save'?<><Spin/>저장 중…</>:<><House size={17} aria-hidden="true"/>저장하고 나가기</>}</button>}
 </div>
 {personal&&canSave&&<button className="textLink eraseLocal" disabled={busy} onClick={()=>show('discard')}><Trash2 size={14}/>이 기기의 작업 지우기</button>}
 </div></section>}
 {modal==='adjust'&&<AdjustPhotos d={d} m={m} close={()=>show('')} apply={pics=>{patch({pics});show('')}}/>}
 {modal==='present'&&<FilmShow d={d} m={m} close={()=>show('')}/>}
 {modal==='samples'&&<SampleGallery close={()=>show('')}/>}
 {modal==='leave'&&<Modal close={busy?undefined:()=>show('')}><h2>{demo?'체험을 마칠까요?':canSave?'저장하고 나갈까요?':'처음으로 돌아갈까요?'}</h2><div className="form"><p>{user?.issued?'같은 수업에 학생 코드로 다시 입장하면 이어서 만들 수 있어요.':user?'같은 수업에서 번호와 개인 비밀번호를 입력하면 이어서 만들 수 있어요.':canSave?'이 기기의 같은 브라우저에서 START를 누르면 이어서 만들 수 있어요. 공용 기기라면 필요한 파일을 먼저 내려받고 저장한 작업을 지워 주세요.':'현재 작업은 사라져요. 필요한 파일을 먼저 저장해 주세요.'}</p><Errors error={error}/>
 <button className="btn primary" disabled={busy} onClick={()=>canSave?commit(false):leave()}>{busy?<Spin/>:demo?'수업으로 돌아가기':canSave?'저장하고 나가기':'처음으로'}</button>
 {personal&&canSave&&<button className="textLink" disabled={busy} onClick={()=>show('discard')}><Trash2 size={16}/> 이 기기의 작업 지우기</button>}
 {error&&canSave&&<button className="textLink" disabled={busy} onClick={leave}>저장하지 않고 나가기</button>}</div></Modal>}
 {modal==='discard'&&<Modal close={busy?undefined:()=>show(finished?'':'leave')}><h2>저장한 작업을 지울까요?</h2><div className="form"><p>이 브라우저에 저장한 사진과 콘티가 지워져요. 내려받은 파일은 그대로 남아요.</p><Errors error={error}/><button className="btn yellow" disabled={busy} onClick={discard}>{busy?<Spin/>:'지우고 나가기'}</button></div></Modal>}
 {(modal==='prep'||modal==='methods')&&<Modal wide close={busy?undefined:()=>show('')}>
 <Prep d={d} finished={modal==='prep'}/>
 {canSave&&<p className="prepLater">사진을 준비할 시간이 필요하다면 [저장하고 나가기]를 눌러 주세요.<br/>{user?.issued?'다음에 같은 수업에 내 학생 코드로 다시 입장해요.':user?'다음에 같은 수업에서 [이어서 하기]를 선택해요.':'다시 시작할 땐 같은 기기와 브라우저에서 START를 눌러요.'}</p>}
 <Errors error={error}/>
 <div className="prepActions">
 {canSave&&<button className="btn primary" disabled={busy} onClick={()=>commit(false)}>{busy?<Spin/>:<Save size={19}/>}저장하고 나가기</button>}
 <button className="btn" disabled={busy} onClick={()=>show('')}><ImagePlus size={19}/>지금 사진 넣기</button>
 </div></Modal>}
 {modal==='review'&&<Modal wide close={()=>show('')}><Label>WISH NOTE</Label><h2>나의 콘티</h2><Notes doc={d} edit={edit}/><div className="navButtons">{canSave&&<button className="btn" onClick={()=>show('leave')}>저장하고 나가기</button>}<button className="btn primary" onClick={()=>show('')}>촬영 시작하기</button></div></Modal>}
 {modal==='done'&&<Modal close={()=>show('')} labelledBy="submittedHead"><Label>WISH FILM</Label><h2 id="submittedHead">선생님께 제출했어요!</h2><div className="form submittedActions"><p>{user?.title}　{stamp(sent)}</p><Downloads d={d} m={m} who={who}/><button className="btn primary" onClick={leave}>활동 마치기</button></div></Modal>}
 </main>
}
