import {html,csp} from './generated.mjs';
const origin='https://flyz.dev';
export default {
 fetch(request) {
  const url=new URL(request.url);
  const headers={
   'Cache-Control':'no-store',
   'Content-Security-Policy':csp,
   'X-Content-Type-Options':'nosniff',
   'X-Robots-Tag':'noindex, follow',
   'Referrer-Policy':'no-referrer',
   'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
  };
  if (url.origin!==origin || !['/mcp','/mcp/'].includes(url.pathname))
    return new Response(null,{status:404,headers});
  if (!['GET','HEAD'].includes(request.method))
    return new Response(null,{status:405,headers:{...headers,Allow:'GET, HEAD'}});
  if (url.pathname==='/mcp')
    return new Response(null,{status:308,headers:{...headers,Location:origin+'/mcp/'}});
  return new Response(request.method==='HEAD'?null:html,{
   headers:{...headers,'Content-Type':'text/html; charset=utf-8'},
  });
 }
};
