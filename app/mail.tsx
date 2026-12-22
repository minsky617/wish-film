"use client"
import React,{useEffect,useRef,useState} from 'react'
import {Mail,Send} from 'lucide-react'
import {Spin,User} from './ui'
import {hasGoogle,warmGoogle,mailProfile,mailCodes} from './google'

export function MailCodes({user,back,lock}:{user:User,back:()=>void,lock:(b:boolean)=>void}){
 const [account,set]=useState<{address:string;access:string}|null>(null)
 const [sent,count]=useState(0),[error,fail]=useState(''),[busy,wait]=useState(false)
 const pending=useRef(false)
 useEffect(()=>{void warmGoogle().catch(()=>{})},[])
 async function request(){
   if(pending.current)return
   pending.current=true;wait(true);lock(true);fail('')
   try{
     if(account){count(await mailCodes(user,account));set(null)}
     else set(await mailProfile())
   }catch(e:any){
     fail(account?'전송 결과를 확인하지 못했어요. 다시 보내기 전에 Gmail의 보낸편지함을 확인해 주세요.':e.message)
     set(null)
   }finally{pending.current=false;wait(false);lock(false)}
 }
 return <section className="mailCodes">
 <Mail size={32}/><h3>내 Gmail로 발급 내역 받기</h3>
 <p>수업 코드와 학생별 코드를 표로 정리해 본인 Gmail로 보내요. 교사용 수업 관리 페이지와 배부용 PDF를 열 수 있는 링크도 함께 담아요.</p>
 <aside className="notice"><span aria-hidden="true">🔒</span><p>학생 이름과 관리번호는 포함하지 않아요. 학생 코드가 보이니 메일 전체를 공유하지 마세요.</p></aside>
 {!hasGoogle?<p role="status">이 사이트에는 아직 Google 계정 연결이 설정되지 않았어요. 학생 코드 관리에서 배부용 PDF를 저장할 수 있어요.</p>
 :sent?<p className="seatAlert" role="status">수업 코드와 학생 코드 {sent}개를 내 Gmail로 보냈어요.</p>:<>
 {account&&<p>받는 계정　<strong>{account.address}</strong></p>}
 <button className="btn small primary" disabled={busy} onClick={request}>{busy?<Spin/>:account?<Send size={18}/>:<Mail size={18}/>}{account?'이 계정으로 보내기':'Google 계정 확인하기'}</button>
 {error&&<p role="alert">{error}</p>}</>}
 <button className="btn small" onClick={back} disabled={busy}>학생 코드 관리로 돌아가기</button>
 </section>
}
