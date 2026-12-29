/* Generic CRUD engine. Every module screen (app.html) and the super-admin
   panel (admin.html) is drawn by this one engine from the definitions in
   window.MODS. It gives every module: list, search, filter, sort,
   pagination, detail view, create, update, delete (or Cancel/Reverse for
   protected records), validation, empty states and toasts. */
(function(){
'use strict';

window.fmtMoney=function(n){return 'PKR '+Number(n||0).toLocaleString('en-PK')};
window.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];})};

window.toast=function(msg,isErr){
  const zone=document.querySelector('.toast-zone');if(!zone)return;
  const t=document.createElement('div');
  t.className='toast'+(isErr?' err':'');t.textContent=msg;
  zone.appendChild(t);setTimeout(function(){t.remove()},3200);
};

const BADGE_ERR=['cancel','revers','reject','expire','suspend','disabl','retired','written off','overdue'];
const BADGE_WARN=['pending','unread','draft','sent','partially','unpaid','trial','new','paused'];
const BADGE_OK=['paid','cleared','completed','received','active','reconciled','posted','read','accepted','in use','issued','recorded'];
function badgeClass(v){
  const s=String(v==null?'':v).toLowerCase();
  if(s==='inactive')return 'badge badge-muted';
  if(BADGE_ERR.some(x=>s.indexOf(x)>-1))return 'badge badge-err';
  if(BADGE_WARN.some(x=>s.indexOf(x)>-1))return 'badge badge-warn';
  if(BADGE_OK.some(x=>s.indexOf(x)>-1))return 'badge badge-ok';
  return 'badge badge-muted';
}
window.badgeClass=badgeClass;

/* Current list state, kept between redraws of one module. */
let curDef=null,curWrap=null,curPager=null,curTool=null;
const S={page:1,search:'',filters:{},sort:null,dir:'asc'};

function closeTopModal(){
  const all=document.querySelectorAll('.modal-back');
  if(all.length)all[all.length-1].remove();
}
document.addEventListener('keydown',function(e){
  if(e.key==='Escape')closeTopModal();
});

function refLabel(refKey,id){
  if(id==null||id==='')return '—';
  const r=DB.get(refKey,id);
  return r?(r.name||r.number||r.title||r.key||id):id;
}
function cellText(def,col,row){
  if(col.ref)return refLabel(col.ref,row[col.k]);
  if(col.type==='money')return fmtMoney(row[col.k]);
  if(col.type==='num')return String(row[col.k]==null?'—':row[col.k]);
  const v=row[col.k]==null?'':String(row[col.k]);
  return v||'—';
}
function cap(s){return String(s).charAt(0).toUpperCase()+String(s).slice(1)}

/* ---------- modal ---------- */
function openModal(title,bodyEl){
  const back=document.createElement('div');back.className='modal-back';
  const m=document.createElement('div');m.className='modal';
  m.innerHTML='<div class="modal-head"><h3></h3><button type="button" class="icon-btn" aria-label="Close dialog">✕</button></div>';
  m.querySelector('h3').textContent=title;
  const body=document.createElement('div');body.className='modal-body';
  body.appendChild(bodyEl);m.appendChild(body);back.appendChild(m);
  back.addEventListener('click',function(e){if(e.target===back)back.remove()});
  m.querySelector('.icon-btn').addEventListener('click',closeTopModal);
  document.body.appendChild(back);
  const f=bodyEl.querySelector('input,select,textarea');if(f)f.focus();
}
function confirmModal(title,text,onYes,yesLabel){
  const box=document.createElement('div');
  box.innerHTML='<p class="modal-note">'+text+'</p>';
  const row=document.createElement('div');row.className='form-foot';
  const no=document.createElement('button');no.type='button';no.className='btn btn-ghost';no.textContent='Keep it';
  const yes=document.createElement('button');yes.type='button';yes.className='btn btn-danger';yes.textContent=yesLabel;
  row.appendChild(no);row.appendChild(yes);box.appendChild(row);
  no.addEventListener('click',closeTopModal);
  yes.addEventListener('click',function(){closeTopModal();onYes()});
  openModal(title,box);
}

