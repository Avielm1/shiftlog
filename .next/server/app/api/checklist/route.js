"use strict";(()=>{var e={};e.id=886,e.ids=[886],e.modules={2934:e=>{e.exports=require("next/dist/client/components/action-async-storage.external.js")},4580:e=>{e.exports=require("next/dist/client/components/request-async-storage.external.js")},5869:e=>{e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},6005:e=>{e.exports=require("node:crypto")},1017:e=>{e.exports=require("path")},8158:(e,t,s)=>{s.r(t),s.d(t,{originalPathname:()=>R,patchFetch:()=>A,requestAsyncStorage:()=>d,routeModule:()=>p,serverHooks:()=>N,staticGenerationAsyncStorage:()=>c});var n={};s.r(n),s.d(n,{GET:()=>l,POST:()=>u});var r=s(9303),i=s(8716),E=s(670),T=s(7070),a=s(9178),o=s(2901);async function l(e){let t=await (0,a.G)();if(!t.userId)return T.NextResponse.json({error:"Unauthorized"},{status:401});let{searchParams:s}=new URL(e.url),n=s.get("type")||"opening",r=s.get("department")||"All",i=o.Z.prepare(`
    SELECT * FROM checklist_items
    WHERE business_id = ? AND type = ?
    AND (department = 'all' OR department = ?)
    ORDER BY position ASC
  `).all(t.businessId,n,r),E=o.Z.prepare("SELECT id FROM shifts WHERE user_id = ? AND ended_at IS NULL").get(t.userId),l=[];return E&&(l=o.Z.prepare("SELECT item_id FROM checklist_completions WHERE shift_id = ?").all(E.id)),T.NextResponse.json({items:i,completions:l})}async function u(e){let t=await (0,a.G)();if(!t.userId||"manager"!==t.role)return T.NextResponse.json({error:"Forbidden"},{status:403});let{text:s,type:n,department:r}=await e.json();if(!s||!n)return T.NextResponse.json({error:"Missing fields"},{status:400});let i=(o.Z.prepare("SELECT MAX(position) as max FROM checklist_items WHERE business_id = ?").get(t.businessId).max??-1)+1,E=o.Z.prepare("INSERT INTO checklist_items (business_id, department, text, type, position) VALUES (?, ?, ?, ?, ?)").run(t.businessId,r||"all",s,n,i),l=o.Z.prepare("SELECT * FROM checklist_items WHERE id = ?").get(E.lastInsertRowid);return T.NextResponse.json({item:l})}let p=new r.AppRouteRouteModule({definition:{kind:i.x.APP_ROUTE,page:"/api/checklist/route",pathname:"/api/checklist",filename:"route",bundlePath:"app/api/checklist/route"},resolvedPagePath:"/Users/avielm1/shifthandoff/app/api/checklist/route.ts",nextConfigOutput:"",userland:n}),{requestAsyncStorage:d,staticGenerationAsyncStorage:c,serverHooks:N}=p,R="/api/checklist/route";function A(){return(0,E.patchFetch)({serverHooks:N,staticGenerationAsyncStorage:c})}},9178:(e,t,s)=>{s.d(t,{G:()=>E});var n=s(8632),r=s(1615);let i={password:"shiftlog-secret-key-at-least-32-chars-long!!",cookieName:"shiftlog_session",cookieOptions:{secure:!0,httpOnly:!0,sameSite:"lax"}};async function E(){return(0,n.iW)(await (0,r.cookies)(),i)}},2901:(e,t,s)=>{s.d(t,{Z:()=>u});let n=require("better-sqlite3");var r=s.n(n),i=s(1017),E=s.n(i);let T=require("fs");var a=s.n(T);let o=E().join(process.cwd(),"data","shiftlog.db"),l=E().dirname(o);a().existsSync(l)||a().mkdirSync(l,{recursive:!0});let u=global.__db??function(){let e=new(r())(o);e.pragma("journal_mode = WAL"),e.exec(`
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
    `)}catch{}for(let t of["ALTER TABLE businesses ADD COLUMN type TEXT DEFAULT 'Other'","ALTER TABLE users ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE shifts ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE notes ADD COLUMN photo_data TEXT","ALTER TABLE shifts ADD COLUMN mood INTEGER DEFAULT NULL"])try{e.exec(t)}catch{}if(!e.prepare("SELECT id FROM businesses WHERE code = ?").get("DEMO123")){let t=e.prepare("INSERT INTO businesses (name, code, type) VALUES (?, ?, ?)").run("Pizza Roma","DEMO123","Restaurant").lastInsertRowid,s=e.prepare("INSERT INTO users (business_id, name, pin, role, department) VALUES (?, ?, ?, ?, ?)");s.run(t,"Giuseppe","1234","manager","All"),s.run(t,"Maria","2222","worker","Kitchen"),s.run(t,"Lucas","3333","worker","Front");let n=e.prepare("INSERT INTO checklist_items (business_id, department, text, type, position) VALUES (?, ?, ?, ?, ?)");n.run(t,"all","Check cash register balance","opening",0),n.run(t,"all","Unlock front and back doors","opening",1),n.run(t,"Kitchen","Check fridge temperatures","opening",2),n.run(t,"Kitchen","Verify food prep schedule","opening",3),n.run(t,"Front","Set up tables and chairs","opening",4),n.run(t,"all","Count and secure cash","closing",0),n.run(t,"all","Lock all doors","closing",1),n.run(t,"Kitchen","Clean and sanitize kitchen","closing",2),n.run(t,"Kitchen","Store all food properly","closing",3),n.run(t,"Front","Clear and wipe all tables","closing",4);let r=e.prepare("INSERT INTO note_templates (business_id, label, content, emoji, position) VALUES (?, ?, ?, ?, ?)");r.run(t,"Equipment Issue","Equipment malfunction: [describe issue]","\uD83D\uDD27",0),r.run(t,"Low Stock","Low stock alert: [item] is running low","\uD83D\uDCE6",1),r.run(t,"Customer Complaint","Customer complaint: [describe issue and resolution]","\uD83D\uDC64",2),r.run(t,"Maintenance Needed","Maintenance required: [location/item]","\uD83D\uDD28",3),r.run(t,"Safety Issue","Safety concern reported: [describe]","⚠️",4)}return e}()}};var t=require("../../../webpack-runtime.js");t.C(e);var s=e=>t(t.s=e),n=t.X(0,[948,402,972],()=>s(8158));module.exports=n})();