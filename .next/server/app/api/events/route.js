"use strict";(()=>{var e={};e.id=643,e.ids=[643],e.modules={2934:e=>{e.exports=require("next/dist/client/components/action-async-storage.external.js")},4580:e=>{e.exports=require("next/dist/client/components/request-async-storage.external.js")},5869:e=>{e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},6005:e=>{e.exports=require("node:crypto")},1017:e=>{e.exports=require("path")},4192:(e,t,n)=>{n.r(t),n.d(t,{originalPathname:()=>N,patchFetch:()=>A,requestAsyncStorage:()=>d,routeModule:()=>u,serverHooks:()=>p,staticGenerationAsyncStorage:()=>c});var s={};n.r(s),n.d(s,{GET:()=>l,dynamic:()=>T});var r=n(9303),i=n(8716),a=n(670),E=n(9178),o=n(2901);let T="force-dynamic";async function l(e){let t=await (0,E.G)();if(!t.userId)return new Response("Unauthorized",{status:401});let n=t.businessId,s=new TextEncoder;return new Response(new ReadableStream({start(t){function r(e){t.enqueue(s.encode(`data: ${JSON.stringify(e)}

`))}r({type:"connected"});let i=0,a=o.Z.prepare(`
        SELECT n.id FROM notes n
        JOIN shifts s ON n.shift_id = s.id
        WHERE s.business_id = ?
        ORDER BY n.id DESC LIMIT 1
      `).get(n);a&&(i=a.id);let E=setInterval(()=>{try{let e=o.Z.prepare(`
            SELECT n.*, u.name as worker_name FROM notes n
            JOIN shifts s ON n.shift_id = s.id
            JOIN users u ON s.user_id = u.id
            WHERE s.business_id = ? AND n.id > ?
            ORDER BY n.id ASC
          `).all(n,i);if(e.length>0)for(let t of(i=e[e.length-1].id,e))r({type:"new_note",note:t,worker:t.worker_name});r({type:"ping"})}catch{clearInterval(E),t.close()}},1e4);e.signal.addEventListener("abort",()=>{clearInterval(E),t.close()})}}),{headers:{"Content-Type":"text/event-stream","Cache-Control":"no-cache",Connection:"keep-alive"}})}let u=new r.AppRouteRouteModule({definition:{kind:i.x.APP_ROUTE,page:"/api/events/route",pathname:"/api/events",filename:"route",bundlePath:"app/api/events/route"},resolvedPagePath:"/Users/avielm1/shifthandoff/app/api/events/route.ts",nextConfigOutput:"",userland:s}),{requestAsyncStorage:d,staticGenerationAsyncStorage:c,serverHooks:p}=u,N="/api/events/route";function A(){return(0,a.patchFetch)({serverHooks:p,staticGenerationAsyncStorage:c})}},9178:(e,t,n)=>{n.d(t,{G:()=>a});var s=n(8632),r=n(1615);let i={password:"shiftlog-secret-key-at-least-32-chars-long!!",cookieName:"shiftlog_session",cookieOptions:{secure:!0,httpOnly:!0,sameSite:"lax"}};async function a(){return(0,s.iW)(await (0,r.cookies)(),i)}},2901:(e,t,n)=>{n.d(t,{Z:()=>u});let s=require("better-sqlite3");var r=n.n(s),i=n(1017),a=n.n(i);let E=require("fs");var o=n.n(E);let T=a().join(process.cwd(),"data","shiftlog.db"),l=a().dirname(T);o().existsSync(l)||o().mkdirSync(l,{recursive:!0});let u=global.__db??function(){let e=new(r())(T);for(let t of(e.pragma("journal_mode = WAL"),e.exec(`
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
  `),["ALTER TABLE businesses ADD COLUMN type TEXT DEFAULT 'Other'","ALTER TABLE users ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE shifts ADD COLUMN department TEXT DEFAULT 'All'","ALTER TABLE notes ADD COLUMN photo_data TEXT"]))try{e.exec(t)}catch{}if(!e.prepare("SELECT id FROM businesses WHERE code = ?").get("DEMO123")){let t=e.prepare("INSERT INTO businesses (name, code, type) VALUES (?, ?, ?)").run("Pizza Roma","DEMO123","Restaurant").lastInsertRowid,n=e.prepare("INSERT INTO users (business_id, name, pin, role, department) VALUES (?, ?, ?, ?, ?)");n.run(t,"Giuseppe","1234","manager","All"),n.run(t,"Maria","2222","worker","Kitchen"),n.run(t,"Lucas","3333","worker","Front");let s=e.prepare("INSERT INTO checklist_items (business_id, department, text, type, position) VALUES (?, ?, ?, ?, ?)");s.run(t,"all","Check cash register balance","opening",0),s.run(t,"all","Unlock front and back doors","opening",1),s.run(t,"Kitchen","Check fridge temperatures","opening",2),s.run(t,"Kitchen","Verify food prep schedule","opening",3),s.run(t,"Front","Set up tables and chairs","opening",4),s.run(t,"all","Count and secure cash","closing",0),s.run(t,"all","Lock all doors","closing",1),s.run(t,"Kitchen","Clean and sanitize kitchen","closing",2),s.run(t,"Kitchen","Store all food properly","closing",3),s.run(t,"Front","Clear and wipe all tables","closing",4);let r=e.prepare("INSERT INTO note_templates (business_id, label, content, emoji, position) VALUES (?, ?, ?, ?, ?)");r.run(t,"Equipment Issue","Equipment malfunction: [describe issue]","\uD83D\uDD27",0),r.run(t,"Low Stock","Low stock alert: [item] is running low","\uD83D\uDCE6",1),r.run(t,"Customer Complaint","Customer complaint: [describe issue and resolution]","\uD83D\uDC64",2),r.run(t,"Maintenance Needed","Maintenance required: [location/item]","\uD83D\uDD28",3),r.run(t,"Safety Issue","Safety concern reported: [describe]","⚠️",4)}return e}()},9303:(e,t,n)=>{e.exports=n(517)}};var t=require("../../../webpack-runtime.js");t.C(e);var n=e=>t(t.s=e),s=t.X(0,[948,402],()=>n(4192));module.exports=s})();