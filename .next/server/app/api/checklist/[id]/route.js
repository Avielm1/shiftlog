"use strict";(()=>{var e={};e.id=606,e.ids=[606],e.modules={2934:e=>{e.exports=require("next/dist/client/components/action-async-storage.external.js")},4580:e=>{e.exports=require("next/dist/client/components/request-async-storage.external.js")},5869:e=>{e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},6005:e=>{e.exports=require("node:crypto")},1017:e=>{e.exports=require("path")},2687:(e,t,s)=>{s.r(t),s.d(t,{originalPathname:()=>N,patchFetch:()=>A,requestAsyncStorage:()=>c,routeModule:()=>d,serverHooks:()=>p,staticGenerationAsyncStorage:()=>l});var r={};s.r(r),s.d(r,{DELETE:()=>u});var n=s(9303),E=s(8716),i=s(670),T=s(7070),o=s(9178),a=s(2901);async function u(e,{params:t}){let s=await (0,o.G)();return s.userId&&"manager"===s.role?a.Z.prepare("SELECT * FROM checklist_items WHERE id = ? AND business_id = ?").get(Number(t.id),s.businessId)?(a.Z.prepare("DELETE FROM checklist_items WHERE id = ?").run(Number(t.id)),T.NextResponse.json({ok:!0})):T.NextResponse.json({error:"Not found"},{status:404}):T.NextResponse.json({error:"Forbidden"},{status:403})}let d=new n.AppRouteRouteModule({definition:{kind:E.x.APP_ROUTE,page:"/api/checklist/[id]/route",pathname:"/api/checklist/[id]",filename:"route",bundlePath:"app/api/checklist/[id]/route"},resolvedPagePath:"/Users/avielm1/shifthandoff/app/api/checklist/[id]/route.ts",nextConfigOutput:"",userland:r}),{requestAsyncStorage:c,staticGenerationAsyncStorage:l,serverHooks:p}=d,N="/api/checklist/[id]/route";function A(){return(0,i.patchFetch)({serverHooks:p,staticGenerationAsyncStorage:l})}},9178:(e,t,s)=>{s.d(t,{G:()=>i});var r=s(8632),n=s(1615);let E={password:"shiftlog-secret-key-at-least-32-chars-long!!",cookieName:"shiftlog_session",cookieOptions:{secure:!0,httpOnly:!0,sameSite:"lax"}};async function i(){return(0,r.iW)(await (0,n.cookies)(),E)}},2901:(e,t,s)=>{s.d(t,{Z:()=>d});let r=require("better-sqlite3");var n=s.n(r),E=s(1017),i=s.n(E);let T=require("fs");var o=s.n(T);let a=i().join(process.cwd(),"data","shiftlog.db"),u=i().dirname(a);o().existsSync(u)||o().mkdirSync(u,{recursive:!0});let d=global.__db??function(){let e=new(n())(a);e.pragma("journal_mode = WAL"),e.exec(`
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
    `)}catch{}for(let t of["ALTER TABLE businesses ADD COLUMN type TEXT DEFAULT 'Other'","ALTER TABLE users ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE shifts ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE notes ADD COLUMN photo_data TEXT","ALTER TABLE shifts ADD COLUMN mood INTEGER DEFAULT NULL"])try{e.exec(t)}catch{}if(!e.prepare("SELECT id FROM businesses WHERE code = ?").get("DEMO123")){let t=e.prepare("INSERT INTO businesses (name, code, type) VALUES (?, ?, ?)").run("Pizza Roma","DEMO123","Restaurant").lastInsertRowid,s=e.prepare("INSERT INTO users (business_id, name, pin, role, department) VALUES (?, ?, ?, ?, ?)");s.run(t,"Giuseppe","1234","manager","All"),s.run(t,"Maria","2222","worker","Kitchen"),s.run(t,"Lucas","3333","worker","Front");let r=e.prepare("INSERT INTO checklist_items (business_id, department, text, type, position) VALUES (?, ?, ?, ?, ?)");r.run(t,"all","Check cash register balance","opening",0),r.run(t,"all","Unlock front and back doors","opening",1),r.run(t,"Kitchen","Check fridge temperatures","opening",2),r.run(t,"Kitchen","Verify food prep schedule","opening",3),r.run(t,"Front","Set up tables and chairs","opening",4),r.run(t,"all","Count and secure cash","closing",0),r.run(t,"all","Lock all doors","closing",1),r.run(t,"Kitchen","Clean and sanitize kitchen","closing",2),r.run(t,"Kitchen","Store all food properly","closing",3),r.run(t,"Front","Clear and wipe all tables","closing",4);let n=e.prepare("INSERT INTO note_templates (business_id, label, content, emoji, position) VALUES (?, ?, ?, ?, ?)");n.run(t,"Equipment Issue","Equipment malfunction: [describe issue]","\uD83D\uDD27",0),n.run(t,"Low Stock","Low stock alert: [item] is running low","\uD83D\uDCE6",1),n.run(t,"Customer Complaint","Customer complaint: [describe issue and resolution]","\uD83D\uDC64",2),n.run(t,"Maintenance Needed","Maintenance required: [location/item]","\uD83D\uDD28",3),n.run(t,"Safety Issue","Safety concern reported: [describe]","⚠️",4)}return e}()}};var t=require("../../../../webpack-runtime.js");t.C(e);var s=e=>t(t.s=e),r=t.X(0,[948,402,972],()=>s(2687));module.exports=r})();