/* ---------- form (create / edit) ---------- */
function openForm(def,rec){
  const isEdit=!!rec;
  const form=document.createElement('form');form.noValidate=true;
  const grid=document.createElement('div');grid.className='form-grid';
  const inputs={};
  def.fields.forEach(function(f){
    const wrapF=document.createElement('div');wrapF.className='field'+(f.full?' field-full':'');
    const lab=document.createElement('label');lab.textContent=f.label+(f.req?' *':'');lab.htmlFor='f_'+f.k;
    let inp;
    if(f.type==='select'){
      inp=document.createElement('select');inp.className='input';
      const ph=document.createElement('option');ph.value='';ph.textContent='— choose —';inp.appendChild(ph);
      if(f.ref){DB.all(f.ref).forEach(function(o){
        const op=document.createElement('option');op.value=o.id;op.textContent=refLabel(f.ref,o.id);inp.appendChild(op);})}
      else (f.opts||[]).forEach(function(o){
        const op=document.createElement('option');op.value=o;op.textContent=o;inp.appendChild(op);});
    }else if(f.type==='textarea'){inp=document.createElement('textarea');inp.className='input';}
    else{
      inp=document.createElement('input');inp.className='input';
      inp.type=(f.type==='money'||f.type==='number')?'number':(f.type==='email'?'email':(f.type==='date'?'date':'text'));
      if(f.type==='money'||f.type==='number')inp.step='any';
      if(f.min!=null)inp.min=f.min;
    }
    inp.id='f_'+f.k;
    if(rec&&rec[f.k]!=null&&rec[f.k]!=='')inp.value=rec[f.k];
    const err=document.createElement('span');err.className='ferr';
    wrapF.appendChild(lab);wrapF.appendChild(inp);wrapF.appendChild(err);
    if(f.hint){const h=document.createElement('small');h.style.color='var(--muted)';h.textContent=f.hint;wrapF.appendChild(h);}
    grid.appendChild(wrapF);
    inputs[f.k]={inp:inp,err:err,def:f};
  });
  form.appendChild(grid);
  const foot=document.createElement('div');foot.className='form-foot';
  const cancelB=document.createElement('button');cancelB.type='button';cancelB.className='btn btn-ghost';cancelB.textContent='Cancel';
  const saveB=document.createElement('button');saveB.type='submit';saveB.className='btn btn-primary';
  saveB.textContent=isEdit?'Save changes':'Create '+def.singular;
  foot.appendChild(cancelB);foot.appendChild(saveB);form.appendChild(foot);
  cancelB.addEventListener('click',closeTopModal);
  form.addEventListener('submit',function(e){
    e.preventDefault();
    let ok=true;const vals={};
    Object.keys(inputs).forEach(function(k){
      const box=inputs[k],f=box.def,v=box.inp.value.trim();
      box.err.textContent='';
      const isNum=(f.type==='money'||f.type==='number');
      const num=v===''?0:Number(v);
      if(f.req&&v===''){box.err.textContent='This field is required.';ok=false;}
      else if(f.type==='email'&&v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){box.err.textContent='Enter a valid email address.';ok=false;}
      else if(isNum&&isNaN(num)){box.err.textContent='Enter a number.';ok=false;}
      else if(isNum&&f.min!=null&&num<f.min){box.err.textContent='Must be '+f.min+' or more.';ok=false;}
      vals[k]=isNum?num:v;
    });
    if(def.validate&&ok){const errs={};def.validate(vals,errs);
      Object.keys(errs).forEach(function(k){if(inputs[k]){inputs[k].err.textContent=errs[k];ok=false;}});}
    if(!ok){toast('Please fix the highlighted fields.',true);return;}
    if(isEdit){DB.update(def.key,rec.id,vals);toast(cap(def.singular)+' updated.');}
    else{DB.create(def.key,vals);toast(cap(def.singular)+' created.');}
    closeTopModal();drawList();
  });
  openModal((isEdit?'Edit ':'New ')+def.singular,form);
}

/* ---------- detail view ---------- */
function openDetail(def,r){
  const dl=document.createElement('dl');dl.className='detail';
  function addRow(label,val,badge){
    const dt=document.createElement('dt');dt.textContent=label;
    const dd=document.createElement('dd');
    if(badge){const sp=document.createElement('span');sp.className=badge;sp.textContent=val;dd.appendChild(sp);}
    else dd.textContent=val;
    dl.appendChild(dt);dl.appendChild(dd);
  }
  def.columns.forEach(function(c){addRow(c.label,cellText(def,c,r),c.type==='badge'?badgeClass(r[c.k]):null);});
  def.fields.forEach(function(f){
    if(def.columns.some(function(c){return c.k===f.k}))return;
    let v=r[f.k];
    if(f.ref)v=refLabel(f.ref,v);
    else if(f.type==='money')v=fmtMoney(v);
    addRow(f.label,v==null||v===''?'—':String(v));
  });
  if(r.cancel_reason)addRow('Reason',r.cancel_reason);
  if(def.compute){const ex=def.compute(r);
    Object.keys(ex).forEach(function(k){addRow(cap(k.replace(/_/g,' ')),fmtMoney(ex[k]));});}
  openModal(def.singular.charAt(0).toUpperCase()+def.singular.slice(1)+' details',dl);
}

