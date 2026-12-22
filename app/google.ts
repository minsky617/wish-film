"use client"
import type { User } from './ui'
import {api} from './film'
import {documentHTML} from './google-template'
const clientId=process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
export const hasGoogle=!!clientId
const gmailScope='https://www.googleapis.com/auth/gmail.send'
const fileScope='https://www.googleapis.com/auth/drive.file'
let loading:Promise<void>|undefined
function identity(){return (window as any).google?.accounts?.oauth2}
export function warmGoogle(){
 if(!hasGoogle||identity())return Promise.resolve()
 if(!loading)loading=new Promise<void>((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='https://accounts.google.com/gsi/client'
   script.async=true
   script.onload=()=>resolve()
   script.onerror=()=>{loading=undefined;reject(Error('Google 연결을 확인해 주세요.'))}
   document.head.appendChild(script)
 })
 return loading
}
export async function grant(scope:string){
 if(!clientId)throw Error('Google 계정 연결 설정이 필요해요.')
 if(!identity())await warmGoogle()
 return new Promise<string>((resolve,reject)=>{
   const fail=()=>reject(Error('Google 연결을 마치지 못했어요. 팝업을 허용한 뒤 다시 시도해 주세요.'))
   const g=identity()
   g.initTokenClient({client_id:clientId,scope,prompt:'select_account',include_granted_scopes:false,
     callback:(res:any)=>res?.access_token&&!res.error?resolve(res.access_token):fail(),
     error_callback:fail
   }).requestAccessToken()
 })
}
async function google(path:string,access:string,data?:unknown){
 const r=await fetch(path,{
   method:data?'POST':'GET',
   headers:{Authorization:'Bearer '+access,...(data?{'Content-Type':'application/json'}:{})},
   body:data?JSON.stringify(data):undefined,credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(26000)
 })
 if(!r.ok)throw Error('Google 연결과 권한을 확인해 주세요.')
 return r.json()
}
export async function mailProfile(){
 const access=await grant('openid email '+gmailScope)
 const u=await google('https://openidconnect.googleapis.com/v1/userinfo',access)
 if(!u.email_verified||typeof u.email!=='string'||!/^[^@\s<>]+@[^@\s<>]+$/.test(u.email))throw Error('받는 주소를 확인하지 못했어요.')
 return {address:u.email as string,access}
}
function encoded(s:string){
 const bytes=new TextEncoder().encode(s)
 let text=''
 for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return btoa(text)
}
export async function mailCodes(user:User,approved:{address:string,access:string}){
 const profile=await google('https://openidconnect.googleapis.com/v1/userinfo',approved.access)
 if(!profile.email_verified||profile.email!==approved.address)throw Error('받는 계정을 다시 확인해 주세요.')
 const {seats}=await api('roster',{},user.token)
 const room={code:user.code,title:user.title,class_name:user.className||'',school:user.school||''}
 const html=documentHTML(room,seats.map((s:{studentCode:string})=>s.studentCode.slice(-4)),location.origin)
 const subject=encoded('[WISH FILM] 수업 및 학생 코드 발급 내역')
 const raw=['To: '+approved.address,'Subject: =?UTF-8?B?'+subject+'?=','MIME-Version: 1.0',
   'Content-Type: text/html; charset=UTF-8','Content-Transfer-Encoding: base64','',encoded(html).match(/.{1,76}/g)!.join('\r\n')].join('\r\n')
 const result=await google('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',approved.access,
   {raw:encoded(raw).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')})
 if(!result.id)throw Error('Gmail에서 전송 내역을 확인해 주세요.')
 return seats.length
}
export async function saveSheet(u:User){
 const access=await grant(fileScope)
 const origin=location.origin
 const values=[
  ['WISH FILM','수업 참여 안내'],['학교명',u.school||'미입력'],
  ['수업명(과목명)',[u.className,u.title].filter(Boolean).join(' · ')],['수업 코드',u.code],
  ['학생 참여 링크',origin+'/?join='+u.code],['교사용 수업 관리',origin+'/?teacher='+u.code]
 ]
 const dark={red:.216,green:.098,blue:.035},cream={red:1,green:.987,blue:.953},blue={red:.725,green:.87,blue:.975}
 const rows=values.map((row,r)=>({values:row.map((v,c)=>({
   userEnteredValue:{stringValue:v},userEnteredFormat:{
    backgroundColor:r===0?dark:c===0||r===3?blue:cream,verticalAlignment:'MIDDLE',wrapStrategy:'WRAP',
    horizontalAlignment:c?'LEFT':'CENTER',
    textFormat:{fontSize:r===3&&c===1?17:11,bold:!r||!c||r===3,foregroundColor:!r?cream:dark,...(r>=4&&c===1?{link:{uri:v},underline:true}:{})}
   }
 }))}))
 const sheet=await google('https://sheets.googleapis.com/v4/spreadsheets',access,{
   properties:{title:'WISH FILM · '+(u.className||u.title)+' · '+u.code},
   sheets:[{properties:{title:'수업 안내',gridProperties:{rowCount:6,columnCount:2}},data:[
     {rowData:rows,columnMetadata:[{pixelSize:170},{pixelSize:530}],rowMetadata:rows.map(()=>({pixelSize:54}))}
   ]}]
 })
 if(!/^[A-Za-z0-9_-]+$/.test(sheet.spreadsheetId||''))throw Error('내 드라이브에서 저장 여부를 확인해 주세요.')
 return 'https://docs.google.com/spreadsheets/d/'+sheet.spreadsheetId+'/edit'
}
