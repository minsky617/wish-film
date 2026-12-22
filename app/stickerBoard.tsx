"use client"
import React,{useMemo,useState,useRef} from 'react'
import {Art,Images,Sticker,frames,stickers,glyphs,stickerRect} from './film'
import {Film} from './ui'

type Props={d:Art,m:Images,tool:number|null,choose:(n:number|null)=>void,selected:number|null,select:(n:number|null)=>void,save:(a:Sticker[])=>void}
type Drag={index:number,id:number,x:number,y:number,dx:number,dy:number}
export function StickerBoard({d,m,tool,choose,selected,select,save}:Props){
 const wrap=useRef<HTMLDivElement>(null),drag=useRef<Drag|null>(null)
 const [live,move]=useState<{index:number,item:Sticker}|null>(null)
 const {w,h}=frames[d.frame],placed=d.stickers
 const base=useMemo(()=>({...d,stickers:[]}),[d.frame,d.color,d.title,d.note,d.label,d.pics,d.date])
 function position(t:number,x:number,y:number){
  const rect=stickerRect(d.frame,{t,x,y})
  return {t,x:rect.x,y:rect.y}
 }
 function put(index:number,item:Sticker){save(placed.map((s,i)=>index===i?item:s))}
 function tap(x:number,y:number){
  if(tool!==null&&placed.length<20){save([...placed,position(tool,x,y)]);select(placed.length);choose(null)}
  else select(null)
 }
 function begin(e:React.PointerEvent<HTMLButtonElement>,i:number){
  if(!e.isPrimary||e.button!==0||drag.current||tool!==null)return
  const p=stickerRect(d.frame,placed[i])
  drag.current={index:i,id:e.pointerId,x:p.x,y:p.y,dx:e.clientX,dy:e.clientY}
  e.currentTarget.setPointerCapture(e.pointerId);select(i)
 }
 function slide(e:React.PointerEvent<HTMLButtonElement>,end=false){
  const r=drag.current
  if(!r||r.id!==e.pointerId||!wrap.current)return
  const box=wrap.current.getBoundingClientRect()
  const item=position(placed[r.index].t,r.x+(e.clientX-r.dx)/box.width,r.y+(e.clientY-r.dy)/box.height)
  if(!end){move({index:r.index,item});return}
  drag.current=null;move(null)
  if(r.dx!==e.clientX||r.dy!==e.clientY)put(r.index,item)
 }
 function abort(){drag.current=null;move(null)}
 return <div ref={wrap} className={'stickerBoard'+(tool!==null?' placing':'')} style={{width:'min(100%, '+(66*w/h)+'svh)',aspectRatio:w+'/'+h,'--small-film':(50*w/h)+'svh'} as React.CSSProperties}>
 <Film d={base} m={m} onTap={tap}/>
 {placed.map((s,i)=>{
  const v=live?.index===i?live.item:s
  const r=stickerRect(d.frame,v),name=stickers[v.t-8]||glyphs[v.t]
  return <button key={i} type="button" className="placed" aria-label={name+' 스티커 이동'} aria-pressed={selected===i} title="끌어서 이동 · 방향키로 조정" style={{left:r.left*100+'%',top:r.top*100+'%',width:r.width*100+'%',height:r.height*100+'%',fontSize:Math.min(1,h/w)*10.3+'cqw'}}
  onPointerDown={e=>begin(e,i)} onPointerMove={e=>slide(e)} onPointerUp={e=>slide(e,true)} onPointerCancel={abort} onLostPointerCapture={abort} onDragStart={e=>e.preventDefault()}
  onClick={()=>select(i)} onKeyDown={e=>{
   const step=e.shiftKey?.04:.01
   if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();save(placed.filter((s,j)=>j!==i));select(null);return}
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
   e.preventDefault();select(i)
   put(i,position(s.t,r.x+step*(Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')),r.y+step*(Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'))))
  }}>{v.t<8?glyphs[v.t]:<img src={'/stickers/'+(v.t-8)+'.png'} alt="" draggable={false}/>}</button>
 })}
 </div>
}