/* ---------- delete / cancel / reverse ---------- */
function openRemove(def,r){
  const verb=DB.action(def.key);
  const name=r.number||r.name||r.title||r.id;
  if(DB.isProtected(def.key)){
    const past=verb==='Reverse'?'reversed':'cancelled';
    const box=document.createElement('div');
    box.innerHTML='<p class="modal-note">This record is never erased. It will be marked <strong>'+esc(past)+'</strong> and stay in the lists, reports and audit log.</p>'+
      '<div class="field"><label for="reason_inp">Reason (required)</label><textarea id="reason_inp" class="input"></textarea><span class="ferr" id="reasonErr"></span></div>';
    const btn=document.createElement('button');btn.type='button';btn.className='btn btn-danger btn-block';
    btn.textContent=verb+' record';
    btn.addEventListener('click',function(){
      const reason=box.querySelector('#reason_inp').value.trim();
      if(!reason){box.querySelector('#reasonErr').textContent='Please give a reason.';return;}
      DB.cancel(def.key,r.id,reason);
      toast(cap(def.singular)+' '+past+'.');closeTopModal();drawList();
    });
    box.appendChild(btn);
    openModal(verb+' '+def.singular,box);
  }else{
    confirmModal('Delete '+def.singular,
      'Delete “'+esc(name)+'” permanently? This cannot be undone.',
      function(){DB.remove(def.key,r.id);toast(cap(def.singular)+' deleted.');drawList();},
      'Delete permanently');
  }
}

/* ---------- list drawing ---------- */
function filterOptions(f,def){
  if(f.ref)return DB.all(f.ref).map(function(r){return {v:r.id,t:String(refLabel(f.ref,r.id))}});
  const seen=[];
  DB.all(def.key).forEach(function(r){const v=r[f.k];
    if(v!=null&&v!==''&&seen.indexOf(String(v))===-1)seen.push(String(v));});
  return seen.sort().map(function(v){return {v:v,t:v}});
}
function drawList(){
  const def=curDef;
  const res=DB.list(def.key,{search:S.search,page:S.page,per:8,sort:S.sort,dir:S.dir,
    filters:Object.keys(S.filters).map(function(k){return {k:k,value:S.filters[k]}})});
  const count=curTool.querySelector('.count');
  if(count)count.textContent=res.total+' record'+(res.total===1?'':'s');
  let html='<table><thead><tr>';
  def.columns.forEach(function(c){
    html+='<th'+((c.type==='money'||c.type==='num')?' class="num"':'')+'>'+
      '<button type="button" class="th-sort" data-k="'+esc(c.k)+'">'+esc(c.label)+
      (S.sort===c.k?' <span class="dir">'+(S.dir==='desc'?'▼':'▲')+'</span>':'')+'</button></th>';
  });
  html+='<th class="row-actions">Actions</th></tr></thead><tbody>';
  if(!res.rows.length){
    html+='<tr><td colspan="'+(def.columns.length+1)+'"><div class="empty">'+
      '<p><strong>No '+esc(def.title.toLowerCase())+' to show.</strong></p><p>'+
      (def.readonly?'Entries appear here automatically as you use the app.':
        'Try clearing the search, or use the “+ New '+esc(def.singular)+'” button to add the first one.')+
      '</p></div></td></tr>';
  }
  res.rows.forEach(function(r){
    const dead=r.status==='Cancelled'||r.status==='Reversed';
    html+='<tr'+(dead?' style="opacity:.62"':'')+'>';
    def.columns.forEach(function(c){
      const txt=cellText(def,c,r);
      if(c.type==='badge')html+='<td><span class="'+badgeClass(r[c.k])+'">'+esc(txt)+'</span></td>';
      else if(c.type==='money'||c.type==='num')html+='<td class="num">'+esc(txt)+'</td>';
      else html+='<td>'+esc(txt)+'</td>';
    });
    html+='<td class="row-actions">';
    html+='<button type="button" class="link-btn" data-act="view" data-id="'+esc(r.id)+'">View</button>';
    if(!def.readonly&&!dead){
      html+='<button type="button" class="link-btn" data-act="edit" data-id="'+esc(r.id)+'">Edit</button>';
      if(DB.isProtected(def.key))
        html+='<button type="button" class="link-btn danger" data-act="cancel" data-id="'+esc(r.id)+'">'+esc(DB.action(def.key))+'</button>';
      else
        html+='<button type="button" class="link-btn danger" data-act="del" data-id="'+esc(r.id)+'">Delete</button>';
    }
    html+='</td></tr>';
  });
  html+='</tbody></table>';
  curWrap.innerHTML=html;
  curWrap.querySelectorAll('.th-sort').forEach(function(b){
    b.addEventListener('click',function(){
      const k=b.getAttribute('data-k');
      if(S.sort===k)S.dir=(S.dir==='asc'?'desc':'asc');
      else{S.sort=k;S.dir='asc';}
      drawList();
    });
  });
  curWrap.querySelectorAll('.link-btn').forEach(function(b){
    const id=b.getAttribute('data-id'),act=b.getAttribute('data-act');
    const rec=DB.get(def.key,id);
    b.addEventListener('click',function(){
      if(act==='view')openDetail(def,rec);
      else if(act==='edit')openForm(def,rec);
      else if(act==='del')openRemove(def,rec);
      else if(act==='cancel')openRemove(def,rec);
    });
  });
  curPager.innerHTML='';
  const lab=document.createElement('span');lab.textContent='Page '+res.page+' of '+res.pages;
  curPager.appendChild(lab);
  if(res.pages>1){
    const prev=document.createElement('button');prev.type='button';prev.className='link-btn';
    prev.textContent='← Previous';prev.disabled=res.page<=1;
    const next=document.createElement('button');next.type='button';next.className='link-btn';
    next.textContent='Next →';next.disabled=res.page>=res.pages;
    prev.addEventListener('click',function(){S.page=res.page-1;drawList();});
    next.addEventListener('click',function(){S.page=res.page+1;drawList();});
    curPager.appendChild(prev);curPager.appendChild(next);
  }
}

