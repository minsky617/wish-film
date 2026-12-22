import type {Art,Images} from './film'
export type LocalDraft={doc:Art,images:Images,version:string,when:number}
type Head=Omit<LocalDraft,'images'>
const table='current'
let opening:Promise<IDBDatabase>|null=null
function openDrafts(){
 if(!opening){
  opening=new Promise<IDBDatabase>((resolve,reject)=>{
   const connection=indexedDB.open('wish-film-personal',1)
   connection.onupgradeneeded=()=>connection.result.createObjectStore(table)
   connection.onblocked=connection.onerror=()=>reject(new Error('저장 공간을 열지 못했어요.'))
   connection.onsuccess=()=>{
    connection.result.onversionchange=()=>{connection.result.close();opening=null}
    resolve(connection.result)
   }
  })
  opening.catch(()=>{opening=null})
 }
 return opening
}
export async function readLocal(){
 const db=await openDrafts()
 return new Promise<LocalDraft|null>((resolve,reject)=>{
  const tx=db.transaction(table,'readonly'),store=tx.objectStore(table)
  const get=store.get('info')
  let draft:LocalDraft|null=null
  get.onsuccess=()=>{
   const info=get.result as Head|undefined
   if(!info)return
   const images:Images={}
   draft={...info,images}
   for(const p of info.doc.pics)if(p){
    const read=store.get(p.key)
    read.onsuccess=()=>{if(typeof read.result==='string')images[p.key]=read.result;else tx.abort()}
   }
  }
  tx.oncomplete=()=>resolve(draft)
  tx.onabort=()=>reject(new Error('저장한 작업을 열지 못했어요.'))
 })
}
// Keep the pictures and their positions in a single transaction, including replacement and deletion.
export async function writeLocal(version:string,doc:Art|null,images:Images={}){
 const db=await openDrafts()
 return new Promise<string>((resolve,reject)=>{
  const tx=db.transaction(table,'readwrite'),store=tx.objectStore(table),get=store.get('info')
  const next=crypto.randomUUID()
  let conflict=false
  get.onsuccess=()=>{
   const old=get.result as Head|undefined
   if((old?.version||'')!==version){conflict=true;tx.abort();return}
   if(!doc){store.clear();return}
   for(const pic of old?.doc.pics||[])if(pic&&!doc.pics.some(p=>p?.key===pic.key))store.delete(pic.key)
   for(const pic of doc.pics)if(pic&&!old?.doc.pics.some(p=>p?.key===pic.key)){
    if(!images[pic.key]?.startsWith('data:image/jpeg;')){tx.abort();return}
    store.put(images[pic.key],pic.key)
   }
   store.put({doc,version:next,when:Date.now()},'info')
  }
  tx.oncomplete=()=>resolve(next)
  tx.onabort=()=>reject(new Error(conflict?'다른 탭에서 작업이 변경됐어요. 이 탭을 닫고 마지막으로 저장한 작업을 열어 주세요.':'저장 공간이 부족해요. 이 기기의 저장 공간을 확인해 주세요.'))
 })
}
