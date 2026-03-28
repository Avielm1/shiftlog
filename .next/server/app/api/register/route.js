"use strict";(()=>{var e={};e.id=569,e.ids=[569],e.modules={399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},1017:e=>{e.exports=require("path")},5751:(e,t,r)=>{r.r(t),r.d(t,{originalPathname:()=>c,patchFetch:()=>m,requestAsyncStorage:()=>E,routeModule:()=>p,serverHooks:()=>d,staticGenerationAsyncStorage:()=>T});var n={};r.r(n),r.d(n,{POST:()=>l});var s=r(9303),i=r(8716),o=r(670),a=r(7070),u=r(2901);async function l(e){try{let{businessName:t,businessType:r,managerName:n,code:s,pin:i}=await e.json();if(!t||!r||!n||!s||!i)return a.NextResponse.json({error:"All fields required"},{status:400});let o=s.toUpperCase().replace(/[^A-Z0-9]/g,"");if(o.length<4||o.length>20)return a.NextResponse.json({error:"Code must be 4-20 alphanumeric characters"},{status:400});if(4!==i.length||!/^\d+$/.test(i))return a.NextResponse.json({error:"PIN must be 4 digits"},{status:400});if(u.Z.prepare("SELECT id FROM businesses WHERE code = ?").get(o))return a.NextResponse.json({error:"That code is already taken. Choose another."},{status:409});let l=u.Z.prepare("INSERT INTO businesses (name, code, type) VALUES (?, ?, ?)").run(t,o,r);u.Z.prepare("INSERT INTO users (business_id, name, pin, role, department) VALUES (?, ?, ?, ?, ?)").run(l.lastInsertRowid,n,i,"manager","All");let p=u.Z.prepare("INSERT INTO note_templates (business_id, label, content, emoji, position) VALUES (?, ?, ?, ?, ?)");return[{label:"Equipment Issue",content:"Equipment malfunction: [describe issue]",emoji:"\uD83D\uDD27"},{label:"Low Stock",content:"Low stock alert: [item] is running low",emoji:"\uD83D\uDCE6"},{label:"Customer Complaint",content:"Customer complaint: [describe issue]",emoji:"\uD83D\uDC64"},{label:"Maintenance Needed",content:"Maintenance required: [location/item]",emoji:"\uD83D\uDD28"},{label:"Safety Issue",content:"Safety concern: [describe]",emoji:"⚠️"}].forEach((e,t)=>p.run(l.lastInsertRowid,e.label,e.content,e.emoji,t)),a.NextResponse.json({ok:!0,code:o})}catch(e){return console.error(e),a.NextResponse.json({error:"Server error"},{status:500})}}let p=new s.AppRouteRouteModule({definition:{kind:i.x.APP_ROUTE,page:"/api/register/route",pathname:"/api/register",filename:"route",bundlePath:"app/api/register/route"},resolvedPagePath:"/Users/avielm1/shifthandoff/app/api/register/route.ts",nextConfigOutput:"",userland:n}),{requestAsyncStorage:E,staticGenerationAsyncStorage:T,serverHooks:d}=p,c="/api/register/route";function m(){return(0,o.patchFetch)({serverHooks:d,staticGenerationAsyncStorage:T})}},2901:(e,t,r)=>{r.d(t,{Z:()=>E});let n=require("better-sqlite3");var s=r.n(n),i=r(1017),o=r.n(i);let a=require("fs");var u=r.n(a);let l=o().join(process.cwd(),"data","shiftlog.db"),p=o().dirname(l);u().existsSync(p)||u().mkdirSync(p,{recursive:!0});let E=global.__db??function(){let e=new(s())(l);e.pragma("journal_mode = WAL"),e.exec(`
    CREATE TABLE IF NOT EXISTS businesses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      type TEXT DEFAULT 'Other'
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      business_id INTEGER,
      name TEXT NOT NULL,
      pin TEXT NOT NULL,
      role TEXT DEFAULT 'worker',
      department TEXT DEFAULT 'All'
    );

    CREATE TABLE IF NOT EXISTS shifts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      business_id INTEGER,
      user_id INTEGER,
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      ended_at DATETIME,
      summary TEXT,
      department TEXT DEFAULT 'All'
    );

    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shift_id INTEGER,
      content TEXT NOT NULL,
      type TEXT DEFAULT 'text',
      is_done INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      photo_data TEXT
    );

    CREATE TABLE IF NOT EXISTS checklist_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      business_id INTEGER NOT NULL,
      department TEXT DEFAULT 'all',
      text TEXT NOT NULL,
      type TEXT DEFAULT 'opening',
      position INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS checklist_completions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shift_id INTEGER NOT NULL,
      item_id INTEGER NOT NULL,
      completed_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS note_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      business_id INTEGER NOT NULL,
      label TEXT NOT NULL,
      content TEXT NOT NULL,
      emoji TEXT DEFAULT '📝',
      position INTEGER DEFAULT 0
    );
  `);try{e.exec(`
      CREATE TABLE IF NOT EXISTS handoff_reads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        shift_id INTEGER NOT NULL,
        read_by_user_id INTEGER NOT NULL,
        read_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `)}catch{}for(let t of["ALTER TABLE businesses ADD COLUMN type TEXT DEFAULT 'Other'","ALTER TABLE users ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE shifts ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE notes ADD COLUMN photo_data TEXT","ALTER TABLE shifts ADD COLUMN mood INTEGER DEFAULT NULL"])try{e.exec(t)}catch{}if(!e.prepare("SELECT id FROM businesses WHERE code = ?").get("DEMO123")){let t=e.prepare("INSERT INTO businesses (name, code, type) VALUES (?, ?, ?)").run("Pizza Roma","DEMO123","Restaurant").lastInsertRowid,r=e.prepare("INSERT INTO users (business_id, name, pin, role, department) VALUES (?, ?, ?, ?, ?)");r.run(t,"Giuseppe","1234","manager","All"),r.run(t,"Maria","2222","worker","Kitchen"),r.run(t,"Lucas","3333","worker","Front");let n=e.prepare("INSERT INTO checklist_items (business_id, department, text, type, position) VALUES (?, ?, ?, ?, ?)");n.run(t,"all","Check cash register balance","opening",0),n.run(t,"all","Unlock front and back doors","opening",1),n.run(t,"Kitchen","Check fridge temperatures","opening",2),n.run(t,"Kitchen","Verify food prep schedule","opening",3),n.run(t,"Front","Set up tables and chairs","opening",4),n.run(t,"all","Count and secure cash","closing",0),n.run(t,"all","Lock all doors","closing",1),n.run(t,"Kitchen","Clean and sanitize kitchen","closing",2),n.run(t,"Kitchen","Store all food properly","closing",3),n.run(t,"Front","Clear and wipe all tables","closing",4);let s=e.prepare("INSERT INTO note_templates (business_id, label, content, emoji, position) VALUES (?, ?, ?, ?, ?)");s.run(t,"Equipment Issue","Equipment malfunction: [describe issue]","\uD83D\uDD27",0),s.run(t,"Low Stock","Low stock alert: [item] is running low","\uD83D\uDCE6",1),s.run(t,"Customer Complaint","Customer complaint: [describe issue and resolution]","\uD83D\uDC64",2),s.run(t,"Maintenance Needed","Maintenance required: [location/item]","\uD83D\uDD28",3),s.run(t,"Safety Issue","Safety concern reported: [describe]","⚠️",4)}return e}()},9925:e=>{var t=Object.defineProperty,r=Object.getOwnPropertyDescriptor,n=Object.getOwnPropertyNames,s=Object.prototype.hasOwnProperty,i={};function o(e){var t;let r=["path"in e&&e.path&&`Path=${e.path}`,"expires"in e&&(e.expires||0===e.expires)&&`Expires=${("number"==typeof e.expires?new Date(e.expires):e.expires).toUTCString()}`,"maxAge"in e&&"number"==typeof e.maxAge&&`Max-Age=${e.maxAge}`,"domain"in e&&e.domain&&`Domain=${e.domain}`,"secure"in e&&e.secure&&"Secure","httpOnly"in e&&e.httpOnly&&"HttpOnly","sameSite"in e&&e.sameSite&&`SameSite=${e.sameSite}`,"partitioned"in e&&e.partitioned&&"Partitioned","priority"in e&&e.priority&&`Priority=${e.priority}`].filter(Boolean),n=`${e.name}=${encodeURIComponent(null!=(t=e.value)?t:"")}`;return 0===r.length?n:`${n}; ${r.join("; ")}`}function a(e){let t=new Map;for(let r of e.split(/; */)){if(!r)continue;let e=r.indexOf("=");if(-1===e){t.set(r,"true");continue}let[n,s]=[r.slice(0,e),r.slice(e+1)];try{t.set(n,decodeURIComponent(null!=s?s:"true"))}catch{}}return t}function u(e){var t,r;if(!e)return;let[[n,s],...i]=a(e),{domain:o,expires:u,httponly:E,maxage:T,path:d,samesite:c,secure:m,partitioned:h,priority:A}=Object.fromEntries(i.map(([e,t])=>[e.toLowerCase(),t]));return function(e){let t={};for(let r in e)e[r]&&(t[r]=e[r]);return t}({name:n,value:decodeURIComponent(s),domain:o,...u&&{expires:new Date(u)},...E&&{httpOnly:!0},..."string"==typeof T&&{maxAge:Number(T)},path:d,...c&&{sameSite:l.includes(t=(t=c).toLowerCase())?t:void 0},...m&&{secure:!0},...A&&{priority:p.includes(r=(r=A).toLowerCase())?r:void 0},...h&&{partitioned:!0}})}((e,r)=>{for(var n in r)t(e,n,{get:r[n],enumerable:!0})})(i,{RequestCookies:()=>E,ResponseCookies:()=>T,parseCookie:()=>a,parseSetCookie:()=>u,stringifyCookie:()=>o}),e.exports=((e,i,o,a)=>{if(i&&"object"==typeof i||"function"==typeof i)for(let o of n(i))s.call(e,o)||void 0===o||t(e,o,{get:()=>i[o],enumerable:!(a=r(i,o))||a.enumerable});return e})(t({},"__esModule",{value:!0}),i);var l=["strict","lax","none"],p=["low","medium","high"],E=class{constructor(e){this._parsed=new Map,this._headers=e;let t=e.get("cookie");if(t)for(let[e,r]of a(t))this._parsed.set(e,{name:e,value:r})}[Symbol.iterator](){return this._parsed[Symbol.iterator]()}get size(){return this._parsed.size}get(...e){let t="string"==typeof e[0]?e[0]:e[0].name;return this._parsed.get(t)}getAll(...e){var t;let r=Array.from(this._parsed);if(!e.length)return r.map(([e,t])=>t);let n="string"==typeof e[0]?e[0]:null==(t=e[0])?void 0:t.name;return r.filter(([e])=>e===n).map(([e,t])=>t)}has(e){return this._parsed.has(e)}set(...e){let[t,r]=1===e.length?[e[0].name,e[0].value]:e,n=this._parsed;return n.set(t,{name:t,value:r}),this._headers.set("cookie",Array.from(n).map(([e,t])=>o(t)).join("; ")),this}delete(e){let t=this._parsed,r=Array.isArray(e)?e.map(e=>t.delete(e)):t.delete(e);return this._headers.set("cookie",Array.from(t).map(([e,t])=>o(t)).join("; ")),r}clear(){return this.delete(Array.from(this._parsed.keys())),this}[Symbol.for("edge-runtime.inspect.custom")](){return`RequestCookies ${JSON.stringify(Object.fromEntries(this._parsed))}`}toString(){return[...this._parsed.values()].map(e=>`${e.name}=${encodeURIComponent(e.value)}`).join("; ")}},T=class{constructor(e){var t,r,n;this._parsed=new Map,this._headers=e;let s=null!=(n=null!=(r=null==(t=e.getSetCookie)?void 0:t.call(e))?r:e.get("set-cookie"))?n:[];for(let e of Array.isArray(s)?s:function(e){if(!e)return[];var t,r,n,s,i,o=[],a=0;function u(){for(;a<e.length&&/\s/.test(e.charAt(a));)a+=1;return a<e.length}for(;a<e.length;){for(t=a,i=!1;u();)if(","===(r=e.charAt(a))){for(n=a,a+=1,u(),s=a;a<e.length&&"="!==(r=e.charAt(a))&&";"!==r&&","!==r;)a+=1;a<e.length&&"="===e.charAt(a)?(i=!0,a=s,o.push(e.substring(t,n)),t=a):a=n+1}else a+=1;(!i||a>=e.length)&&o.push(e.substring(t,e.length))}return o}(s)){let t=u(e);t&&this._parsed.set(t.name,t)}}get(...e){let t="string"==typeof e[0]?e[0]:e[0].name;return this._parsed.get(t)}getAll(...e){var t;let r=Array.from(this._parsed.values());if(!e.length)return r;let n="string"==typeof e[0]?e[0]:null==(t=e[0])?void 0:t.name;return r.filter(e=>e.name===n)}has(e){return this._parsed.has(e)}set(...e){let[t,r,n]=1===e.length?[e[0].name,e[0].value,e[0]]:e,s=this._parsed;return s.set(t,function(e={name:"",value:""}){return"number"==typeof e.expires&&(e.expires=new Date(e.expires)),e.maxAge&&(e.expires=new Date(Date.now()+1e3*e.maxAge)),(null===e.path||void 0===e.path)&&(e.path="/"),e}({name:t,value:r,...n})),function(e,t){for(let[,r]of(t.delete("set-cookie"),e)){let e=o(r);t.append("set-cookie",e)}}(s,this._headers),this}delete(...e){let[t,r,n]="string"==typeof e[0]?[e[0]]:[e[0].name,e[0].path,e[0].domain];return this.set({name:t,path:r,domain:n,value:"",expires:new Date(0)})}[Symbol.for("edge-runtime.inspect.custom")](){return`ResponseCookies ${JSON.stringify(Object.fromEntries(this._parsed))}`}toString(){return[...this._parsed.values()].map(o).join("; ")}}},2044:(e,t,r)=>{Object.defineProperty(t,"__esModule",{value:!0}),function(e,t){for(var r in t)Object.defineProperty(e,r,{enumerable:!0,get:t[r]})}(t,{RequestCookies:function(){return n.RequestCookies},ResponseCookies:function(){return n.ResponseCookies}});let n=r(9925)}};var t=require("../../../webpack-runtime.js");t.C(e);var r=e=>t(t.s=e),n=t.X(0,[948,972],()=>r(5751));module.exports=n})();