/* ---------- entry point ---------- */
function render(key,mount){
  const def=window.MODS[key];
  if(!def){mount.innerHTML='<div class="empty"><p>Unknown module.</p></div>';return;}
  curDef=def;S.page=1;S.search='';S.filters={};S.sort=def.sort||null;S.dir=def.sortDir||'asc';
  mount.innerHTML='';
  const head=document.createElement('div');head.className='page-head';
  head.innerHTML='<div><h1 class="page-title">'+esc(def.title)+'</h1><p class="page-sub">'+esc(def.sub||'')+'</p></div>';
  if(def.readonly){
    const note=document.createElement('span');note.className='badge badge-muted';
    note.textContent='Read-only · written automatically';head.appendChild(note);
  }else{
    const b=document.createElement('button');b.type='button';b.className='btn btn-primary';
    b.textContent='+ New '+def.singular;
    b.addEventListener('click',function(){openForm(def,null)});
    head.appendChild(b);
  }
  mount.appendChild(head);
  const tool=document.createElement('div');tool.className='toolbar';
  const search=document.createElement('input');
  search.className='input';search.type='search';search.placeholder='Search…';
  search.setAttribute('aria-label','Search '+def.title);
  search.addEventListener('input',function(){S.search=search.value.trim();S.page=1;drawList();});
  tool.appendChild(search);
  (def.filters||[]).forEach(function(f){
    const sel=document.createElement('select');sel.className='input';
    sel.setAttribute('aria-label','Filter by '+f.label);
    const all=document.createElement('option');all.value='';all.textContent=f.label+': all';sel.appendChild(all);
    filterOptions(f,def).forEach(function(o){
      const op=document.createElement('option');op.value=o.v;op.textContent=o.t;sel.appendChild(op);});
    sel.addEventListener('change',function(){S.filters[f.k]=sel.value;S.page=1;drawList();});
    tool.appendChild(sel);
  });
  const count=document.createElement('span');count.className='count';tool.appendChild(count);
  const wrap=document.createElement('div');wrap.className='table-wrap';
  const pager=document.createElement('div');pager.className='pager';
  mount.appendChild(tool);mount.appendChild(wrap);mount.appendChild(pager);
  curWrap=wrap;curPager=pager;curTool=tool;
  drawList();
}

window.CRUD={render:render};
})();