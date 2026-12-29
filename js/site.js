/* Public site + demo auth behaviour. No real passwords are collected:
   the demo login stores only a name and a role in this browser. */
(function(){
'use strict';

/* mobile menu */
const toggle=document.querySelector('.nav-toggle'),nav=document.querySelector('.nav');
if(toggle&&nav)toggle.addEventListener('click',function(){
  const open=nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded',open?'true':'false');
});

/* active nav link */
const file=location.pathname.split('/').pop()||'index.html';
document.querySelectorAll('.nav-link').forEach(function(a){
  if(a.getAttribute('href')===file)a.classList.add('active');
});

/* footer year */
const y=document.getElementById('year');
if(y)y.textContent=String(new Date().getFullYear());

/* contact form → saved as a demo contact message */
const cf=document.getElementById('contactForm');
if(cf)cf.addEventListener('submit',function(e){
  e.preventDefault();
  const get=function(id){return document.getElementById(id)};
  const name=get('c_name'),email=get('c_email'),subject=get('c_subject'),message=get('c_message');
  let ok=true;
  [[name,'Please tell us your name.'],[email,'Please enter your email.'],
   [subject,'Please add a subject.'],[message,'Please write a message.']].forEach(function(p){
    const err=p[0].parentElement.querySelector('.ferr');
    if(err)err.textContent=p[0].value.trim()?'':'Please fill this field.';
    if(!p[0].value.trim())ok=false;
  });
  if(email.value.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())){
    email.parentElement.querySelector('.ferr').textContent='Enter a valid email address.';ok=false;
  }
  const out=document.getElementById('contactOut');
  if(!ok){out.className='msg-err';out.textContent='Please fix the highlighted fields.';return;}
  DB.create('contact_messages',{name:name.value.trim(),email:email.value.trim(),
    subject:subject.value.trim(),message:message.value.trim(),
    date:new Date().toISOString().slice(0,10),status:'New'});
  cf.reset();
  out.className='msg-ok';
  out.textContent='Thank you — your message was saved in this demo browser. '+
    'In the live version it would reach the team by email.';
});

/* demo login with role switcher */
const lf=document.getElementById('loginForm');
if(lf)lf.addEventListener('submit',function(e){
  e.preventDefault();
  const name=document.getElementById('l_name').value.trim();
  const roleInput=document.querySelector('input[name="role"]:checked');
  const out=document.getElementById('authOut');
  if(!name){out.className='msg-err';out.textContent='Please enter a display name.';return;}
  const user={name:name,role:roleInput?roleInput.value:'Owner'};
  try{localStorage.setItem('ledgerline_session',JSON.stringify(user))}catch(err){}
  DB.logLogin(user);
  location.href=user.role==='Super admin'?'admin.html':'app.html';
});

/* demo sign-up */
const sf=document.getElementById('signupForm');
if(sf)sf.addEventListener('submit',function(e){
  e.preventDefault();
  const name=document.getElementById('s_name').value.trim();
  const out=document.getElementById('authOut');
  if(!name){out.className='msg-err';out.textContent='Please enter your name.';return;}
  const user={name:name,role:'Owner'};
  try{localStorage.setItem('ledgerline_session',JSON.stringify(user))}catch(err){}
  DB.logLogin(user);
  location.href='app.html';
});
})();