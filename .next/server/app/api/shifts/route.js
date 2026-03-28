"use strict";(()=>{var e={};e.id=335,e.ids=[335],e.modules={2934:e=>{e.exports=require("next/dist/client/components/action-async-storage.external.js")},4580:e=>{e.exports=require("next/dist/client/components/request-async-storage.external.js")},5869:e=>{e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},6005:e=>{e.exports=require("node:crypto")},1017:e=>{e.exports=require("path")},9993:(e,s,t)=>{t.r(s),t.d(s,{originalPathname:()=>R,patchFetch:()=>L,requestAsyncStorage:()=>l,routeModule:()=>p,serverHooks:()=>c,staticGenerationAsyncStorage:()=>N});var n={};t.r(n),t.d(n,{GET:()=>u,POST:()=>d});var r=t(9303),i=t(8716),E=t(670),a=t(7070),T=t(9178),o=t(2901);async function u(e){let s=await (0,T.G)();if(!s.userId)return a.NextResponse.json({error:"Not authenticated"},{status:401});let{searchParams:t}=new URL(e.url);if(t.get("history")){let e=o.Z.prepare(`
      SELECT s.id, s.user_id, u.name as worker_name, s.started_at, s.ended_at, s.summary,
             COUNT(n.id) as note_count
      FROM shifts s
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN notes n ON n.shift_id = s.id
      WHERE s.business_id = ?
      GROUP BY s.id
      ORDER BY s.started_at DESC
    `).all(s.businessId);return a.NextResponse.json({shifts:e})}let n=o.Z.prepare(`
    SELECT s.*, u.name as worker_name
    FROM shifts s
    LEFT JOIN users u ON s.user_id = u.id
    WHERE s.user_id = ? AND s.ended_at IS NULL
    ORDER BY s.started_at DESC LIMIT 1
  `).get(s.userId),r=o.Z.prepare(`
    SELECT s.*, u.name as worker_name, COUNT(n.id) as note_count
    FROM shifts s
    LEFT JOIN users u ON s.user_id = u.id
    LEFT JOIN notes n ON n.shift_id = s.id
    WHERE s.business_id = ? AND s.ended_at IS NOT NULL AND s.user_id != ?
    GROUP BY s.id
    ORDER BY s.ended_at DESC LIMIT 1
  `).get(s.businessId,s.userId);return a.NextResponse.json({activeShift:n||null,lastShift:r||null})}async function d(){let e=await (0,T.G)();if(!e.userId)return a.NextResponse.json({error:"Not authenticated"},{status:401});if(o.Z.prepare("SELECT id FROM shifts WHERE user_id = ? AND ended_at IS NULL").get(e.userId))return a.NextResponse.json({error:"Already have an active shift"},{status:400});let s=o.Z.prepare("INSERT INTO shifts (business_id, user_id) VALUES (?, ?)").run(e.businessId,e.userId),t=o.Z.prepare("SELECT * FROM shifts WHERE id = ?").get(s.lastInsertRowid);return a.NextResponse.json({shift:t},{status:201})}let p=new r.AppRouteRouteModule({definition:{kind:i.x.APP_ROUTE,page:"/api/shifts/route",pathname:"/api/shifts",filename:"route",bundlePath:"app/api/shifts/route"},resolvedPagePath:"/Users/avielm1/shifthandoff/app/api/shifts/route.ts",nextConfigOutput:"",userland:n}),{requestAsyncStorage:l,staticGenerationAsyncStorage:N,serverHooks:c}=p,R="/api/shifts/route";function L(){return(0,E.patchFetch)({serverHooks:c,staticGenerationAsyncStorage:N})}},9178:(e,s,t)=>{t.d(s,{G:()=>E});var n=t(8632),r=t(1615);let i={password:"shiftlog-secret-key-at-least-32-chars-long!!",cookieName:"shiftlog_session",cookieOptions:{secure:!0,httpOnly:!0,sameSite:"lax"}};async function E(){return(0,n.iW)(await (0,r.cookies)(),i)}},2901:(e,s,t)=>{t.d(s,{Z:()=>d});let n=require("better-sqlite3");var r=t.n(n),i=t(1017),E=t.n(i);let a=require("fs");var T=t.n(a);let o=E().join(process.cwd(),"data","shiftlog.db"),u=E().dirname(o);T().existsSync(u)||T().mkdirSync(u,{recursive:!0});let d=global.__db??function(){let e=new(r())(o);for(let s of(e.pragma("journal_mode = WAL"),e.exec(`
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
  `),["ALTER TABLE businesses ADD COLUMN type TEXT DEFAULT 'Other'","ALTER TABLE users ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE shifts ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE notes ADD COLUMN photo_data TEXT"]))try{e.exec(s)}catch{}if(!e.prepare("SELECT id FROM businesses WHERE code = ?").get("DEMO123")){let s=e.prepare("INSERT INTO businesses (name, code, type) VALUES (?, ?, ?)").run("Pizza Roma","DEMO123","Restaurant").lastInsertRowid,t=e.prepare("INSERT INTO users (business_id, name, pin, role, department) VALUES (?, ?, ?, ?, ?)");t.run(s,"Giuseppe","1234","manager","All"),t.run(s,"Maria","2222","worker","Kitchen"),t.run(s,"Lucas","3333","worker","Front");let n=e.prepare("INSERT INTO checklist_items (business_id, department, text, type, position) VALUES (?, ?, ?, ?, ?)");n.run(s,"all","Check cash register balance","opening",0),n.run(s,"all","Unlock front and back doors","opening",1),n.run(s,"Kitchen","Check fridge temperatures","opening",2),n.run(s,"Kitchen","Verify food prep schedule","opening",3),n.run(s,"Front","Set up tables and chairs","opening",4),n.run(s,"all","Count and secure cash","closing",0),n.run(s,"all","Lock all doors","closing",1),n.run(s,"Kitchen","Clean and sanitize kitchen","closing",2),n.run(s,"Kitchen","Store all food properly","closing",3),n.run(s,"Front","Clear and wipe all tables","closing",4);let r=e.prepare("INSERT INTO note_templates (business_id, label, content, emoji, position) VALUES (?, ?, ?, ?, ?)");r.run(s,"Equipment Issue","Equipment malfunction: [describe issue]","\uD83D\uDD27",0),r.run(s,"Low Stock","Low stock alert: [item] is running low","\uD83D\uDCE6",1),r.run(s,"Customer Complaint","Customer complaint: [describe issue and resolution]","\uD83D\uDC64",2),r.run(s,"Maintenance Needed","Maintenance required: [location/item]","\uD83D\uDD28",3),r.run(s,"Safety Issue","Safety concern reported: [describe]","⚠️",4)}return e}()}};var s=require("../../../webpack-runtime.js");s.C(e);var t=e=>s(s.s=e),n=s.X(0,[948,402,972],()=>t(9993));module.exports=n})();