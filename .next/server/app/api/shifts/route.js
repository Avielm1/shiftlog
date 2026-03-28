"use strict";(()=>{var e={};e.id=335,e.ids=[335],e.modules={2934:e=>{e.exports=require("next/dist/client/components/action-async-storage.external.js")},4580:e=>{e.exports=require("next/dist/client/components/request-async-storage.external.js")},5869:e=>{e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},6005:e=>{e.exports=require("node:crypto")},1017:e=>{e.exports=require("path")},9993:(e,s,t)=>{t.r(s),t.d(s,{originalPathname:()=>c,patchFetch:()=>L,requestAsyncStorage:()=>p,routeModule:()=>N,serverHooks:()=>R,staticGenerationAsyncStorage:()=>l});var r={};t.r(r),t.d(r,{GET:()=>u,POST:()=>d});var n=t(9303),i=t(8716),E=t(670),T=t(7070),a=t(9178),o=t(2901);async function u(e){let s=await (0,a.G)();if(!s.userId)return T.NextResponse.json({error:"Not authenticated"},{status:401});let{searchParams:t}=new URL(e.url);if(t.get("history")){let e=o.Z.prepare(`
      SELECT s.id, s.user_id, u.name as worker_name, s.started_at, s.ended_at, s.summary,
             COUNT(n.id) as note_count
      FROM shifts s
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN notes n ON n.shift_id = s.id
      WHERE s.business_id = ?
      GROUP BY s.id
      ORDER BY s.started_at DESC
    `).all(s.businessId);return T.NextResponse.json({shifts:e})}let r=o.Z.prepare(`
    SELECT s.*, u.name as worker_name
    FROM shifts s
    LEFT JOIN users u ON s.user_id = u.id
    WHERE s.user_id = ? AND s.ended_at IS NULL
    ORDER BY s.started_at DESC LIMIT 1
  `).get(s.userId),n=o.Z.prepare(`
    SELECT s.*, u.name as worker_name, COUNT(n.id) as note_count
    FROM shifts s
    LEFT JOIN users u ON s.user_id = u.id
    LEFT JOIN notes n ON n.shift_id = s.id
    WHERE s.business_id = ? AND s.ended_at IS NOT NULL AND s.user_id != ?
    GROUP BY s.id
    ORDER BY s.ended_at DESC LIMIT 1
  `).get(s.businessId,s.userId);return T.NextResponse.json({activeShift:r||null,lastShift:n||null})}async function d(){let e=await (0,a.G)();if(!e.userId)return T.NextResponse.json({error:"Not authenticated"},{status:401});if(o.Z.prepare("SELECT id FROM shifts WHERE user_id = ? AND ended_at IS NULL").get(e.userId))return T.NextResponse.json({error:"Already have an active shift"},{status:400});let s=o.Z.prepare("INSERT INTO shifts (business_id, user_id) VALUES (?, ?)").run(e.businessId,e.userId),t=o.Z.prepare("SELECT * FROM shifts WHERE id = ?").get(s.lastInsertRowid);return T.NextResponse.json({shift:t},{status:201})}let N=new n.AppRouteRouteModule({definition:{kind:i.x.APP_ROUTE,page:"/api/shifts/route",pathname:"/api/shifts",filename:"route",bundlePath:"app/api/shifts/route"},resolvedPagePath:"/Users/avielm1/shifthandoff/app/api/shifts/route.ts",nextConfigOutput:"",userland:r}),{requestAsyncStorage:p,staticGenerationAsyncStorage:l,serverHooks:R}=N,c="/api/shifts/route";function L(){return(0,E.patchFetch)({serverHooks:R,staticGenerationAsyncStorage:l})}},9178:(e,s,t)=>{t.d(s,{G:()=>E});var r=t(8632),n=t(1615);let i={password:"shiftlog-secret-key-at-least-32-chars-long!!",cookieName:"shiftlog_session",cookieOptions:{secure:!0,httpOnly:!0,sameSite:"lax"}};async function E(){return(0,r.iW)(await (0,n.cookies)(),i)}},2901:(e,s,t)=>{t.d(s,{Z:()=>d});let r=require("better-sqlite3");var n=t.n(r),i=t(1017),E=t.n(i);let T=require("fs");var a=t.n(T);let o=E().join(process.cwd(),"data","shiftlog.db"),u=E().dirname(o);a().existsSync(u)||a().mkdirSync(u,{recursive:!0});let d=global.__db??function(){let e=new(n())(o);e.pragma("journal_mode = WAL"),e.exec(`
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
    `)}catch{}for(let s of["ALTER TABLE businesses ADD COLUMN type TEXT DEFAULT 'Other'","ALTER TABLE users ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE shifts ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE notes ADD COLUMN photo_data TEXT","ALTER TABLE shifts ADD COLUMN mood INTEGER DEFAULT NULL"])try{e.exec(s)}catch{}if(!e.prepare("SELECT id FROM businesses WHERE code = ?").get("DEMO123")){let s=e.prepare("INSERT INTO businesses (name, code, type) VALUES (?, ?, ?)").run("Pizza Roma","DEMO123","Restaurant").lastInsertRowid,t=e.prepare("INSERT INTO users (business_id, name, pin, role, department) VALUES (?, ?, ?, ?, ?)");t.run(s,"Giuseppe","1234","manager","All"),t.run(s,"Maria","2222","worker","Kitchen"),t.run(s,"Lucas","3333","worker","Front");let r=e.prepare("INSERT INTO checklist_items (business_id, department, text, type, position) VALUES (?, ?, ?, ?, ?)");r.run(s,"all","Check cash register balance","opening",0),r.run(s,"all","Unlock front and back doors","opening",1),r.run(s,"Kitchen","Check fridge temperatures","opening",2),r.run(s,"Kitchen","Verify food prep schedule","opening",3),r.run(s,"Front","Set up tables and chairs","opening",4),r.run(s,"all","Count and secure cash","closing",0),r.run(s,"all","Lock all doors","closing",1),r.run(s,"Kitchen","Clean and sanitize kitchen","closing",2),r.run(s,"Kitchen","Store all food properly","closing",3),r.run(s,"Front","Clear and wipe all tables","closing",4);let n=e.prepare("INSERT INTO note_templates (business_id, label, content, emoji, position) VALUES (?, ?, ?, ?, ?)");n.run(s,"Equipment Issue","Equipment malfunction: [describe issue]","\uD83D\uDD27",0),n.run(s,"Low Stock","Low stock alert: [item] is running low","\uD83D\uDCE6",1),n.run(s,"Customer Complaint","Customer complaint: [describe issue and resolution]","\uD83D\uDC64",2),n.run(s,"Maintenance Needed","Maintenance required: [location/item]","\uD83D\uDD28",3),n.run(s,"Safety Issue","Safety concern reported: [describe]","⚠️",4)}return e}()}};var s=require("../../../webpack-runtime.js");s.C(e);var t=e=>s(s.s=e),r=s.X(0,[948,402,972],()=>t(9993));module.exports=r})();