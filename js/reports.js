/* Printable reports. Every figure is calculated from the data in DB,
   and the trial balance proves that total debit equals total credit. */
window.Reports=(function(){
'use strict';
let tab='trial';

function accRows(){
  const t=DB.all('accounts').map(function(a){
    return {id:a.id,code:a.code,name:a.name,type:a.type,
      opening:Number(a.opening_balance||0),d:0,c:0};
  });
  DB.all('journal_entries').forEach(function(j){
    if(j.status!=='Posted')return;
    const dr=t.find(function(x){return x.id===j.debit_account});
    const cr=t.find(function(x){return x.id===j.credit_account});
    if(dr)dr.d+=Number(j.amount||0);
    if(cr)cr.c+=Number(j.amount||0);
  });
  return t;
}
function trialBalance(){
  const rows=accRows();let td=0,tc=0;
  let html='<table><thead><tr><th>Code</th><th>Account</th><th>Type</th>'+
    '<th class="num">Debit</th><th class="num">Credit</th></tr></thead><tbody>';
  rows.forEach(function(r){
    const debitNat=r.type==='Asset'||r.type==='Expense';
    const bal=debitNat?(r.opening+r.d-r.c):(r.c-r.d+r.opening);
    let d=0,c=0;
    if(bal>=0){if(debitNat)d=bal;else c=bal;}else{if(debitNat)c=-bal;else d=-bal;}
    td+=d;tc+=c;
    html+='<tr><td>'+esc(r.code)+'</td><td>'+esc(r.name)+'</td><td>'+esc(r.type)+'</td>'+
      '<td class="num">'+fmtMoney(d)+'</td><td class="num">'+fmtMoney(c)+'</td></tr>';
  });
  html+='<tr class="report-total"><td colspan="3">Totals</td>'+
    '<td class="num">'+fmtMoney(td)+'</td><td class="num">'+fmtMoney(tc)+'</td></tr></tbody></table>';
  const balanced=td===tc;
  html+='<p style="margin-top:12px"><span class="'+(balanced?'badge badge-ok':'badge badge-err')+'">'+
    (balanced?'Balanced — total debit equals total credit':'Out of balance by '+fmtMoney(Math.abs(td-tc)))+'</span></p>';
  return html;
}
function incomeStatement(){
  const rows=accRows();let inc=0,exp=0;
  let html='<table><thead><tr><th>Code</th><th>Account</th><th class="num">Amount</th></tr></thead><tbody>';
  rows.filter(r=>r.type==='Income').forEach(function(r){
    const amt=r.c-r.d;inc+=amt;
    html+='<tr><td>'+esc(r.code)+'</td><td>'+esc(r.name)+'</td><td class="num">'+fmtMoney(amt)+'</td></tr>';
  });
  html+='<tr class="report-total"><td colspan="2">Total income</td><td class="num">'+fmtMoney(inc)+'</td></tr>';
  rows.filter(r=>r.type==='Expense').forEach(function(r){
    const amt=r.d-r.c;exp+=amt;
    html+='<tr><td>'+esc(r.code)+'</td><td>'+esc(r.name)+'</td><td class="num">'+fmtMoney(amt)+'</td></tr>';
  });
  html+='<tr class="report-total"><td colspan="2">Total expenses</td><td class="num">'+fmtMoney(exp)+'</td></tr>';
  html+='<tr class="report-total"><td colspan="2">Net profit</td><td class="num">'+fmtMoney(inc-exp)+'</td></tr></tbody></table>';
  html+='<p class="page-sub" style="margin-top:10px">Calculated from posted journal entries in the demo data.</p>';
  return html;
}
function outstanding(){
  let total=0;
  let html='<table><thead><tr><th>Number</th><th>Customer</th><th>Due date</th>'+
    '<th class="num">Total</th><th class="num">Received</th><th class="num">Balance</th></tr></thead><tbody>';
  DB.all('invoices').filter(i=>i.status==='Sent'||i.status==='Partially Paid').forEach(function(i){
    const tot=window.MODS.invoices.compute(i).total;
    const paid=DB.all('receipts').filter(function(r){
      return r.invoice_no===i.number&&r.status==='Cleared';
    }).reduce(function(s,r){return s+Number(r.amount||0)},0);
    const bal=Math.max(0,tot-paid);total+=bal;
    html+='<tr><td>'+esc(i.number)+'</td><td>'+esc(window.CRUD?refName(i.customer):'')+'</td>'+
      '<td>'+esc(i.due_date||'—')+'</td><td class="num">'+fmtMoney(tot)+'</td>'+
      '<td class="num">'+fmtMoney(paid)+'</td><td class="num">'+fmtMoney(bal)+'</td></tr>';
  });
  html+='<tr class="report-total"><td colspan="5">Total outstanding</td><td class="num">'+fmtMoney(total)+'</td></tr></tbody></table>';
  return html;
}
function refName(id){
  const c=DB.get('customers',id);return c?c.name:id;
}
function render(mount){
  mount.innerHTML='';
  const head=document.createElement('div');head.className='page-head';
  head.innerHTML='<div><h1 class="page-title">Reports</h1>'+
    '<p class="page-sub">Printable summaries calculated live from your data.</p></div>';
  const printB=document.createElement('button');printB.type='button';
  printB.className='btn btn-ghost no-print';printB.textContent='Print report';
  printB.addEventListener('click',function(){window.print()});
  head.appendChild(printB);mount.appendChild(head);
  const tabs=document.createElement('div');tabs.className='tab-row no-print';
  const content=document.createElement('div');content.className='panel';
  mount.appendChild(tabs);mount.appendChild(content);
  const defs=[['trial','Trial balance'],['income','Income statement'],['outstanding','Outstanding invoices']];
  function draw(){
    tabs.innerHTML='';
    defs.forEach(function(d){
      const b=document.createElement('button');b.type='button';
      b.className='tab-btn'+(tab===d[0]?' active':'');b.textContent=d[1];
      b.addEventListener('click',function(){tab=d[0];draw();});
      tabs.appendChild(b);
    });
    content.innerHTML='<h3>'+esc(defs.find(d=>d[0]===tab)[1])+'</h3>'+
      (tab==='trial'?trialBalance():tab==='income'?incomeStatement():outstanding());
  }
  draw();
}
return {render:render};
})();