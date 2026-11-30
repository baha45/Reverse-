/* Fonctions partagées par toutes les pages du site. */
window.Site = (() => {
  const ICON = {
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1l-.9 1.1c-.2.2-.3.2-.6.1-1.7-.8-2.9-1.5-4-3.4-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.4zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    cube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/></svg>',
  };

  let cache = null;
  async function load(){
    if (cache) return cache;
    const r = await fetch('data/listings.json', {cache: 'no-cache'});
    if (!r.ok) throw new Error('Impossible de charger les annonces');
    cache = await r.json();
    return cache;
  }

  const nf = n => Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* Prix : {amount, unit: "total" | "m2" | "mois", onRequest} */
  function totalPrice(l){
    const p = l.price || {};
    if (p.onRequest || !p.amount) return null;
    if (p.unit === 'm2' && l.surface) return p.amount * l.surface;
    if (p.unit === 'total') return p.amount;
    return null;
  }
  function priceMain(l){
    const p = l.price || {};
    if (p.onRequest || !p.amount) return {main: 'Prix sur demande', sub: ''};
    if (p.unit === 'mois') return {main: `${nf(p.amount)} DT`, sub: '/ mois'};
    if (p.unit === 'm2') {
      const t = totalPrice(l);
      return t ? {main: `${nf(t)} DT`, sub: `${nf(p.amount)} DT/m²`} : {main: `${nf(p.amount)} DT`, sub: '/ m²'};
    }
    return {main: `${nf(p.amount)} DT`, sub: ''};
  }

  const STATUS = {disponible: 'Disponible', vendu: 'Vendu', loue: 'Loué', reserve: 'Réservé'};
  const isClosed = l => l.status === 'vendu' || l.status === 'loue';
  const txLabel = l => l.transaction === 'location' ? 'À louer' : 'À vendre';

  function waLink(agent, l){
    const msg = l
      ? `Bonjour ${agent.name.split(' ')[0]}, je suis intéressé(e) par « ${l.title} » à ${l.city} (réf. ${l.ref}). Est-il possible d'avoir plus d'informations ou d'organiser une visite ?`
      : `Bonjour ${agent.name.split(' ')[0]}, j'ai vu vos annonces et j'aimerais avoir plus d'informations.`;
    return `https://wa.me/${agent.phone}?text=${encodeURIComponent(msg)}`;
  }

  function card(l){
    const p = priceMain(l);
    const meta = [l.type, l.rooms, l.surface ? `${nf(l.surface)} m²` : null].filter(Boolean).map(esc).join(' · ');
    const statusBadge = l.status !== 'disponible' ? `<span class="badge ${isClosed(l) ? 'sold' : ''}">${STATUS[l.status] || esc(l.status)}</span>` : '';
    return `<a class="card ${isClosed(l) ? 'is-closed' : ''}" href="bien.html?b=${encodeURIComponent(l.slug)}">
      <div class="ph">
        ${l.photos && l.photos[0] ? `<img src="${esc(l.photos[0])}" alt="${esc(l.title)}" loading="lazy">` : ''}
        <div class="badges"><span class="badge dark">${txLabel(l)}</span>${statusBadge}</div>
      </div>
      <div class="body">
        <div class="loc">${esc(l.area || l.city)}</div>
        <h3>${esc(l.title)}</h3>
        <div class="meta">${meta}</div>
        <div class="price">${isClosed(l) ? STATUS[l.status] : `${p.main} <small>${p.sub}</small>`}</div>
      </div>
    </a>`;
  }

  function agentBlock(agent, l){
    return `<div class="agent">
      <div class="avatar">${esc(agent.initials)}</div>
      <div>
        <div class="eyebrow">Votre conseillère</div>
        <h2 class="serif">${esc(agent.name)}</h2>
        <p>${esc(agent.tagline)}</p>
        <div class="ctas">
          <a class="btn btn-wa" href="${waLink(agent, l)}" target="_blank" rel="noopener">${ICON.wa} WhatsApp</a>
          <a class="btn btn-light" href="tel:+${agent.phone}">${ICON.phone} ${esc(agent.phoneDisplay)}</a>
          <a class="btn btn-ghost" href="${esc(agent.tally)}" target="_blank" rel="noopener">Décrire mon projet</a>
        </div>
      </div>
    </div>`;
  }

  function topbar(agent, right = ''){
    return `<div class="demo-strip">Maquette de démonstration · proposition de site</div>
    <header class="top"><div class="wrap">
      <a class="brand" href="index.html"><div class="mono">${esc(agent.initials)}</div>
        <div><b>${esc(agent.name)}</b><small>${esc(agent.title)} · ${esc(agent.agency)}</small></div></a>
      ${right || `<a class="btn btn-navy btn-sm" href="tel:+${agent.phone}">${ICON.phone}<span>${esc(agent.phoneDisplay)}</span></a>`}
    </div></header>`;
  }

  return {ICON, load, nf, esc, totalPrice, priceMain, STATUS, isClosed, txLabel, waLink, card, agentBlock, topbar};
})();
