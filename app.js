'use strict';
const $=id=>document.getElementById(id)
const picker=[...document.querySelectorAll('.picker a')]
let current, last, demo=false, transfer,active,version=0
const rounds=(n,d=3)=>n===0?'0':Math.abs(n)<.001?Number(n.toPrecision(3)).toString():Number(n.toFixed(d)).toString()
const choices=(name,i)=>name==='CHA₂DS₂-VA'&&i===2?['Under 65','65–74','75 or older']:name==='Duke treadmill score'&&i===2?['None','Nonlimiting','Exercise-limiting']:null
function field([label,min,max,example],i){
 const k='v'+i,opt=current.options?.[i]??choices(current.name,i)
 const unit=label.match(/ \(([^()]+)\)$/)?.[1]||''
 const title=current.options?.[i]?label.split(' (')[0]:opt?(current.name==='CHA₂DS₂-VA'?'Age (years)':'Angina during exercise'):label.replace(/ \([^()]+\)$/,'')
 if(unit==='yes/no')return '<div class="field" role="group" aria-labelledby="label'+i+'"><span id="label'+i+'">'+title+'</span><div class="switch">'+['No','Yes'].map((x,j)=>'<label><input type="radio" name="'+k+'" value="'+j+'">'+x+'</label>').join('')+'</div></div>'
 if(opt)return '<label class="field">'+title+'<span class="control"><select id="'+k+'"><option value="">Choose</option>'+opt.map((x,j)=>'<option value="'+(j+min)+'">'+x+'</option>').join('')+'</select></span></label>'
 const integer=unit==='integer'
 return '<label class="field">'+title+'<span class="control"><input id="'+k+'" type="text" autocomplete="off" inputmode="'+(integer?'numeric':min<0?'text':'decimal')+'" placeholder="'+(integer||unit==='fraction'?min+'–'+max:'Enter value')+'" maxlength="18"><span class="unit">'+(integer?'':unit)+'</span></span></label>'
}
function raw(i){return $('v'+i)?.value??document.querySelector('[name=v'+i+']:checked')?.value??''}
function set(i,v){if($('v'+i))$('v'+i).value=v;else document.querySelectorAll('[name=v'+i+']').forEach(e=>e.checked=String(v)===e.value)}
function cross(name,[a,b,c,d,e,f]){if(name==='CURB-65'&&(f>e))return 'Systolic pressure cannot be below diastolic pressure.';
 return ''
}
function calculate(){
 version++;$('manualCopy')?.remove();$('insight')?.remove();$('fields').inert=demo;if($('quick'))$('quick').inert=demo;$('breakdown').replaceChildren();$('mode').hidden=!demo;$('clear').textContent=demo?'Start blank':'Clear';last=null;transfer=null;$('copy').disabled=true;$('copy').textContent='Copy result';$('pair').hidden=true;$('value').textContent='';$('summary').textContent=''
 const nums=[];let error='',missing=0
 current.fields.forEach(([label,min,max],i)=>{
  const rawValue=raw(i).trim().replace('−','-'),x=Number(rawValue)
  const invalid=rawValue!==''&&(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(rawValue)||!Number.isFinite(x)||x<min||x>max||(label.endsWith('(integer)')&&!Number.isInteger(x)))
  $('v'+i)?.setAttribute('aria-invalid',String(invalid))
  if(invalid&&!error)error=label.replace(' (integer)','')+' requires '+(label.endsWith('(integer)')?'a whole number':'a value')+' from '+min+' to '+max+'.'
  if(rawValue==='')missing++
  nums.push(x)
 })
 if(!missing&&!error)error=cross(current.name,nums)
 $('status').textContent=error?'Check measurements':demo?'Example result':missing?'Measurements':'Result'
 if(error||missing){$('summary').textContent=error||('Complete '+missing+' more '+(missing===1?'field':'fields')+' to calculate.');return}
 const result=functions[active](...nums)
 if(!Number.isFinite(result)){$('summary').textContent='Check the values and units.';return}
 explain(nums,result);last=rounds(result)+' '+current.unit
 $('value').textContent=rounds(result);$('summary').textContent=' '+current.unit
 $('copy').disabled=false;measurementCheck(nums,result)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('value').animate([{opacity:.6,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:180})
 const pair=(id,values,text)=>{transfer={id,values,demo};$('pair').hidden=false;$('pair').textContent=text+' →'}
}
function show(idx,carry){
 active=idx;current=models[idx];demo=carry?.demo??false;const m=current
 picker.forEach((e,i)=>i===idx?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current'))
 document.title=m.name+' · Shiftline'
 $('title').textContent=m.name;$('purpose').textContent=m.purpose;$('hint').textContent=m.limit
 $('fields').innerHTML=m.fields.map(field).join('')
 $('equation').textContent=m.formula
 $('paper').href=m.url;$('paper').textContent=(m.title.length>145?(m.title.slice(0,140).split(' ').slice(0,-1).join(' ')+'…'):m.title)+' ↗';$('paper').title=m.title;$('ref').textContent=m.cite;$('loc').textContent=m.locator
 if(carry?.demo)m.fields.forEach((f,i)=>set(i,f[3]));if(carry)carry.values.forEach((v,i)=>{if(v!==null)set(i,v)})
 calculate()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('work').animate([{opacity:.98,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:240})
}
function route(){
 const id=Number(document.body.dataset.page)
 const carry=transfer?.id===id&&transfer?.selected?transfer:null;show(id,carry)
}
$('pair').onclick=()=>{if(transfer){transfer.selected=true;location.hash=models[transfer.id].slug}}
$('example').onclick=()=>{current.fields.forEach((f,i)=>set(i,f[3]));demo=true;calculate()}
$('clear').onclick=()=>{show(active);$('fields').querySelector('input,select')?.focus({preventScroll:true})}
$('fields').oninput=()=>{calculate()}
$('copy').onclick=async()=>{
 if(last===null)return
 const v=version,text=(demo?'Example · ':'')+current.name+' — '+last+'\n'+current.fields.map(([l],i)=>l+' '+(l.includes('yes/no')?(raw(i)==='1'?'Yes':'No'):$('v'+i)?.selectedOptions?.[0]?.textContent??raw(i))).join(' · ')+'\n'+current.url
 try{await navigator.clipboard.writeText(text);if(v===version)$('copy').textContent='Copied'}catch{if(v===version){$('manualCopy')?.remove();const note=document.createElement('textarea');note.id='manualCopy';note.readOnly=true;note.setAttribute('aria-label','Result with measurements and source');note.value=text;$('fields').before(note);note.focus();note.select();$('copy').textContent='Select and copy'}}
}
addEventListener('hashchange',()=>{route();$('title').focus({preventScroll:true});if(innerWidth<761)$('work').scrollIntoView({block:'start'})})
addEventListener('pageshow',e=>{if(e.persisted)show(active)})
route()

function explain([a,b,c,d,e,f,g,h],r){
 const box=$('breakdown'),fmt=x=>rounds(x,3)
 const facts=(...pairs)=>pairs.map(([l,v])=>'<div class="fact"><span>'+l+'</span><b>'+v+'</b></div>').join('')
 const segments=(arr,lab)=>'<div class="meter" aria-label="'+lab+'">'+arr.map(x=>'<i style="flex:'+x+'"></i>').join('')+'</div>'
 const split=(values,labels)=>segments(values,'Relative contributions')+facts(...values.map((v,i)=>[labels[i],fmt(v)]))
 const rule=(x,y,xlab,ylab,unit='mm')=>{
  const w=240/Math.max(x,y,1)
  return '<div class="rule">'+[[x,xlab],[y,ylab]].map(([z,l])=>'<div><div>'+l+' <b>'+fmt(z)+' '+unit+'</b></div><svg viewBox="0 0 252 15" aria-hidden="true"><path d="M4 8H248" stroke="currentColor" opacity=".15"/><path d="M4 2V14M4 8H'+(4+z*w)+'m0 -6v12" stroke="currentColor" stroke-width="2.5"/></svg></div>').join('')+'</div>'
 }
 const ring=(n,label)=>{
   const size=226.195
   return '<div class="dial"><svg viewBox="0 0 86 86" aria-hidden="true"><circle cx="43" cy="43" r="36" fill="none" stroke="currentColor" opacity=".12" stroke-width="8"/><circle cx="43" cy="43" r="36" fill="none" stroke="currentColor" transform="rotate(-90 43 43)" stroke-dasharray="'+size+'" stroke-dashoffset="'+(size*(1-n/100))+'" stroke-width="8" class="dialline"/></svg><div><b>'+fmt(n)+'%</b><br>'+label+'</div></div>'
 }
 const marks=n=>'<div class="marks">'+Array.from({length:n},(_,i)=>'<span class="'+(i<r?'on':'')+'">'+(i+1)+'</span>').join('')+'</div>'
 let body=''
 switch(current.name){case 'Anion gap':body=facts(['Measured anions',fmt(b+c)+' mmol/L'],['Sodium',fmt(a)+' mmol/L']);break;case 'Winter’s formula':body=facts(['Lower bound',fmt(r-2)+' mmHg'],['Upper bound',fmt(r+2)+' mmHg']);break;case 'Delta ratio':body=facts(['Gap rise',fmt(a-12)+' mmol/L'],['Bicarbonate fall',fmt(24-b)+' mmol/L']);break;case 'Glucose-corrected sodium':body=facts(['Glucose above reference',fmt(b-100)+' mg/dL'],['Adjustment',fmt(r-a)+' mmol/L']);break;case 'CURB-65':body=facts(['Confusion / urea / rate',b+' / '+Number(c>7)+' / '+Number(d>=30)],['Pressure / age',Number(e<90||f<=60)+' / '+Number(a>=65)]);break;case 'San Francisco Syncope Rule':body=facts(['Rule',r?'Positive':'Negative'],['Criteria present',Number(a<30)+b+c+d+Number(e<90)]);break;case 'Glasgow Coma Scale':body=facts(['Components','E'+a+' V'+b+' M'+c],['Scale range','3–15']);break;case 'Weighted Revised Trauma Score':body=facts(['GCS code',(a>=13?4:a>=9?3:a>=6?2:a>=4?1:0)],['SBP code',(b>89?4:b>=76?3:b>=50?2:b>0?1:0)],['RR code',(c>29?3:c>=10?4:c>=6?2:c>0?1:0)]);break;case 'Osmolal gap':body=facts(['Calculated',fmt(2*b+c/18+d/2.8)+' mOsm/kg'],['Measured',fmt(a)+' mOsm/kg']);break;case 'Lactate change':body=facts(['Absolute drop',fmt(a-b)+' mmol/L'],['Direction',r===0?'Unchanged':r>0?'Falling':'Rising']);break;case 'Modified shock index':body=facts(['Heart rate',fmt(a)+' bpm'],['MAP',fmt(b)+' mmHg']);break;case 'Plasma osmolality':body=facts(['Sodium term',fmt(2*a)],['Glucose term',fmt(b/18)],['BUN term',fmt(c/2.8)]);break;
 case 'Shock index':body=facts(['Heart rate',fmt(a)+' bpm'],['Systolic',fmt(b)+' mmHg']);break
 case 'qSOFA':body=marks(3)+facts(['Criteria present',r+' of 3']);break
 case 'ROX index':body=facts(['SpO₂ / FiO₂',fmt(a/b)],['Respiratory rate',fmt(c)+' /min']);break
 case 'Albumin-adjusted anion gap':body=facts(['Reported gap',fmt(a)+' mEq/L'],['Correction',fmt(2.5*(c-b))+' mEq/L']);break
 }
 box.innerHTML=body
}


function refreshStation(){
 $('channel').textContent='Tool 0'+(active+1)
 $('again').hidden=!last||demo
 const done=current.fields.filter((_,i)=>raw(i)!=='').length
 $('count').textContent=done+' / '+current.fields.length+' entered'
}
const stationCalculate=calculate
calculate=function(){stationCalculate();refreshStation()}
refreshStation()
$('again').onclick=()=> $('clear').click()
document.addEventListener('keydown',event=>{
 if(event.ctrlKey||event.metaKey||event.altKey||event.isComposing)return
 if(event.target.matches('input,textarea,select')){
 if(event.key==='Enter'&&event.target.tagName!=='SELECT'){
 event.preventDefault()
 const items=[...$('fields').querySelectorAll('.field')]
 const next=items[items.indexOf(event.target.closest('.field'))+1]
 if(next)(next.querySelector(':checked')||next.querySelector('input,select'))?.focus()
 else if(last)$('copy').focus()
 }
 return
 }
 if($('shortcuts').checked && /^[1-6]$/.test(event.key)){event.preventDefault();picker[Number(event.key)-1].click()}
})

document.querySelector(".skip").onclick=e=>{e.preventDefault();$("title").focus()}
function reflectInputs(){
 const invalid=Array.from(document.querySelectorAll('#fields [aria-invalid="true"]'))
 document.querySelectorAll('.inlineIssue').forEach(e=>e.remove())
 for(const node of invalid){
  const issue=document.createElement('span')
  issue.className='inlineIssue'
  issue.textContent=$('summary').textContent
  const row=node.closest('.field')
  if(row&&node===invalid[0])row.append(issue)
 }
}
new MutationObserver(reflectInputs).observe($('summary'),{childList:true})


function measurementCheck([s,g],result){
 if(current.slug!=='corrected-sodium')return
 const alt=s+2.4*(g-100)/100
 $('breakdown').insertAdjacentHTML('afterend','<section class="insight" id="insight"><strong>Correction factor sensitivity</strong><p>Linear estimates in mmol/L per 100 mg/dL above 100.</p><div>Katz · 1.6<b>'+rounds(result)+' mmol/L</b></div><div>Hillier · 2.4<b>'+rounds(alt)+' mmol/L</b></div><p>Difference of '+rounds(alt-result)+' mmol/L. Hillier observed nonlinearity above 400 mg/dL. Only Katz is copied.</p><a href="https://pubmed.ncbi.nlm.nih.gov/10225241/" target="_blank" rel="noopener">Hillier et al. · 1999 ↗</a></section>')
 last+=' (Katz, factor 1.6)'
}
