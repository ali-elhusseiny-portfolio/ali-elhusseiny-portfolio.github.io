const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const year=$('#year');if(year)year.textContent=new Date().getFullYear();
const savedTheme=localStorage.getItem('ali-portfolio-theme');if(savedTheme==='dark')document.body.classList.add('dark');
function syncBrandMark(){const dark=document.body.classList.contains('dark');const img=$('.brand-lockup img');if(img)img.src=dark?'assets/ali-monogram-dark.svg':'assets/ali-monogram.svg'}
syncBrandMark();
$('#themeToggle')?.addEventListener('click',()=>{document.body.classList.toggle('dark');localStorage.setItem('ali-portfolio-theme',document.body.classList.contains('dark')?'dark':'light');syncBrandMark()});
$('#menuToggle')?.addEventListener('click',()=>{const open=$('#navLinks')?.classList.toggle('open');$('#menuToggle').setAttribute('aria-expanded',String(open));$('#menuToggle').textContent=open?'×':'☰'});
$$('#navLinks a').forEach(a=>a.addEventListener('click',()=>{$('#navLinks')?.classList.remove('open');$('#menuToggle')?.setAttribute('aria-expanded','false')}));
$$('.filter').forEach(btn=>btn.addEventListener('click',()=>{$$('.filter').forEach(b=>b.classList.remove('active'));btn.classList.add('active');const f=btn.dataset.filter;$$('.work-card').forEach(card=>{const tags=(card.dataset.tags||'').split(' ');card.classList.toggle('is-hidden',f!=='all'&&!tags.includes(f))})}));
if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});$$('.reveal').forEach(el=>observer.observe(el))}else $$('.reveal').forEach(el=>el.classList.add('visible'));
const progress=()=>{const d=document.documentElement;const max=d.scrollHeight-innerHeight;if($('#progress'))$('#progress').style.width=(max>0?scrollY/max*100:0)+'%'};addEventListener('scroll',progress,{passive:true});progress();
const journeys={
 recruiter:{title:'A hiring-focused route is ready.',detail:'Start with the career profile, then explore leadership-oriented case studies and the product approach.',links:[['Career & experience','about.html'],['Selected work','work.html'],['Leadership approach','about.html#approach']],prompts:['Summarize Ali’s career progression','What leadership capabilities does Ali bring?','Show measurable product outcomes']},
 peer:{title:'A product-design route is ready.',detail:'Explore end-to-end fintech work, product decisions and the thinking behind selected experiences.',links:[['Selected work','work.html'],['Merchant financing case study','case-financing.html'],['AMAN experiment','case-aman.html']],prompts:['Show me fintech case studies','Tell me about the AMAN experiment','How does Ali approach product design?']},
 client:{title:'A collaboration route is ready.',detail:'Review consulting focus areas and the kinds of product challenges Ali can help teams navigate.',links:[['Consulting services','consulting.html'],['Relevant work','work.html'],['Start a conversation','mailto:ali.elhusseiny.93@gmail.com']],prompts:['What consulting support is available?','Tell me about fintech experience','How can we discuss a project?']},
 mentor:{title:'A mentoring route is ready.',detail:'Explore mentoring topics and connect through Ali’s ADPList profile.',links:[['Mentoring topics','mentoring.html'],['About Ali','about.html'],['Book through ADPList','https://adplist.org/mentors/ali-elhusseiny']],prompts:['What topics can Ali mentor on?','Tell me about his career journey','How do I connect for mentoring?']}
};
let selectedAudience=localStorage.getItem('ali-audience')||'';
function applyAudience(key){const data=journeys[key];if(!data)return;selectedAudience=key;localStorage.setItem('ali-audience',key);$$('.audience-card').forEach(c=>c.classList.toggle('selected',c.dataset.audience===key));const result=$('#audienceResult');if(result){result.innerHTML='<span>YOUR JOURNEY</span><b>'+data.title+'</b><p>'+data.detail+'</p><div class="journey-links">'+data.links.map(x=>'<a href="'+x[1]+'">'+x[0]+' ↗</a>').join('')+'</div>'}const prompts=$('#quickPrompts');if(prompts)prompts.innerHTML=data.prompts.map(p=>'<button data-prompt="'+p.replace(/"/g,'&quot;')+'">'+p+'</button>').join('');bindPrompts();const sub=$('#conciergeSub');if(sub)sub.textContent='Tailored for '+({recruiter:'hiring teams',peer:'product designers',client:'potential clients',mentor:'mentoring seekers'}[key]);}
$$('.audience-card').forEach(c=>c.addEventListener('click',()=>applyAudience(c.dataset.audience)));if(selectedAudience&&journeys[selectedAudience])applyAudience(selectedAudience);
const concierge=$('#concierge');const toggleChat=open=>{if(!concierge)return;concierge.classList.toggle('open',open);concierge.setAttribute('aria-hidden',String(!open));if(open)setTimeout(()=>$('#chatInput')?.focus(),200)};
$('#conciergeLaunch')?.addEventListener('click',()=>toggleChat(!concierge.classList.contains('open')));$('#conciergeClose')?.addEventListener('click',()=>toggleChat(false));
let chatHistory=[];
function addMessage(text,kind){const el=document.createElement('div');el.className='chat-message '+kind;el.textContent=text;$('#chatLog')?.appendChild(el);if($('#chatLog'))$('#chatLog').scrollTop=$('#chatLog').scrollHeight;return el}
async function sendQuestion(q){
 const clean=q.trim();if(!clean)return;
 addMessage(clean,'user');if($('#chatInput'))$('#chatInput').value='';
 const pending=addMessage('Thinking…','bot pending');
 const submit=$('#chatForm button');if(submit)submit.disabled=true;
 const audienceLabel={recruiter:'recruiter',peer:'product peer',client:'prospective client',mentor:'mentoring seeker'}[selectedAudience]||'visitor';
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),30000);
 try{
  const response=await fetch('https://ali-portfolio-concierge.alidonatello.workers.dev/chat',{
   method:'POST',mode:'cors',cache:'no-store',signal:controller.signal,
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({message:clean,audience:audienceLabel,history:chatHistory})
  });
  const raw=await response.text();let data={};
  try{data=raw?JSON.parse(raw):{}}catch{throw new Error('The assistant returned an unreadable response.');}
  if(!response.ok)throw new Error(data.error||'The AI service returned an error ('+response.status+').');
  if(typeof data.answer!=='string'||!data.answer.trim())throw new Error('The assistant returned an empty response.');
  pending.remove();addMessage(data.answer.trim(),'bot');
  chatHistory=[...chatHistory,{role:'user',content:clean},{role:'assistant',content:data.answer.trim()}].slice(-8);
 }catch(error){
  pending.remove();
  const message=error.name==='AbortError'?'The response is taking longer than expected. Please try again.':'I can’t reach the portfolio assistant right now. Please try again, or contact Ali at ali.elhusseiny.93@gmail.com.';
  addMessage(message,'bot error');
 }finally{clearTimeout(timeout);if(submit)submit.disabled=false;}
}
function bindPrompts(){$$('[data-prompt]').forEach(b=>{if(b.dataset.bound)return;b.dataset.bound='1';b.addEventListener('click',()=>sendQuestion(b.dataset.prompt))})}
$('#chatForm')?.addEventListener('submit',e=>{e.preventDefault();sendQuestion($('#chatInput').value)});bindPrompts();
