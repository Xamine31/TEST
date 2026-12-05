import {db,configured,fetchLocations,fetchSettings,waLink,escapeHTML} from './db.js';
for(const link of document.querySelectorAll('nav a')) if(link.getAttribute('href')===location.pathname.split('/').pop()) link.setAttribute('aria-current','page');
async function init(){
 if(!configured){document.querySelectorAll('[data-setup]').forEach(x=>x.hidden=false);return;}
 try {
  const [settings,locations]=await Promise.all([fetchSettings(),fetchLocations()]);
  document.querySelectorAll('[data-contact-email]').forEach(x=> {x.textContent=settings?.contact_email||'À renseigner'; if(settings?.contact_email) x.href='mailto:'+settings.contact_email;else x.removeAttribute('href');});
  document.querySelectorAll('[data-facebook]').forEach(x=>x.href=settings?.facebook_url||'https://www.facebook.com/share/1edF5raJ36/');
  const socialTarget=document.getElementById('social-links');
  if(socialTarget){
   const networks=[['Facebook','facebook_url'],['Instagram','instagram_url'],['TikTok','tiktok_url'],['YouTube','youtube_url'],['Snapchat','snapchat_url'],['Pinterest','pinterest_url'],['LinkedIn','linkedin_url'],['Autre lien','other_social_url']];
   for(const [name,key] of networks){
    const value=String(settings?.[key]||'').trim();
    let url;try{url=new URL(value);if(!['https:','http:'].includes(url.protocol))continue;}catch{continue;}
    const a=document.createElement('a');a.className='social-link';a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=name+' ↗';socialTarget.append(a);
   }
   if(!socialTarget.childElementCount){const note=document.createElement('span');note.className='muted';note.textContent='Nos réseaux seront bientôt disponibles.';socialTarget.append(note);}
  }
  document.querySelectorAll('[data-wa-formation]').forEach(x=>{const url=waLink(settings?.whatsapp_training,'Bonjour, je souhaite des informations sur vos formations Bauté les trois nnn.'); if(url){x.href=url;x.target='_blank';x.rel='noopener noreferrer';x.classList.remove('disabled');x.removeAttribute('aria-disabled');}else{x.removeAttribute('href');x.classList.add('disabled');x.setAttribute('aria-disabled','true');x.title='Numéro WhatsApp à renseigner dans l’administration';}});
  for(const l of locations){ const panel=document.querySelector(`[data-location-info="${l.slug}"]`);if(panel){const addr=panel.querySelector('[data-address]');if(addr)addr.textContent=l.address||'Adresse à renseigner';const phone=panel.querySelector('[data-phone]');if(phone){phone.textContent=l.phone||'Téléphone à renseigner';if(l.phone)phone.href='tel:'+l.phone.replace(/\s/g,'');else phone.removeAttribute('href');}const hours=panel.querySelector('[data-hours]');if(hours)hours.textContent=l.opening_text||'Horaires à confirmer';const map=panel.querySelector('[data-map]');if(map){if(l.maps_url){map.href=l.maps_url;map.hidden=false;}else map.hidden=true;}const wa=panel.querySelector('[data-location-wa]');if(wa){const url=waLink(l.whatsapp,'Bonjour, je contacte le salon Bauté les trois nnn '+l.city+'.');if(url){wa.href=url;wa.hidden=false;}else wa.hidden=true;}}}
  }
 }catch(err){console.error(err); document.querySelectorAll('[data-setup]').forEach(x=>{x.hidden=false;x.textContent='Impossible de charger les informations Supabase pour le moment.';});}
}
init();
