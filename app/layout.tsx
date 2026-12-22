import type { Metadata } from "next";
import '@fontsource/lilita-one/latin-400.css'
import '@fontsource-variable/noto-sans-kr'
import '@fontsource/pinyon-script/latin-400.css'
import '@fontsource/outfit/latin-800.css'
import "./globals.css"
import "./studio.css"
import "./activity.css"
import "./type.css"
import "./classroom.css"
import "./folder.css"
import "./desk.css"
import "./guide.css"
export const metadata:Metadata={title:"WISH FILM — 나의 미래 인생네컷",description:"1년 뒤, 내가 꿈꾸는 순간을 네 컷에 담아 보세요.",icons:{icon:"/favicon.svg"}}
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ko"><body>{children}</body></html>}
