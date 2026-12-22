"use client"
import React,{useEffect,useRef,useState} from 'react'
import {Pause,Play,Check} from 'lucide-react'
import {Art,Images,cuts,frames} from './film'
import {Film,Label,Modal} from './ui'

export type Lead='boy'|'girl'
const samplePath=(lead:Lead,i:number)=>'/cuts/'+(lead==='boy'?'robot':'stars')+'-'+(i+1)+'.webp'
const stories=[
 {lead:'boy' as const,dream:'로봇 엔지니어를 꿈꾸며\n달려가는 진취적인 나를 담아 봐요.',captions:[
 ['오답을 꾸준히 복습해','수학에서 95점을 받은 나'],
 ['바퀴를 달며','로봇 조립에 푹 빠진 나'],
 ['직접 짠 코드로','로봇을 움직이는 나'],
 ['가족과 저녁을 먹으며','하루를 나누는 나']]},
 {lead:'girl' as const,dream:'글로벌 천문대 해설사를 꿈꾸며\n영어로 별 이야기를 들려주는 나를 담아 봐요.',captions:[
 ['친구들 앞에서 영어로','태양계를 소개한 나'],
 ['밤하늘의 별을 보며','시간 가는 줄 모르는 나'],
 ['내 목소리를 녹음하며','영어 발음을 연습하는 나'],
 ['가족과 산책하며','이야기를 나누는 나']]}
]
const cover={boy:['수학 목표 점수를 넘긴 나','로봇 조립에 푹 빠진 나','코딩으로 로봇을 움직인 나','가족과 저녁을 먹는 나'],girl:['영어로 태양계를 소개한 나','별을 관찰하는 나','영어 발음을 연습하는 나','가족과 산책하는 나']}
const accents=['#bbdefc','#fff29e','#f3b7d2','#c4e9ad','#d9c5fd']
const dots=[
 [4,23,11,2],[12,12,19,0],[26,7,10,3],[45,12,16,1],[54,29,11,2],[67,7,9,1],[84,15,14,4],[94,27,19,0],
 [2,51,16,1],[8,67,10,3],[5,85,20,4],[17,92,10,0],[31,88,15,2],[47,95,10,1],[50,78,18,3],[57,57,9,1],
 [60,90,14,0],[76,96,11,2],[89,87,16,1],[97,69,12,0],[93,48,10,3]
]
export function StarPaper(){return <div className="skyDots" aria-hidden="true">{dots.map(([x,y,size,col],i)=><span key={i} className={size<13?'dot':'star'} style={{left:x+'%',top:y+'%',width:size,background:accents[col],transform:'rotate('+(i%2?-16:22)+'deg)'}}/>)}</div>}
function Decal({n}:{n:number}){return <svg aria-hidden="true" className={'decal d'+n} viewBox="0 0 52 52"><path d="M25 2 32 19 50 20 36 32 40 50 25 40 9 50 14 31 1 19 19 18Z" stroke="#493033" strokeWidth="1.25" strokeLinejoin="round" fill={['#fff5b4','#f7cbde','#cff0c7'][n]}/></svg>}
function Slot(){return <div className="metal" aria-hidden="true"><div className="mouth"/></div>}
export function DisplayPrinter({lead,frozen}:{lead:Lead,frozen:boolean}){
 const [index,at]=useState(0),[paused,pause]=useState(false)
 useEffect(()=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)pause(true)},[])
 useEffect(()=>{if(paused||frozen)return
 const timer=setInterval(()=>{if(!document.hidden)at(n=>(n+1)%4)},5100)
 return()=>clearInterval(timer)},[paused,frozen,lead])
 const choice=cuts[index],scenes=cover[lead]
 return <section className="displayPrinter" aria-label="웹툰으로 만나는 WISH FILM 예시">
 <Slot/>
 <div className="feed">
 <div key={lead+index} className="exampleCard">
 <span className="edition">WISH FILM</span>
 <img className="webtoon" src={samplePath(lead,index)} alt={scenes[index]} fetchPriority="high"/>
 <span className="paperLine"><span className="filmNumber">0{index+1} / 04</span><span>{scenes[index]}</span><i className="bars"/></span>
 <span className="fTag">{choice.tag}</span><span className="kTag">{choice.ko}</span>
 <Decal n={0}/><Decal n={1}/><Decal n={2}/>
 </div>
 <img className="prewarm" src={samplePath(lead,(index+1)%4)} alt=""/>
 </div>
 <div className="exampleControls">
 <div className="steps">{cuts.map((c,i)=><button key={c.tag} aria-label={c.ko+' 보기'} aria-pressed={index===i} onClick={()=>{at(i);pause(true)}}><span/></button>)}
 <button className="pause" aria-label={paused?'예시 재생':'예시 일시정지'} onClick={()=>pause(!paused)}>{paused?<Play size={15} fill="currentColor"/>:<Pause size={15} fill="currentColor"/>}</button></div>
 </div>
 </section>
}
export function PrintFilm({d,m,finish}:{d:Art,m:Images,finish:()=>void}){
 const done=useRef(finish);done.current=finish
 const [ready,set]=useState(false)
 useEffect(()=>{if(!ready)return
 const t=setTimeout(()=>done.current(),matchMedia('(prefers-reduced-motion: reduce)').matches?900:3200)
 return()=>clearTimeout(t)},[ready])
 const {w,h}=frames[d.frame]
 return <section className={'printingStage center'+(ready?' printable':'')} aria-live="polite">
 <span className="script">Coming True</span><h2>NOW PRINTING</h2><p>1년 뒤 오늘을 인화하는 중…</p>
 <div className="printUnit" style={{width:'min(94%, '+Math.max(24,Math.min(59,52*w/h/.78))+'svh)'}}>
 <Slot/><div className="feed"><Film d={d} m={m} ready={()=>set(true)}/></div></div>
 <div className="process"/><button className="skip" onClick={()=>done.current()}>완성한 필름 보기</button>
 </section>
}
export function SampleGallery({close}:{close:()=>void}){
 const [index,setIndex]=useState(0)
 const story=stories[index]
 return <Modal close={close} wide>
 <Label>WISH FILM</Label><h2>네 컷으로 보는 나의 1년</h2>
 <div className="tabs leads">{['예시1','예시2'].map((title,i)=><button key={i} onClick={()=>setIndex(i)} aria-pressed={index===i} className={index===i?'active':''}>{index===i&&<Check size={17}/>}{title}</button>)}</div>
 <p className="sampleDream" aria-live="polite">“{story.dream}”</p>
 <div className="fourSamples viewing" key={index}>{cuts.map((c,i)=>{
 const [first,second]=story.captions[i]
 return <figure key={i}><img src={samplePath(story.lead,i)} alt={first+' '+second} draggable={false}/><figcaption><b>{c.tag[0]}</b><span>{first}<br/> {second}</span></figcaption></figure>
 })}</div>
 <p className="hint center">내 꿈에 한 걸음 가까워진 순간을 떠올려 보세요.</p>
 </Modal>
}
