"use strict";(()=>{var e={};e.id=926,e.ids=[926],e.modules={2934:e=>{e.exports=require("next/dist/client/components/action-async-storage.external.js")},4580:e=>{e.exports=require("next/dist/client/components/request-async-storage.external.js")},5869:e=>{e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},6005:e=>{e.exports=require("node:crypto")},1017:e=>{e.exports=require("path")},1629:(e,t,s)=>{s.r(t),s.d(t,{originalPathname:()=>N,patchFetch:()=>A,requestAsyncStorage:()=>p,routeModule:()=>d,serverHooks:()=>c,staticGenerationAsyncStorage:()=>l});var n={};s.r(n),s.d(n,{GET:()=>u});var r=s(9303),a=s(8716),i=s(670),E=s(7070),T=s(9178),o=s(2901);async function u(){let e=await (0,T.G)();if(!e.userId||"manager"!==e.role)return E.NextResponse.json({error:"Forbidden"},{status:403});let t=e.businessId,s=new Date().toISOString().split("T")[0],n=o.Z.prepare("SELECT COUNT(*) as count FROM shifts WHERE business_id = ? AND ended_at IS NULL").get(t).count,r=o.Z.prepare("SELECT COUNT(*) as count FROM notes n JOIN shifts s ON n.shift_id = s.id WHERE s.business_id = ? AND DATE(n.created_at) = ?").get(t,s).count,a=o.Z.prepare("SELECT COUNT(*) as count FROM notes n JOIN shifts s ON n.shift_id = s.id WHERE s.business_id = ? AND n.type = 'urgent' AND DATE(n.created_at) = ?").get(t,s).count,i=new Date;i.setDate(i.getDate()-7);let u=o.Z.prepare("SELECT COUNT(*) as count FROM shifts WHERE business_id = ? AND started_at >= ? AND ended_at IS NOT NULL").get(t,i.toISOString()).count,d=o.Z.prepare(`
    SELECT DATE(n.created_at) as date, COUNT(*) as count
    FROM notes n JOIN shifts s ON n.shift_id = s.id
    WHERE s.business_id = ? AND n.created_at >= ?
    GROUP BY DATE(n.created_at) ORDER BY date ASC
  `).all(t,i.toISOString()),p=[];for(let e=6;e>=0;e--){let t=new Date;t.setDate(t.getDate()-e);let s=t.toISOString().split("T")[0],n=d.find(e=>e.date===s);p.push({date:s,count:n?.count||0,label:t.toLocaleDateString("en",{weekday:"short"})})}return E.NextResponse.json({activeShifts:n,totalNotesToday:r,urgentToday:a,shiftsThisWeek:u,chartData:p})}let d=new r.AppRouteRouteModule({definition:{kind:a.x.APP_ROUTE,page:"/api/manager/stats/route",pathname:"/api/manager/stats",filename:"route",bundlePath:"app/api/manager/stats/route"},resolvedPagePath:"/Users/avielm1/shifthandoff/app/api/manager/stats/route.ts",nextConfigOutput:"",userland:n}),{requestAsyncStorage:p,staticGenerationAsyncStorage:l,serverHooks:c}=d,N="/api/manager/stats/route";function A(){return(0,i.patchFetch)({serverHooks:c,staticGenerationAsyncStorage:l})}},9178:(e,t,s)=>{s.d(t,{G:()=>i});var n=s(8632),r=s(1615);let a={password:"shiftlog-secret-key-at-least-32-chars-long!!",cookieName:"shiftlog_session",cookieOptions:{secure:!0,httpOnly:!0,sameSite:"lax"}};async function i(){return(0,n.iW)(await (0,r.cookies)(),a)}},2901:(e,t,s)=>{s.d(t,{Z:()=>d});let n=require("better-sqlite3");var r=s.n(n),a=s(1017),i=s.n(a);let E=require("fs");var T=s.n(E);let o=i().join(process.cwd(),"data","shiftlog.db"),u=i().dirname(o);T().existsSync(u)||T().mkdirSync(u,{recursive:!0});let d=global.__db??function(){let e=new(r())(o);for(let t of(e.pragma("journal_mode = WAL"),e.exec(`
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
  `),["ALTER TABLE businesses ADD COLUMN type TEXT DEFAULT 'Other'","ALTER TABLE users ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE shifts ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE notes ADD COLUMN photo_data TEXT"]))try{e.exec(t)}catch{}if(!e.prepare("SELECT id FROM businesses WHERE code = ?").get("DEMO123")){let t=e.prepare("INSERT INTO businesses (name, code, type) VALUES (?, ?, ?)").run("Pizza Roma","DEMO123","Restaurant").lastInsertRowid,s=e.prepare("INSERT INTO users (business_id, name, pin, role, department) VALUES (?, ?, ?, ?, ?)");s.run(t,"Giuseppe","1234","manager","All"),s.run(t,"Maria","2222","worker","Kitchen"),s.run(t,"Lucas","3333","worker","Front");let n=e.prepare("INSERT INTO checklist_items (business_id, department, text, type, position) VALUES (?, ?, ?, ?, ?)");n.run(t,"all","Check cash register balance","opening",0),n.run(t,"all","Unlock front and back doors","opening",1),n.run(t,"Kitchen","Check fridge temperatures","opening",2),n.run(t,"Kitchen","Verify food prep schedule","opening",3),n.run(t,"Front","Set up tables and chairs","opening",4),n.run(t,"all","Count and secure cash","closing",0),n.run(t,"all","Lock all doors","closing",1),n.run(t,"Kitchen","Clean and sanitize kitchen","closing",2),n.run(t,"Kitchen","Store all food properly","closing",3),n.run(t,"Front","Clear and wipe all tables","closing",4);let r=e.prepare("INSERT INTO note_templates (business_id, label, content, emoji, position) VALUES (?, ?, ?, ?, ?)");r.run(t,"Equipment Issue","Equipment malfunction: [describe issue]","\uD83D\uDD27",0),r.run(t,"Low Stock","Low stock alert: [item] is running low","\uD83D\uDCE6",1),r.run(t,"Customer Complaint","Customer complaint: [describe issue and resolution]","\uD83D\uDC64",2),r.run(t,"Maintenance Needed","Maintenance required: [location/item]","\uD83D\uDD28",3),r.run(t,"Safety Issue","Safety concern reported: [describe]","⚠️",4)}return e}()}};var t=require("../../../../webpack-runtime.js");t.C(e);var s=e=>t(t.s=e),n=t.X(0,[948,402,972],()=>s(1629));module.exports=n})();