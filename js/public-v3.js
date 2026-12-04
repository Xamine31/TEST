import {db,configured,escapeHTML,waLink} from './db.js';
if(configured){
 try{
  const [images,texts]=await Promise.all([
   db.from('gallery').select('section,image_url,alt').order('sort_order'),
   db.from('site_content').select('key,value')
  ]);
  if(images.error)throw images.error;if(texts.error)throw texts.error;
  const txt=Object.fromEntries((texts.data||[]).map(x=>[x.key,x.value]));
  for(const el of document.querySelectorAll('[data-content-key]')){const value=txt[el.dataset.contentKey];if(value)el.textContent=value;}
  for(const section of ['accueil','oran','marseille','formations']){
   const target=document.querySelector(`[data-gallery="${section}"]`);if(!target)continue;
   const list=(images.data||[]).filter(g=>g.section===section);
   if(!list.length){target.closest('.gallery-section')?.remove();continue;}
   target.closest('.gallery-section').hidden=false;
   for(const g of list){const figure=document.createElement('figure');figure.className='gallery-tile';const img=document.createElement('img');img.src=g.image_url;img.alt=g.alt;img.loading='lazy';figure.append(img);target.append(figure);}
  }
  if(document.querySelector('#training-catalog')){
   const {data,error}=await db.from('trainings').select('*').eq('active',true).order('sort_order');if(error)throw error;
   const target=document.querySelector('#training-catalog');target.innerHTML='';
   if(!data?.length)target.innerHTML='<p class="muted">Nos prochaines formations seront bientôt présentées ici.</p>';
   for(const t of data||[]){const c=document.createElement('article');c.className='feature-card';c.innerHTML=`<span class="eyebrow">${escapeHTML(t.category)}</span><h3>${escapeHTML(t.title)}</h3><p>${escapeHTML(t.description)}</p><p class="muted">${escapeHTML(t.duration_label)} · ${escapeHTML(t.price_label)} · ${escapeHTML(t.place_label)}</p><a class="btn outline" href="#demande">Demander des informations ↗</a>`;target.append(c);}
  }
 }catch(err){console.warn('Galerie et contenus non chargés',err);}
}
