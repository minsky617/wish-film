"use client"
import React from "react"
import {Bell,CalendarDays,Pencil,Paperclip,ListChecks,Camera,Search,Palette,Check,ChevronDown,Images} from 'lucide-react'
import {Art,cuts,frames,layout} from './film'

function FrameTip({frame}:{frame:number}){
 const {cw,ch}=layout(frame),f=frames[frame]
 const ratio=cw/ch,w=Math.min(44,40*ratio),h=w/ratio
 return <aside className="frameTip">
 <span aria-hidden="true" className="tipPicture"><svg width={w} height={h} viewBox="0 0 44 40" preserveAspectRatio="xMidYMid slice">
 <rect width="44" height="40" fill="#c8e8ff"/><circle cx="28" cy="13.5" r="4.3" fill="#ffde68" stroke="#50392b" strokeWidth="1.3"/>
 <path d="M-1 32 14 16 Q16 14 18 16 L44 43 H-1Z" fill="#9acb97" stroke="#50392b" strokeWidth="1.5"/>
 <path d="M7 40 28 21 Q30 19 32 21 L46 35 V42Z" fill="#c3ecb6" stroke="#50392b" strokeWidth="1.5"/></svg></span>
 <div><h3>{f.name} 프레임 <span aria-hidden="true">·</span> {f.photo} 추천</h3>
 <p>{f.tip}</p></div>
 </aside>
}

export function Prep({d,finished}:{d:Art,finished:boolean}){
 return <div className="prep">
 <span className="eyebrow">PHOTO GUIDE</span>
 <h2>{finished?'네 컷의 콘티가 완성됐어요!':'사진을 준비하는 방법'}</h2>
 <p className="prepIntro">콘티 속 네 장면에 어울리는 사진이나 그림을 한 장씩, 총 4장 준비해 주세요.</p>
 <FrameTip frame={d.frame}/>
 <details className="sceneMemo"><summary><Images size={19}/>콘티 속 네 장면 보기<ChevronDown size={18}/></summary>
 <ul>{cuts.map((c,i)=><li key={c.tag}><span className={'cutBadge c'+i}>{c.tag[0]}</span><b>{c.ko}</b><span>{d.a[i].at(-1)}</span></li>)}</ul></details>
 <ul className="methods">
 <li><span className="c0"><Search/></span><div><h3>마음에 드는 사진 찾기</h3><p>핀터레스트나 이미지 검색으로 콘티와 닮은 장면을 찾아보세요.<br/>사용할 수 있는 사진을 골라 기기에 저장해요.</p></div></li>
 <li><span className="c1"><Camera/></span><div><h3>미래의 내가 되어 찍기</h3><p>1년 뒤의 내가 되어 사진을 찍어 보세요.<br/>내 꿈을 떠올리게 하는 물건이나 풍경을 담아도 좋아요.</p></div></li>
 <li><span className="c2"><Palette/></span><div><h3>나만의 그림 만들기</h3><p>손으로 그린 그림을 찍거나 디지털 그림을 저장해요.<br/>AI에 장소와 행동, 표정을 설명해 이미지로 만들어도 좋아요.</p></div></li>
 </ul>
 </div>
}

export function Answers({ci,qi,d,example,onChange}:{ci:number,qi:number,d:Art,example:boolean,onChange:(n:number,value:string)=>void}){
 const cut=cuts[ci],fields=cut.fields[qi],start=cut.fields.slice(0,qi).flat().length
 const bucket=ci===1&&qi===1,heart=ci===3&&qi===1
 const list=fields.length===3,practice=ci===2&&list
 const written=fields.filter((_,k)=>d.a[ci][start+k].trim()).length
 return <>
 <div className={'answers '+(heart?'heartPair':bucket?'memo':practice?'practiceList':list?'stepsList':'oneAnswer')}>
 {bucket&&<div className="memoHead"><ListChecks size={23}/>MY BUCKET LIST<Paperclip className="paperclip" size={36}/></div>}
 {practice&&<div className="practiceHead"><ListChecks size={21}/>나의 실천 체크리스트<span role="status">{written} / 3 작성</span></div>}
 {fields.map((field,k)=>{
 const n=start+k,filled=!!d.a[ci][n].trim()
 return <div className="answerLine" key={n}>
 <label>
 {heart?<span className="heartBadge"><span aria-hidden="true">{k?'🤝':'💬'}</span>{k?'행동':'말'}</span>:bucket?<span className="memoLabel">{k?<CalendarDays size={18}/>:<Pencil size={18}/>}{k?'언제':'무엇을'}</span>:practice?<span aria-hidden="true" className={'practiceMark'+(filled?' filled':'')}>{filled&&<Check size={23} strokeWidth={3.1}/>}</span>:list?<span className="numberDot">{k+1}</span>:null}
 <input aria-label={field} required maxLength={Math.max(120,d.a[ci][n].length)} placeholder={list&&!practice?'실천할 일을 적어 보세요.':field} value={d.a[ci][n]} onChange={e=>onChange(n,e.target.value)}/>
 </label>
 {example&&<p className="handwriting answerExample"><b>예시)</b> {cut.ex[n]}</p>}
 </div>
 })}
 </div>
 {ci===0&&qi===1&&<div className="guideLine"><span className="guideBadge"><Bell size={16} fill="#ffda60" strokeWidth={2.2}/> GUIDE</span><span>가장 먼저 시작할 일, 꾸준히 이어 갈 일 등을 자유롭게 작성해 보세요!</span></div>}
 </>
}

export function ShootGuide({frame,guide,examples}:{frame:number,guide:()=>void,examples:()=>void}){
 return <div className="shootPanel">
 <div className="shootBadge"><Camera size={26}/></div>
 <h3>1년 뒤의 나를 사진으로 담아 볼까요?</h3>
 <p aria-live="polite">선택한 <strong>{frames[frame].name} 프레임</strong>에 맞춰 <strong>{frames[frame].photo}</strong>을 준비해 보세요.</p>
 <p>빈칸을 눌러 직접 사진을 찍거나, 기기에 저장한 사진이나 그림을 올려 보세요.</p>
 <div className="howPhotos"><button className="methodLink" onClick={guide}><Search size={17}/>사진 준비 방법</button>
 <button className="methodLink" onClick={examples}><Images size={18}/>예시 보기</button></div>
 <p className="shootTip">친구의 사진은 허락을 받고, 온라인 이미지는 사용 범위를 확인해요.</p>
 </div>
}
