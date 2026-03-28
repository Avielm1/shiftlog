"use strict";(()=>{var e={};e.id=926,e.ids=[926],e.modules={2934:e=>{e.exports=require("next/dist/client/components/action-async-storage.external.js")},4580:e=>{e.exports=require("next/dist/client/components/request-async-storage.external.js")},5869:e=>{e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},6005:e=>{e.exports=require("node:crypto")},1017:e=>{e.exports=require("path")},1629:(e,t,s)=>{s.r(t),s.d(t,{originalPathname:()=>c,patchFetch:()=>A,requestAsyncStorage:()=>N,routeModule:()=>u,serverHooks:()=>p,staticGenerationAsyncStorage:()=>l});var n={};s.r(n),s.d(n,{GET:()=>d});var a=s(9303),r=s(8716),E=s(670),i=s(7070),T=s(9178),o=s(2901);async function d(){let e=await (0,T.G)();if(!e.userId||"manager"!==e.role)return i.NextResponse.json({error:"Forbidden"},{status:403});let t=e.businessId,s=new Date().toISOString().split("T")[0],n=o.Z.prepare("SELECT COUNT(*) as count FROM shifts WHERE business_id = ? AND ended_at IS NULL").get(t).count,a=o.Z.prepare("SELECT COUNT(*) as count FROM notes n JOIN shifts s ON n.shift_id = s.id WHERE s.business_id = ? AND DATE(n.created_at) = ?").get(t,s).count,r=o.Z.prepare("SELECT COUNT(*) as count FROM notes n JOIN shifts s ON n.shift_id = s.id WHERE s.business_id = ? AND n.type = 'urgent' AND DATE(n.created_at) = ?").get(t,s).count,E=new Date;E.setDate(E.getDate()-7);let d=o.Z.prepare("SELECT COUNT(*) as count FROM shifts WHERE business_id = ? AND started_at >= ? AND ended_at IS NOT NULL").get(t,E.toISOString()).count,u=o.Z.prepare(`
    SELECT DATE(n.created_at) as date, COUNT(*) as count
    FROM notes n JOIN shifts s ON n.shift_id = s.id
    WHERE s.business_id = ? AND n.created_at >= ?
    GROUP BY DATE(n.created_at) ORDER BY date ASC
  `).all(t,E.toISOString()),N=[];for(let e=6;e>=0;e--){let t=new Date;t.setDate(t.getDate()-e);let s=t.toISOString().split("T")[0],n=u.find(e=>e.date===s);N.push({date:s,count:n?.count||0,label:t.toLocaleDateString("en",{weekday:"short"})})}let l=o.Z.prepare(`
    SELECT AVG(mood) as avgMood FROM shifts
    WHERE business_id = ? AND mood IS NOT NULL AND ended_at IS NOT NULL AND ended_at >= ?
  `).get(t,E.toISOString()),p=o.Z.prepare(`
    SELECT DATE(ended_at) as date, AVG(mood) as avgMood, COUNT(*) as count
    FROM shifts
    WHERE business_id = ? AND mood IS NOT NULL AND ended_at >= ?
    GROUP BY DATE(ended_at) ORDER BY date ASC
  `).all(t,E.toISOString()),c=[];for(let e=6;e>=0;e--){let t=new Date;t.setDate(t.getDate()-e);let s=t.toISOString().split("T")[0],n=p.find(e=>e.date===s);c.push({date:s,avgMood:n?Math.round(10*n.avgMood)/10:null,label:t.toLocaleDateString("en",{weekday:"short"})})}return i.NextResponse.json({activeShifts:n,totalNotesToday:a,urgentToday:r,shiftsThisWeek:d,chartData:N,avgMood:l.avgMood,moodByDay:c})}let u=new a.AppRouteRouteModule({definition:{kind:r.x.APP_ROUTE,page:"/api/manager/stats/route",pathname:"/api/manager/stats",filename:"route",bundlePath:"app/api/manager/stats/route"},resolvedPagePath:"/Users/avielm1/shifthandoff/app/api/manager/stats/route.ts",nextConfigOutput:"",userland:n}),{requestAsyncStorage:N,staticGenerationAsyncStorage:l,serverHooks:p}=u,c="/api/manager/stats/route";function A(){return(0,E.patchFetch)({serverHooks:p,staticGenerationAsyncStorage:l})}},9178:(e,t,s)=>{s.d(t,{G:()=>E});var n=s(8632),a=s(1615);let r={password:"shiftlog-secret-key-at-least-32-chars-long!!",cookieName:"shiftlog_session",cookieOptions:{secure:!0,httpOnly:!0,sameSite:"lax"}};async function E(){return(0,n.iW)(await (0,a.cookies)(),r)}},2901:(e,t,s)=>{s.d(t,{Z:()=>u});let n=require("better-sqlite3");var a=s.n(n),r=s(1017),E=s.n(r);let i=require("fs");var T=s.n(i);let o=E().join(process.cwd(),"data","shiftlog.db"),d=E().dirname(o);T().existsSync(d)||T().mkdirSync(d,{recursive:!0});let u=global.__db??function(){let e=new(a())(o);e.pragma("journal_mode = WAL"),e.exec(`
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
    `)}catch{}for(let t of["ALTER TABLE businesses ADD COLUMN type TEXT DEFAULT 'Other'","ALTER TABLE users ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE shifts ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE notes ADD COLUMN photo_data TEXT","ALTER TABLE shifts ADD COLUMN mood INTEGER DEFAULT NULL"])try{e.exec(t)}catch{}if(!e.prepare("SELECT id FROM businesses WHERE code = ?").get("DEMO123")){let t=e.prepare("INSERT INTO businesses (name, code, type) VALUES (?, ?, ?)").run("Pizza Roma","DEMO123","Restaurant").lastInsertRowid,s=e.prepare("INSERT INTO users (business_id, name, pin, role, department) VALUES (?, ?, ?, ?, ?)");s.run(t,"Giuseppe","1234","manager","All"),s.run(t,"Maria","2222","worker","Kitchen"),s.run(t,"Lucas","3333","worker","Front");let n=e.prepare("INSERT INTO checklist_items (business_id, department, text, type, position) VALUES (?, ?, ?, ?, ?)");n.run(t,"all","Check cash register balance","opening",0),n.run(t,"all","Unlock front and back doors","opening",1),n.run(t,"Kitchen","Check fridge temperatures","opening",2),n.run(t,"Kitchen","Verify food prep schedule","opening",3),n.run(t,"Front","Set up tables and chairs","opening",4),n.run(t,"all","Count and secure cash","closing",0),n.run(t,"all","Lock all doors","closing",1),n.run(t,"Kitchen","Clean and sanitize kitchen","closing",2),n.run(t,"Kitchen","Store all food properly","closing",3),n.run(t,"Front","Clear and wipe all tables","closing",4);let a=e.prepare("INSERT INTO note_templates (business_id, label, content, emoji, position) VALUES (?, ?, ?, ?, ?)");a.run(t,"Equipment Issue","Equipment malfunction: [describe issue]","\uD83D\uDD27",0),a.run(t,"Low Stock","Low stock alert: [item] is running low","\uD83D\uDCE6",1),a.run(t,"Customer Complaint","Customer complaint: [describe issue and resolution]","\uD83D\uDC64",2),a.run(t,"Maintenance Needed","Maintenance required: [location/item]","\uD83D\uDD28",3),a.run(t,"Safety Issue","Safety concern reported: [describe]","⚠️",4)}return e}()}};var t=require("../../../../webpack-runtime.js");t.C(e);var s=e=>t(t.s=e),n=t.X(0,[948,402,972],()=>s(1629));module.exports=n})();