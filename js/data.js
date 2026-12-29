/* LedgerLine data layer. Every screen talks to the data ONLY through this
   file (list, get, create, update, remove, cancel). To move to a real API
   later, replace the bodies of these functions with fetch() calls; no
   screen has to change. Data currently lives in localStorage only. */
const DB=(function(){
  const KEY='ledgerline_v1';
  const PROTECTED={invoices:'Cancel',credit_notes:'Cancel',bills:'Cancel',receipts:'Cancel',
    payments:'Reverse',expenses:'Cancel',journal_entries:'Reverse',subscription_payments:'Reverse'};
  let db=null;

  function currentUser(){
    try{return JSON.parse(localStorage.getItem('ledgerline_session')||'null')}catch(e){return null}
  }
  function uid(){return 'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
  function now(){return new Date().toISOString()}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){console.warn('Could not save data',e)}}
  function load(){
    try{const raw=localStorage.getItem(KEY);if(raw){db=JSON.parse(raw);return}}catch(e){}
    db=window.seedDB?window.seedDB():{};save();
  }
  function label(rec){return rec.number||rec.name||rec.title||rec.description||rec.key||rec.code||rec.id||'record'}

  /* Every create, update, delete, cancel or reverse is written here.
     The audit log is append-only: nothing in the app edits or erases it. */
  function audit(action,modKey,rec,reason){
    db.audit_log=db.audit_log||[];
    db.audit_log.unshift({id:uid(),date:now().slice(0,16).replace('T',' '),
      user:(currentUser()||{}).name||'Public visitor',
      action:action,module:modKey,record:label(rec||{}),reason:reason||''});
  }

  function all(m){return (db[m]||[]).slice()}

  /* list() returns one page of rows plus totals, so screens stay fast. */
  function list(m,o){
    o=o||{};
    let rows=(db[m]||[]).slice();
    const def=window.MODS?window.MODS[m]:null;
    if(o.search){
      const q=String(o.search).toLowerCase();
      const keys=(def&&def.search)||Object.keys(rows[0]||{id:1});
      rows=rows.filter(r=>keys.some(k=>String(r[k]==null?'':r[k]).toLowerCase().includes(q)));
    }
    (o.filters||[]).forEach(f=>{
      if(f.value)rows=rows.filter(r=>String(r[f.k])===String(f.value));
    });
    if(o.sort){
      const k=o.sort,dir=o.dir==='desc'?-1:1;
      rows.sort((a,b)=>{
        const x=a[k],y=b[k];
        if(typeof x==='number'&&typeof y==='number')return (x-y)*dir;
        return String(x==null?'':x).localeCompare(String(y==null?'':y))*dir;
      });
    }
    const total=rows.length,per=o.per||8,pages=Math.max(1,Math.ceil(total/per));
    const page=Math.min(Math.max(1,o.page||1),pages);
    return {rows:rows.slice((page-1)*per,page*per),total:total,page:page,pages:pages};
  }

  function get(m,id){return (db[m]||[]).find(r=>r.id===id)||null}

  function nextNumber(m,prefix){
    let max=0;
    (db[m]||[]).forEach(r=>{const mt=String(r.number||'').match(/(\d+)$/);if(mt)max=Math.max(max,+mt[1])});
    return prefix+'-'+String(max+1).padStart(4,'0');
  }

  function create(m,data){
    const rec=Object.assign({id:uid(),created_at:now()},data);
    const def=window.MODS?window.MODS[m]:null;
    if(def&&def.prefix&&!rec.number)rec.number=nextNumber(m,def.prefix);
    db[m]=(db[m]||[]);db[m].unshift(rec);
    audit('Created',m,rec);save();
    return rec;
  }

  function update(m,id,patch){
    const rec=get(m,id);if(!rec)return null;
    Object.assign(rec,patch);
    audit('Updated',m,rec);save();
    return rec;
  }

  /* Hard delete: only for modules that are NOT protected. */
  function remove(m,id){
    if(PROTECTED[m])return {error:'protected'};
    const rec=get(m,id);if(!rec)return null;
    db[m]=db[m].filter(r=>r.id!==id);
    audit('Deleted',m,rec);save();
    return {ok:true};
  }

  /* Protected records are never erased: they are Cancelled or Reversed
     and the reason is stored on the record and in the audit log. */
  function cancel(m,id,reason,verb){
    verb=verb||PROTECTED[m]||'Cancel';
    const rec=get(m,id);if(!rec)return null;
    rec.status=(verb==='Reverse')?'Reversed':'Cancelled';
    rec.cancel_reason=reason||'';
    rec.cancelled_at=now().slice(0,10);
    audit(verb==='Reverse'?'Reversed':'Cancelled',m,rec,reason);
    save();
    return rec;
  }

  function isProtected(m){return !!PROTECTED[m]}
  function action(m){return PROTECTED[m]||'Delete'}

  function exportJSON(){return JSON.stringify(db,null,2)}
  function importJSON(text){
    const obj=JSON.parse(text);
    if(!obj||typeof obj!=='object'||!Array.isArray(obj.accounts))throw new Error('This file is not a LedgerLine backup.');
    db=obj;save();return true;
  }
  function reset(){try{localStorage.removeItem(KEY)}catch(e){}db=window.seedDB();save()}
  function logLogin(user){audit('Signed in','session',{name:user.name});save()}
  function logLogout(){audit('Signed out','session',{name:(currentUser()||{}).name||'user'});save()}

  load();
  return {list:list,get:get,all:all,create:create,update:update,remove:remove,
    cancel:cancel,isProtected:isProtected,action:action,nextNumber:nextNumber,
    audit:audit,exportJSON:exportJSON,importJSON:importJSON,reset:reset,
    logLogin:logLogin,logLogout:logLogout,currentUser:currentUser};
})();