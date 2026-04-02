(()=>{var e={};e.id=137,e.ids=[137],e.modules={2934:e=>{"use strict";e.exports=require("next/dist/client/components/action-async-storage.external.js")},4580:e=>{"use strict";e.exports=require("next/dist/client/components/request-async-storage.external.js")},5869:e=>{"use strict";e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},399:e=>{"use strict";e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},5315:e=>{"use strict";e.exports=require("path")},7360:e=>{"use strict";e.exports=require("url")},9771:(e,t,s)=>{"use strict";s.r(t),s.d(t,{GlobalError:()=>n.a,__next_app__:()=>m,originalPathname:()=>c,pages:()=>d,routeModule:()=>p,tree:()=>u}),s(6373),s(114),s(5866);var a=s(3191),i=s(8716),l=s(7922),n=s.n(l),r=s(5231),o={};for(let e in r)0>["default","tree","pages","GlobalError","originalPathname","__next_app__","routeModule"].indexOf(e)&&(o[e]=()=>r[e]);s.d(t,o);let u=["",{children:["assistant",{children:["__PAGE__",{},{page:[()=>Promise.resolve().then(s.bind(s,6373)),"/root/.openclaw/workspace/saas-builds/high-school-ad-ai/app/assistant/page.tsx"]}]},{metadata:{icon:[async e=>(await Promise.resolve().then(s.bind(s,7481))).default(e)],apple:[],openGraph:[],twitter:[],manifest:void 0}}]},{layout:[()=>Promise.resolve().then(s.bind(s,114)),"/root/.openclaw/workspace/saas-builds/high-school-ad-ai/app/layout.tsx"],"not-found":[()=>Promise.resolve().then(s.t.bind(s,5866,23)),"next/dist/client/components/not-found-error"],metadata:{icon:[async e=>(await Promise.resolve().then(s.bind(s,7481))).default(e)],apple:[],openGraph:[],twitter:[],manifest:void 0}}],d=["/root/.openclaw/workspace/saas-builds/high-school-ad-ai/app/assistant/page.tsx"],c="/assistant/page",m={require:s,loadChunk:()=>Promise.resolve()},p=new a.AppPageRouteModule({definition:{kind:i.x.APP_PAGE,page:"/assistant/page",pathname:"/assistant",bundlePath:"",filename:"",appPaths:[]},userland:{loaderTree:u}})},8424:(e,t,s)=>{Promise.resolve().then(s.bind(s,1743))},1743:(e,t,s)=>{"use strict";s.r(t),s.d(t,{default:()=>o});var a=s(326),i=s(7577),l=s(1107);let n=[{label:"Roster by sport",prompt:"How many athletes do we have in each sport?"},{label:"Upcoming games",prompt:"What are our upcoming games this week?"},{label:"Eligibility issues",prompt:"Show me any eligibility issues"},{label:"Budget summary",prompt:"What is our current budget status?"},{label:"Coaches list",prompt:"Who are our coaches?"}],r=e=>{let t=e.toLowerCase();if(t.includes("roster")||t.includes("how many")||t.includes("athletes in")||t.includes("breakdown")){let e=l.sl.map(e=>{let t=l.nP.filter(t=>t.sports.includes(e.id)).length;return`${e.name}: ${t} athletes`});return`📊 **Roster Breakdown**

${e.join("\n")}

**Total: ${l.nP.length} athletes across ${l.sl.length} sports**`}if(t.includes("upcoming")||t.includes("game")||t.includes("schedule")||t.includes("next")){let e=l.N0.filter(e=>new Date(e.startTime)>=new Date&&!e.cancelled).sort((e,t)=>new Date(e.startTime).getTime()-new Date(t.startTime).getTime()).slice(0,5);return 0===e.length?"\uD83D\uDCC5 No upcoming games scheduled.":`🏆 **Your Upcoming Events**

${e.map(e=>{let t=l.sl.find(t=>t.id===e.sportId);return`**${t?.name}**: ${e.title}
📅 ${new Date(e.startTime).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})} at ${new Date(e.startTime).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}
📍 ${e.location}`}).join("\n\n")}`}if(t.includes("eligibility")||t.includes("eligible")||t.includes("ineligible")||t.includes("issues")){let e=l.BO.filter(e=>"eligible"!==e.status);return 0===e.length?"✅ **Eligibility Status**\n\nAll eligibility checks are passing!\n\nAll 8 athletes across all sports meet MSHSL requirements.":`⚠️ **Eligibility Alert**

Found ${e.length} eligibility item(s) requiring attention.

Visit the Eligibility page for details.`}if(t.includes("budget")||t.includes("money")||t.includes("spending")||t.includes("cost")){let e=l.BL.reduce((e,t)=>e+t.amount,0),t=l.BL.filter(e=>e.approved).reduce((e,t)=>e+t.amount,0),s=e-t;return`💰 **Budget Overview (2024-25)**

• **Total Budget:** $${e.toLocaleString()}
• **Approved:** $${t.toLocaleString()}
• **Pending:** $${s.toLocaleString()}

${s>0?`⚠️ ${l.BL.filter(e=>!e.approved).length} request(s) waiting for approval.`:"✅ All budgets approved!"}`}return t.includes("coach")||t.includes("who is")||t.includes("staff")?`👨‍🏫 **Coaching Staff**

• **Mike Johnson** - Football
• **Sarah Smith** - Volleyball & Girls Basketball
• **David Chen** - Cross Country & Track

Visit the Sports page for full contact details.`:t.includes("compliance")||t.includes("mshsl")||t.includes("pirl")||t.includes("rules")?`📋 **MSHSL & PIRL Compliance**

Your program follows these key requirements:

• **Academic** - Pass 3+ classes
• **Attendance** - No more than 10 absences/semester
• **Age** - Must be under 20
• **Physical** - Valid within 3 years
• **Transfer** - Rules vary by situation

All athletes are monitored for compliance.`:t.includes("help")||t.includes("what can you do")||t.includes("commands")?`🤖 **I can help you with:**

• **Roster queries** - "How many athletes in football?"
• **Schedule info** - "What games are next week?"
• **Eligibility** - "Any eligibility issues?"
• **Budget** - "What's our budget status?"
• **Coaches** - "Who coaches volleyball?"
• **Compliance** - "Show MSHSL requirements"

Just ask a question!`:`📝 I understand you're asking about: "${e}"

I'm still learning! Try asking about:
- Roster/sports rosters
- Upcoming games
- Eligibility status
- Budget
- Coaches
- MSHSL compliance`};function o(){let[e,t]=(0,i.useState)([{id:"welcome",role:"assistant",content:"\uD83D\uDC4B Hi Cory! I'm your AD Assistant.\n\nI can help you with:\n\n• \uD83D\uDCCA **Roster** - Numbers by sport\n• \uD83D\uDCC5 **Schedule** - Upcoming games\n• ✅ **Eligibility** - Status & issues\n• \uD83D\uDCB0 **Budget** - Overview & requests\n• \uD83D\uDC68‍\uD83C\uDFEB **Coaches** - Staff information\n• \uD83D\uDCCB **Compliance** - MSHSL/PIRL rules\n\nWhat would you like to know?",timestamp:new Date}]),[s,l]=(0,i.useState)(""),[o,u]=(0,i.useState)(!1),d=(0,i.useRef)(null),c=()=>{if(!s.trim()||o)return;let e={id:Date.now().toString(),role:"user",content:s.trim(),timestamp:new Date};t(t=>[...t,e]),l(""),u(!0),setTimeout(()=>{let s=r(e.content),a={id:(Date.now()+1).toString(),role:"assistant",content:s,timestamp:new Date};t(e=>[...e,a]),u(!1)},800)},m=e=>{l(e),setTimeout(()=>c(),100)};return(0,a.jsxs)("div",{className:"flex flex-col h-[calc(100vh-180px)]",children:[(0,a.jsxs)("div",{className:"mb-4",children:[a.jsx("h1",{className:"text-2xl font-bold text-slate-900",children:"\uD83E\uDD16 AD Assistant"}),a.jsx("p",{className:"text-slate-600",children:"Ask questions about your athletic program"})]}),a.jsx("div",{className:"flex flex-wrap gap-2 mb-4",children:n.map((e,t)=>a.jsx("button",{onClick:()=>m(e.prompt),className:"px-3 py-1.5 text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition-colors",children:e.label},t))}),(0,a.jsxs)("div",{className:"flex-1 bg-white rounded-lg shadow overflow-y-auto p-4 space-y-4 mb-4",children:[e.map(e=>a.jsx("div",{className:`flex ${"user"===e.role?"justify-end":"justify-start"}`,children:(0,a.jsxs)("div",{className:`max-w-[80%] rounded-lg px-4 py-3 ${"user"===e.role?"bg-blue-600 text-white":"bg-slate-100 text-slate-900"}`,children:[a.jsx("div",{className:"whitespace-pre-wrap text-sm leading-relaxed",children:e.content}),a.jsx("div",{className:`text-xs mt-2 ${"user"===e.role?"text-blue-200":"text-slate-400"}`,children:e.timestamp.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})})]})},e.id)),o&&a.jsx("div",{className:"flex justify-start",children:a.jsx("div",{className:"bg-slate-100 rounded-lg px-4 py-3",children:(0,a.jsxs)("div",{className:"flex space-x-1",children:[a.jsx("div",{className:"w-2 h-2 bg-slate-400 rounded-full animate-bounce",style:{animationDelay:"0ms"}}),a.jsx("div",{className:"w-2 h-2 bg-slate-400 rounded-full animate-bounce",style:{animationDelay:"150ms"}}),a.jsx("div",{className:"w-2 h-2 bg-slate-400 rounded-full animate-bounce",style:{animationDelay:"300ms"}})]})})}),a.jsx("div",{ref:d})]}),(0,a.jsxs)("div",{className:"flex gap-2",children:[a.jsx("input",{type:"text",value:s,onChange:e=>l(e.target.value),onKeyPress:e=>{"Enter"!==e.key||e.shiftKey||(e.preventDefault(),c())},placeholder:"Ask about rosters, schedules, eligibility...",className:"flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",disabled:o}),a.jsx("button",{onClick:c,disabled:!s.trim()||o,className:"px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium",children:"Send"})]})]})}},6373:(e,t,s)=>{"use strict";s.r(t),s.d(t,{default:()=>a});let a=(0,s(8570).createProxy)(String.raw`/root/.openclaw/workspace/saas-builds/high-school-ad-ai/app/assistant/page.tsx#default`)}};var t=require("../../webpack-runtime.js");t.C(e);var s=e=>t(t.s=e),a=t.X(0,[948,135,621,994],()=>s(9771));module.exports=a})();