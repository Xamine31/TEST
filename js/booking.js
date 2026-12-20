import {db, configured, money, message, escapeHTML} from './db.js';
const slug=document.body.dataset.city;
const serviceEl=document.querySelector('#service-select'), daysEl=document.querySelector('#calendar-days'), slotsEl=document.querySelector('#slots'), monthEl=document.querySelector('#month-label');
const bookingForm=document.querySelector('#booking-form'),statusEl=document.querySelector('#booking-status');
let locationRecord=null, services=[],selectedDay='', selectedSlot='', monthBase=new Date();monthBase.setDate(1);monthBase.setHours(12,0,0,0);
const pad=n=>String(n).padStart(2,'0');
const ymd=(y,m,d)=>`${y}-${pad(m)}-${pad(d)}`;
const localToday=()=> { const parts=new Intl.DateTimeFormat('en-GB',{timeZone:slug==='oran'?'Africa/Algiers':'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const v=Object.fromEntries(parts.map(p=>[p.type,p.value]));return `${v.year}-${v.month}-${v.day}`; };
const isSupplement=s=>s.description?.includes("Supplément uniquement");
const servicePrice=(s,c)=> (isSupplement(s)?"+ ":s.description?.includes("À partir de.")?"À partir de ":"")+money(s.price,c);
const selectedService=()=>services.find(s=>s.id===serviceEl.value);
function renderCalendar(){
 const year=monthBase.getFullYear(),m=monthBase.getMonth(); monthEl.textContent=new Intl.DateTimeFormat('fr-FR',{month:'long',year:'numeric'}).format(monthBase);
 const first=new Date(year,m,1).getDay();const offset=(first+6)%7;const count=new Date(year,m+1,0).getDate();
 daysEl.innerHTML='';for(const name of ['L','M','M','J','V','S','D']){const el=document.createElement('span');el.className='weekday';el.textContent=name;daysEl.append(el);}
 for(let i=0;i<offset;i++){const blank=document.createElement('span');daysEl.append(blank);}
 const today=localToday(); const horizon=new Date();horizon.setDate(horizon.getDate()+90);const max=ymd(horizon.getFullYear(),horizon.getMonth()+1,horizon.getDate());
 for(let i=1;i<=count;i++){const date=ymd(year,m+1,i),week=new Date(year,m,i).getDay();const b=document.createElement('button');b.type='button';b.textContent=i;b.className='day'+(date===selectedDay?' chosen':'');b.disabled=date<today||date>max;b.title=b.disabled?'Indisponible':'Voir les horaires du '+date;b.setAttribute('aria-label',date);b.addEventListener('click',()=>selectDay(date));daysEl.append(b);}
}
async function selectDay(day){selectedDay=day;selectedSlot='';renderCalendar();slotsEl.innerHTML='<span class="muted">Recherche des créneaux…</span>';document.querySelector('#selected-slot').textContent='Choisissez un horaire';
 if(!selectedService()){slotsEl.textContent='Sélectionnez d’abord une prestation.';return;}
 try{const {data,error}=await db.rpc('available_slots',{p_service_id:selectedService().id,p_day:day});if(error)throw error;
 slotsEl.innerHTML=''; if(!data?.length){slotsEl.textContent='Aucun créneau disponible ce jour.';return;}
 for(const row of data){const b=document.createElement('button');b.type='button';b.className='slot';b.textContent=new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:locationRecord.timezone}).format(new Date(row.slot_start));b.addEventListener('click',()=>{selectedSlot=row.slot_start;slotsEl.querySelectorAll('button').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.querySelector('#selected-slot').textContent=`${day.split('-').reverse().join('/')} à ${b.textContent}`;});slotsEl.append(b);}
 }catch(e){slotsEl.innerHTML='';message(statusEl,'Chargement impossible : '+e.message,'error');}
}
async function init(){if(!configured){message(statusEl,'Mode aperçu : configurez Supabase dans js/config.js et exécutez le fichier SQL pour activer les réservations.');bookingForm.querySelector('button[type=submit]').disabled=true;return;}
 try{const {data:loc,error:le}=await db.from('locations').select('*').eq('slug',slug).single();if(le)throw le;locationRecord=loc;
 const {data,error}=await db.from('services').select('*').eq('location_id',loc.id).eq('active',true).order('sort_order').order('name');if(error)throw error;services=data||[];
 serviceEl.innerHTML='<option value="">Sélectionnez une prestation</option>';
 const list=document.querySelector('#service-cards');list.innerHTML='';
 const notice=document.createElement("p");notice.className="muted";notice.textContent=slug==="oran"?"Tarifs indicatifs en DZD et durées estimées, à confirmer auprès du salon.":"Durées indicatives. Les suppléments sont à demander au salon.";list.before(notice);
 for(const s of services){const op=document.createElement('option');op.value=s.id;op.textContent=`${s.name} — ${servicePrice(s,loc.currency)} · ${s.duration_minutes} min`;if(!isSupplement(s))serviceEl.append(op);
 const card=document.createElement('article');card.className='service-card';card.innerHTML=`<div class="service-icon">✦</div><h3>${escapeHTML(s.name)}</h3><p>${escapeHTML(s.description||'Soin professionnel réalisé avec attention.')}</p><div class="service-meta"><strong>${servicePrice(s,loc.currency)}</strong><span>${s.duration_minutes} min</span></div>`;const btn=document.createElement('button');btn.className='btn small outline';btn.textContent='Réserver';btn.addEventListener('click',()=>{serviceEl.value=s.id;serviceEl.dispatchEvent(new Event('change'));document.querySelector('#booking').scrollIntoView({behavior:'smooth'});});if(!isSupplement(s))card.append(btn);list.append(card);}
 if(!services.length)list.innerHTML='<p class="muted">Les prestations seront bientôt affichées.</p>';
 renderCalendar();serviceEl.addEventListener('change',()=>{selectedSlot='';document.querySelector('#selected-slot').textContent='Choisissez un horaire';if(selectedDay)selectDay(selectedDay);else slotsEl.textContent='Sélectionnez une date dans le calendrier.';});
 document.querySelector('#prev-month').addEventListener('click',()=>{monthBase.setMonth(monthBase.getMonth()-1);renderCalendar();});document.querySelector('#next-month').addEventListener('click',()=>{monthBase.setMonth(monthBase.getMonth()+1);renderCalendar();});
 }catch(err){message(statusEl,'Erreur de connexion : '+err.message,'error');}
}
bookingForm?.addEventListener('submit',async e=>{e.preventDefault();if(!selectedService()||!selectedSlot){message(statusEl,'Sélectionnez une prestation, une date et un créneau.','error');return;}const button=bookingForm.querySelector('button[type=submit]');button.disabled=true;
 try{const fd=new FormData(bookingForm);const {data,error}=await db.rpc('create_booking',{p_service_id:selectedService().id,p_start_at:selectedSlot,p_customer_name:String(fd.get('name')||''),p_customer_phone:String(fd.get('phone')||''),p_customer_email:String(fd.get('email')||'')});if(error)throw error;
 message(statusEl,`Votre demande n° ${String(data).slice(0,8).toUpperCase()} a été enregistrée. Elle est en attente de confirmation du salon.`, 'success');bookingForm.reset();selectedSlot='';if(selectedDay)await selectDay(selectedDay);
 }catch(err){message(statusEl,err.message.includes('indisponible')?'Ce créneau vient d’être réservé. Choisissez un autre horaire.':'Réservation impossible : '+err.message,'error');if(selectedDay)await selectDay(selectedDay);}finally{button.disabled=false;}
});
init();
