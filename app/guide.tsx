"use client"
import React,{useId} from "react"
import {BookOpenText,ChevronDown,History,LockKeyhole,Presentation,Clapperboard} from 'lucide-react'
import {Modal} from './ui'

function Step({number,title,children}:{number:number,title:string,children:React.ReactNode}){
 return <li>
  <h3><span aria-hidden="true">{String(number).padStart(2,'0')}</span>{title}</h3>
  <ul>{children}</ul>
 </li>
}

function StudentGuide(){
 return <>
 <ol className="manualSteps">
  <Step number={1} title="개인 체험">
   <li>혼자 할 땐 수업 코드 없이 <strong>START</strong>를 눌러요.</li>
   <li>공용 기기라면 결과물을 내려받고 내 작업을 지워요.</li>
  </Step>
  <Step number={2} title="수업 참여">
   <li>QR코드를 찍거나 <strong>수업 참여하기</strong>에서 수업 코드 6자리를 입력해요.</li>
   <li>내 학생 코드 6자리를 입력하고, 처음에만 이름이나 닉네임을 적어요.</li>
   <li className="manualCaution"><LockKeyhole size={15}/>학생 코드는 친구에게 알려 주지 않아요.</li>
  </Step>
  <Step number={3} title="네 컷 만들기">
   <li>프레임을 고르고 1년 뒤 내 모습을 W·I·S·H 콘티에 담아요.</li>
   <li>콘티를 완성하고 프레임 한 칸의 모양에 맞춰 사진을 준비해요. 나중에 넣으려면 <strong>저장하고 나가기</strong>를 눌러요.</li>
   <li><strong>내 인생네컷 찍기</strong>에서 사진에 맞춰 프레임과 위치를 조정해요. 네 장을 채우면 <strong>NEXT</strong>를 눌러요.</li>
   <li>색과 스티커로 필름을 꾸미고 <strong>PRINT</strong>를 눌러요.</li>
  </Step>
  <Step number={4} title="발표와 제출">
   <li>수업에서는 저장 버튼 아래 <strong>선생님께 제출하기</strong>를 눌러요. 네 컷과 콘티가 함께 제출돼요.</li>
   <li>오른쪽 위 <strong>발표 모드</strong>를 누르면 이름과 한마디는 가려져요. 사진에 마우스를 올리거나 터치해 네 컷을 차례로 소개해요.</li>
   <li><strong>다시 꾸미기</strong> 옆의 <strong>저장하고 나가기</strong>를 누르면 첫 화면으로 돌아가요.</li>
  </Step>
 </ol>
 <details className="manualSave" onToggle={e=>{if(e.currentTarget.open)e.currentTarget.scrollIntoView({block:'nearest'})}}>
  <summary><History size={18}/>자동 저장과 이어서 하기<ChevronDown size={19}/></summary>
  <dl>
   <div><dt>개인 체험</dt><dd>이 기기의 브라우저에 자동 저장돼요. 같은 브라우저에서 <strong>START</strong>를 누른 뒤 <strong>이어서 하기</strong>를 선택해요.</dd></div>
   <div><dt>수업 참여</dt><dd>수업방에 자동 저장돼요. 같은 수업에 내 학생 코드로 다시 들어가요. 개인 비밀번호를 정했던 수업은 <strong>이어서 하기</strong>를 눌러요.</dd></div>
  </dl>
 </details>
 </>
}

function TeacherGuide({openManager}:{openManager?:()=>void}){
 return <>
 <ol className="manualSteps">
  <Step number={1} title="관리번호 설정">
   <li>첫 화면의 <strong>교사용 ㅣ 수업 관리</strong>에서 <strong>관리번호 만들기</strong>를 누르세요.</li>
   <li>같은 브라우저에서는 직접 정한 뒷번호만, 다른 기기에서는 전체 관리번호를 입력하세요.</li>
   <li className="manualCaution"><LockKeyhole size={15}/>전체 관리번호는 따로 기록하고 학생에게 공유하지 마세요.</li>
  </Step>
  <Step number={2} title="수업 만들기">
   <li><strong>내 수업</strong>에서 <strong>수업 만들기</strong>를 눌러 반마다 수업을 여세요.</li>
   <li>학교명, 학급명, 학생 수, 수업명을 입력하면 수업 코드와 학생 코드가 발급돼요.</li>
  </Step>
  <Step number={3} title="코드 배부">
   <li><strong>입장 화면 띄우기</strong>를 눌러 QR코드와 수업 코드를 반 전체에 보여 주세요.</li>
   <li><strong>학생 코드 관리</strong>에서 출석 번호별 코드를 확인해 개별로 나눠 주세요.</li>
  </Step>
  <Step number={4} title="확인과 발표">
   <li><strong>내 수업</strong>에서 해당 반의 <strong>결과물 발표</strong>를 누르면 출석 번호순으로 작품을 볼 수 있어요.</li>
   <li>발표 순서를 고르려면 <strong>수업 관리</strong>에서 원하는 작품 아래 <strong>이 학생부터 발표</strong>를 눌러요.</li>
   <li>사진에 마우스를 올리면 콘티가 보여요. 클릭하거나 터치하면 카드를 열어 둘 수 있어요.</li>
  </Step>
 </ol>
 {openManager&&<button type="button" className="btn primary full openManager" onClick={openManager}><Presentation size={19}/>수업 관리로 이동</button>}
 </>
}

export function Guide({audience,close,openManager}:{audience:'student'|'teacher',close:()=>void,openManager?:()=>void}){
 const id=useId(),staff=audience==='teacher'
 return <Modal wide close={close} labelledBy={id}>
  <div className="wishManual">
   <div className="manualHead">
    <span aria-hidden="true">{staff?<BookOpenText size={24}/>:<Clapperboard size={24}/>}</span>
    <div><small>{staff?'WISH FILM':'학생용'}</small><h2 id={id}>{staff?'교사용 매뉴얼':'위시 필름 이용 방법'}</h2></div>
   </div>
   <div className="manualBody" role="region" aria-labelledby={id} tabIndex={0}>
    {staff?<TeacherGuide openManager={openManager}/>:<StudentGuide/>}
   </div>
  </div>
 </Modal>
}
