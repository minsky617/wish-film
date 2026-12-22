import {studentCode} from "./api/class-codes"
type Class={code:string,title:string,class_name:string,school:string}
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
export function documentHTML(room:Class,keys:string[],origin:string){
 const label=[room.school,room.class_name,room.title].filter(Boolean).map(escape).join(' · ')
 const url=escape(origin+'/?teacher='+room.code)
 const issue=new Date().toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})
 const numbered=keys.map((key,n)=>'<td style="padding:10px 8px;border:1px solid #d6d8e7"><span style="font-size:14px;color:#56577b">'+(n+1)+'번</span>　<b style="font-size:18px;white-space:nowrap">'+studentCode(n+1,key)+'</b></td>')
 const rows=[]
 for(let i=0;i<numbered.length;i+=2)rows.push('<tr>'+numbered.slice(i,i+2).join('')+'</tr>')
 return '<div lang="ko" style="font:16px/1.6 Arial,sans-serif;max-width:650px;color:#1b1e34;margin:auto;padding:18px;background:#f8f9ff"><div style="padding:22px;background:#d5dafa;border-radius:14px"><b>WISH FILM　/　교사 보관용</b><h2 style="margin:10px 0">수업 · 학생 코드 발급 내역</h2>'+label+'<div>수업 코드　<strong style="font-size:28px">'+room.code+'</strong></div></div>'+
 '<p><a href="'+url+'">교사용 수업관리 페이지 열기</a>　·　<a href="'+url+'&amp;save=mail">학생 코드 관리 및 배부용 PDF 저장</a></p>'+
 '<p>교사용 관리번호로 입장하세요. 관리번호와 학생 이름은 이 메일에 포함되지 않아요.</p>'+
 '<p style="padding:12px;background:#fff1cd">학생 코드로 개인 작품을 열 수 있어요. 메일 전체를 전달하거나 화면에 띄우지 말고, 해당 번호의 코드만 개별적으로 나눠 주세요.</p>'+
 '<h3>학생 코드 '+keys.length+'개</h3><table style="border-collapse:collapse;width:100%;background:white;text-align:center"><tbody>'+rows.join('')+'</tbody></table>'+
 '<p style="color:#535576;font-size:14px">'+escape(issue)+' (한국 시간) 기준입니다. 코드를 바꾸거나 추가한 후에는 새 발급 내역을 받아 주세요.</p></div>'
}
