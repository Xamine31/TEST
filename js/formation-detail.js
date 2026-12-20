import {db,configured,escapeHTML} from './db.js';
const id=new URLSearchParams(location.search).get('id');
const area=document.querySelector('#training-detail');
if(!configured){area.textContent='Configurez Supabase pour afficher les formations.';}
else if(!/^[a-f0-9-]{36}$/i.test(id||'')){area.textContent='Formation introuvable.';}
else{
 try{
 const [{data:t,error:e},{data:photos,error:pe}]=await Promise.all([
  db.from('trainings').select('*').eq('id',id).eq('active',true).maybeSingle(),
  db.from('gallery').select('image_url,alt').eq('section','formation:'+id).order('sort_order')
 ]);
 if(e)throw e;if(pe)console.warn('Galerie formation indisponible',pe);if(!t){area.textContent='Cette formation n’est pas disponible.';}
 else{
  document.title=t.title+' — Bauté les trois nnn';
  document.querySelector('#formation-title').textContent=t.title;
  document.querySelector('#formation-subtitle').textContent=t.category+' · Oran, Algérie – exclusivement';
  area.innerHTML=`<article class="panel"><span class="eyebrow">Programme détaillé</span><h2>${escapeHTML(t.title)}</h2><p class="training-description">${escapeHTML(t.description||'Contactez notre équipe pour le programme détaillé.')}</p></article><aside class="panel training-aside"><h3>Informations pratiques</h3><p><strong>Catégorie :</strong> ${escapeHTML(t.category)}</p><p><strong>Durée :</strong> ${escapeHTML(t.duration_label)}</p><p><strong>Lieu :</strong> ${'Oran, Algérie – exclusivement'}</p><p><strong>Tarif :</strong> ${escapeHTML(t.price_label)}</p><a class="btn" href="#demande">Contacter l'école ↗</a></aside>`;
  const list=document.querySelector('#training-photo-list');if(!(photos||[]).length){list.innerHTML='<p class="muted">Les photos de cette formation seront bientôt disponibles.</p>';}
  for(const p of photos||[]){const fig=document.createElement('figure');fig.className='gallery-tile';const img=document.createElement('img');img.src=p.image_url;img.alt=p.alt||t.title;img.loading='lazy';fig.append(img);list.append(fig);}
 }
 }catch(err){area.textContent='Impossible de charger la formation : '+err.message;}
}
