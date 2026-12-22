"use client"
import {useRef,useState,useEffect} from "react"
import {CirclePlay,MonitorPlay,RotateCcw} from "lucide-react"
import {Modal,Spin} from "./ui"
const chapters = [
 [0,'수업 참여'],[20,'프레임'],[25,'콘티'],[30,'WILL'],[55,'INTEREST'],[60,'SKILL'],[65,'HEART'],[70,'사진 준비 방법'],[100,'사진 추가'],[120,'프레임 변경'],[135,'꾸미기'],[150,'인화'],[155,'제출'],[160,'저장'],[165,'발표']
] as const
const secondRow=chapters.findIndex(([start])=>start===120)
const parts=[chapters.slice(0,secondRow),chapters.slice(secondRow)]
export function Lesson({practice}:{practice?:()=>void}){
 const [open,show]=useState(false),[sample,pick]=useState(1),[time,at]=useState(0),[problem,fail]=useState(false)
 const video=useRef<HTMLVideoElement>(null),jump=useRef(0)
 const [loading,load]=useState(true)
 const [attempt,retry]=useState(0)
 useEffect(()=>{
  const player=video.current
  if(!player||!open)return
  // Some CDNs stream only from byte 0. A local media URL keeps all chapters seekable.
  const abort=new AbortController()
  const formats=player.canPlayType('video/mp4; codecs="avc1.42E01E"')?['mp4','webm']:['webm','mp4']
  let url='',format=0
  async function attach(){
   if(!player||abort.signal.aborted)return
   if(url)URL.revokeObjectURL(url)
   if(format>=formats.length){load(false);fail(true);return}
   const ext=formats[format++]
   try{
    const response=await fetch('/lesson-'+sample+'.'+ext+'?v=23',{signal:abort.signal})
    if(!response.ok)throw Error('video')
    const blob=await response.blob()
    if(abort.signal.aborted)return
    url=URL.createObjectURL(blob.slice(0,blob.size,'video/'+ext))
    player.src=url
   }catch{if(!abort.signal.aborted)void attach()}
  }
  player.onerror=()=>void attach()
  void attach()
  return()=>{abort.abort();player.onerror=null;player.pause();player.removeAttribute('src');if(url)URL.revokeObjectURL(url)}
 },[sample,open,attempt])
 function seek(to:number){
  const v=video.current
  if(!v)return
  jump.current=to;at(to)
  if(!v.readyState)return
  v.currentTime=to+.22
  void v.play().catch(()=>{})
 }
 function reset(){load(true);jump.current=0;fail(false);at(0)}
 function choose(n:number){if(n===sample){seek(0);return}reset();pick(n)}
 return <>
 <button type="button" className="btn small lessonLink" onClick={()=>{reset();show(true)}}><CirclePlay size={20}/>활동 설명 영상 <small>3분 00초</small></button>
 {open&&<Modal wide close={()=>show(false)}>
 <div className="lessonPlayer">
 <h2>WISH FILM <span>활동 설명 영상</span></h2>
 <div className="playChoices">{[1,2].map(n=><button type="button" key={n} aria-pressed={n===sample} onClick={()=>choose(n)}>예시 {n} <span>{n===1?'로봇 엔지니어':'천문대 해설사'}</span></button>)}</div>
 <div className="lessonScreen"><video key={sample} aria-label={'WISH FILM 활동 설명 영상 예시 '+sample+' · 무음 자막 영상'} ref={video} autoPlay controls controlsList="nodownload" muted playsInline preload="auto" onLoadedMetadata={()=>{load(false);seek(jump.current)}} onTimeUpdate={e=>{if(e.currentTarget.readyState)at(e.currentTarget.currentTime)}}/>
 {loading&&<div className="videoLoading" role="status"><Spin/>활동 설명 영상을 준비하고 있어요.</div>}</div>
 {problem&&<p role="alert">영상을 불러오지 못했어요. <button className="textLink" onClick={()=>{reset();retry(a=>a+1)}}>다시 불러오기</button></p>}
 <nav className="chapters" aria-label="활동 설명 구간">
 {parts.map((row,n)=><div key={n} className="chapterRow">{row.map(([s,t],i)=>
  <button type="button" key={s} aria-pressed={time>=s&&time<(row[i+1]?.[0]??parts[n+1]?.[0]?.[0]??180)} onClick={()=>seek(s)}>{t}</button>
 )}</div>)}
 </nav>
 <div className="lessonFoot"><button type="button" onClick={()=>seek(0)}><RotateCcw size={17}/>다시 보기</button>{practice&&<button type="button" onClick={()=>{show(false);practice()}}><MonitorPlay size={17}/>직접 해 보기</button>}</div>
 </div>
 </Modal>}
 </>
}
