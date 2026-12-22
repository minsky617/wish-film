import {stickerSizes} from './stickerSizes'
export const frames=[
 {name:'세로',hint:'2×2 세로형',photo:'세로 사진',tip:'얼굴과 소품이 위아래로 보이게 세로로 찍거나, 양옆에 여백이 있는 사진을 골라 보세요.',w:900,h:1600,cols:2},
 {name:'와이드',hint:'2×2 가로형',photo:'가로로 긴 사진',tip:'인물과 소품을 나란히 담아 보세요. 위아래가 잘려도 중요한 부분이 보이는 사진이 좋아요.',w:1600,h:900,cols:2},
 {name:'롱컷',hint:'세로 한 줄',photo:'가로 사진',tip:'필름은 세로로 길지만 한 칸은 가로로 넓어요. 주변 풍경까지 담아 가로로 찍거나 골라 보세요.',w:680,h:2020,cols:1},
 {name:'파노라마',hint:'가로 한 줄',photo:'정사각형에 가까운 사진',tip:'한 칸은 정사각형에 가까워요. 인물이나 소품이 가운데에 오도록 찍거나 골라 보세요.',w:2160,h:670,cols:4}
]
export const colors=['#ffe9a0','#ffacc8','#acd6f4','#b8ebd5','#d8c4fe','#fffdf4','#282428','#ff7668']
export const stickers=['해냈다!','나를 믿어','행운의 클로버','씩씩한 호랑이','별을 안은 고양이','책 읽는 펭귄','꿈은 크게','무지개와 귤','잘하고 있어','할 수 있어!','도전!','내가 주인공','행운 가득','연필 든 개구리','달 위의 우주 토끼','응원하는 수달','사진 찍는 딸기','최고야!','두근두근 하트','꿈을 향한 로켓']
export const glyphs=['🌼','⭐','💗','🍒','🎀','🌈','🦋','🍀']
export const cuts=[
 {tag:'WILL',ko:'성취의 순간',title:'나의 도전 목표',do:'나의 실천 계획',hint:'그동안 망설였던 일이나 한 번쯤 꼭 해 보고 싶었던 일을 떠올려 보세요.',q:['1년 안에 새롭게 도전해 보고 싶은 일이나 꼭 이루고 싶은 목표는?','목표를 이루기 위해 실천할 수 있는 일 3가지는?','목표를 이룬 순간, 사진으로 남기고 싶은 내 모습은?'],fields:[['도전하고 싶은 목표'],['실천할 일 1','실천할 일 2','실천할 일 3'],['사진으로 남길 모습']],ex:['수학 시험에서 90점 이상 받기','지난 시험에서 자주 틀린 문제 유형 찾기','평일마다 같은 유형의 문제 3개씩 풀기','일요일마다 틀린 문제를 다시 풀어 보기','목표 점수를 넘긴 수학 시험지를 들고 활짝 웃는 나']},
 {tag:'INTEREST',ko:'몰입의 순간',title:'나의 관심사',do:'나의 버킷리스트',hint:'하다 보면 어느새 시간이 훌쩍 지나 있는 일은 무엇인가요?',q:['누가 시키지 않아도 시간 가는 줄 모르고 빠져드는 일은?','좋아하는 일로 나만의 버킷리스트를 만든다면, 가장 먼저 해 보고 싶은 것은?','좋아하는 일에 푹 빠진 순간, 사진으로 남기고 싶은 내 모습은?'],fields:[['내가 좋아하는 일'],['해 보고 싶은 활동','경험해 보고 싶은 시기'],['사진으로 남길 모습']],ex:['부품을 조립해 움직이는 로봇 만들기','로봇 동아리에서 나만의 로봇 자동차 만들기','이번 여름방학','로봇 자동차에 바퀴를 달며 조립에 푹 빠진 나']},
 {tag:'SKILL',ko:'성장의 순간',title:'더 잘하고 싶은 일',do:'나의 실천 계획',hint:'조금씩 연습해서 더 잘하고 싶은 일을 떠올려 보세요.',q:['지금은 조금 서툴지만, 1년 뒤에는 더 잘하고 싶은 일은?','실력을 키우기 위해 꾸준히 실천할 일 3가지는?','한층 성장한 내 실력이 드러나는 순간은?'],fields:[['더 잘하고 싶은 일'],['실천할 일 1','실천할 일 2','실천할 일 3'],['사진으로 남길 모습']],ex:['로봇이 선을 따라 달리도록 직접 코딩하기','매주 센서 사용법을 하나씩 익히기','동아리 시간마다 코드를 바꿔 가며 시험해 보기','로봇이 선을 벗어나면 원인과 해결 방법 기록하기','내가 짠 코드로 로봇 자동차가 곡선을 따라 달리는 순간']},
 {tag:'HEART',ko:'행복의 순간',title:'내가 바라는 관계',do:'마음을 전하는 작은 실천',hint:'곁에 있으면 마음이 따뜻해지는 사람을 떠올려 보세요.\n이름은 쓰지 않아도 돼요.',q:['1년 뒤, 소중한 사람에게 “난 어떤 사람이야?”라고 묻는다면 듣고 싶은 답은?','그런 사람이 되기 위해 평소 실천할 수 있는 말과 행동은?','소중한 사람과 함께 사진 한 장에 담고 싶은 행복한 순간은?'],fields:[['듣고 싶은 한마디'],['내가 먼저 건넬 말','내가 먼저 실천할 행동'],['사진으로 남길 모습']],ex:['너랑 저녁을 먹으면 하루의 피로가 싹 풀려.','“오늘 하루는 어땠어요?”','저녁 식탁을 함께 차리고 가족의 이야기 듣기','가족과 저녁을 먹으며 오늘 있었던 일로 웃는 나']}
]
export type Pic={key:string,z:number,x:number,y:number,lead?:"boy"|"girl",cut?:number}
export type Art={step:number;frame:number;color:number;title:string;note:string;date:string;label:string;a:string[][];pics:(Pic|null)[];stickers:{x:number;y:number;t:number}[];first:string}
export type Images=Record<string,string>
// Earlier submissions retain the prompts under which they were written.
export function fieldRows(d:Art,i:number){
 if(i===2&&d.a[i].length===6)return ['지금의 내 수준','1년 뒤 도달하고 싶은 수준','무엇을','얼마나 자주','한 번에 얼마나','사진으로 남길 모습']
 if(i===3&&d.a[i].length===3)return ['듣고 싶은 한마디','내가 먼저 건넬 말과 행동','사진으로 남길 모습']
 return cuts[i].fields.flat()
}
export function resumeArt(d:Art):Art {
 const a=d.a.map(r=>r.slice())
 if(a[2].length===6){
 const [current,goal,action,freq,time,scene]=a[2]
 a[2]=[[current,goal].filter(Boolean).join(' → '),[action,freq,time].filter(Boolean).join(' · '),'','',scene]
 }
 if(a[3].length===3){
 const [wish,both,scene]=a[3],split=both.indexOf(' · ')
 // Keep the complete earlier answer when a split would be speculative.
 a[3]=split>0?[wish,both.slice(0,split),both.slice(split+3),scene]:[wish,'',both,scene]
 }
 return {...d,a}
}
export function blank(label=''):Art{
 const d=new Date();d.setFullYear(d.getFullYear()+1)
 return {step:2,frame:0,color:2,title:'',note:'',label,date:[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('. '),a:cuts.map(c=>c.ex.map(()=>'')),pics:[null,null,null,null],stickers:[],first:''}
}
export function layout(f:number){
 const {w,h,cols}=frames[f],u=Math.min(w,h),gap=Math.round(u*.018),pad=Math.round(u*.037),bottom=Math.round(u*(f===3?.23:f===1?.195:.30)),cw=(w-pad*2-gap*(cols-1))/cols,ch=(h-bottom-pad-gap*(4/cols-1))/(4/cols)
 return {w,h,u,gap,pad,bottom,cw,ch,slots:cuts.map((_,i)=>[pad+i%cols*(cw+gap),pad+Math.floor(i/cols)*(ch+gap)])}
}
export type Sticker=Art['stickers'][number]
export function stickerRect(frame:number,s:Sticker){
 const {w,h}=frames[frame],u=Math.min(w,h)
 const [iw,ih]=stickerSizes[s.t-8]||[1,1]
 const scale=u*(s.t<8?.103:iw/ih>1.28?.295:.191)/Math.max(iw,ih)
 const width=iw*scale/w,height=ih*scale/h
 const left=Math.min(1-width,Math.max(0,s.x-width/2)),top=Math.min(1-height,Math.max(0,s.y-height/2))
 return {left,top,width,height,x:left+width/2,y:top+height/2}
}
export async function api(op:string,data:any={},token='',manager=''){
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json',...(manager?{'X-Wish-Desk':manager}:{}),...(token?{'X-Wish-Session':token}:{})},body:JSON.stringify({op,...data})})
 if(op==='image'&&r.ok)return URL.createObjectURL(await r.blob())
 const result:any=await r.json().catch(()=>({error:'수업 서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.'}))
 if(result.error||!r.ok)throw new Error(result.error||'요청을 처리하지 못했어요.')
 return result
}
export async function images(doc:Art,token:string,num:number,one?:number):Promise<Images>{
 const map:Images={}
 await Promise.all(doc.pics.map(async(p,i)=>{if(p&&(one===undefined||one===i))map[p.key]=await api('image',{key:p.key,num},token)}))
 return map
}
export function clearImages(m:Images){Object.values(m).forEach(u=>{if(u.startsWith('blob:')) URL.revokeObjectURL(u)})}
export function load(src:string):Promise<HTMLImageElement>{return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('이미지를 열 수 없어요. JPG, PNG, WebP 사진을 골라 주세요.'));img.src=src})}
export async function photo(file:File){
 if(file.size>27000000)throw new Error('사진은 25MB 이내로 골라 주세요.')
 const url=URL.createObjectURL(file)
 try{
 const i=await load(url),ratio=Math.min(1,1560/Math.max(i.width,i.height))
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*ratio));c.height=Math.max(1,Math.round(i.height*ratio))
 const ctx=c.getContext('2d')!;ctx.fillStyle='#fffaf1';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(i,0,0,c.width,c.height)
 for(const q of [.9,.8,.65,.52]){const jpg=c.toDataURL('image/jpeg',q);if(jpg.length<=1900000)return jpg}
 throw new Error('조금 더 작은 사진을 골라 주세요.')
 }finally{URL.revokeObjectURL(url)}
}
export function photoScale(p:Pic,w:number,h:number,img:HTMLImageElement){
 const fit=(p.lead==='boy'||p.lead==='girl')&&Math.max(w/h,h/w)>1.12
 return (fit?Math.min:Math.max)(w/img.width,h/img.height)*p.z
}
export function paint(c:CanvasRenderingContext2D,img:HTMLImageElement,pic:Pic,x:number,y:number,w:number,h:number){
 const zoom=photoScale(pic,w,h,img),ew=zoom*img.width,eh=zoom*img.height
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 if(pic.lead&&(ew<w-1||eh<h-1)){
 const cut=cuts[pic.cut??0]||cuts[0]
 const horizontal=w>h,space=horizontal?w-ew:h-eh,sz=Math.min(w,h)
 c.save()
 c.translate(x+w/2,y+h/2)
 const edge=(Math.max(w,h)-space/2)/2
 c.fillStyle='#fffdf3';c.fillRect(-w/2,-h/2,w,h)
 if(space>sz*.22){
 c.textAlign='center';c.textBaseline='middle'
 const short=space/2
 if(horizontal){
 const middle=short>=sz*.36
 c.fillStyle=['#bcdef7','#ffebaa','#dfd3f7','#bdecd8'][pic.cut??0]||'#bcdef7'
 c.beginPath();c.arc(-edge,0,Math.min(sz*.154,short*.39),0,Math.PI*2);c.fill()
 c.fillStyle='#382520'
 c.font=Math.min(sz*.185,short*.54)+'px "Lilita One",sans-serif'
 c.fillText(cut.tag.charAt(0),-edge,0)
 const words=middle?cut.ko.split(' '):Array.from(cut.ko.split('의')[0])
 c.font='600 '+(middle?sz*.11:Math.min(short*.6,sz*.113))+'px Paperlogy,sans-serif'
 words.forEach((word,i)=>c.fillText(word,edge,(i-(words.length-1)*.5)*sz*.15,short*.88))
 }else{
 c.font=(sz*.089)+'px "Lilita One",sans-serif';c.fillStyle='#382520'
 c.fillText(cut.tag,0,-edge,sz*.7)
 c.font='600 '+(sz*.084)+'px Paperlogy,sans-serif';c.fillText(cut.ko,0,edge,sz*.65)
 for(const dx of [-1,1]){c.fillStyle='#84afd3';c.beginPath();c.arc(sz*.38*dx,-edge,sz*.014,0,Math.PI*2);c.fill()}
 }
 }
 c.restore()
 }
 c.drawImage(img,x+(w-ew)*(ew>w?1-pic.x:1)/2,y+(h-eh)*(eh>h?1-pic.y:1)/2,ew,eh);c.restore()
}
async function prepareKorean(text:string){
 await Promise.all([500,600,700].map(weight=>document.fonts.load(weight+' 32px Paperlogy, "Noto Sans KR Variable", sans-serif',text))).catch(()=>{})
}
export async function renderArt(d:Art,m:Images,mode='personal',scale=1){
 const chosen=/^[0-3]$/.test(mode)?Number(mode):-1
 const {w,h,u,bottom,pad,cw,ch,slots}=layout(d.frame)
 const canvas=document.createElement('canvas')
 canvas.width=(chosen>=0?cw:w)*scale;canvas.height=(chosen>=0?ch:h)*scale
 const c=canvas.getContext('2d')!;c.scale(scale,scale)
 c.fillStyle=colors[d.color];c.fillRect(0,0,w,h)
 await Promise.all([prepareKorean((d.title||'나의 인생네컷')+d.note+d.label+'미래의 나'),document.fonts.load('32px "Lilita One"','WISH FILM')]).catch(()=>{})
 await Promise.all(d.pics.map(async(p,i)=>{if(!p||(chosen!==-1&&i!==chosen))return
 const [x,y]=slots[i],img=await load(m[p.key]);paint(c,img,p,chosen===-1?x:0,chosen===-1?y:0,cw,ch)}))
 if(chosen>=0)return canvas
 const ink=d.color===6?'#fff8e6':'#241e20'
 c.textBaseline='middle';c.textAlign='center';c.fillStyle=ink
 const word=d.title.trim()||'WISH FILM'
 const short=d.frame===1||d.frame===3
 const main=short?u*.061:u*.074
 c.font=d.title.trim()?'700 '+main+'px Paperlogy, "Noto Sans KR Variable", sans-serif':main+'px "Lilita One"'
 c.fillText(word,w/2,h-bottom*.74,w-pad*2)
 c.font='600 '+Math.round(u*.036)+'px Paperlogy, "Noto Sans KR Variable", sans-serif'
 if(mode==='personal')c.fillText(d.note,w/2,h-bottom*.45,w-pad*2)
 c.font='500 '+Math.round(u*.029)+'px Paperlogy, "Noto Sans KR Variable", sans-serif';c.textAlign='left'
 c.fillText('WISH FILM'+(mode==='personal'&&d.label?'   /   '+d.label:''),pad,h-bottom*.19,w*.6)
 c.textAlign='right';c.fillText(d.date,w-pad,h-bottom*.19)
 c.textAlign='center'
 const decals=await Promise.all(d.stickers.map(s=>s.t<8?null:load('/stickers/'+(s.t-8)+'.png')))
 d.stickers.forEach((s,i)=>{
  const im=decals[i]
  const rect=stickerRect(d.frame,s)
  if(!im){c.font=Math.round(u*.103)+'px sans-serif';c.fillText(glyphs[s.t],w*rect.x,h*rect.y);return}
  c.drawImage(im,w*rect.left,h*rect.top,w*rect.width,h*rect.height)
 })
 return canvas
}
export function blobOf(c:HTMLCanvasElement,type='image/png'):Promise<Blob>{return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('이미지를 저장할 수 없어요.')),type,.94))}
export function saveFile(file:Blob,name:string){
 const url=URL.createObjectURL(file),el=document.createElement('a');el.href=url;el.download=name;el.target='_blank';document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),45000)
}
export {notePDF} from "./notepdf"
