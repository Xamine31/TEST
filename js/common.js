import {db,configured,fetchLocations,fetchSettings,waLink,escapeHTML} from './db.js';
for(const link of document.querySelectorAll('nav a')) if(link.getAttribute('href')===location.pathname.split('/').pop()) link.setAttribute('aria-current','page');
const networks=[['Facebook','facebook_url'],['Instagram','instagram_url'],['TikTok','tiktok_url'],['YouTube','youtube_url'],['Snapchat','snapchat_url'],['Pinterest','pinterest_url'],['LinkedIn','linkedin_url'],['Autre lien','other_url']];
function validUrl(value){try{const url=new URL(String(value||'').trim());return ['http:','https:'].includes(url.protocol)?url.href:null;}catch{return null;}}
function socialLinks(element,settings){if(!element)return;element.replaceChildren();let total=0;for(const [title,key] of networks){const url=validUrl(settings?.[key]||(key==='other_url'?settings?.other_social_url:null));if(!url)continue;const a=document.createElement('a');a.className='social-link';a.href=url;a.textContent=title+' ↗';a.target='_blank';a.rel='noopener noreferrer';element.append(a);total++;}if(!total){const note=document.createElement('span');note.className='muted';note.textContent='Les réseaux seront bientôt disponibles.';element.append(note);}}
function phoneLink(a,number){if(!a)return;a.textContent=number||'À renseigner';if(number){a.href='tel:'+number.replace(/[^\d+]/g,'');}else a.removeAttribute('href');}
function salonContact(l){const panel=document.querySelector(`[data-location-info="${l.slug}"]`);if(!panel)return;
 const address=panel.querySelector('[data-address]');if(address){address.textContent=l.address||'Adresse à renseigner';const map=validUrl(l.maps_url)|| (l.address?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.address+', '+l.city+', '+l.country)}`:null);if(map){address.href=map;address.target='_blank';address.rel='noopener noreferrer';}else address.removeAttribute('href');}
 phoneLink(panel.querySelector('[data-phone]'),l.phone);
 const hours=panel.querySelector('[data-hours]');if(hours)hours.textContent=l.opening_text||'Horaires à confirmer';
 const map=panel.querySelector('[data-map]');if(map){const href=validUrl(l.maps_url)||(l.address?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.address+', '+l.city+', '+l.country)}`:null);if(href){map.href=href;map.hidden=false;}else map.hidden=true;}
 const wa=panel.querySelector('[data-location-wa]');if(wa){const href=waLink(l.whatsapp,'Bonjour, je contacte le salon Bauté les trois nnn à '+l.city+'.');if(href){wa.href=href;wa.hidden=false;wa.target='_blank';wa.rel='noopener noreferrer';}else wa.hidden=true;}
 socialLinks(panel.querySelector('[data-salon-socials]'),l.social_links||{});
}
async function init(){
 if(!configured){document.querySelectorAll('[data-setup]').forEach(x=>x.hidden=false);return;}
 const [settingsResult,locationResult]=await Promise.allSettled([fetchSettings(),fetchLocations()]);
 if(settingsResult.status==='fulfilled'){
  const settings=settingsResult.value||{};
  document.querySelectorAll('[data-contact-email]').forEach(a=>{a.textContent=settings.contact_email||'À renseigner';if(settings.contact_email)a.href='mailto:'+settings.contact_email;else a.removeAttribute('href');});
  document.querySelectorAll('[data-facebook]').forEach(a=>a.href=validUrl(settings.facebook_url)||'https://www.facebook.com/share/1edF5raJ36/');
  socialLinks(document.getElementById('social-links'),settings);
  const intro=document.querySelector('[data-contact-intro]');if(intro&&settings.contact_intro)intro.textContent=settings.contact_intro;
  document.querySelectorAll('[data-wa-formation]').forEach(a=>{const href=waLink(settings.whatsapp_training,'Bonjour, je souhaite des informations sur vos formations Bauté les trois nnn.');if(href){a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.classList.remove('disabled');a.removeAttribute('aria-disabled');}else{a.removeAttribute('href');a.classList.add('disabled');a.setAttribute('aria-disabled','true');}});
 }else console.error('Erreur de chargement des contacts généraux',settingsResult.reason);
 if(locationResult.status==='fulfilled')locationResult.value.forEach(salonContact);
 else console.error('Erreur de chargement des coordonnées des salons',locationResult.reason);
 const errors=[settingsResult,locationResult].filter(r=>r.status==='rejected');
 if(errors.length)document.querySelectorAll('[data-setup]').forEach(x=>{x.hidden=false;x.textContent='Certaines coordonnées sont momentanément indisponibles. Vérifiez la connexion et les permissions Supabase.';});
}
init();
