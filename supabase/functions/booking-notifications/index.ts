// Supabase Edge Function — Database Webhook on public.bookings (INSERT and UPDATE).
// Deploy with webhook secret. Keep RESEND_API_KEY and WEBHOOK_SECRET in Edge Function secrets.
import { createClient } from 'npm:@supabase/supabase-js@2';

type Booking = {
  id: string; location_id: string; service_id: string; start_at: string;
  customer_name: string; customer_email?: string | null;
  status: 'pending'|'confirmed'|'cancelled';
};
const env = (name:string) => Deno.env.get(name)?.trim() || '';
const h = (s:unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
function emailTemplate(title:string, text:string, info:string){
  return `<div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;background:#f8f6f1;padding:30px;color:#1b1916"><div style="background:#171717;color:#e3c18a;padding:20px;text-align:center;letter-spacing:3px">NNN · BEAUTÉ LES TROIS</div><div style="background:white;padding:28px;border:1px solid #e8dfd0"><h1 style="font-size:26px;margin-top:0">${h(title)}</h1><p>${h(text)}</p><p style="background:#f8f4ec;padding:16px;line-height:1.75">${info}</p><p style="font-size:13px;color:#645c52">Cet e-mail est envoyé automatiquement. Pour modifier votre rendez-vous, contactez directement le salon.</p></div></div>`;
}
Deno.serve(async (req:Request) => {
  if(req.method!=='POST')return new Response('Method not allowed',{status:405});
  const secret=env('BOOKING_WEBHOOK_SECRET');
  if(!secret || req.headers.get('x-booking-webhook-secret') !== secret)return new Response('Unauthorized',{status:401});
  const resendKey=env('RESEND_API_KEY'),sender=env('NOTIFY_FROM');
  if(!resendKey||!sender)return new Response('Email provider not configured',{status:503});
  try{
    const payload=await req.json();
    const b=payload.record as Booking | undefined, previous=payload.old_record as Booking | null | undefined;
    if(!b?.id||!b.location_id||!['pending','confirmed','cancelled'].includes(b.status))return new Response('Ignored',{status:200});
    if(payload.type==='UPDATE' && previous?.status===b.status)return new Response('Unchanged',{status:200});
    if(payload.type!=='INSERT' && payload.type!=='UPDATE')return new Response('Ignored',{status:200});
    const url=env('SUPABASE_URL'),serviceKey=env('SUPABASE_SERVICE_ROLE_KEY');
    if(!url||!serviceKey)return new Response('Database secret missing',{status:503});
    const supabase=createClient(url,serviceKey,{auth:{autoRefreshToken:false,persistSession:false}});
    const [{data:salon,error:se},{data:service,error:pe}]=await Promise.all([
      supabase.from('locations').select('city,slug,timezone').eq('id',b.location_id).single(),
      supabase.from('services').select('name').eq('id',b.service_id).single()
    ]);
    if(se||pe||!salon||!service)throw new Error('Booking references not found');
    const salonEmail=salon.slug==='oran'?env('SALON_EMAIL_ORAN'):env('SALON_EMAIL_MARSEILLE');
    const dt=new Intl.DateTimeFormat('fr-FR',{dateStyle:'full',timeStyle:'short',timeZone:salon.timezone||'Europe/Paris'}).format(new Date(b.start_at));
    const info=`<strong>Salon :</strong> ${h(salon.city)}<br><strong>Prestation :</strong> ${h(service.name)}<br><strong>Date :</strong> ${h(dt)}<br><strong>Référence :</strong> ${h(b.id.slice(0,8).toUpperCase())}`;
    const change=payload.type==='UPDATE';
    const subject=b.status==='pending'?'Demande de réservation reçue':b.status==='confirmed'?'Votre rendez-vous est confirmé':'Votre rendez-vous a été annulé';
    const messages:{to:string;subject:string;html:string}[]=[];
    if(b.customer_email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.customer_email)){
      messages.push({to:b.customer_email,subject:`Beauté Les trois — ${subject}`,html:emailTemplate(subject,b.status==='pending'?'Nous avons bien reçu votre demande. Le salon va vérifier et confirmer le rendez-vous.':b.status==='confirmed'?'Votre rendez-vous est confirmé. Au plaisir de vous accueillir.':'Votre rendez-vous est annulé. Contactez le salon si vous souhaitez une autre date.',info)});
    }
    if(salonEmail && (payload.type==='INSERT'||change)){
      messages.push({to:salonEmail,subject:`[${salon.city}] ${change?'Changement de réservation':'Nouvelle réservation'} — ${h(b.status)}`,html:emailTemplate(change?'Réservation mise à jour':'Nouvelle demande de réservation',`Client : ${b.customer_name} · Statut : ${b.status}`,info)});
    }
    const failed=[];
    for(const m of messages){
      const result=await fetch('https://api.resend.com/emails',{method:'POST',headers:{'Authorization':`Bearer ${resendKey}`,'Content-Type':'application/json'},body:JSON.stringify({from:sender,to:[m.to],subject:m.subject,html:m.html})});
      if(!result.ok)failed.push(`${result.status}: ${await result.text()}`);
    }
    if(failed.length)throw new Error('Resend refused '+failed.join('; '));
    return Response.json({sent:messages.length});
  }catch(e){console.error('Notification failure:',e instanceof Error?e.message:'Unknown error');return new Response('Delivery failed',{status:500});}
});
