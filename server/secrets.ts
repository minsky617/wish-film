import { createCipheriv,createDecipheriv,createHmac,randomBytes,randomInt,pbkdf2,timingSafeEqual } from 'node:crypto'
import {promisify} from 'node:util'
const stretch=promisify(pbkdf2)
export const token=()=>randomBytes(32).toString('hex')
export const id=()=>randomBytes(16).toString('hex')
export const digits=(min=0)=>String(randomInt(min,1000000)).padStart(6,'0')
const master=()=>Buffer.from(process.env.WISH_SECRET!,'hex')
export const hashed=(text:string)=>createHmac('sha256',master()).update(text).digest('hex')
export async function hashPin(pin:string,salt=id()){
 const key=await stretch(hashed('pin/'+pin),salt,600000,32,'sha256')
 return salt+'.'+key.toString('hex')
}
export async function verifyPin(pin:string,saved:string){
 const attempt=await hashPin(pin,saved.split('.')[0])
 return attempt.length===saved.length && timingSafeEqual(Buffer.from(attempt),Buffer.from(saved))
}
const seatKey=()=>Buffer.from(hashed('wish-film-v1/seat-encryption'),'hex')
export function protect(code:string,values:string[]){
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',seatKey(),iv)
 cipher.setAAD(Buffer.from(code))
 const data=Buffer.concat([cipher.update(JSON.stringify(values),'utf8'),cipher.final()])
 return Buffer.concat([iv,cipher.getAuthTag(),data]).toString('base64')
}
export function reveal(code:string,encrypted:string):string[]{
 const raw=Buffer.from(encrypted,'base64')
 const decipher=createDecipheriv('aes-256-gcm',seatKey(),raw.subarray(0,12))
 decipher.setAAD(Buffer.from(code))
 decipher.setAuthTag(raw.subarray(12,28))
 return JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)),decipher.final()]).toString('utf8'))
}
