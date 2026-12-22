"use client"
import React,{useRef,useState,useLayoutEffect} from 'react'
import {Art,Images,layout,cuts,fieldRows} from './film'
import {Film} from './ui'
import {X,Minimize2} from 'lucide-react'

type Picked={i:number,rect:DOMRect,face:HTMLCanvasElement,instant?:boolean,visit?:number}
function Flip({d,pick,close,preview=false,away=false}:{d:Art,pick:Picked,close:()=>void,preview?:boolean,away?:boolean}){
 const dialog=useRef<HTMLDialogElement>(null),front=useRef<HTMLCanvasElement>(null),body=useRef<HTMLDivElement>(null),motion=useRef<Animation|null>(null),leaving=useRef(false)
 const [turned,setTurned]=useState(false)
 const {i,rect,face}=pick,cut=cuts[i]
 // Older SKILL and HEART submissions used different fields. Keep each answer under its original prompt.
 const labels=fieldRows(d,i),oldSkill=i===2&&labels.length===6
 const groups=oldSkill?[labels.slice(0,2),labels.slice(2,5),labels.slice(5)]:i===3&&labels.length===3?labels.map(label=>[label]):cut.fields
 useLayoutEffect(()=>{
  const el=dialog.current!,side=front.current!,card=body.current!
  side.width=face.width;side.height=face.height
  side.getContext('2d')!.drawImage(face,0,0)
  const prev=document.body.style.overflow
  if(!preview){el.showModal();document.body.style.overflow='hidden'}
  const box=card.getBoundingClientRect()
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   const x=rect.x+rect.width/2-box.x-box.width/2,y=rect.y+rect.height/2-box.y-box.height/2
   motion.current=card.animate([
    {transform:'perspective(1200px) translate('+x+'px,'+y+'px) rotateY(0deg) scale('+rect.width/box.width+','+rect.height/box.height+')'},
    {transform:'perspective(1200px) translate(0,0) rotateY(180deg) scale(1,1)'}
   ],{duration:preview?405:545,easing:'cubic-bezier(.28,.65,.32,1)',fill:'both'})
   motion.current.onfinish=()=>setTurned(true)
   if(pick.instant)motion.current.finish()
  }else setTurned(true)
  return()=>{motion.current?.cancel();if(!preview){el.close();document.body.style.overflow=prev}}
 },[])
 function back(){
  if(leaving.current)return
  leaving.current=true
  const a=motion.current
  if(!a||a.currentTime===0){close();return}
  a.onfinish=close
  a.playbackRate=-1.6;a.play()
 }
 useLayoutEffect(()=>{if(away)back()},[away])
 const content=<div className="flipBody" ref={body}>
   <canvas className="photoFace" ref={front} aria-hidden="true"/>
   <div className="storyFace">
    <div className={'storyHead c'+i}><div><span>CUT 0{i+1} · {cut.tag}</span><h2 id="cardTitle">{cut.ko}</h2></div>{!preview&&<button className="icon" aria-label="사진으로 돌아가기" disabled={!turned} onClick={back}><X size={21}/></button>}</div>
    <div className="storyText">{groups.map((fields,q)=>{
     const start=groups.slice(0,q).flat().length
     return <section key={q}><h3><b>{['TO BE','TO DO','TO HAVE'][q]}</b>{[cut.title,cut.do,'사진으로 남길 모습'][q]}</h3>
      {fields.map((label,k)=><p key={k}>{fields.length>1&&<span>{oldSkill?label:i===1?k?'언제':'무엇을':i===3?k?'행동':'말':(k+1)+'.'}</span>}{d.a[i][start+k]||'아직 적지 않았어요'}</p>)}
     </section>
    })}</div>
   </div>
  </div>
 if(preview)return <div className={'flipPreview'+(away?' leaving':'')} aria-hidden="true">{content}</div>
 return <dialog className="flipDialog" aria-labelledby="cardTitle" ref={dialog} onClick={e=>{if(e.target===dialog.current)back()}} onCancel={e=>{e.preventDefault();back()}}>{content}</dialog>
}

