/** @type {import('next').NextConfig} */
const config={
  agentRules:false,
  poweredByHeader:false,
  devIndicators:false,
  serverExternalPackages:['pg'],
  async headers(){
    return [{source:'/:path*',headers:[
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
      {key:'X-Frame-Options',value:'SAMEORIGIN'},
      {key:'Cross-Origin-Opener-Policy',value:'same-origin-allow-popups'}
    ]}]
  }
}
export default config
