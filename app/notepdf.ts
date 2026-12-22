import {Art,Images,cuts,layout,load,fieldRows,blobOf,paint} from './film'

const paper='#f6f0e8', ink='#342218', brown='#492a1b', cream='#fff8e9',pink='#fca0b2'
const display='"Note Display", Georgia, serif'
const no=(n:number)=>String(n).padStart(2,'0')
const serif='"Note Serif", "Times New Roman", serif'
const korean='Paperlogy, "Noto Sans KR Variable", sans-serif'
const mono='"Courier New", monospace'

export async function notePDF(d:Art,who:string,m:Images){
 const {PDFDocument}=await import('pdf-lib')
 const pdf=await PDFDocument.create()
 const name=who.trim().replace(/^0*(\d+)_/,'$1번  ')
 const chars=d.a.flat().join('')+d.first+d.note+name+d.title+
   cuts.map((c,i)=>c.ko+c.title+c.do+fieldRows(d,i).join('')).join('')+
   '회피하지 않고 해피하기 네 컷으로 보는 나의 1년 목표 설계서 내가 바라는 모습 나의 실천 계획 남길 장면 미래의 나에게 오늘부터 실천할 한 가지 무엇을 언제 말 행동'
 const [photos]=await Promise.all([
   Promise.all(d.pics.map(p=>p&&m[p.key]?load(m[p.key]):null)),
   ...['700 64px '+display,'400 40px '+serif,'italic 400 40px '+serif,
       ...[400,500,600,700,800].map(w=>w+' 26px '+korean)]
     .map(face=>document.fonts.load(face,chars+'Wish Note 0123456789').catch(()=>[]))
 ])
 // A4 at 300 dpi. Only keep one page canvas live, including in class exports.
 const c=document.createElement('canvas')
 c.width=2480;c.height=3508
 const g=c.getContext('2d')!
 g.scale(2,2);g.imageSmoothingQuality='high'
 const {cw,ch}=layout(d.frame)
 function font(size:number,style='500',family=korean){g.font=style+' '+size+'px '+family}
 function text(value:string,x:number,y:number,size:number,style='500',color=ink,limit=1096,align:CanvasTextAlign='left',family=korean){
   font(size,style,family);g.fillStyle=color;g.textAlign=align;g.textBaseline='middle'
   g.fillText(value,x,y,limit)
 }
 function box(x:number,y:number,w:number,h:number,color:string,r=0){
   g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
 }
 function wrap(value:string,max:number){
   const lines=['']
   for(const word of (value.trim()||'—').split(/\s+/)){
     const last=lines.at(-1)!,joined=last?last+' '+word:word
     if(g.measureText(joined).width<=max){lines[lines.length-1]=joined;continue}
     if(last)lines.push('')
     if(g.measureText(word).width<=max){lines[lines.length-1]=word;continue}
     for(const char of Array.from(word)){
       if(g.measureText(lines.at(-1)+char).width>max)lines.push('')
       lines[lines.length-1]+=char
     }
   }
   // Balance a short last line without breaking a Korean word.
   if(lines.length===2){
     const words=lines[0].split(' ')
     while(words.length>1){
       const next=words.at(-1)+' '+lines[1],left=words.slice(0,-1).join(' ')
       if(g.measureText(next).width>max||g.measureText(left).width<g.measureText(lines[1]).width)break
       lines[0]=left;lines[1]=next;words.pop()
     }
   }
   return lines
 }
 function group(i:number,j:number,width:number,size:number){
   const labels=fieldRows(d,i),legacy=i===2&&labels.length===6
   const breaks=[0,legacy?2:1,labels.length-1,labels.length]
   const line=Math.ceil(size*1.39)
   const caption=[cuts[i].title,cuts[i].do,'사진으로 남길 모습'][j]
   const rows=d.a[i].slice(breaks[j],breaks[j+1]).map((value,k)=>{
     const prefix=legacy&&j<2?labels[breaks[j]+k]:j!==1||labels.length===3?'':i===1?['무엇을','언제'][k]:i===3?['말','행동'][k]:String(k+1)
     const unit=Math.min(size,24)
     const inset=prefix?(legacy?148:unit*(i===1?4.57:i===3?3.78:1.68)):0
     font(size)
     const lines=wrap(value,width-inset)
     return {prefix,inset,lines,legacy}
   })
   const h=rows.reduce((v,r)=>v+line*r.lines.length,0)+Math.max(0,rows.length-1)*4
   return {rows,h,width,caption,size,line}
 }
 const margin=66,full=1108,right=1174
 const tags=['To Be','To Do','To Have']
 const subjects=['바라는 모습','실천할 일','남길 장면']
 function rule(x:number,y:number,w:number,opacity=1){
   g.save();g.globalAlpha=opacity;box(x,y,w,1.45,brown);g.restore()
 }
 function dot(x:number,y:number,r:number,color:string){
   g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=color;g.fill()
 }
 function star(x:number,y:number,r:number,color:string,tilt:number){
   g.save();g.translate(x,y);g.rotate(tilt);g.beginPath()
   for(let k=0;k<10;k++){
     const a=k*Math.PI/5-Math.PI/2,len=k%2?r*.48:r
     g.lineTo(Math.cos(a)*len,Math.sin(a)*len)
   }
   g.closePath();g.fillStyle=color;g.fill();g.restore()
 }
 function spaced(s:string,x:number,y:number,size:number,space:number,color:string,style='700'){
   font(size,style);g.fillStyle=color;g.textAlign='left';g.textBaseline='middle'
   for(const a of s){g.fillText(a,x,y);x+=g.measureText(a).width+space}
 }
 function motto(){
   g.save();g.translate(928,265);g.rotate(-.112);g.scale(.77,.77)
   box(-201,-69,412,159,'#210b0461')
   box(-206,-79,412,158,pink)
   text('회피하지 않고',-139,-25,44,'400','#241610')
   text('해피하기',-139,31,44,'400','#241610')
   const cx=-122+g.measureText('해피하기').width+19
   g.translate(cx,29);g.lineWidth=2.15;g.strokeStyle='#241610'
   g.beginPath();g.arc(0,0,21,0,Math.PI*2);g.stroke()
   dot(-7,-5,1.85,'#241610');dot(7,-5,1.85,'#241610')
   g.beginPath();g.arc(0,0,12,.14*Math.PI,.86*Math.PI);g.stroke()
   g.restore()
 }
 function header(){
   box(0,0,1240,1754,paper)
   box(margin,58,full,418,brown,6)
   // Small printed dots and the same scattered colours as the booth.
   for(let y=75;y<473;y+=24)for(let x=80;x<1170;x+=24)dot(x,y,1.7,'#ffdab52b')
   spaced('나의 1년 목표 설계서',110,112,23,1.6,cream,'600')
   if(name)text(name,1128,112,22,'500',cream,508,'right')
   dot(423,148,6,pink);dot(706,151,6,'#c4e9ad');dot(1129,333,7,'#bbdefc')
   dot(592,378,6,'#cfb9f6');dot(842,410,5,'#ffe196')
   star(694,222,21,'#ffe69b',-.22);star(980,156,16,'#bbdefc',.18)
   star(736,372,14,'#ffef9b',.22)
   font(125,'700',display)
   g.textBaseline='alphabetic';g.fillStyle=cream;g.textAlign='left'
   g.fillText('Wish Note',103,308,552)
   motto()
   const title=d.title.trim()
   if(title)text(title,111,422,31,'600',cream,603)
   else text('네 컷으로 보는 나의 1년',111,422,26,'500',cream)
   text(d.date,1128,423,25,'bold',cream,308,'right',mono)
 }
 // Keep markers on the first line. Long answers align with the text, not the marker.
 function marker(row:ReturnType<typeof group>['rows'][number],x:number,y:number,size:number){
   const {prefix,inset,legacy}=row
   if(legacy){
     text(prefix,x,y,Math.min(size-1,20),'600','#75503c',inset-7)
     return
   }
   const unit=Math.min(size,24),scale=unit/24
   g.save();g.translate(x,y);g.scale(scale,scale)
   if(/^\d+$/.test(prefix)){
     dot(14.5,0,14.5,brown)
     text(prefix,14.5,.5,19,'700',cream,22,'center')
   }else{
     const width=inset/scale-11
     box(0,-14.5,width,29,'#ffc4cd',14.5)
     g.save();g.translate(19,0)
     g.lineWidth=2.15;g.lineCap='round';g.lineJoin='round';g.strokeStyle=brown
     g.beginPath()
     if(prefix==='무엇을'){
       g.moveTo(-6,8);g.lineTo(-6,-8);g.lineTo(7,-8);g.lineTo(3,-3);g.lineTo(7,2);g.lineTo(-6,2)
     }else if(prefix==='언제'){
       g.arc(0,0,8.25,0,Math.PI*2)
       g.moveTo(0,-4.7);g.lineTo(0,0);g.lineTo(3.6,2.2)
     }else if(prefix==='말'){
       g.moveTo(-4,5);g.bezierCurveTo(-13,1,-9,-8,0,-8)
       g.bezierCurveTo(12,-8,12,6,0,6);g.lineTo(-5,9);g.closePath()
     }else{
       g.moveTo(-7,0);g.lineTo(-2,5);g.lineTo(7,-6)
     }
     g.stroke();g.restore()
     text(prefix,30+(width-38)/2,0,18.5,'700',brown,width-38,'center')
   }
   g.restore()
 }
 function body(b:ReturnType<typeof group>,x:number,y:number){
   const {size,width,line}=b
   for(const row of b.rows){
     if(row.prefix)marker(row,x,y+line/2,size)
     row.lines.forEach((s,k)=>text(s,x+row.inset,y+(k+.5)*line,size,'500',ink,width-row.inset))
     y+=line*row.lines.length+4
   }
 }
 function photo(i:number,x:number,y:number,maxW:number,maxH:number){
   const img=photos[i],p=d.pics[i]
   box(x,y,maxW,maxH,'#e9dfd3')
   if(!img||!p)return
   const ratio=p.z!==1||p.x!==0||p.y!==0?cw/ch:img.width/img.height
   const w=Math.min(maxW,maxH*ratio),h=w/ratio
   paint(g,img,{...p,lead:undefined},x+(maxW-w)/2,y+(maxH-h)/2,w,h)
 }
 function cutLabel(i:number,x:number,y:number){
   box(x,y-14,37,27,pink,1)
   text(no(i+1),x+18.5,y,20,'bold',ink,32,'center',mono)
   spaced(cuts[i].tag,x+50,y,19,2,brown,'800')
 }
 const cols=[{x:66,w:278},{x:378,w:459},{x:871,w:303}]
 const rowStart=596,rowEnd=1214
 function plan(size:number){
   const rows=cuts.map((_,i)=>{
     const parts=cols.map((col,j)=>group(i,j,col.w,size))
     const height=Math.max(parts[0].h+39,parts[1].h,parts[2].h)
     return {parts,height}
   })
   const room=rowEnd-rowStart-rows.reduce((v,r)=>v+r.height,0)
   return {rows,room}
 }
 function board({rows,room}:ReturnType<typeof plan>){
   cols.forEach(({x,w},j)=>{
     text(tags[j],x,538,61,'700',brown,w,'left',display)
     const indent=g.measureText(tags[j]).width+19
     text(subjects[j],x+indent,551,19,'500','#694b39',w-indent)
     rule(x,589,w)
   })
   let top=rowStart
   rows.forEach(({parts,height},i)=>{
     const h=height+room/4
     for(const [j,{x,w}] of cols.entries()){
       const y=top+(h-parts[j].h-(j===0?39:0))/2
       if(j===0)cutLabel(i,x,y+14)
       body(parts[j],x,y+(j===0?39:0))
       if(i!==3)rule(x,top+h,w,.4)
     }
     top+=h
   })
   const gap=16,w=(full-3*gap)/4
   for(let i=0;i<4;i++){
     const x=margin+(w+gap)*i
     photo(i,x,1240,w,w)
     text(no(i+1),x,1540,23,'bold',brown,40,'left',mono)
     text(cuts[i].ko,x+45,1540,22,'600')
   }
 }
 // When the three columns get tight, use one or two scenes per page and keep each photo next to its text.
 function detailPlan(i:number,size:number){
   const groups=tags.map((_,j)=>group(i,j,704,size))
   const height=groups.reduce((v,b)=>v+b.h+48,0)
   return {groups,height}
 }
 function detail(i:number,y:number,h:number){
   let size=27,layout=detailPlan(i,size)
   while(layout.height+86>h&&size>14)layout=detailPlan(i,--size)
   const gap=Math.min(36,(h-layout.height-52)/2)
   let lineY=y+(h-layout.height-2*gap)/2
   const start=y+(h-430)/2
   cutLabel(i,margin,start+18)
   text(cuts[i].ko,margin,start+75,30,'600')
   photo(i,margin,start+119,310,310)
   for(const [j,b] of layout.groups.entries()){
     text(tags[j],470,lineY+14,40,'700',brown,190,'left',display)
     const dx=g.measureText(tags[j]).width+16
     text(b.caption,470+dx,lineY+21,19,'600','#73513e',b.width-dx)
     body(b,470,lineY+48)
     lineY+=48+b.h+gap
   }
 }
 function footer(pg:number,total:number){
   const legacy=pg===0?d.first?.trim():''
   let message=d.note.trim()
   if(message&&!/^[“"‘「]/.test(message))message='“'+message+'”'
   const entry=(title:string,value:string,cy:number,maxRows:number,size:number,w:number)=>{
     font(size);let lines=wrap(value,w)
     while(lines.length>maxRows&&size>14){font(--size);lines=wrap(value,w)}
     text(title,margin,cy,20,'600',brown,178)
     lines.forEach((line,i)=>text(line,legacy?267:217,cy+(i-(lines.length-1)/2)*size*1.25,size,'500',ink,w))
   }
   rule(margin,1582,full)
   if(total>1)text(no(pg+1)+' / '+no(total),right,1701,18,'bold',brown,152,'right',mono)
   if(legacy){
     entry('오늘부터 실천할 한 가지',legacy,1630,3,18,898)
     if(message)entry('미래의 나에게',message,1700,2,19,772)
     return
   }
   if(message)entry('미래의 나에게',message,1644,3,25,691)
   text('Wish Film',right,1642,44,'italic 400',brown,213,'right',serif)
 }
 let size=25,base=plan(size)
 while(base.room<130&&size>20)base=plan(--size)
 const pages:number[][]=[]
 if(base.room>=130)pages.push([0,1,2,3])
 else for(const i of [0,2]){
   if([i,i+1].some(n=>detailPlan(n,20).height>442))pages.push([i],[i+1])
   else pages.push([i,i+1])
 }
 pdf.setTitle('WISH NOTE · 나의 1년 목표 설계서')
 for(const [pg,ids] of pages.entries()){
   header()
   if(ids.length===4)board(base)
   else{
     const height=1056/ids.length
     ids.forEach((i,k)=>{
       if(k)rule(margin,500+k*height,full,.52)
       detail(i,500+k*height,height)
     })
   }
   footer(pg,pages.length)
   const img=await pdf.embedJpg(await(await blobOf(c,'image/jpeg')).arrayBuffer())
   pdf.addPage([595.28,841.89]).drawImage(img,{x:0,y:0,width:595.28,height:841.89})
 }
 c.width=0
 return new Blob([new Uint8Array(await pdf.save())],{type:'application/pdf'})
}
