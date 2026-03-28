"use strict";(()=>{var e={};e.id=863,e.ids=[863],e.modules={2934:e=>{e.exports=require("next/dist/client/components/action-async-storage.external.js")},4580:e=>{e.exports=require("next/dist/client/components/request-async-storage.external.js")},5869:e=>{e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},6005:e=>{e.exports=require("node:crypto")},1017:e=>{e.exports=require("path")},3996:(e,t,r)=>{r.r(t),r.d(t,{originalPathname:()=>c,patchFetch:()=>A,requestAsyncStorage:()=>l,routeModule:()=>d,serverHooks:()=>N,staticGenerationAsyncStorage:()=>p});var s={};r.r(s),r.d(s,{GET:()=>u});var n=r(9303),E=r(8716),T=r(670),i=r(7070),a=r(9178),o=r(2901);async function u(){let e=await (0,a.G)();if(!e.userId||"manager"!==e.role)return i.NextResponse.json({error:"Forbidden"},{status:403});let t=o.Z.prepare(`
    SELECT u.id, u.name, u.role, u.department,
      COUNT(s.id) as total_shifts,
      MAX(s.ended_at) as last_shift
    FROM users u
    LEFT JOIN shifts s ON s.user_id = u.id AND s.ended_at IS NOT NULL
    WHERE u.business_id = ?
    GROUP BY u.id
    ORDER BY u.name
  `).all(e.businessId);return i.NextResponse.json({workers:t})}let d=new n.AppRouteRouteModule({definition:{kind:E.x.APP_ROUTE,page:"/api/manager/workers/route",pathname:"/api/manager/workers",filename:"route",bundlePath:"app/api/manager/workers/route"},resolvedPagePath:"/Users/avielm1/shifthandoff/app/api/manager/workers/route.ts",nextConfigOutput:"",userland:s}),{requestAsyncStorage:l,staticGenerationAsyncStorage:p,serverHooks:N}=d,c="/api/manager/workers/route";function A(){return(0,T.patchFetch)({serverHooks:N,staticGenerationAsyncStorage:p})}},9178:(e,t,r)=>{r.d(t,{G:()=>T});var s=r(8632),n=r(1615);let E={password:"shiftlog-secret-key-at-least-32-chars-long!!",cookieName:"shiftlog_session",cookieOptions:{secure:!0,httpOnly:!0,sameSite:"lax"}};async function T(){return(0,s.iW)(await (0,n.cookies)(),E)}},2901:(e,t,r)=>{r.d(t,{Z:()=>d});let s=require("better-sqlite3");var n=r.n(s),E=r(1017),T=r.n(E);let i=require("fs");var a=r.n(i);let o=T().join(process.cwd(),"data","shiftlog.db"),u=T().dirname(o);a().existsSync(u)||a().mkdirSync(u,{recursive:!0});let d=global.__db??function(){let e=new(n())(o);e.pragma("journal_mode = WAL"),e.exec(`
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
    `)}catch{}for(let t of["ALTER TABLE businesses ADD COLUMN type TEXT DEFAULT 'Other'","ALTER TABLE users ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE shifts ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE notes ADD COLUMN photo_data TEXT","ALTER TABLE shifts ADD COLUMN mood INTEGER DEFAULT NULL"])try{e.exec(t)}catch{}if(!e.prepare("SELECT id FROM businesses WHERE code = ?").get("DEMO123")){let t=e.prepare("INSERT INTO businesses (name, code, type) VALUES (?, ?, ?)").run("Pizza Roma","DEMO123","Restaurant").lastInsertRowid,r=e.prepare("INSERT INTO users (business_id, name, pin, role, department) VALUES (?, ?, ?, ?, ?)");r.run(t,"Giuseppe","1234","manager","All"),r.run(t,"Maria","2222","worker","Kitchen"),r.run(t,"Lucas","3333","worker","Front");let s=e.prepare("INSERT INTO checklist_items (business_id, department, text, type, position) VALUES (?, ?, ?, ?, ?)");s.run(t,"all","Check cash register balance","opening",0),s.run(t,"all","Unlock front and back doors","opening",1),s.run(t,"Kitchen","Check fridge temperatures","opening",2),s.run(t,"Kitchen","Verify food prep schedule","opening",3),s.run(t,"Front","Set up tables and chairs","opening",4),s.run(t,"all","Count and secure cash","closing",0),s.run(t,"all","Lock all doors","closing",1),s.run(t,"Kitchen","Clean and sanitize kitchen","closing",2),s.run(t,"Kitchen","Store all food properly","closing",3),s.run(t,"Front","Clear and wipe all tables","closing",4);let n=e.prepare("INSERT INTO note_templates (business_id, label, content, emoji, position) VALUES (?, ?, ?, ?, ?)");n.run(t,"Equipment Issue","Equipment malfunction: [describe issue]","\uD83D\uDD27",0),n.run(t,"Low Stock","Low stock alert: [item] is running low","\uD83D\uDCE6",1),n.run(t,"Customer Complaint","Customer complaint: [describe issue and resolution]","\uD83D\uDC64",2),n.run(t,"Maintenance Needed","Maintenance required: [location/item]","\uD83D\uDD28",3),n.run(t,"Safety Issue","Safety concern reported: [describe]","⚠️",4)}return e}()}};var t=require("../../../../webpack-runtime.js");t.C(e);var r=e=>t(t.s=e),s=t.X(0,[948,402,972],()=>r(3996));module.exports=s})();