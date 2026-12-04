import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
export const configured = /^https:\/\/.+\.supabase\.co$/.test(SUPABASE_URL) && SUPABASE_ANON_KEY.length > 30;
export const db = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
export const money = (amount, currency) => new Intl.NumberFormat('fr-FR', {style:'currency',currency:currency || 'EUR',maximumFractionDigits:0}).format(Number(amount) || 0);
export const escapeHTML = (s='') => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function message(el, text, kind='info') { if (typeof el === 'string') el = document.querySelector(el); if (!el) return; el.textContent = text; el.className = 'notice '+kind; el.hidden=false; }
export function waLink(raw, text) { const digits=String(raw||'').replace(/\D/g,''); return digits.length >= 8 ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : ''; }
export async function fetchSettings() { if (!db) return null; const {data,error} = await db.from('site_settings').select('*').eq('id',1).maybeSingle(); if (error) throw error; return data; }
export async function fetchLocations() { if (!db) return []; const {data,error} = await db.from('locations').select('*').order('sort_order'); if(error) throw error; return data||[]; }
