"use client"
import React,{useState,useEffect,useRef} from "react"
import {X,LoaderCircle,Download} from "lucide-react"
import {renderArt,Art,Images,cuts,blobOf,notePDF,fieldRows} from './film'
export function Modal({children,close,wide=false,dark=false,labelledBy}:{children:React.ReactNode,close?:()=>void,wide?:boolean,dark?:boolean,labelledBy?:string}){
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=dialog.current!;el.showModal();document.body.style.overflow="hidden";return()=>{el.close();if(!document.querySelector("dialog[open]"))document.body.style.overflow=""}},[])
 return <dialog ref={dialog} aria-labelledby={labelledBy} className={dark?'darkroom':wide?'wide':''} onCancel={e=>{e.preventDefault();close?.()}} onClick={e=>{if(e.target===dialog.current)close?.()}}><div className="dialogContent">{close&&<button aria-label="닫기" className="icon close" onClick={close}><X/></button>}{children}</div></dialog>
}
export function Mark(){return <span className="brand"><img src="/favicon.svg" alt=""/><span>WISH FILM</span></span>}
export function Film({d,m,mode='personal',className='',ready,onTap}:{d:Art,m:Images,mode?:string,className?:string,ready?:()=>void,onTap?:(x:number,y:number)=>void}){
 const ref=useRef<HTMLCanvasElement>(null),loaded=useRef(ready);loaded.current=ready
 useEffect(()=>{let active=true;const t=setTimeout(()=>{renderArt(d,m,mode,.84).then(c=>{if(!active||!ref.current)return
 const e=ref.current;e.width=c.width;e.height=c.height;e.getContext('2d')!.drawImage(c,0,0);loaded.current?.()}).catch(()=>{if(active)loaded.current?.()})},45);return()=>{active=false;clearTimeout(t)}},[d,m,mode])
 return <canvas ref={ref} className={'film '+className} aria-label="완성된 WISH FILM" onClick={e=>{const r=e.currentTarget.getBoundingClientRect();onTap?.((e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height)}}/>
}
export function Label({children}:{children:React.ReactNode}){return <span className="eyebrow">{children}</span>}
export function Errors({error}:{error:string}){return error?<div role="alert" className="err">{error}</div>:null}
export function Spin(){return <LoaderCircle className="spinner" size={21}/>}
export function Field({label,value,change,placeholder='',type='text',max=42,auto=false,required=true}:{label:string,value:string,change:(v:string)=>void,placeholder?:string,type?:string,max?:number,auto?:boolean,required?:boolean}){
 return <label className={placeholder.startsWith("예시)")?"field handExample":"field"}>{label}<input maxLength={max} required={required} type={type==='num'?'text':type} inputMode={type==='num'?'numeric':undefined} autoComplete={type==='password'?'new-password':'off'} placeholder={placeholder} value={value} autoFocus={auto} onChange={e=>change(type==='num'?e.target.value.replace(/[^0-9]/g,''):e.target.value)}/></label>
}
export function CutBadge({i}:{i:number}){return <span className={'cutBadge c'+i}>{cuts[i].tag[0]}</span>}
export type User={manager?:string;school?:string;className?:string;count?:number;issued?:boolean;newRoom?:boolean;openStage?:boolean;openExport?:boolean;openMail?:boolean;code:string;token:string;num:number;name:string;title:string;revision:number;draft?:Art;sentAt?:number;visibility?:string;closed?:boolean}
export const stamp=(ts:number)=>new Date(ts).toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'numeric',minute:'numeric',timeZone:'Asia/Seoul'})
export function Notes({doc,edit}:{doc:Art,edit?:(i:number)=>void}){
return <div className="notes">{cuts.map((c,i)=><section key={i}><h3><span className="cutBadge">{c.tag}</span> {c.ko} {edit&&<button className="textLink" onClick={()=>edit(i)}>수정</button>}</h3>{fieldRows(doc,i).map((l,j)=><div key={l}><span>{l}</span><strong>{doc.a[i][j]||'아직 적지 않았어요'}</strong></div>)}</section>)}{doc.first&&<section><h3>오늘부터 실천할 한 가지</h3>{doc.first}</section>}</div>
}
type DownloadKind='film'|'note'
type ExportSet={images:Images,owner:string,files:Partial<Record<DownloadKind,Promise<Blob>>>}
const exportsByFilm=new WeakMap<Art,ExportSet>()
function exportFile(d:Art,m:Images,who:string,kind:DownloadKind){
 let set=exportsByFilm.get(d)
 if(!set||set.images!==m||set.owner!==who){
  set={images:m,owner:who,files:{}}
  exportsByFilm.set(d,set)
 }
 const files=set.files
 return files[kind]??=(kind==='film'?renderArt(d,m).then(canvas=>blobOf(canvas)):notePDF(d,who,m))
  .catch(e=>{delete files[kind];throw e})
}
function DownloadLink({d,m,who,kind}:{d:Art,m:Images,who:string,kind:DownloadKind}){
 const [url,ready]=useState(''),[bad,fail]=useState(false),[trial,retry]=useState(0)
 const photo=kind==='film',title=photo?'인생네컷 저장':'콘티 PDF 저장'
 const file=(photo?'WISH_FILM':'WISH_NOTE')+(who?'_'+who:'')+(photo?'.png':'.pdf')
 useEffect(()=>{
  let alive=true,objectURL=''
  ready('');fail(false)
  exportFile(d,m,who,kind).then(blob=>{
   if(alive){objectURL=URL.createObjectURL(blob);ready(objectURL)}
  }).catch(()=>{if(alive)fail(true)})
  return()=>{alive=false;if(objectURL)setTimeout(()=>URL.revokeObjectURL(objectURL),30000)}
 },[d,m,who,kind,trial])
 if(bad)return <button type="button" className="btn small" onClick={()=>retry(n=>n+1)}>{title} 재시도</button>
 if(!url)return <span className="btn small preparing" role="status"><Spin/>{photo?'사진 준비 중':'PDF 준비 중'}</span>
 return <a className="btn small" href={url} download={file}><Download size={18}/>{title}</a>
}
export function Downloads({d,m,who}:{d:Art,m:Images,who:string}){
 return <div className="row downloads">
  <DownloadLink d={d} m={m} who={who} kind="film"/>
  <DownloadLink d={d} m={m} who={who} kind="note"/>
 </div>
}
