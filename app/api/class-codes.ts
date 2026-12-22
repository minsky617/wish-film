// Codes are scoped to one class. Generate a new suffix for each seat, without duplicates.
export function makeSuffix(existing:string[]){
 const random=new Uint16Array(1)
 for(;;){
  const n=crypto.getRandomValues(random)[0]
  if(n>=60000)continue
  const key=String(n%10000).padStart(4,'0')
  if(!existing.includes(key))return key
 }
}
export function fillSeats(keys:string[],count:number){
 while(keys.length<count)keys.push(makeSuffix(keys))
 return keys
}
export const studentCode=(num:number,suffix:string)=>String(num).padStart(2,'0')+'-'+suffix
