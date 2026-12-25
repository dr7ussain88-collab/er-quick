// ==UserScript==
// @name         ER Quick Panel
// @namespace    er-quick
// @version      1.9
// @description  One tap: assigns the visit, adds the diagnosis, fills the note. Never saves the note.
// @match        https://*.moh.gov.sa/*
// @downloadURL  https://raw.githubusercontent.com/dr7ussain88-collab/er-quick/main/er-quick.user.js
// @updateURL    https://raw.githubusercontent.com/dr7ussain88-collab/er-quick/main/er-quick.user.js
// @grant        none
// @noframes
// @run-at       document-idle
// ==/UserScript==
(()=>{
const RK='er-rec',REC=(()=>{
const load=()=>{try{const j=JSON.parse(sessionStorage.getItem(RK));if(j&&Date.now()-j.at<43200000)return j;sessionStorage.removeItem(RK)}catch(e){}return null};
const save=j=>{try{sessionStorage.setItem(RK,JSON.stringify(j))}catch(e){}};
const own=e=>!!(e.closest&&e.closest('#er-quick-link,#er-quick-open'));
const seen=e=>e.getClientRects().length>0,sq=s=>String(s||'').replace(/\s+/g,' ').trim();
const frames=()=>{const o=[],go=d=>{o.push(d);d.querySelectorAll('iframe,frame').forEach(f=>{try{if(f.contentDocument&&f.contentDocument.body)go(f.contentDocument)}catch(e){}})};go(document);return o};
const banner=()=>{for(const d of frames()){const a=[...d.body.querySelectorAll('div,table,tr,span')].filter(e=>!own(e)&&seen(e)&&e.textContent.length<1500&&/File No/i.test(e.textContent)&&/Visit No/i.test(e.textContent)),e=a.find(x=>!a.some(y=>y!==x&&x.contains(y)));if(e)return e}return null};
const words=b=>b?sq(b.innerText).split(/File No/i)[0].toLowerCase().match(/[a-z\u0600-\u06ff]{3,}/g)||[]:null;
const clean=(s,w)=>{s=sq(s).replace(/[\d\u0660-\u0669][\d\u0660-\u0669\s\/-]{3,}[\d\u0660-\u0669]/g,'#');if(!w||!w.length)return'[hidden]';const l=s.toLowerCase();return w.some(x=>l.includes(x))?'[hidden]':s.slice(0,70)};
const m=s=>String(s||'').replace(/\d{3,}/g,'#').slice(0,110),sig=e=>e.tagName.toLowerCase()+' id='+m(e.id)+' class='+m(e.getAttribute('class')).slice(0,80);
const near=(e,root,w)=>{const l=e.id&&[...root.querySelectorAll('label[for]')].find(x=>x.htmlFor===e.id);if(l&&sq(l.textContent))return clean(l.textContent,w);let b=null;for(const x of root.querySelectorAll('label,.ui-outputlabel,th'))if(!own(x)&&sq(x.textContent)&&sq(x.textContent).length<50){if(x.compareDocumentPosition(e)&4)b=x;else break}return b?clean(b.textContent,w):''};
const icon=e=>[...e.querySelectorAll('i,span,img')].slice(0,2).map(x=>m(x.getAttribute('class')||x.getAttribute('src')).slice(0,50)).filter(Boolean).join(',');
const hsh=v=>[...v].reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7);
const push=x=>{const j=load();if(!j||!j.on)return;j.log.push(x);if(j.log.join('\n').length>300000)return;save(j)};
const snap=()=>{const w=words(banner());for(const d of frames()){const dl=[...d.querySelectorAll('.ui-dialog')].filter(seen).pop(),root=dl||d.body;
const c=[...root.querySelectorAll('input:not([type=hidden]):not([type=password]),select,button,a[id],.ui-selectonemenu,.ui-autocomplete')].filter(e=>seen(e)&&!own(e)).slice(0,90);if(!c.length)continue;
const lines=c.map(e=>{let x='   '+sig(e);if(e.tagName==='INPUT')x+=' type='+e.type;if(/^(INPUT|SELECT)$/.test(e.tagName)||e.matches('.ui-selectonemenu,.ui-autocomplete'))x+=' label=('+near(e,root,w)+')';if(/^(BUTTON|A)$/.test(e.tagName))x+=' text=('+(e.textContent.length<200?clean(e.textContent,w):'')+') title=('+clean(e.title,w)+') icon=('+icon(e)+')';const s=e.tagName==='SELECT'?e:e.querySelector('select');if(s)x+=' options=('+[...s.options].slice(0,40).map(o=>clean(o.textContent,w)).join(' | ')+')';return x});
const k=hsh(c.map(e=>m(e.id).replace(/:\d+:/g,':n:')).filter((v,i,a)=>a.indexOf(v)===i).join('|')),j=load();if(!j||!j.on||(j.sig||[]).includes(k))continue;j.sig=(j.sig||[]).concat(k);save(j);push('SCREEN '+(dl?'dialog '+sig(dl):'page')+' tables=('+[...root.querySelectorAll('th')].filter(seen).slice(0,30).map(h=>clean(h.textContent,w)).join(' | ')+')\n'+lines.join('\n'))}};
const hit=ev=>{const j=load();if(!j||!j.on||!ev.target||!ev.target.closest||own(ev.target))return;const b=banner();if(b&&b.contains(ev.target))return;const w=words(b);
const e=ev.target.closest('a,button,li,label,tr,.ui-selectonemenu,.ui-chkbox,.ui-radiobutton,[onclick]')||ev.target,row=ev.target.closest('tr');
push('CLICK '+sig(e)+' text=('+(e.textContent.length<200?clean(e.textContent,w):'')+')'+(row&&row!==e&&row.textContent.length<200?' row=('+[...row.cells].map(c=>clean(c.textContent,w)).join(' | ')+')':''));setTimeout(snap,1500);setTimeout(snap,4000)};
const chg=ev=>{const j=load(),e=ev.target;if(!j||!j.on||!e||!e.tagName||own(e)||e.type==='password')return;const w=words(banner());
let v='';if(e.tagName==='SELECT')v=clean(e.selectedIndex>=0?e.options[e.selectedIndex].textContent:'',w)+' options=('+[...e.options].slice(0,40).map(o=>clean(o.textContent,w)).join(' | ')+')';else if(e.type==='checkbox'||e.type==='radio')v=String(e.checked);else if(e.tagName==='INPUT')v=clean(e.value,w);else v='[text not recorded]';push('SET '+sig(e)+' value=('+v+')')};
const hooked=new WeakSet();
const hook=()=>{const j=load();for(const d of frames())if(!hooked.has(d)){hooked.add(d);d.addEventListener('click',hit,true);d.addEventListener('change',chg,true)}
const o=document.getElementById('er-quick-open');if(o){const on=!!(j&&j.on);o.textContent=on?'REC':'ER';o.style.background=on?'#d70015':'linear-gradient(#48484a,#1d1d1f)'}};
return{load,hook,begin(){save({at:Date.now(),on:true,log:['STEPS v1.9']});hook();snap()},end(){const j=load();if(j){j.on=false;save(j)}hook();return j?j.log.join('\n'):''},clear(){try{sessionStorage.removeItem(RK)}catch(e){}hook()}}})();
const run=auto1=>{
const W=window,D=document,ID='er-quick-link';
if(D.getElementById(ID)){D.getElementById(ID).remove();return}
if(!/(^|\.)moh\.gov\.sa$/.test(location.hostname)){alert('Open CareWare first, then run the tool.');return}
const T=[{"hpi": "Flu-like symptoms.\nAssociated with: Runny nose, Cough, Sore throat.\nDenies: SOB, Chest pain.", "exam": "General: Conscious, oriented, not in distress\nChest: Clear, equal air entry bilaterally\nENT: Nasal congestion, no tonsillar exudate", "pmh": "No known chronic illness", "psh": "No previous surgery", "dx": "Common cold", "plan": "- Discharge with return precautions\n- PARACETAMOL 1000 MG ORAL TID x 3 DAYS\n- DEXTROMETHORPHAN 15 MG ORAL TID x 3 DAYS", "t": "C. Cold", "w": "shortness of breath, low oxygen, neck stiffness, child, weight under 50 kg, liver disease, or SSRI/MAOI use."}, {"hpi": "Vomiting / diarrhea.\nAssociated with: Abdominal pain.\nDenies: Blood in stool.", "exam": "General: Conscious, oriented, not in distress\nAbdomen: Soft, non-tender, no guarding", "pmh": "No known chronic illness", "psh": "No previous surgery", "dx": "Acute gastroenteritis", "plan": "- Oral rehydration advised\n- Discharge with return precautions\n- PARACETAMOL 1000 MG ORAL TID x 3 DAYS\n- METOCLOPRAMIDE 10 MG ORAL TID x 2 DAYS", "t": "Gastroenteritis", "w": "dehydration, blood in stool, localized abdominal pain, age under 18, weight under 60 kg (metoclopramide dose), possible bowel obstruction, Parkinson disease, epilepsy, or liver disease."}, {"hpi": "Muscle pain.\nDenies: Trauma, Weakness, Dark urine, Chest pain.", "exam": "General: Conscious, oriented, not in distress\nNeuro: GCS 15, no focal deficit\nLimbs: No swelling or deformity, distal pulses intact", "pmh": "No known chronic illness", "psh": "No previous surgery", "dx": "Myalgia", "plan": "- Discharge with return precautions\n- DICLOFENAC GEL LOCAL APPLICATION TOPICAL TID x 3 DAYS (1 PIECE)\n- IBUPROFEN 400 MG ORAL TID x 3 DAYS", "t": "Muscle pain", "w": "chest pain, weakness, dark urine, sickle cell disease, NSAID or aspirin allergy, asthma worsened by NSAIDs, ulcer or bleeding, anticoagulants, kidney or heart disease, pregnancy, or child."}, {"hpi": "Pain (limb/back).\nDenies: Trauma, Fever, Numbness, Weakness, Urinary retention.", "exam": "General: Conscious, oriented, not in distress\nNeuro: GCS 15, no focal deficit\nBack: No midline tenderness", "pmh": "No known chronic illness", "psh": "No previous surgery", "dx": "Low back pain", "plan": "- Discharge with return precautions\n- DICLOFENAC GEL LOCAL APPLICATION TOPICAL TID x 3 DAYS (1 PIECE)\n- IBUPROFEN 400 MG ORAL TID x 3 DAYS", "t": "Low back pain", "w": "urinary retention, weakness or numbness, fever, trauma, NSAID or aspirin allergy, asthma worsened by NSAIDs, ulcer or bleeding, anticoagulants, kidney or heart disease, pregnancy, or child."}, {"hpi": "Sore throat.\nAssociated with: Painful swallowing.\nDenies: Drooling, SOB.", "exam": "General: Conscious, oriented, not in distress\nChest: Clear, equal air entry bilaterally\nENT: Tonsils enlarged and congested", "pmh": "No known chronic illness", "psh": "No previous surgery", "dx": "Acute tonsillitis", "plan": "- Discharge with return precautions\n- AUGMENTIN 625 MG ORAL TID x 5 DAYS\n- PARACETAMOL 1000 MG ORAL TID x 3 DAYS", "t": "Tonsillitis", "w": "difficulty swallowing saliva, shortness of breath, one-sided swelling, penicillin allergy, previous jaundice with Augmentin, likely viral infection, child, weight under 50 kg, or liver disease."}, {"hpi": "Headache.\nDenies: Sudden onset, Vomiting, Neck stiffness, Fever, Visual changes, Weakness, Trauma.", "exam": "General: Conscious, oriented, not in distress\nNeuro: GCS 15, no focal deficit", "pmh": "No known chronic illness", "psh": "No previous surgery", "dx": "Tension-type headache", "plan": "- Discharge with return precautions\n- PARACETAMOL 1000 MG ORAL TID x 3 DAYS", "t": "Tension headache", "w": "sudden severe headache, weakness, neck stiffness, fever, child, weight under 50 kg, or liver disease."}, {"hpi": "Body pain.\nDenies: Fever, Chest pain, SOB, Weakness.", "exam": "General: Conscious, oriented, in pain\nChest: Clear, equal air entry bilaterally\nAbdomen: Soft, non-tender, no guarding\nNeuro: GCS 15, no focal deficit", "pmh": "SCD", "psh": "No previous surgery", "dx": "Sickle cell disease, painful crisis", "plan": "- Labs: CBC, Renal function, Liver function\n- NS 500 CC IV ONCE\n- PARACETAMOL 1 G IV ONCE", "t": "SCD", "w": "fever, chest pain, shortness of breath or low oxygen, weakness or altered consciousness, enlarged spleen, weight under 50 kg, liver, heart or kidney disease, recent paracetamol, or previous surgery."}, {"hpi": "Injury.\nDenies: LOC, Vomiting, Open wound, Numbness.", "exam": "General: Conscious, oriented, not in distress\nLimbs: Localized tenderness at injury site, no deformity, distal pulses intact", "pmh": "No known chronic illness", "psh": "No previous surgery", "dx": "Minor trauma, to rule out fracture", "plan": "- X-ray of injured area\n- Analgesia as ordered\n- Reassess after X-ray", "t": "Trauma", "w": "head or neck injury, loss of consciousness, open wound, deformity, numbness, weak pulse, or possible pregnancy before X-ray."}, {"hpi": "RIF pain.\nDenies: Dysuria, GI bleeding.", "exam": "General: Conscious, oriented, not in distress\nAbdomen: Tenderness at RIF", "pmh": "No known chronic illness", "psh": "No previous surgery", "dx": "Suspected acute appendicitis", "plan": "- Labs requested\n- NPO\n- Analgesia as ordered\n- Surgical consultation requested", "t": "Appendicitis", "w": "rigid abdomen, low blood pressure, possible pregnancy, or previous surgery."}];
const F=[['hpi','Chief Complaint & History Of Present Illness'],['exam','Physical Examination (Significant Signs)'],['pmh','Past Medical History'],['psh','Past Surgical History'],['dx','Free Text Diagnosis (Other Conditions)'],['plan','Treatment Plan or Medical Advices']];
const H=[...F.map(f=>f[1]),'Diagnosis','Allergies','Physical Examination','Assessment','Reason of Consult','Other Medical Note'];
const X=['Menu','Emergency','Assign ER. Visit to me','Physician\'s Notes','Orders','Medications','I.V. Medications',"Significant's Diagnosis"];
const FID={hpi:'chiefComplaintEntryTextarea',exam:'significantSignsTextarea',pmh:'pastmedicalhistoryTextarea',psh:'pastsurgicalhistoryTextarea',dx:'freeTextDiagnosisOtherConditionsTextarea',plan:'treatmentplanTextarea'};
const norm=x=>(x||'').replace(/\*/g,'').replace(/\s+/g,' ').trim().toLowerCase();
const vis=e=>e.getClientRects().length>0;
let blocked=0;
const docs=()=>{const o=[];blocked=0;const go=d=>{o.push(d);d.querySelectorAll('iframe,frame').forEach(f=>{let c=null;try{c=f.contentDocument}catch(e){}if(c&&c.body)go(c);else blocked++})};go(D);return o};
const heads=(d,l)=>{const n=norm(l),a=[...d.body.querySelectorAll('*')].filter(e=>e.id!==ID&&!/^(SCRIPT|STYLE|OPTION|TEXTAREA)$/.test(e.tagName)&&e.textContent.length<l.length+60&&norm(e.textContent)===n&&vis(e));return a.filter(e=>!a.some(b=>b!==e&&e.contains(b)))};
const after=(a,b)=>!!(a.compareDocumentPosition(b)&4);
const edit=d=>[...d.querySelectorAll('textarea,[contenteditable="true"],[contenteditable=""]')].filter(e=>vis(e)&&!e.disabled&&!e.readOnly);
const find=l=>{const hit=new Set();for(const d of docs()){const all=H.flatMap(x=>heads(d,x)),ed=edit(d);for(const h of heads(d,l)){const f=ed.find(e=>after(h,e));if(f&&!all.some(x=>x!==h&&after(h,x)&&after(x,f)))hit.add(f)}}return hit.size===1?[...hit][0]:null};
const field=(k,l)=>{for(const d of docs()){const e=d.getElementById('contents:'+FID[k]);if(e&&vis(e)&&!e.disabled&&!e.readOnly)return e}return find(l)};
const evs=e=>{let a=[];try{a=Object.keys((e.ownerDocument.defaultView.jQuery._data(e,'events'))||{})}catch(x){}return a};
const auto=e=>/PrimeFaces|\bab\(|submit/i.test((e.getAttribute('onchange')||'')+(e.getAttribute('onblur')||'')+(e.getAttribute('onkeyup')||'')+(e.getAttribute('oninput')||''))||evs(e).includes('change');
const patient=()=>{for(const d of docs()){const a=[...d.body.querySelectorAll('div,table,tr,span')].filter(e=>e.id!==ID&&!e.closest('#'+ID)&&vis(e)&&e.textContent.length<1500&&/File No/i.test(e.textContent)&&/Visit No/i.test(e.textContent));const e=a.find(x=>!a.some(y=>y!==x&&x.contains(y)));if(e){const h=e.innerText.replace(/\s+/g,' ').split(/File No/i)[0],al=/allerg/i.test(h),n=h.replace(/\*+.*?allerg\S*/i,' ').replace(/[\d()*-]+/g,' ').replace(/\s+/g,' ').trim();if(n)return{n,al,key:(e.innerText.match(/Visit No\W*(\d+)/i)||[])[1]||''}}}return null};
const wait=ms=>new Promise(q=>setTimeout(q,ms));
let halt=false;
const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(halt)throw'Stopped by you.';const v=f();if(v)return v;await wait(150)}return null};
const idle=()=>{try{return W.PrimeFaces.ajax.Queue.isEmpty()}catch(e){return true}};
const assignEl=()=>{let a=[];for(const d of docs())a.push(...[...d.querySelectorAll('a,button,li,[onclick]')].filter(e=>!e.closest('#'+ID)&&vis(e)&&e.textContent.length<80&&/assign er\b.*visit.*to me/.test(norm(e.textContent))));a=a.filter(e=>!a.some(b=>b!==e&&e.contains(b)));return a.length===1?a[0]:null};
const JK='er-job',hash=v=>[...String(v)].reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7);
const setJob=j=>{try{j?sessionStorage.setItem(JK,JSON.stringify(j)):sessionStorage.removeItem(JK)}catch(e){}};
const getJob=()=>{try{const j=JSON.parse(sessionStorage.getItem(JK));return j&&Date.now()-j.at<90000?j:null}catch(e){return null}};
const get=e=>'value'in e?e.value:e.innerText;
const set=(e,v)=>{const w=e.ownerDocument.defaultView;if('value'in e)Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype,'value').set.call(e,v);else e.innerText=v;for(const n of['input','change'])e.dispatchEvent(new w.Event(n,{bubbles:true}))};
const mk=(t,c,x)=>{const e=D.createElement(t);e.style.cssText=c;if(x)e.textContent=x;return e};
const FN='-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans Arabic",Tahoma,sans-serif',B='all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent;font:600 15px/1.35 '+FN+';padding:12px 14px;border-radius:12px;text-align:center;color:#1d1d1f;transition:opacity .15s;',G='background:rgba(118,118,128,.16);',BL='background:#0071e3;color:#fff;';
const box=mk('div','all:initial;position:fixed;z-index:2147483647;bottom:14px;left:14px;width:min(372px,calc(100vw - 28px));max-height:78vh;overflow:auto;overscroll-behavior:contain;box-sizing:border-box;background:rgba(245,245,247,.9);-webkit-backdrop-filter:blur(28px) saturate(180%);backdrop-filter:blur(28px) saturate(180%);color:#1d1d1f;border:1px solid rgba(255,255,255,.7);border-radius:22px;box-shadow:0 0 0 1px rgba(0,0,0,.08),0 24px 64px rgba(0,0,0,.3);padding:16px;direction:ltr;text-align:left;font:15px/1.55 '+FN);box.id=ID;
const top=mk('div','display:flex;justify-content:space-between;align-items:center;margin-bottom:12px'),x=mk('button',B+G+'padding:8px 14px;border-radius:99px;font-size:14px','Close');
top.append(mk('b','font-size:20px;font-weight:700','ER Panel'),x);x.onclick=()=>{halt=true;setJob(null);box.remove()};
const grid=mk('div','display:grid;grid-template-columns:1fr 1fr;gap:8px'),msg=mk('div','margin:0 2px 12px;white-space:pre-line;color:#424245','Check the name, then tap a case. One tap does everything except saving the note.');
let undo=[];
const pt=mk('div','padding:11px 14px;margin-bottom:10px;background:#fff;border-radius:14px;font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.08)');
const who=()=>{const p=patient();pt.textContent=p?'Open: '+p.n+(p.al?' (ALLERGY RECORDED)':''):'Could not read the patient name. Check it at the top of the page.';return p};
const errs=()=>[...D.querySelectorAll('.ui-growl-message-error,.ui-messages-error,.ui-message-error,.ui-growl-image-error')].some(vis);
const same=p=>{const q=patient();if(!q||q.key!==p.key)throw'The patient changed or could not be read, so I stopped.'};
const ready=()=>field('hpi',F[0][1])&&field('plan',F[5][1]);
const doAssign=async(p,mark)=>{let e=assignEl();if(!e){const m=D.getElementById('contents:basic');if(!m)throw'Menu not found. Open the patient page first.';m.click();
const h=await until(()=>heads(D,'Emergency').map(x=>x.closest('.ui-accordion-header')).find(Boolean),4000);if(h&&!h.classList.contains('ui-state-active'))h.click();e=await until(assignEl,5000)}
if(!e)throw'Assign button not found. If the visit is already yours, open Orders and tap the case again.';
same(p);mark('assign');e.click();await wait(1000);if(!await until(idle,15000))throw'The system is slow. Check the assignment, open Orders, then tap the case again.';
if(errs())throw'The system showed an error after Assign. Read it before continuing.'};
const doOrders=async(p,mark)=>{same(p);const o=await until(()=>heads(D,'Orders').map(x=>x.closest('li.ui-menuitem')).find(Boolean),6000);if(!o)throw'Orders link not found. Open Orders, then tap the case again.';mark('orders');(o.querySelector('a')||o).click()};
const TC={'C. Cold':['J00','J06.9','J11.1'],Gastroenteritis:['A09.9','R11'],Tonsillitis:['J03.9','J02.9'],'Muscle pain':['M79.1','M79.6'],'Low back pain':['M54.5','M54.4','S33.5'],'Tension headache':['G44.2','G43.9','R51'],SCD:['D57.0','D57.1'],Trauma:['T14.9','T14.0','T14.2','S93.4'],Appendicitis:['R10.3','K35.8']};
let code='',arm2='';
const dxBox=mk('div','display:none;background:#fff;border-radius:16px;margin-top:12px;padding:14px;box-shadow:0 1px 3px rgba(0,0,0,.08)'),dxC=mk('div','display:flex;flex-wrap:wrap;gap:6px;direction:ltr;margin:6px 0'),dxA=mk('button',B+'display:block;width:100%;background:#d70015;color:#fff','');
dxBox.append(mk('b','','Diagnosis'),dxC,dxA);
const pick=(t,c)=>{code=c;arm2='';dxC.replaceChildren();for(const x of[...new Set([...TC[t.t],'R52.0'])]){const b=mk('button',B+'padding:10px 14px;border-radius:99px;'+(x===c?BL:G),x);b.onclick=()=>pick(t,x);dxC.append(b)}dxA.textContent='Add '+c+' as Initial + Final';dxBox.style.display=busy?'none':'block'};
const dlg=()=>{const e=D.getElementById('contents:diagnosisDialog');return e&&vis(e)?e:null};
const btn=(g,x)=>{const a=[...g.querySelectorAll('button')].filter(b=>vis(b)&&norm((b.querySelector('.ui-button-text')||b).textContent)===x);return a.length===1?a[0]:null};
const typ=g=>[...g.querySelectorAll('.ui-selectonemenu')].find(e=>{const o=[...e.querySelectorAll('option')].map(x=>norm(x.textContent));return vis(e)&&o.includes('initial')&&o.includes('final')});
const typVal=e=>{const s=e.querySelector('select');return norm(s&&s.selectedIndex>=0?s.options[s.selectedIndex].textContent:'')};
const saved=g=>{const tb=[...g.querySelectorAll('table')].find(x=>!x.querySelector('table')&&/highlighted/i.test((x.tHead||x).textContent)&&/type/i.test((x.tHead||x).textContent));if(!tb)return null;const own=[tb];if(!tb.tBodies.length||!tb.tBodies[0].rows.length){const w=tb.closest('.ui-datatable');if(w)own.push(...w.querySelectorAll('table'))}return own.flatMap(x=>[...x.tBodies]).flatMap(b=>[...b.rows]).map(x=>[...x.cells].map(c=>norm(c.textContent)))};
const has=(g,c,y)=>(saved(g)||[]).some(x=>x.some(v=>v===norm(c)||v==='code'+norm(c))&&x.some(v=>v===y||v==='type'+y));
const rowOf=(g,c)=>{const a=[...g.querySelectorAll('[id*="searchTable"] tbody tr')].filter(x=>vis(x)&&[...x.cells].some(v=>norm(v.textContent)===norm(c)||norm(v.textContent)==='code'+norm(c)));return a.length===1?a[0]:null};
const addLink=x=>{const a=[...x.querySelectorAll('a')].filter(vis).sort((p,q)=>q.getBoundingClientRect().left-p.getBoundingClientRect().left);return a.length===2&&!/star|fav/i.test(a[0].innerHTML+a[0].className)?a[0]:null};
const type=(e,v)=>{const w=W;e.focus();Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value').set.call(e,v);for(const n of['keydown','input','keyup'])e.dispatchEvent(n==='input'?new w.Event(n,{bubbles:true}):new w.KeyboardEvent(n,{bubbles:true,key:v.slice(-1)||'Backspace',keyCode:v?v.toUpperCase().charCodeAt(v.length-1):8}));e.dispatchEvent(new w.Event('change',{bubbles:true}))};
const selCode=(g,c)=>{const s=typ(g);return[...g.querySelectorAll('input')].some(e=>vis(e)&&norm(e.value)===norm(c)&&!(e===search(g)[1]))&&!!s};
const search=g=>[...g.querySelectorAll('input[type=text]')].filter(e=>vis(e)&&/ui-patient-inputfield/.test(e.className)).slice(0,2);
const settle=async()=>{await wait(500);return until(idle,12000)};
const diag=async dry=>{const p=patient(),c=code;if(!p||!p.key)throw'Could not identify the patient.';
let g=dlg();if(!g){const a=D.getElementById('contents:addDiagnosis');if(!a)throw'Open Orders first, until you see the Diagnosis section.';a.click();g=await until(dlg,8000);if(!g)throw'The diagnosis window did not open.'}await settle();g=dlg();
if(!saved(g))throw'Could not read the table of added diagnoses.';
if(saved(g).some(x=>x.some(v=>v==='final'||v==='typefinal'))&&!has(g,c,'final'))throw'A different Final diagnosis is already added. Review it manually.';
if(has(g,c,'initial')&&has(g,c,'final'))return'This diagnosis is already added, so it was not repeated.';
let f=search(g);if(f.length<2)throw'Search fields not found.';if(f[0].value)type(f[0],'');type(f[1],c);
let w=await until(()=>dlg()&&idle()&&rowOf(dlg(),c),7000);
if(!w&&c==='R52.0'){f=search(dlg());type(f[1],'');await settle();type(search(dlg())[0],'acute pain');w=await until(()=>dlg()&&idle()&&rowOf(dlg(),c),7000)}
if(!w)throw'Code '+c+' not found in CareWare. Choose another code or add it manually.';
await settle();w=rowOf(dlg(),c);g=dlg();const l=w&&addLink(w),ty=typ(g),sv=btn(g,'save');
const got='Search: found '+c+'\nAdd button: '+(l?'found':'NOT found')+'\nType list: '+(ty?'found':'NOT found')+'\nSave button: '+(sv?'found':'NOT found');
if(dry){for(const e of[l,ty,sv])if(e)e.style.outline='4px solid #c01426';return got+'\nNothing was added. The buttons I would tap have a red outline.'}
if(!l||!ty||!sv)throw got;
if(!has(g,c,'initial')){if(typVal(ty)!=='initial')throw'Type is not set to Initial, so I stopped.';same(p);l.click();if(!await until(()=>dlg()&&idle()&&has(dlg(),c,'initial'),9000))throw'Tapped Add but Initial is not in the table. Continue manually.'}
await settle();
if(!has(dlg(),c,'final')){let x=rowOf(dlg(),c),k=x&&addLink(x);if(!k)throw'Initial added, Final is still missing. Add it manually.';same(p);k.click();await settle();
if(!await until(()=>dlg()&&idle()&&selCode(dlg(),c),6000))throw'Initial added. The Final details did not load. Add it manually.';
let y=typ(dlg());const tr=y.querySelector('.ui-selectonemenu-trigger')||y;tr.click();const it=await until(()=>{const q=D.getElementById(y.id+'_panel');return q&&vis(q)&&[...q.querySelectorAll('li')].find(z=>norm(z.textContent)==='final')},3000);if(!it)throw'Initial added. Could not change Type to Final. Add it manually.';it.click();await settle();
y=typ(dlg());if(!y||typVal(y)!=='final'||!selCode(dlg(),c))throw'Initial added. Final could not be verified, so it was not saved. Add it manually.';
same(p);const b=btn(dlg(),'save');if(!b)throw'Save button not found. Continue manually.';b.click();if(!await until(()=>dlg()&&idle()&&has(dlg(),c,'final'),9000))throw'Tapped Save but Final is not in the table. Review it manually.'}
return'Done: '+c+' added as Initial and Final.'};
const go=()=>guard(async()=>{show('Working on the diagnosis...');log.push(await diag(false));show()});
dxA.onclick=()=>{if(busy)return;const p=who();if(!p||!p.key){msg.textContent='Could not identify the patient. Add it manually.';return}const k=p.key+code;if(arm2!==k){arm2=k;dxA.textContent='Confirm '+code+' for '+p.n;msg.textContent='Warning: this saves to the patient file immediately, and Undo does not remove it.';return}arm2='';dxA.textContent='Add '+code+' as Initial + Final';go()};
let armed=null;
const fill=t=>{const p=patient();who();const live=F.map(([k,l])=>field(k,l)).filter(e=>e&&auto(e));if(live.length&&armed!==t.t){armed=t.t;msg.textContent='Warning: '+live.length+' fields may send to the system as soon as they change, even without saving. If this is a test file, stop and send the Link report. To continue, tap '+t.t+' again.';return null}armed=null;const ok=[],kept=[],no=[];undo=[];for(const[k,l]of F){const v=t[k],e=field(k,l);if(!e){no.push(l);continue}const c=get(e).trim();if(c&&c!=='.'){kept.push(l);continue}undo.push([e,get(e),v]);set(e,v);(norm(get(e))===norm(v)?ok:no).push(l)}
msg.textContent='Filled '+ok.length+' of '+F.length+'.'+(kept.length?'\nAlready had text, not changed: '+kept.join(', '):'')+(no.length?'\nNot found: '+no.join(', '):'')+'\nNot saved.';return{ok,kept,no}};
const tiles=[],cont=mk('button',B+BL+'display:none;width:100%;margin-bottom:8px','I checked the allergy. Continue'),stop=mk('button',B+'display:none;width:100%;background:#1d1d1f;color:#fff;margin-bottom:12px','Cancel');
let busy=false,practice=false,log=[];
const show=x=>{msg.textContent=log.concat(x||[]).join('\n')};
const begin=()=>{busy=true;halt=false;log=[];tiles.forEach(b=>b.disabled=true);grid.style.opacity='.4';stop.style.display='block';dxBox.style.display='none';box.scrollTop=0};
const end=()=>{busy=false;setJob(null);tiles.forEach(b=>b.disabled=false);grid.style.opacity='1';stop.style.display='none';if(code)dxBox.style.display='block';who();box.scrollTop=0};
stop.onclick=()=>{halt=true;setJob(null);stop.textContent='Stopping...'};
const guard=async f=>{begin();stop.textContent='Cancel';try{await f()}catch(e){log.push(typeof e==='string'?e:'Error: '+(e&&e.message));show()}finally{end()}};
const finish=async(t,p)=>{if(!await until(()=>ready()&&idle(),20000))throw'Orders did not open. Open Orders, then tap the case again.';setJob(null);same(p);await settle();
let dxMsg='';show('Working on the diagnosis...');try{dxMsg=await diag(practice);if(!practice){const c=btn(dlg()||D.createElement('div'),'close');if(c){c.click();await until(()=>!dlg(),6000)}await settle()}}catch(e){if(halt)throw e;dxMsg='DIAGNOSIS NOT COMPLETE: '+(typeof e==='string'?e:e&&e.message)}
same(p);log.push(dxMsg);if(!await until(ready,8000))throw'The note fields are not visible. Tap the case again to fill the text.';
const f=fill(t);if(!f){log.push(msg.textContent);show();return}
log.push('Text: filled '+f.ok.length+' of '+F.length+'.');if(f.kept.length)log.push('Already had text, not changed: '+f.kept.join(', '));if(f.no.length)log.push('NOT FILLED: '+f.no.join(', '));
log.push(practice?'Practice: nothing was assigned, added or saved. Tap Undo to clear the text.':'Medications and labs are TEXT ONLY. Order them in CareWare.\nReview the note, then save it yourself.','Do not use this template if: '+t.w);show()};
const start=t=>guard(async()=>{pick(t,TC[t.t][0]);const p=who();if(!p||!p.key)throw'Could not identify the patient. Open the patient page first.';
if(practice&&!ready())throw'Practice mode works on the Orders page. Open Orders first.';
const info='\n\nPlan:\n'+t.plan+'\n\nCancel if: '+t.w;
if(p.al){let ok=false;cont.onclick=()=>{ok=true};cont.style.display='block';msg.textContent='ALLERGY RECORDED for '+p.n+'. Check it against the plan before you continue.'+info;try{if(!await until(()=>ok,120000))throw'No answer, so I stopped. Nothing was changed.'}finally{cont.style.display='none'}}
else for(let n=6;n>0;n--){msg.textContent=(practice?'PRACTICE ':'')+t.t+' for '+p.n+'\nStarting in '+n+'...'+info;for(let i=0;i<10;i++){if(halt)throw'Cancelled. Nothing was changed.';await wait(100)}}
same(p);if(!ready()){const mark=s=>setJob({c:t.t,k:hash(p.key),s,at:Date.now()});show('Assigning...');await doAssign(p,mark);log.push('Assigned. Check that the visit is yours.');show('Opening Orders...');await doOrders(p,mark)}
await finish(t,p)});
const resume=j=>guard(async()=>{const t=T.find(x=>x.t===j.c);if(!t)return;pick(t,TC[t.t][0]);show('Continuing '+t.t+'...');const p=await until(patient,15000);
if(!p||hash(p.key)!==j.k)throw'The page changed to another patient, so I stopped. Open the right patient and tap the case again.';who();await until(idle,12000);
if(errs())throw'The system showed an error. Read it before continuing.';log.push('Assigned. Check that the visit is yours.');
if(j.s==='assign'&&!ready()){show('Opening Orders...');await doOrders(p,s=>setJob({...j,s,at:Date.now()}))}await finish(t,p)});
for(const t of T){const b=mk('button',B+'background:#fff;border-radius:16px;padding:16px 14px;text-align:start;box-shadow:0 1px 3px rgba(0,0,0,.1)',t.t);b.onclick=()=>{if(!busy)start(t)};tiles.push(b);grid.append(b)}
const prac=mk('button',B+G+'display:block;width:100%;margin-top:12px','Practice mode: Off');prac.onclick=()=>{if(busy)return;practice=!practice;prac.textContent='Practice mode: '+(practice?'On (assigns and adds nothing)':'Off');prac.style.background=practice?'#ffd60a':'rgba(118,118,128,.16)'};
const row=mk('div','display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px'),u=mk('button',B+G,'Undo'),r=mk('button',B+G,'Link report'),out=mk('textarea','display:none;width:100%;height:150px;box-sizing:border-box;margin-top:8px;direction:ltr;font:12px monospace;border:1px solid rgba(0,0,0,.15);border-radius:12px;padding:10px;background:#fff;color:#1d1d1f');out.readOnly=true;
u.onclick=()=>{let n=0;for(const[e,old,v]of undo)if(e.isConnected&&norm(get(e))===norm(v)){set(e,old);n++}undo=[];msg.textContent='Restored '+n+' fields.'};
const m=s=>String(s||'').replace(/\d{3,}/g,'#').slice(0,90),sig=e=>e.tagName.toLowerCase()+' id='+m(e.id)+' name='+m(e.getAttribute('name'))+' class='+m(e.getAttribute('class'));
r.onclick=()=>{const o=['v1.9 PrimeFaces='+!!W.PrimeFaces+' jQuery='+!!W.jQuery+' angular='+!!D.querySelector('[ng-version]')];docs().forEach((d,i)=>{o.push('--- doc '+i);for(const l of[...H,...X])heads(d,l).slice(0,3).forEach(h=>{o.push('['+l+'] '+sig(h)+' < '+(h.parentElement?sig(h.parentElement):''));if(l==='Diagnosis'){let p=h;for(let j=0;j<4&&p.parentElement&&!p.querySelector('a,button');j++)p=p.parentElement;[...p.querySelectorAll('a,button')].slice(0,6).forEach(b=>o.push('   btn '+sig(b)))}});edit(d).forEach(e=>o.push('edit '+sig(e)+' auto='+auto(e)+' ev='+evs(e).join(',')));d.querySelectorAll('.ui-accordion-content').forEach(c=>{if(vis(c))c.querySelectorAll('a,button').forEach(b=>o.push('menu ('+m(b.textContent.trim()).slice(0,40)+') '+sig(b)))});d.querySelectorAll('.ui-dialog,.ui-overlaypanel').forEach(g=>{if(!vis(g))return;o.push('dialog '+sig(g));g.querySelectorAll('input:not([type=hidden]),select,textarea,button,a,.ui-selectonemenu,.ui-autocomplete').forEach((b,j)=>{if(j<60)o.push('   '+sig(b)+' type='+(b.getAttribute('type')||'')+(b.tagName==='BUTTON'?' ('+m(b.textContent.trim()).slice(0,30)+')':''))})})});for(const[k,l]of F){const e=field(k,l);o.push('match '+k+': '+(e?sig(e):'none'))}o.push('blocked frames='+blocked);out.value=o.join('\n');out.style.display='block';out.focus();out.select();
const say=t=>msg.textContent=t+' The report has field names only, not their contents. Read it before sending.';if(navigator.clipboard)navigator.clipboard.writeText(out.value).then(()=>say('Copied.'),()=>say('Copy it manually from the box.'));else say('Copy it manually from the box.')};
row.append(u,r);who();const st=mk('button',B+G+'display:block;width:100%;margin-top:8px',''),lab=()=>{const j=REC.load();st.textContent=j&&j.on?'Stop recording & copy':'Record my steps';st.style.background=j&&j.on?'#d70015':'rgba(118,118,128,.16)';st.style.color=j&&j.on?'#fff':'#1d1d1f'};lab();
st.onclick=()=>{if(busy)return;const j=REC.load();if(!(j&&j.on)){REC.begin();lab();msg.textContent='Recording. Close this panel and work as usual with as many patients as you like. Keep this tab open. At the end, open the panel and tap Stop. It records buttons, search words and drug or lab names. It hides the patient name, ID, phone and file number, and skips large text boxes.';return}
out.value=REC.end();REC.clear();lab();out.style.display='block';out.focus();out.select();const q='Read it before sending. If you see anything that identifies the patient, delete that line.';navigator.clipboard?navigator.clipboard.writeText(out.value).then(()=>msg.textContent='Copied. '+q,()=>msg.textContent='Copy it from the box below. '+q):msg.textContent='Copy it from the box below. '+q};
box.append(top,pt,msg,cont,stop,grid,dxBox,prac,st,row,out);D.body.append(box);
if(auto1===true){const j=getJob();if(j)resume(j);else{setJob(null);box.remove()}}
};
const add=()=>{if(!document.body||document.getElementById('er-quick-open'))return;
const b=document.createElement('button');b.id='er-quick-open';b.textContent='ER';
b.style.cssText='all:initial;position:fixed;z-index:2147483646;bottom:18px;left:18px;width:58px;height:58px;border-radius:18px;background:linear-gradient(#48484a,#1d1d1f);color:#fff;box-shadow:0 0 0 1px rgba(255,255,255,.25),0 10px 28px rgba(0,0,0,.35);font:700 19px -apple-system,Roboto,Arial,sans-serif;text-align:center;cursor:pointer';
b.onclick=()=>run();document.body.append(b)};
add();REC.hook();setInterval(()=>{add();REC.hook()},1500);
try{if(sessionStorage.getItem('er-job'))run(true)}catch(e){}
})();