export function RevealFilm({d,m,large=false,zoom=-1}:{d:Art,m:Images,large?:boolean,zoom?:number}){
 const wrap=useRef<HTMLDivElement>(null),[pick,setPick]=useState<Picked|null>(null)
 const [hover,setHover]=useState<Picked|null>(null),[away,setAway]=useState(false)
 const timer=useRef<number|undefined>(undefined),over=useRef(-1),visit=useRef(0)
 const {slots,w,h,cw,ch}=layout(d.frame)
 const single=zoom>=0&&zoom<slots.length
 const width=single?cw:w,height=single?ch:h
 const mode=single?String(zoom):large?'all':'personal'
 // Hit targets and flip animations share the same coordinates, even in a single-cut projection.
 const areas=slots.map(([x,y],i)=>({i,x:single?0:x/w,y:single?0:y/h,w:cw/width,h:ch/height})).filter(a=>!single||a.i===zoom)
 function capture(area:typeof areas[number],button:HTMLButtonElement):Picked{
  const canvas=wrap.current!.querySelector('canvas')!
  const face=document.createElement('canvas')
  face.width=Math.ceil(cw);face.height=Math.ceil(ch)
  face.getContext('2d')!.drawImage(canvas,area.x*canvas.width,area.y*canvas.height,area.w*canvas.width,area.h*canvas.height,0,0,face.width,face.height)
  return {i:area.i,rect:button.getBoundingClientRect(),face}
 }
 function endHover(){
  window.clearTimeout(timer.current);over.current=-1
  if(hover)setAway(true)
 }
 // Do not open a new slide under a stationary pointer or when a finger taps.
 function preview(area:typeof areas[number],e:React.PointerEvent<HTMLButtonElement>){
  if(!large||pick||e.pointerType!=='mouse'||e.buttons||over.current===area.i)return
  window.clearTimeout(timer.current)
  const button=e.currentTarget
  over.current=area.i
  timer.current=window.setTimeout(()=>{
   if(over.current!==area.i||!button.isConnected)return
   setHover({...capture(area,button),visit:++visit.current});setAway(false)
  },170)
 }
 function pin(area:typeof areas[number],button:HTMLButtonElement){
  endHover()
  setPick({...capture(area,button),instant:hover?.i===area.i&&!away})
  setHover(null)
 }
 useLayoutEffect(()=>{
  if(!large)return
  const cancel=()=>{window.clearTimeout(timer.current);over.current=-1;setHover(null)}
  const escape=(e:KeyboardEvent)=>{
   if(over.current!==-1&&e.key==='Escape'){e.preventDefault();cancel()}
  }
  window.addEventListener('blur',cancel)
  window.addEventListener('keydown',escape,true)
  return()=>{
   window.clearTimeout(timer.current)
   window.removeEventListener('blur',cancel)
   window.removeEventListener('keydown',escape,true)
  }
 },[large])
 const fit=large?(98*width/height)+'cqh':((h>w?60:74)*w/h)+'svh'
 return <div className={'revealWrap '+(height>width?'portrait':'landscape')}>
 <div className="revealFilm" ref={wrap} style={{width:'min(100%, '+fit+')',aspectRatio:width+'/'+height}}>
 <Film key={mode} d={d} m={m} mode={mode}/>
 {areas.map(a=><button key={a.i} aria-haspopup="dialog" className="cutHit" aria-label={cuts[a.i].ko+' 콘티 보기'} style={{left:a.x*100+'%',top:a.y*100+'%',width:a.w*100+'%',height:a.h*100+'%'}} onPointerMove={e=>preview(a,e)} onPointerLeave={endHover} onPointerCancel={endHover} onClick={e=>pin(a,e.currentTarget)}/>)}
 </div>
 {!large&&<RevealHint/>}
 {hover&&<Flip key={hover.visit} preview away={away} d={d} pick={hover} close={()=>setHover(current=>current===hover?null:current)}/>}
 {pick&&<Flip d={d} pick={pick} close={()=>setPick(null)}/>}
 </div>
}
function RevealHint(){
 return <div className="revealHint handwriting">
 <svg aria-hidden="true" viewBox="0 0 48 43" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M44 4C20 2 10 10 17 17S34 12 25 10C16 8 7 23 8 39M2 29L8 39L17 31"/></svg>
 <span>사진을 클릭하면 내가 작성한 콘티가 보여요!</span>
 </div>
}

export function PresentationHint(){
 return <span className="presentationHint"><span>사진에 마우스를 올리면 콘티가 보여요. 클릭하면 고정돼요.</span><span>사진을 터치하면 콘티가 보여요.</span></span>
}
export function FilmShow({d,m,close}:{d:Art,m:Images,close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 useLayoutEffect(()=>{
  const el=ref.current!,prev=document.body.style.overflow
  el.showModal();document.body.style.overflow='hidden'
  return()=>{el.close();document.body.style.overflow=prev}
 },[])
 return <dialog ref={ref} aria-label="내 필름 발표" className="filmShow" onCancel={e=>{e.preventDefault();close()}}>
 <div className="showTop"><b>WISH FILM</b><PresentationHint/><button onClick={close}><Minimize2 size={18}/>발표 마치기</button></div>
 <RevealFilm d={d} m={m} large/>
 </dialog>
}
