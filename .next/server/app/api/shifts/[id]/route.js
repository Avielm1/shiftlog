"use strict";(()=>{var e={};e.id=956,e.ids=[956],e.modules={2934:e=>{e.exports=require("next/dist/client/components/action-async-storage.external.js")},4580:e=>{e.exports=require("next/dist/client/components/request-async-storage.external.js")},5869:e=>{e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},6005:e=>{e.exports=require("node:crypto")},1017:e=>{e.exports=require("path")},7791:(e,t,s)=>{s.r(t),s.d(t,{originalPathname:()=>c,patchFetch:()=>A,requestAsyncStorage:()=>p,routeModule:()=>d,serverHooks:()=>N,staticGenerationAsyncStorage:()=>l});var r={};s.r(r),s.d(r,{PATCH:()=>u});var n=s(9303),i=s(8716),E=s(670),T=s(7070),o=s(9178),a=s(2901);async function u(e,{params:t}){let s=await (0,o.G)();if(!s.userId)return T.NextResponse.json({error:"Not authenticated"},{status:401});let r=parseInt(t.id),n=await e.json();if(!a.Z.prepare("SELECT * FROM shifts WHERE id = ? AND user_id = ?").get(r,s.userId))return T.NextResponse.json({error:"Shift not found"},{status:404});let i=[],E=[];if(void 0!==n.summary&&(i.push("summary = ?"),E.push(n.summary)),void 0!==n.ended_at&&(i.push("ended_at = ?"),E.push(n.ended_at)),void 0!==n.mood&&(i.push("mood = ?"),E.push(n.mood)),0===i.length)return T.NextResponse.json({error:"No updates provided"},{status:400});E.push(r),a.Z.prepare(`UPDATE shifts SET ${i.join(", ")} WHERE id = ?`).run(...E);let u=a.Z.prepare("SELECT * FROM shifts WHERE id = ?").get(r);return T.NextResponse.json({shift:u})}let d=new n.AppRouteRouteModule({definition:{kind:i.x.APP_ROUTE,page:"/api/shifts/[id]/route",pathname:"/api/shifts/[id]",filename:"route",bundlePath:"app/api/shifts/[id]/route"},resolvedPagePath:"/Users/avielm1/shifthandoff/app/api/shifts/[id]/route.ts",nextConfigOutput:"",userland:r}),{requestAsyncStorage:p,staticGenerationAsyncStorage:l,serverHooks:N}=d,c="/api/shifts/[id]/route";function A(){return(0,E.patchFetch)({serverHooks:N,staticGenerationAsyncStorage:l})}},9178:(e,t,s)=>{s.d(t,{G:()=>E});var r=s(8632),n=s(1615);let i={password:"shiftlog-secret-key-at-least-32-chars-long!!",cookieName:"shiftlog_session",cookieOptions:{secure:!0,httpOnly:!0,sameSite:"lax"}};async function E(){return(0,r.iW)(await (0,n.cookies)(),i)}},2901:(e,t,s)=>{s.d(t,{Z:()=>d});let r=require("better-sqlite3");var n=s.n(r),i=s(1017),E=s.n(i);let T=require("fs");var o=s.n(T);let a=E().join(process.cwd(),"data","shiftlog.db"),u=E().dirname(a);o().existsSync(u)||o().mkdirSync(u,{recursive:!0});let d=global.__db??function(){let e=new(n())(a);e.pragma("journal_mode = WAL"),e.exec(`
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
    `)}catch{}for(let t of["ALTER TABLE businesses ADD COLUMN type TEXT DEFAULT 'Other'","ALTER TABLE users ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE shifts ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE notes ADD COLUMN photo_data TEXT","ALTER TABLE shifts ADD COLUMN mood INTEGER DEFAULT NULL"])try{e.exec(t)}catch{}if(!e.prepare("SELECT id FROM businesses WHERE code = ?").get("DEMO123")){let t=e.prepare("INSERT INTO businesses (name, code, type) VALUES (?, ?, ?)").run("Pizza Roma","DEMO123","Restaurant").lastInsertRowid,s=e.prepare("INSERT INTO users (business_id, name, pin, role, department) VALUES (?, ?, ?, ?, ?)");s.run(t,"Giuseppe","1234","manager","All"),s.run(t,"Maria","2222","worker","Kitchen"),s.run(t,"Lucas","3333","worker","Front");let r=e.prepare("INSERT INTO checklist_items (business_id, department, text, type, position) VALUES (?, ?, ?, ?, ?)");r.run(t,"all","Check cash register balance","opening",0),r.run(t,"all","Unlock front and back doors","opening",1),r.run(t,"Kitchen","Check fridge temperatures","opening",2),r.run(t,"Kitchen","Verify food prep schedule","opening",3),r.run(t,"Front","Set up tables and chairs","opening",4),r.run(t,"all","Count and secure cash","closing",0),r.run(t,"all","Lock all doors","closing",1),r.run(t,"Kitchen","Clean and sanitize kitchen","closing",2),r.run(t,"Kitchen","Store all food properly","closing",3),r.run(t,"Front","Clear and wipe all tables","closing",4);let n=e.prepare("INSERT INTO note_templates (business_id, label, content, emoji, position) VALUES (?, ?, ?, ?, ?)");n.run(t,"Equipment Issue","Equipment malfunction: [describe issue]","\uD83D\uDD27",0),n.run(t,"Low Stock","Low stock alert: [item] is running low","\uD83D\uDCE6",1),n.run(t,"Customer Complaint","Customer complaint: [describe issue and resolution]","\uD83D\uDC64",2),n.run(t,"Maintenance Needed","Maintenance required: [location/item]","\uD83D\uDD28",3),n.run(t,"Safety Issue","Safety concern reported: [describe]","⚠️",4)}return e}()}};var t=require("../../../../webpack-runtime.js");t.C(e);var s=e=>t(t.s=e),r=t.X(0,[948,402,972],()=>s(7791));module.exports=r})();