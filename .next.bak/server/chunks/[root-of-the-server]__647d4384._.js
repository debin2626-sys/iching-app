module.exports=[93695,(e,t,r)=>{t.exports=e.x("next/dist/shared/lib/no-fallback-error.external.js",()=>require("next/dist/shared/lib/no-fallback-error.external.js"))},18622,(e,t,r)=>{t.exports=e.x("next/dist/compiled/next-server/app-page-turbo.runtime.prod.js",()=>require("next/dist/compiled/next-server/app-page-turbo.runtime.prod.js"))},56704,(e,t,r)=>{t.exports=e.x("next/dist/server/app-render/work-async-storage.external.js",()=>require("next/dist/server/app-render/work-async-storage.external.js"))},32319,(e,t,r)=>{t.exports=e.x("next/dist/server/app-render/work-unit-async-storage.external.js",()=>require("next/dist/server/app-render/work-unit-async-storage.external.js"))},24725,(e,t,r)=>{t.exports=e.x("next/dist/server/app-render/after-task-async-storage.external.js",()=>require("next/dist/server/app-render/after-task-async-storage.external.js"))},70406,(e,t,r)=>{t.exports=e.x("next/dist/compiled/@opentelemetry/api",()=>require("next/dist/compiled/@opentelemetry/api"))},85286,(e,t,r)=>{t.exports=e.x("@prisma/client-2cf463dfa30f0c76",()=>require("@prisma/client-2cf463dfa30f0c76"))},14775,e=>e.a(async(t,r)=>{try{let t=await e.y("pg-b7f030d276810eb1");e.n(t),r()}catch(e){r(e)}},!0),8132,e=>e.a(async(t,r)=>{try{var a=e.i(65671),n=e.i(86771),i=t([n]);[n]=i.then?(await i)():i;let l={yijing:"易经",daoist:"道家",all:"精选"};function o(e){let{status:t,icon:r,title:n,body:i,ctaText:o,ctaHref:s}=e,l=o&&s?`<a href="${s}" class="btn">${o}</a>`:"",d=`<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${n} - 51yijing.com</title>
<style>
* { box-sizing: border-box; }
body {
font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
background: linear-gradient(135deg, #f7f3e9 0%, #ede4d0 100%);
color: #3a2e1a;
margin: 0;
padding: 16px;
min-height: 100vh;
display: flex;
align-items: center;
justify-content: center;
}
.card {
max-width: 480px;
width: 100%;
padding: 48px 32px;
background: #ffffff;
border-radius: 16px;
box-shadow: 0 8px 32px rgba(139, 105, 20, 0.12);
text-align: center;
}
.icon { font-size: 64px; line-height: 1; margin-bottom: 20px; }
h1 { font-size: 24px; font-weight: 600; margin: 0 0 16px; color: #8b6914; }
p { font-size: 15px; line-height: 1.7; color: #555; margin: 0 0 8px; }
.btn {
display: inline-block;
margin-top: 28px;
padding: 12px 28px;
background: #8b6914;
color: #ffffff;
text-decoration: none;
border-radius: 8px;
font-size: 15px;
font-weight: 500;
transition: background 0.2s;
}
.btn:hover { background: #6f5210; }
.footer { margin-top: 32px; font-size: 12px; color: #999; }
</style>
</head>
<body>
<div class="card">
<div class="icon">${r}</div>
<h1>${n}</h1>
<p>${i}</p>
${l}
<div class="footer">51yijing.com \xb7 古典智慧每日推送</div>
</div>
</body>
</html>`;return new a.NextResponse(d,{status:t,headers:{"Content-Type":"text/html; charset=utf-8"}})}async function s(e){let t=e.nextUrl.searchParams.get("token");if(!t)return o({status:400,icon:"⚠️",title:"链接无效",body:"验证链接缺少必要参数,请通过订阅邮件中的链接打开。",ctaText:"返回订阅",ctaHref:"/zh/daily"});try{let e=await n.prisma.emailSubscription.findFirst({where:{verifyToken:t}});if(!e)return o({status:404,icon:"⚠️",title:"链接无效或已过期",body:"验证链接可能已被使用,或已失效。如需重新订阅,请返回订阅页重新提交。",ctaText:"重新订阅",ctaHref:"/zh/daily"});if(e.verified){let t=l[e.school]||"精选";return o({status:200,icon:"✓",title:"邮箱已验证",body:`您已订阅「每日古典智慧 \xb7 ${t}」,无需重复操作。每天早上 8:00(北京时间)我们将为您送上一则来自千年典籍的古典智慧。`,ctaText:"立即查看今日古典智慧 →",ctaHref:"/zh/daily"})}await n.prisma.emailSubscription.update({where:{id:e.id},data:{verified:!0,verifyToken:null}});let r=l[e.school]||"精选";return o({status:200,icon:"🎉",title:"订阅成功",body:`感谢您订阅「每日古典智慧 \xb7 ${r}」。我们将于每天早上 8:00(北京时间)为您送上一则来自千年典籍的古典智慧。`,ctaText:"立即查看今日古典智慧 →",ctaHref:"/zh/daily"})}catch(e){return console.error("[verify] Error:",e),o({status:500,icon:"⚠️",title:"系统错误",body:"服务器内部错误,请稍后重试。如问题持续,请联系网站管理员。",ctaText:"返回首页",ctaHref:"/zh"})}}e.s(["GET",()=>s]),r()}catch(e){r(e)}},!1),31624,e=>e.a(async(t,r)=>{try{var a=e.i(89658),n=e.i(73220),i=e.i(59170),o=e.i(44627),s=e.i(75666),l=e.i(17428),d=e.i(30698),c=e.i(4144),p=e.i(28324),u=e.i(65819),h=e.i(26382),x=e.i(68615),f=e.i(68715),g=e.i(15969),y=e.i(6660),v=e.i(93695);e.i(44641);var m=e.i(57569),b=e.i(8132),w=t([b]);[b]=w.then?(await w)():w;let C=new a.AppRouteRouteModule({definition:{kind:n.RouteKind.APP_ROUTE,page:"/api/daily/verify/route",pathname:"/api/daily/verify",filename:"route",bundlePath:""},distDir:".next",relativeProjectDir:"",resolvedPagePath:"[project]/.openclaw/workspace/developer/iching-app/src/app/api/daily/verify/route.ts",nextConfigOutput:"",userland:b}),{workAsyncStorage:T,workUnitAsyncStorage:k,serverHooks:A}=C;function R(){return(0,i.patchFetch)({workAsyncStorage:T,workUnitAsyncStorage:k})}async function E(e,t,r){C.isDev&&(0,o.addRequestMeta)(e,"devRequestTimingInternalsEnd",process.hrtime.bigint());let a="/api/daily/verify/route";a=a.replace(/\/index$/,"")||"/";let i=await C.prepare(e,t,{srcPage:a,multiZoneDraftMode:!1});if(!i)return t.statusCode=400,t.end("Bad Request"),null==r.waitUntil||r.waitUntil.call(r,Promise.resolve()),null;let{buildId:b,params:w,nextConfig:R,parsedUrl:E,isDraftMode:T,prerenderManifest:k,routerServerContext:A,isOnDemandRevalidate:P,revalidateOnlyGenerated:N,resolvedPathname:H,clientReferenceManifest:S,serverActionsManifest:O}=i,j=(0,d.normalizeAppPath)(a),q=!!(k.dynamicRoutes[j]||k.routes[H]),_=async()=>((null==A?void 0:A.render404)?await A.render404(e,t,E,!1):t.end("This page could not be found"),null);if(q&&!T){let e=!!k.routes[H],t=k.dynamicRoutes[j];if(t&&!1===t.fallback&&!e){if(R.experimental.adapterPath)return await _();throw new v.NoFallbackError}}let $=null;!q||C.isDev||T||($=H,$="/index"===$?"/":$);let U=!0===C.isDev||!q,I=q&&!U;O&&S&&(0,l.setManifestsSingleton)({page:a,clientReferenceManifest:S,serverActionsManifest:O});let D=e.method||"GET",M=(0,s.getTracer)(),z=M.getActiveScopeSpan(),F={params:w,prerenderManifest:k,renderOpts:{experimental:{authInterrupts:!!R.experimental.authInterrupts},cacheComponents:!!R.cacheComponents,supportsDynamicResponse:U,incrementalCache:(0,o.getRequestMeta)(e,"incrementalCache"),cacheLifeProfiles:R.cacheLife,waitUntil:r.waitUntil,onClose:e=>{t.on("close",e)},onAfterTaskError:void 0,onInstrumentationRequestError:(t,r,a,n)=>C.onRequestError(e,t,a,n,A)},sharedContext:{buildId:b}},K=new c.NodeNextRequest(e),B=new c.NodeNextResponse(t),G=p.NextRequestAdapter.fromNodeNextRequest(K,(0,p.signalFromNodeResponse)(t));try{let i=async e=>C.handle(G,F).finally(()=>{if(!e)return;e.setAttributes({"http.status_code":t.statusCode,"next.rsc":!1});let r=M.getRootSpanAttributes();if(!r)return;if(r.get("next.span_type")!==u.BaseServerSpan.handleRequest)return void console.warn(`Unexpected root span type '${r.get("next.span_type")}'. Please report this Next.js issue https://github.com/vercel/next.js`);let n=r.get("next.route");if(n){let t=`${D} ${n}`;e.setAttributes({"next.route":n,"http.route":n,"next.span_name":t}),e.updateName(t)}else e.updateName(`${D} ${a}`)}),l=!!(0,o.getRequestMeta)(e,"minimalMode"),d=async o=>{var s,d;let c=async({previousCacheEntry:n})=>{try{if(!l&&P&&N&&!n)return t.statusCode=404,t.setHeader("x-nextjs-cache","REVALIDATED"),t.end("This page could not be found"),null;let a=await i(o);e.fetchMetrics=F.renderOpts.fetchMetrics;let s=F.renderOpts.pendingWaitUntil;s&&r.waitUntil&&(r.waitUntil(s),s=void 0);let d=F.renderOpts.collectedTags;if(!q)return await (0,x.sendResponse)(K,B,a,F.renderOpts.pendingWaitUntil),null;{let e=await a.blob(),t=(0,f.toNodeOutgoingHttpHeaders)(a.headers);d&&(t[y.NEXT_CACHE_TAGS_HEADER]=d),!t["content-type"]&&e.type&&(t["content-type"]=e.type);let r=void 0!==F.renderOpts.collectedRevalidate&&!(F.renderOpts.collectedRevalidate>=y.INFINITE_CACHE)&&F.renderOpts.collectedRevalidate,n=void 0===F.renderOpts.collectedExpire||F.renderOpts.collectedExpire>=y.INFINITE_CACHE?void 0:F.renderOpts.collectedExpire;return{value:{kind:m.CachedRouteKind.APP_ROUTE,status:a.status,body:Buffer.from(await e.arrayBuffer()),headers:t},cacheControl:{revalidate:r,expire:n}}}}catch(t){throw(null==n?void 0:n.isStale)&&await C.onRequestError(e,t,{routerKind:"App Router",routePath:a,routeType:"route",revalidateReason:(0,h.getRevalidateReason)({isStaticGeneration:I,isOnDemandRevalidate:P})},!1,A),t}},p=await C.handleResponse({req:e,nextConfig:R,cacheKey:$,routeKind:n.RouteKind.APP_ROUTE,isFallback:!1,prerenderManifest:k,isRoutePPREnabled:!1,isOnDemandRevalidate:P,revalidateOnlyGenerated:N,responseGenerator:c,waitUntil:r.waitUntil,isMinimalMode:l});if(!q)return null;if((null==p||null==(s=p.value)?void 0:s.kind)!==m.CachedRouteKind.APP_ROUTE)throw Object.defineProperty(Error(`Invariant: app-route received invalid cache entry ${null==p||null==(d=p.value)?void 0:d.kind}`),"__NEXT_ERROR_CODE",{value:"E701",enumerable:!1,configurable:!0});l||t.setHeader("x-nextjs-cache",P?"REVALIDATED":p.isMiss?"MISS":p.isStale?"STALE":"HIT"),T&&t.setHeader("Cache-Control","private, no-cache, no-store, max-age=0, must-revalidate");let u=(0,f.fromNodeOutgoingHttpHeaders)(p.value.headers);return l&&q||u.delete(y.NEXT_CACHE_TAGS_HEADER),!p.cacheControl||t.getHeader("Cache-Control")||u.get("Cache-Control")||u.set("Cache-Control",(0,g.getCacheControlHeader)(p.cacheControl)),await (0,x.sendResponse)(K,B,new Response(p.value.body,{headers:u,status:p.value.status||200})),null};z?await d(z):await M.withPropagatedContext(e.headers,()=>M.trace(u.BaseServerSpan.handleRequest,{spanName:`${D} ${a}`,kind:s.SpanKind.SERVER,attributes:{"http.method":D,"http.target":e.url}},d))}catch(t){if(t instanceof v.NoFallbackError||await C.onRequestError(e,t,{routerKind:"App Router",routePath:j,routeType:"route",revalidateReason:(0,h.getRevalidateReason)({isStaticGeneration:I,isOnDemandRevalidate:P})},!1,A),q)throw t;return await (0,x.sendResponse)(K,B,new Response(null,{status:500})),null}}e.s(["handler",()=>E,"patchFetch",()=>R,"routeModule",()=>C,"serverHooks",()=>A,"workAsyncStorage",()=>T,"workUnitAsyncStorage",()=>k]),r()}catch(e){r(e)}},!1)];

//# sourceMappingURL=%5Broot-of-the-server%5D__647d4384._.js.map