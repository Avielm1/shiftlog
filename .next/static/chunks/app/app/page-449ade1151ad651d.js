(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[191],{1429:function(e,t,a){Promise.resolve().then(a.bind(a,2449))},2449:function(e,t,a){"use strict";a.r(t),a.d(t,{default:function(){return f}});var s=a(7437),r=a(2265),n=a(5219),i=a(7138),l=a(6127),c=a(374),o=a(2023),d=a(3274);/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let h=(0,a(8030).Z)("Play",[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]]);var u=a(933),m=a(1568);function f(){let e=(0,n.useRouter)(),[t,a]=(0,r.useState)(null),[f,x]=(0,r.useState)(null),[p,g]=(0,r.useState)([]),[y,b]=(0,r.useState)(!0),[w,j]=(0,r.useState)(!1);async function N(){try{let t=await fetch("/api/shifts"),s=await t.json();if(s.activeShift&&a(s.activeShift),s.lastShift){var e;x(s.lastShift);let t=await fetch("/api/notes?shiftId=".concat(s.lastShift.id)),a=await t.json();g((null===(e=a.notes)||void 0===e?void 0:e.slice(0,5))||[])}}catch(e){console.error(e)}finally{b(!1)}}async function v(){j(!0);try{(await fetch("/api/shifts",{method:"POST"})).ok&&e.push("/app/shift")}catch(e){console.error(e)}finally{j(!1)}}(0,r.useEffect)(()=>{N()},[]);let k=e=>"urgent"===e?(0,s.jsx)(l.Z,{className:"w-4 h-4 text-red-400 shrink-0"}):"task"===e?(0,s.jsx)(c.Z,{className:"w-4 h-4 text-blue-400 shrink-0"}):(0,s.jsx)(o.Z,{className:"w-4 h-4 text-gray-400 shrink-0"});return y?(0,s.jsx)("div",{className:"flex items-center justify-center min-h-[60vh]",children:(0,s.jsx)(d.Z,{className:"w-8 h-8 text-pink-500 animate-spin"})}):(0,s.jsxs)("div",{className:"max-w-lg mx-auto px-4 py-6 space-y-6",children:[t&&(0,s.jsxs)("div",{className:"bg-green-500/10 border border-green-500/30 rounded-2xl p-5",children:[(0,s.jsxs)("div",{className:"flex items-center gap-2 text-green-400 mb-2",children:[(0,s.jsx)("div",{className:"w-2 h-2 rounded-full bg-green-400 animate-pulse"}),(0,s.jsx)("span",{className:"text-sm font-semibold",children:"Active Shift"})]}),(0,s.jsxs)("p",{className:"text-white font-bold text-lg",children:["You're on shift — ",function(e){let t=new Date(e),a=new Date().getTime()-t.getTime(),s=Math.floor(a/36e5),r=Math.floor(a%36e5/6e4);return s>0?"".concat(s,"h ").concat(r,"m"):"".concat(r,"m")}(t.started_at)]}),(0,s.jsxs)("p",{className:"text-gray-400 text-sm",children:["Started at ",new Date(t.started_at).toLocaleTimeString("en",{hour:"2-digit",minute:"2-digit"})]}),(0,s.jsx)(i.default,{href:"/app/shift",className:"mt-4 inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-xl font-bold transition",children:"Continue Shift →"})]}),!t&&(0,s.jsxs)("div",{className:"bg-[#1a1a1a] rounded-2xl p-6 border border-white/5",children:[(0,s.jsx)("h2",{className:"text-xl font-bold mb-1",children:"Ready to start?"}),(0,s.jsx)("p",{className:"text-gray-400 text-sm mb-5",children:"Begin logging your shift activities"}),(0,s.jsx)("button",{onClick:v,disabled:w,className:"w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 text-white py-5 rounded-xl font-bold text-xl flex items-center justify-center gap-3 disabled:opacity-50 transition active:scale-[0.98]",children:w?(0,s.jsx)(d.Z,{className:"w-6 h-6 animate-spin"}):(0,s.jsxs)(s.Fragment,{children:[(0,s.jsx)(h,{className:"w-6 h-6 fill-white"}),"Start My Shift"]})})]}),f&&(0,s.jsxs)("div",{className:"bg-[#1a1a1a] rounded-2xl p-5 border border-white/5",children:[(0,s.jsxs)("div",{className:"flex items-center gap-2 text-gray-400 mb-3",children:[(0,s.jsx)(u.Z,{className:"w-4 h-4"}),(0,s.jsx)("span",{className:"text-sm font-semibold",children:"Last Shift Handoff"})]}),(0,s.jsxs)("p",{className:"text-sm text-gray-500 mb-1",children:[new Date(f.started_at).toLocaleDateString("en",{weekday:"short",month:"short",day:"numeric"})," \xb7 by ",f.worker_name]}),f.summary&&(0,s.jsx)("p",{className:"text-gray-300 text-sm leading-relaxed mt-3 bg-white/5 rounded-lg p-3",children:f.summary}),p.length>0&&(0,s.jsxs)("div",{className:"mt-4 space-y-2",children:[(0,s.jsx)("p",{className:"text-xs text-gray-600 uppercase tracking-wider",children:"Notes from last shift"}),p.map(e=>(0,s.jsxs)("div",{className:"flex items-start gap-2 text-sm p-2.5 rounded-lg ".concat("urgent"===e.type?"bg-red-500/10 text-red-300":"bg-white/5 text-gray-300"," ").concat(e.is_done?"opacity-50":""),children:[k(e.type),(0,s.jsx)("span",{className:e.is_done?"line-through":"",children:e.content})]},e.id))]})]}),!f&&!t&&(0,s.jsxs)("div",{className:"bg-[#1a1a1a] rounded-2xl p-5 border border-white/5 text-center",children:[(0,s.jsx)(o.Z,{className:"w-10 h-10 text-gray-600 mx-auto mb-3"}),(0,s.jsx)("p",{className:"text-gray-400",children:"No previous shifts yet."}),(0,s.jsx)("p",{className:"text-gray-600 text-sm",children:"Start your first shift above!"})]}),(0,s.jsxs)(i.default,{href:"/app/history",className:"flex items-center justify-between w-full bg-[#1a1a1a] hover:bg-[#222] border border-white/5 rounded-xl px-5 py-4 transition group",children:[(0,s.jsxs)("div",{className:"flex items-center gap-3",children:[(0,s.jsx)(m.Z,{className:"w-5 h-5 text-purple-400"}),(0,s.jsx)("span",{className:"font-semibold",children:"View Shift History"})]}),(0,s.jsx)("span",{className:"text-gray-600 group-hover:text-white transition",children:"→"})]})]})}},8030:function(e,t,a){"use strict";a.d(t,{Z:function(){return c}});var s=a(2265);/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let r=e=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),n=function(){for(var e=arguments.length,t=Array(e),a=0;a<e;a++)t[a]=arguments[a];return t.filter((e,t,a)=>!!e&&a.indexOf(e)===t).join(" ")};/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var i={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let l=(0,s.forwardRef)((e,t)=>{let{color:a="currentColor",size:r=24,strokeWidth:l=2,absoluteStrokeWidth:c,className:o="",children:d,iconNode:h,...u}=e;return(0,s.createElement)("svg",{ref:t,...i,width:r,height:r,stroke:a,strokeWidth:c?24*Number(l)/Number(r):l,className:n("lucide",o),...u},[...h.map(e=>{let[t,a]=e;return(0,s.createElement)(t,a)}),...Array.isArray(d)?d:[d]])}),c=(e,t)=>{let a=(0,s.forwardRef)((a,i)=>{let{className:c,...o}=a;return(0,s.createElement)(l,{ref:i,iconNode:t,className:n("lucide-".concat(r(e)),c),...o})});return a.displayName="".concat(e),a}},933:function(e,t,a){"use strict";a.d(t,{Z:function(){return s}});/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let s=(0,a(8030).Z)("Clock",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["polyline",{points:"12 6 12 12 16 14",key:"68esgv"}]])},2023:function(e,t,a){"use strict";a.d(t,{Z:function(){return s}});/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let s=(0,a(8030).Z)("FileText",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M10 9H8",key:"b1mrlr"}],["path",{d:"M16 13H8",key:"t4e002"}],["path",{d:"M16 17H8",key:"z1uh3a"}]])},1568:function(e,t,a){"use strict";a.d(t,{Z:function(){return s}});/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let s=(0,a(8030).Z)("History",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}],["path",{d:"M12 7v5l4 2",key:"1fdv2h"}]])},3274:function(e,t,a){"use strict";a.d(t,{Z:function(){return s}});/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let s=(0,a(8030).Z)("LoaderCircle",[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56",key:"13zald"}]])},374:function(e,t,a){"use strict";a.d(t,{Z:function(){return s}});/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let s=(0,a(8030).Z)("SquareCheckBig",[["path",{d:"m9 11 3 3L22 4",key:"1pflzl"}],["path",{d:"M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",key:"1jnkn4"}]])},6127:function(e,t,a){"use strict";a.d(t,{Z:function(){return s}});/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */let s=(0,a(8030).Z)("TriangleAlert",[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]])},7138:function(e,t,a){"use strict";a.d(t,{default:function(){return r.a}});var s=a(231),r=a.n(s)},5219:function(e,t,a){"use strict";var s=a(1169);a.o(s,"usePathname")&&a.d(t,{usePathname:function(){return s.usePathname}}),a.o(s,"useRouter")&&a.d(t,{useRouter:function(){return s.useRouter}})}},function(e){e.O(0,[231,971,23,744],function(){return e(e.s=1429)}),_N_E=e.O()}]);