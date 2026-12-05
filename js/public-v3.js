import {db,configured,escapeHTML} from './db.js';
const catalog=document.querySelector('#training-catalog');
async function renderTrainings(){
 if(!catalog)return;
 if(!configured){catalog.innerHTML='<p class="notice error">Catalogue indisponible : vérifiez la configuration Supabase dans js/config.js.</p>';return;}
 catalog.innerHTML='<p class="muted">Chargement des formations…</p>';
 try{
  const {data,error}=await db.from('trainings').select('id,title,category,description,duration_label,price_label,place_label,active,sort_order').eq('active',true).order('sort_order').order('title');
  if(error)throw error;
  catalog.replaceChildren();
  if(!data?.length){catalog.innerHTML='<p class="muted">Aucune formation publiée pour le moment. Dans l’administration, vérifiez que les formations sont activées.</p>';return;}
  for(const t of data){const c=document.createElement('article');c.className='feature-card';c.innerHTML=`<span class="eyebrow">${escapeHTML(t.category||'Formation')}</span><h3>${escapeHTML(t.title)}</h3><p>${escapeHTML(t.description||'')}</p><p class="muted">${escapeHTML(t.duration_label||'À préciser')} · ${escapeHTML(t.price_label||'Sur demande')} · ${escapeHTML(t.place_label||'À confirmer')}</p><a class="btn outline" href="formation-detail.html?id=${encodeURIComponent(t.id)}">Voir la formation ↗</a>`;catalog.append(c);}
 }catch(err){console.error('Erreur chargement des formations',err);catalog.innerHTML='<div class="notice error" role="alert">Impossible de charger les formations. Vérifiez les permissions de lecture de la table trainings dans Supabase. <small>Code : '+escapeHTML(err.code||'connexion')+'</small></div>';}
}
async function renderPublicMedia(){
 if(!configured)return;
 const [imageResult,textResult]=await Promise.allSettled([db.from('gallery').select('section,image_url,alt').order('sort_order').order('created_at'),db.from('site_content').select('key,value')]);
 if(imageResult.status==='fulfilled'&&!imageResult.value.error){
  const images=imageResult.value.data||[];
  const hero=images.filter(g=>g.section==='hero').at(-1);if(hero){const el=document.querySelector('[data-hero-photo]');if(el){el.src=hero.image_url;el.alt=hero.alt||'Bauté les trois nnn';}}
  for(const section of ['accueil','oran','marseille','formations']){const target=document.querySelector(`[data-gallery="${section}"]`);if(!target)continue;const list=images.filter(g=>g.section===section);if(!list.length){target.closest('.gallery-section')?.remove();continue;}target.closest('.gallery-section').hidden=false;for(const g of list){const f=document.createElement('figure');f.className='gallery-tile';const img=document.createElement('img');img.src=g.image_url;img.alt=g.alt||'';img.loading='lazy';f.append(img);target.append(f);}}
 }else console.warn('Photos indisponibles — formations chargées séparément',imageResult.status==='fulfilled'?imageResult.value.error:imageResult.reason);
 if(textResult.status==='fulfilled'&&!textResult.value.error){const txt=Object.fromEntries((textResult.value.data||[]).map(x=>[x.key,x.value]));for(const el of document.querySelectorAll('[data-content-key]')){if(txt[el.dataset.contentKey])el.textContent=txt[el.dataset.contentKey];}}
 else console.warn('Textes indisponibles — formations chargées séparément',textResult.status==='fulfilled'?textResult.value.error:textResult.reason);
}
renderTrainings();renderPublicMedia();
