/* MediPass – Frontend SPA */
const T = () => localStorage.getItem('t');
const $ = s => document.querySelector(s);
const e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const fd = s => {
  if (!s) return '—';
  const d = new Date(s);
  return isNaN(d) ? 'Date inconnue' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
};
const ft = s => {
  if (!s) return '—';
  const d = new Date(s);
  return isNaN(d) ? 'Date inconnue' : d.toLocaleString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const ST = {
  prive: ['Privé', '#475569', '#f1f5f9'],
  partage: ['Partagé', '#15803d', '#ecfdf5'],
  en_attente: ['En attente', '#b45309', '#fffbeb'],
  revoque: ['Révoqué', '#b91c1c', '#fef2f2'],
  actif: ['Actif', '#15803d', '#ecfdf5'],
  expire: ['Expiré', '#475569', '#f1f5f9']
};
const stt = s => {
  const x = ST[s] || ['Inconnu', '#475569', '#f1f5f9'];
  return `<span class="status-badge" style="color:${x[1]};background:${x[2]}">● ${x[0]}</span>`;
};

/* ---------- ICÔNES SVG ---------- */
const svg = (d, size = 16) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const IC = {
  shield: svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
  lock: svg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', 15),
  dash: svg('<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>', 17),
  doc: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>', 17),
  share: svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>', 17),
  history: svg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>', 17),
  bell: svg('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>', 17),
  user: svg('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', 17),
  logout: svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>', 17),
  plus: svg('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>', 16),
  search: svg('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', 15),
  eye: svg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', 15),
  dl: svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>', 15),
  edit: svg('<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>', 15),
  trash: svg('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>', 15),
  star: (filled) =>
    `<svg width="15" height="15" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  upload: svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>', 20),
  check: svg('<polyline points="20 6 9 17 4 12"/>', 15),
  close: svg('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 18),
  print: svg('<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>', 15)
};

const logoHtml = () =>
  `<span class="logo"><span class="logo-mark">${svg('<path d="M12 5v14M5 12h14"/>', 18)}</span>Medi<b>Pass</b></span>`;

/* ---------- TOASTS & MODALS ---------- */
function toast(msg, type = 'ok') {
  const root = $('#toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${type === 'err' ? 'err-t' : 'ok-t'}`;
  el.innerHTML = `${type === 'err' ? IC.close : IC.check}<span>${e(msg)}</span>`;
  root.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function closeModal() {
  const mr = $('#modal-root');
  if (mr) mr.innerHTML = '';
}

function openModal({ title, body, footer = '', wide = false }) {
  const mr = $('#modal-root');
  mr.innerHTML = `
    <div class="modal-backdrop" onclick="if(event.target===this)closeModal()">
      <div class="modal-card ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">
        <div class="modal-head">
          <h3>${e(title)}</h3>
          <button class="btn icon-btn" onclick="closeModal()" aria-label="Fermer">${IC.close}</button>
        </div>
        <div class="modal-body">${body}</div>
        ${footer ? `<div class="modal-foot">${footer}</div>` : ''}
      </div>
    </div>`;
}

function confirmModal({ title, message, confirmLabel = 'Confirmer', danger = false, onConfirm }) {
  openModal({
    title,
    body: `<p>${e(message)}</p>`,
    footer: `<button class="btn s" onclick="closeModal()">Annuler</button>
             <button class="btn ${danger ? 'danger' : ''}" id="modal-confirm-btn">${e(confirmLabel)}</button>`
  });
  $('#modal-confirm-btn').onclick = async () => {
    closeModal();
    await onConfirm();
  };
}

/* ---------- CLIENT API ---------- */
async function api(u, o = {}) {
  let r;
  try {
    r = await fetch('/api' + u, {
      method: o.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(T() ? { Authorization: 'Bearer ' + T() } : {})
      },
      body: o.body ? JSON.stringify(o.body) : undefined
    });
  } catch {
    throw 'Impossible de joindre le serveur MediPass.';
  }
  if (r.status === 401 && T()) {
    localStorage.removeItem('t');
    location.hash = '#/login';
    throw 0;
  }
  const text = await r.text();
  let d = {};
  try { d = text ? JSON.parse(text) : {}; } catch { d = {}; }
  if (!r.ok) throw d.erreur || 'Une erreur est survenue';
  return d;
}

const NAV = [
  ['dashboard', 'Tableau de bord', IC.dash],
  ['documents', 'Mes documents', IC.doc],
  ['partages', 'Partages', IC.share],
  ['historique', 'Historique', IC.history],
  ['notifications', 'Notifications', IC.bell],
  ['profil', 'Mon profil', IC.user]
];

let F = {
  q: '',
  c: '0',
  s: '',
  fav: false,
  sort: 'date_desc',
  sel: null,
  dur: '30j',
  pro: null,
  up: false,
  err: '',
  authFilter: '',
  notifFilter: 'all',
  histQ: '',
  pendingFile: null
};
let TAB = 'docs';

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- ACCUEIL ---------- */
function landing() {
  const logged = !!T();
  return `
    <div class="top">
      <a href="#/" onclick="window.scrollTo({top:0,behavior:'smooth'})">${logoHtml()}</a>
      <nav>
        <a onclick="scrollToSection('fonctionnalites')">Fonctionnalités</a>
        <a onclick="scrollToSection('securite')">Sécurité</a>
        <a onclick="scrollToSection('fonctionnement')">Comment ça marche</a>
      </nav>
      <div class="top-actions">
        ${logged
          ? `<button class="btn" onclick="location.hash='#/dashboard'">Accéder à mon espace</button>`
          : `<a href="#/login">Se connecter</a><button class="btn" onclick="REG=true;location.hash='#/login'">Créer mon espace</button>`}
      </div>
    </div>

    <section class="hero">
      <div>
        <div class="eyebrow">${IC.shield} Votre dossier de santé numérique</div>
        <h1>Vos documents de santé, réunis. Leur partage, maîtrisé.</h1>
        <p class="hero-sub">Centralisez vos analyses, ordonnances et comptes rendus, et transmettez uniquement ceux que vous choisissez à un professionnel autorisé.</p>
        <div class="row" style="margin-bottom:18px">
          <button class="btn" onclick="REG=true;location.hash='#/login'">Créer mon espace personnel</button>
          <button class="btn s" onclick="scrollToSection('fonctionnalites')">Découvrir</button>
        </div>
        <p class="mu" style="display:flex;align-items:center;gap:6px">${IC.lock} Privés par défaut. Partagés uniquement à votre initiative.</p>
      </div>

      <div class="hero-preview">
        <div class="hero-preview-head">
          <span style="display:flex;align-items:center;gap:8px;font-weight:700">${IC.shield} Mon espace personnel</span>
          <span class="pill-g">● Accès sécurisé</span>
        </div>
        <h2 style="margin-bottom:2px">Bonjour Ayoub</h2>
        <p class="mu" style="margin-bottom:16px">Ayoub Benaddi · Dossier patient</p>
        <div class="grid2" style="margin-bottom:16px">
          <div class="card" style="padding:14px"><div class="stat">5</div><span class="mu">documents</span></div>
          <div class="card" style="padding:14px"><div class="stat" style="color:var(--g)">2</div><span class="mu">partages actifs</span></div>
        </div>
        <div class="card" style="padding:14px;background:var(--bg);border-color:var(--bd-soft)">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <div>
              <b>Analyse sanguine – oct. 2026</b>
              <div class="mu sm-txt">Analyses · 28 oct. 2026</div>
            </div>
            ${stt('partage')}
          </div>
        </div>
        <p class="mu sm-txt" style="margin-top:14px;display:flex;align-items:center;gap:6px">${IC.lock} Vous choisissez qui peut consulter vos documents et pour combien de temps.</p>
      </div>
    </section>

    <div class="wrap" id="fonctionnalites">
      <h2 style="font-size:26px;margin-bottom:18px">L’essentiel, dans un seul espace.</h2>
      <div class="grid3">
        <div class="card interactive">
          <div class="kpi-ico" style="margin-bottom:12px">${IC.doc}</div>
          <h3>Centraliser mes documents</h3>
          <p class="mu">Analyses, imagerie, ordonnances, vaccins : retrouvez tous vos fichiers PDF et JPG au même endroit.</p>
        </div>
        <div class="card interactive">
          <div class="kpi-ico g" style="margin-bottom:12px">${IC.share}</div>
          <h3>Partager de façon contrôlée</h3>
          <p class="mu">Choisissez le destinataire, le document et la durée (7j, 30j ou illimité). Révoquez l’accès en un clic.</p>
        </div>
        <div class="card interactive">
          <div class="kpi-ico t" style="margin-bottom:12px">${IC.history}</div>
          <h3>Retrouver mon historique</h3>
          <p class="mu">Gardez une trace horodatée de chaque document ajouté, partage créé et consultation effectuée.</p>
        </div>
      </div>

      <div class="grid3" style="margin-top:28px" id="fonctionnement">
        <div class="card">
          <div class="step-num">01</div>
          <h3>Créez votre espace</h3>
          <p class="mu">Un dossier personnel protégé à votre nom avec vos informations médicales essentielles.</p>
        </div>
        <div class="card">
          <div class="step-num">02</div>
          <h3>Ajoutez vos documents</h3>
          <p class="mu">Glissez-déposez vos fichiers PDF ou JPG, classez-les par catégorie et ajoutez vos notes.</p>
        </div>
        <div class="card">
          <div class="step-num">03</div>
          <h3>Partagez avec un professionnel</h3>
          <p class="mu">Accordez un accès ciblé et temporaire au médecin de votre choix.</p>
        </div>
      </div>
    </div>

    <div class="band" id="securite">
      <span>${IC.shield} Contrôle total des accès</span>
      <span>${IC.lock} Confidentialité par défaut</span>
      <span>${IC.history} Traçabilité complète</span>
    </div>

    <div class="wrap bar" style="margin-top:36px">
      <div>
        <h2 style="font-size:24px">Commencez par rassembler vos documents.</h2>
        <span class="mu">Chaque document appartient à un seul patient. Vous restez maître des accès.</span>
      </div>
      <button class="btn" onclick="REG=true;location.hash='#/login'">Créer mon espace</button>
    </div>

    <footer>MediPass · Prototype pédagogique – données fictives · GDS 2026–2027</footer>`;
}

/* ---------- CONNEXION / INSCRIPTION ---------- */
let REG = false;
let SHOW_PW = false;
function login() {
  return `
    <div class="auth-wrap">
      <form class="form-box card" onsubmit="event.preventDefault();auth()">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <a href="#/" class="mu" style="font-size:13.5px">← Retour à l’accueil</a>
          ${logoHtml()}
        </div>
        <div>
          <h2 style="margin-top:8px">${REG ? 'Créer mon espace' : 'Connexion à MediPass'}</h2>
          <p class="mu">${REG ? 'Renseignez vos informations pour ouvrir votre dossier.' : 'Accédez à vos documents et autorisations.'}</p>
        </div>
        ${REG ? `
          <div class="grid2">
            <div class="field"><label for="n">Nom</label><input id="n" placeholder="Benaddi" autocomplete="family-name" required></div>
            <div class="field"><label for="p">Prénom</label><input id="p" placeholder="Ayoub" autocomplete="given-name" required></div>
          </div>` : ''}
        <div class="field">
          <label for="em">Adresse e-mail</label>
          <input id="em" type="email" placeholder="ayoub@medipass.ma" autocomplete="email" value="${REG ? '' : 'ayoub@medipass.ma'}" required>
        </div>
        <div class="field">
          <label for="pw">Mot de passe</label>
          <div style="display:flex;gap:8px">
            <input id="pw" style="flex:1" type="${SHOW_PW ? 'text' : 'password'}" placeholder="••••••••" autocomplete="${REG ? 'new-password' : 'current-password'}" value="${REG ? '' : 'demo1234'}" required>
            <button type="button" class="btn s" onclick="SHOW_PW=!SHOW_PW;const i=$('#pw');i.type=SHOW_PW?'text':'password'">${IC.eye}</button>
          </div>
        </div>
        <span class="err" id="er" role="alert"></span>
        <button class="btn" id="auth-btn" type="submit" style="width:100%">${REG ? 'Créer mon espace' : 'Se connecter'}</button>
        <div style="text-align:center;font-size:13.5px">
          <a onclick="REG=!REG;route()">${REG ? 'J’ai déjà un compte · Se connecter' : 'Pas encore de compte ? Créer mon espace'}</a>
        </div>
      </form>
    </div>`;
}

async function auth() {
  const btn = $('#auth-btn');
  const er = $('#er');
  er.textContent = '';
  btn.disabled = true;
  btn.textContent = REG ? 'Création en cours...' : 'Connexion...';
  try {
    const b = { email: $('#em').value, password: $('#pw').value };
    if (REG) {
      b.nom = $('#n').value;
      b.prenom = $('#p').value;
    }
    const d = await api('/auth/' + (REG ? 'register' : 'login'), { method: 'POST', body: b });
    localStorage.setItem('t', d.token);
    toast(REG ? 'Bienvenue sur MediPass !' : 'Connexion réussie.');
    location.hash = '#/dashboard';
  } catch (x) {
    er.textContent = x;
    btn.disabled = false;
    btn.textContent = REG ? 'Créer mon espace' : 'Se connecter';
  }
}

async function logout() {
  try { await api('/auth/logout', { method: 'POST' }); } catch {}
  localStorage.removeItem('t');
  toast('Vous avez été déconnecté.');
  location.hash = '#/';
}

/* ---------- COQUILLE APPLICATIVE ---------- */
async function shell(p, fn) {
  const root = $('#root');
  if (!root.querySelector('.app')) {
    root.innerHTML = `<div class="app"><aside class="side"></aside><div class="app-main"><div class="app-topbar"></div><main id="m"><div class="card"><div class="skel" style="width:40%;margin-bottom:12px"></div><div class="skel" style="width:80%;height:60px"></div></div></main></div></div>`;
  }
  const me = await api('/me');
  root.innerHTML = `
    <div class="app">
      <aside class="side">
        <a href="#/dashboard" style="margin-bottom:4px">${logoHtml()}</a>
        <nav class="side-nav">
          ${NAV.map(n => `
            <a class="nav-item ${n[0] === p ? 'on' : ''}" href="#/${n[0]}">
              ${n[2]}<span>${n[1]}</span>
              ${n[0] === 'notifications' && me.nonLues ? `<span class="nav-badge">${me.nonLues}</span>` : ''}
            </a>`).join('')}
        </nav>
        <div class="side-footer">
          <div class="note">
            <b style="color:var(--ink)">Votre dossier, vos décisions.</b><br>
            Seuls les documents partagés sont visibles par le professionnel autorisé.
          </div>
          <a class="nav-item" onclick="logout()" style="color:var(--r)">${IC.logout}<span>Déconnexion</span></a>
        </div>
      </aside>
      <div class="app-main">
        <header class="app-topbar">
          <button type="button" class="topbar-search" onclick="openCommandPalette()">
            ${IC.search}<span>Rechercher un document ou aller à…</span><span class="kbd">Ctrl+K</span>
          </button>
          <div class="topbar-right">
            <button type="button" class="notif-btn" onclick="location.hash='#/notifications'" title="Notifications" aria-label="Notifications">
              ${IC.bell}
              ${me.nonLues ? `<span class="notif-dot">${me.nonLues}</span>` : ''}
            </button>
            <button type="button" class="user-pill" onclick="location.hash='#/profil'" title="Mon profil">
              <span class="av">${e((me.prenom[0] || '') + (me.nom[0] || ''))}</span>
              <span>${e(me.prenom)} ${e(me.nom)}</span>
            </button>
          </div>
        </header>
        <main id="m"></main>
      </div>
    </div>`;

  const m = $('#m');
  m.innerHTML = `<div class="grid4" style="margin-bottom:16px">${'<div class="card"><div class="skel" style="height:56px"></div></div>'.repeat(4)}</div><div class="card"><div class="skel" style="height:180px"></div></div>`;
  try {
    await fn(m, me);
  } catch (err) {
    if (err === 0) return;
    m.innerHTML = `<div class="card empty-state"><h3>Impossible de charger cette page</h3><p class="mu">${e(err)}</p><button class="btn s" style="margin-top:12px" onclick="route()">Réessayer</button></div>`;
  }
}

/* ---------- PALETTE DE COMMANDES (CTRL+K) ---------- */
async function openCommandPalette() {
  openModal({
    title: 'Recherche rapide',
    body: `
      <input id="cmd-q" style="width:100%" placeholder="Tapez le nom d’un document ou d’une page…" autofocus>
      <div id="cmd-res" style="margin-top:14px;display:grid;gap:6px"></div>`
  });
  let docs = [];
  try { docs = await api('/documents'); } catch {}
  const render = (q) => {
    const term = q.trim().toLowerCase();
    const navHits = NAV.filter(n => n[1].toLowerCase().includes(term));
    const docHits = docs.filter(d => d.titre.toLowerCase().includes(term) || d.categorie.toLowerCase().includes(term)).slice(0, 6);
    $('#cmd-res').innerHTML =
      (docHits.length ? `<div class="mu sm-txt" style="margin:4px 0">Documents</div>` + docHits.map(d =>
        `<a class="opt" style="margin:0" onclick="closeModal();F.sel=${d.id};TAB='docs';location.hash='#/documents'"><span class="ico ${d.type_fichier === 'JPG' ? 'jpg' : ''}">${d.type_fichier}</span><span style="flex:1"><b>${e(d.titre)}</b><br><span class="mu sm-txt">${e(d.categorie)} · ${fd(d.date_ajout)}</span></span>${stt(d.statut)}</a>`
      ).join('') : '') +
      (navHits.length ? `<div class="mu sm-txt" style="margin:8px 0 4px">Navigation</div>` + navHits.map(n =>
        `<a class="opt" style="margin:0" onclick="closeModal();location.hash='#/${n[0]}'">${n[2]}<b>${n[1]}</b></a>`
      ).join('') : '') +
      (!docHits.length && !navHits.length ? `<p class="mu">Aucun résultat pour « ${e(q)} ».</p>` : '');
  };
  render('');
  $('#cmd-q').addEventListener('input', ev => render(ev.target.value));
}

/* ---------- TABLEAU DE BORD ---------- */
async function dashboard(m, me) {
  const [d, docs, pa, ac, no] = await Promise.all([
    api('/dashboard'),
    api('/documents'),
    api('/partages'),
    api('/acces'),
    api('/notifications')
  ]);
  const cols = ['#2563eb', '#14b8a6', '#0f2a4a', '#64748b', '#cbd5e1'];
  const tot = d.categories.reduce((a, c) => a + c.n, 0) || 1;
  let acc = 0;
  const grad = d.categories.map((c, i) => {
    const s = acc;
    acc += (c.n / tot) * 100;
    return `${cols[i % cols.length]} ${s}% ${acc}%`;
  }).join(',');
  const mx = Math.max(1, ...d.mois.map(x => x.n));
  const actifs = pa.filter(x => x.statut === 'actif');
  const by = {};
  actifs.forEach(x => {
    by[x.pro_id] = by[x.pro_id] || { x, n: 0 };
    by[x.pro_id].n++;
  });

  m.innerHTML = `
    <div class="bar">
      <div>
        <h1>Bonjour ${e(me.prenom)}</h1>
        <span class="mu">Votre dossier de santé, en un coup d’œil.</span>
      </div>
      <div class="row" style="margin:0">
        <button class="btn s" onclick="exportDossier()">${IC.dl} Exporter</button>
        <button class="btn" onclick="F.up=true;TAB='docs';location.hash='#/documents'">${IC.plus} Ajouter un document</button>
      </div>
    </div>

    ${d.expirantBientot ? `
      <div class="alert-banner">
        <span>⚠ <b>${d.expirantBientot} partage${d.expirantBientot > 1 ? 's' : ''}</b> arrive${d.expirantBientot > 1 ? 'nt' : ''} à expiration dans les 7 prochains jours.</span>
        <a href="#/partages" style="font-weight:600">Vérifier →</a>
      </div>` : ''}

    <div class="grid4">
      <div class="card kpi-card interactive" onclick="location.hash='#/documents'" style="cursor:pointer">
        <div><div class="stat">${d.documents}</div><span class="mu">Documents</span></div>
        <div class="kpi-ico">${IC.doc}</div>
      </div>
      <div class="card kpi-card interactive" onclick="location.hash='#/partages'" style="cursor:pointer">
        <div><div class="stat">${d.partages}</div><span class="mu">Partages actifs</span></div>
        <div class="kpi-ico g">${IC.share}</div>
      </div>
      <div class="card kpi-card">
        <div><div class="stat">${d.ceMois}</div><span class="mu">Ajoutés ce mois-ci</span></div>
        <div class="kpi-ico t">${IC.plus}</div>
      </div>
      <div class="card kpi-card interactive" onclick="location.hash='#/historique'" style="cursor:pointer">
        <div><div class="stat">${d.consultations}</div><span class="mu">Consultations totales</span></div>
        <div class="kpi-ico o">${IC.eye}</div>
      </div>
    </div>

    <div class="two">
      <div class="card">
        <h3>Documents par catégorie</h3>
        <div class="row" style="align-items:center;gap:24px;margin-top:14px">
          <div class="donut" style="background:conic-gradient(${grad})"><i>${d.documents}</i></div>
          <div class="legend">
            ${d.categories.map((c, i) => `
              <div class="legend-row">
                <span><b style="color:${cols[i % cols.length]}">■</b> ${e(c.libelle)}</span>
                <b>${c.n}</b>
              </div>`).join('')}
          </div>
        </div>
      </div>

      <div class="card">
        <h3>Activité des 6 derniers mois</h3>
        ${d.mois.length ? `
          <div class="bars">
            ${d.mois.map(x => `
              <div class="bar-col" title="${x.n} document(s)">
                <b>${x.n}</b>
                <div class="bar-fill" style="height:${Math.max(8, (x.n / mx) * 105)}px"></div>
                <span>${x.m.slice(5)}/${x.m.slice(2, 4)}</span>
              </div>`).join('')}
          </div>` : `<p class="mu" style="padding:24px 0">Aucune donnée mensuelle disponible.</p>`}
      </div>
    </div>

    <div class="two" style="grid-template-columns:1.8fr 1fr">
      <div class="card">
        <div class="bar">
          <div><h3>Documents récents</h3><span class="mu sm-txt">${Math.min(5, docs.length)} derniers sur ${d.documents}</span></div>
          <a href="#/documents">Tout voir →</a>
        </div>
        <div class="table-wrap">
          <table>
            <tbody>
              ${docs.length ? docs.slice(0, 5).map(x => `
                <tr style="cursor:pointer" onclick="voir(${x.id},0)">
                  <td><span class="ico ${x.type_fichier === 'JPG' ? 'jpg' : ''}">${x.type_fichier}</span></td>
                  <td><b>${e(x.titre)}</b><br><span class="mu sm-txt">${e(x.categorie)}</span></td>
                  <td class="mu">${fd(x.date_ajout)}</td>
                  <td>${stt(x.statut)}</td>
                </tr>`).join('') : `<tr><td class="mu">Aucun document pour le moment.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>

      <div style="display:grid;gap:16px;align-content:start">
        <div class="card">
          <div class="bar" style="margin-bottom:10px"><h3>Partages actifs</h3><a href="#/partages">Gérer</a></div>
          ${Object.values(by).length ? Object.values(by).map(o => `
            <p style="padding:8px 0;border-bottom:1px solid var(--bd-soft)">
              <b>Dr ${e(o.x.prenom + ' ' + o.x.nom)}</b><br>
              <span class="mu sm-txt">${e(o.x.specialite)} · <b style="color:var(--g)">${o.n} doc${o.n > 1 ? 's' : ''}</b></span>
            </p>`).join('') : `<p class="mu">Aucun partage actif.</p>`}
          <span class="mu sm-txt">${actifs.length} partage${actifs.length > 1 ? 's' : ''} actif${actifs.length > 1 ? 's' : ''} au total.</span>
        </div>

        <div class="card">
          <div class="bar" style="margin-bottom:10px"><h3>Derniers accès</h3><a href="#/historique">Historique</a></div>
          ${ac.length ? ac.slice(0, 3).map(x => `
            <p style="padding:6px 0">
              <b>Dr ${e(x.nom)}</b> a consulté « ${e(x.titre)} »<br>
              <span class="mu sm-txt">${ft(x.date_consultation)}</span>
            </p>`).join('') : `<p class="mu">Aucune consultation enregistrée.</p>`}
        </div>
      </div>
    </div>

    <p class="mu sm-txt" style="margin-top:20px">
      ${no[0] ? `● Dernière notification : ${e(no[0].message)}<br>` : ''}
      Prototype pédagogique – données fictives · Aucun lien avec un système hospitalier réel.
    </p>`;
}

/* ---------- GESTION DES DOCUMENTS & AUTORISATIONS ---------- */
async function pgDocs(m) {
  const qs = `q=${encodeURIComponent(F.q)}&categorie=${F.c}&statut=${F.s}&favori=${F.fav ? '1' : ''}&sort=${F.sort}`;
  const [cats, docs, pros, pa] = await Promise.all([
    api('/categories'),
    api('/documents?' + qs),
    api('/professionnels'),
    api('/partages')
  ]);
  const sel = docs.find(x => x.id === F.sel);
  const actifs = pa.filter(x => x.statut === 'actif');
  const isD = TAB === 'docs';

  let h = `
    <div class="bar">
      <div>
        <h1>${isD ? 'Mes documents' : 'Autorisations & partages'}</h1>
        <span class="mu">${docs.length} document${docs.length > 1 ? 's' : ''} affiché${docs.length > 1 ? 's' : ''} · Votre dossier, sous votre contrôle.</span>
      </div>
      <button class="btn" onclick="F.up=!F.up;F.err='';route()">${F.up ? 'Fermer le formulaire' : `${IC.plus} Ajouter un document`}</button>
    </div>

    <div class="tabs">
      <button class="tab ${isD ? 'on' : ''}" onclick="TAB='docs';route()">Documents (${docs.length})</button>
      <button class="tab ${!isD ? 'on' : ''}" onclick="TAB='auth';route()">Autorisations (${actifs.length} actives)</button>
    </div>`;

  if (F.up) {
    h += `
      <div class="card" style="margin-bottom:18px">
        <h3>Ajouter un nouveau document</h3>
        <div class="dropzone" id="dz" onclick="$('#uf').click()">
          <div style="color:var(--b);margin-bottom:6px">${IC.upload}</div>
          <div id="dz-label"><b>Cliquez pour choisir</b> ou glissez-déposez un fichier PDF ou JPG (max. 5 Mo)</div>
          <input id="uf" type="file" accept=".pdf,.jpg,.jpeg" style="display:none">
        </div>
        <div class="grid2" style="margin-top:12px">
          <div class="field"><label for="ut">Titre du document</label><input id="ut" placeholder="Ex : Analyse sanguine – déc. 2026"></div>
          <div class="field"><label for="uc">Catégorie</label><select id="uc">${cats.map(c => `<option value="${c.id}">${e(c.libelle)}</option>`).join('')}</select></div>
        </div>
        <div class="field" style="margin-top:10px">
          <label for="un">Notes personnelles (optionnel)</label>
          <input id="un" placeholder="Ex : À jeun, prescrit par Dr Idrissi">
        </div>
        <div class="bar" style="margin-top:14px;margin-bottom:0">
          <span class="err">${e(F.err)}</span>
          <div class="row" style="margin:0">
            <button class="btn s" onclick="F.up=false;F.pendingFile=null;route()">Annuler</button>
            <button class="btn" id="up-btn" onclick="upload()">Enregistrer le document</button>
          </div>
        </div>
      </div>`;
  }

  if (!isD) {
    const filteredPa = pa.filter(x => !F.authFilter || x.statut === F.authFilter);
    h += `
      <div class="card">
        <div class="bar">
          <h3>Historique des autorisations <span style="color:var(--b);font-size:14px">(${actifs.length} active${actifs.length > 1 ? 's' : ''})</span></h3>
          <div class="row" style="margin:0">
            ${[['', 'Tous'], ['actif', 'Actifs'], ['expire', 'Expirés'], ['revoque', 'Révoqués']].map(s =>
              `<button class="chip ${F.authFilter === s[0] ? 'on' : ''}" onclick="F.authFilter='${s[0]}';route()">${s[1]}</button>`
            ).join('')}
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Professionnel</th><th>Document</th><th>Partagé le</th><th>Durée / Expiration</th><th>Consultations</th><th>Statut</th><th>Actions</th></tr></thead>
            <tbody>
              ${filteredPa.length ? filteredPa.map(x => `
                <tr>
                  <td><b>Dr ${e(x.prenom + ' ' + x.nom)}</b><br><span class="mu sm-txt">${e(x.specialite)}</span></td>
                  <td><a onclick="voir(${x.document_id},0)">${e(x.titre)}</a></td>
                  <td>${fd(x.date_partage)}</td>
                  <td>${x.duree}${x.date_expiration ? `<br><span class="mu sm-txt">Jusqu’au ${fd(x.date_expiration)}</span>` : ''}</td>
                  <td><b>${x.nb_acces}</b></td>
                  <td>${stt(x.statut)}</td>
                  <td>${x.statut === 'actif'
                    ? `<div class="row" style="margin:0"><button class="btn s sm" onclick="consulter(${x.id})">Simuler consultation</button><button class="btn sm danger" onclick="revoquer(${x.id})">Révoquer</button></div>`
                    : '<span class="mu sm-txt">—</span>'}</td>
                </tr>`).join('') : `<tr><td colspan="7" class="empty-state">Aucun partage correspondant à ce filtre.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;
    m.innerHTML = h;
    if (F.up) setupDropzone();
    return;
  }

  h += `
    <div class="docs">
      <div>
        <div class="row" style="margin-top:0">
          <div style="position:relative;flex:1;min-width:220px">
            <input style="width:100%;padding-left:36px" id="sq" placeholder="Rechercher un document…" value="${e(F.q)}">
            <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--mu);pointer-events:none">${IC.search}</span>
          </div>
          <select onchange="F.s=this.value;route()" aria-label="Filtrer par statut">
            <option value="">Tous les statuts</option>
            ${Object.keys(ST).slice(0, 4).map(k => `<option value="${k}" ${F.s === k ? 'selected' : ''}>${ST[k][0]}</option>`).join('')}
          </select>
          <select onchange="F.sort=this.value;route()" aria-label="Trier les documents">
            <option value="date_desc" ${F.sort === 'date_desc' ? 'selected' : ''}>Plus récents</option>
            <option value="date_asc" ${F.sort === 'date_asc' ? 'selected' : ''}>Plus anciens</option>
            <option value="titre_asc" ${F.sort === 'titre_asc' ? 'selected' : ''}>Titre A → Z</option>
            <option value="titre_desc" ${F.sort === 'titre_desc' ? 'selected' : ''}>Titre Z → A</option>
          </select>
        </div>

        <div class="row">
          <button class="chip ${F.c === '0' ? 'on' : ''}" onclick="F.c='0';route()">Tous</button>
          ${cats.map(c => `<button class="chip ${String(F.c) === String(c.id) ? 'on' : ''}" onclick="F.c='${c.id}';route()">${e(c.libelle)}</button>`).join('')}
          <button class="chip ${F.fav ? 'on' : ''}" onclick="F.fav=!F.fav;route()">★ Favoris</button>
        </div>

        <div class="card" style="padding:0;overflow:hidden">
          <div class="table-wrap">
            <table>
              <thead><tr><th>Document</th><th>Catégorie</th><th>Ajouté le</th><th>Statut</th><th>Actions</th></tr></thead>
              <tbody id="docs-tbody">
                ${renderDocRows(docs)}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card share-panel">
        <h3>Partager ce document</h3>
        ${!sel ? `<p class="mu">Sélectionnez un document avec l’icône ${IC.share} pour gérer ses accès professionnels.</p>` : (() => {
          const mine = pa.filter(x => x.document_id === sel.id && x.statut === 'actif');
          return `
            <div class="card" style="background:var(--bg);padding:12px 14px;margin:10px 0">
              <b>${e(sel.titre)}</b>
              <div class="mu sm-txt">${sel.type_fichier} · ${e(sel.categorie)} · ${fd(sel.date_ajout)}</div>
            </div>
            <b style="font-size:13px">Professionnel autorisé</b>
            ${pros.map(p => `
              <label class="opt ${F.pro === p.id ? 'on' : ''}" onclick="F.pro=${p.id};route()">
                <input type="radio" name="pro" ${F.pro === p.id ? 'checked' : ''} style="min-height:auto;margin:0">
                <span><b>Dr ${e(p.prenom + ' ' + p.nom)}</b><br><span class="mu sm-txt">${e(p.specialite)}</span></span>
              </label>`).join('')}
            <b style="font-size:13px;display:block;margin-top:12px">Durée du partage</b>
            <div class="row">
              ${[['7j', '7 jours'], ['30j', '30 jours'], ['illimite', 'Illimité']].map(d =>
                `<button class="chip ${F.dur === d[0] ? 'on' : ''}" onclick="F.dur='${d[0]}';route()">${d[1]}</button>`
              ).join('')}
            </div>
            <p class="mu sm-txt">Le professionnel ne pourra consulter que ce document. Vous pouvez révoquer son accès à tout moment.</p>
            ${F.err ? `<p class="err">${e(F.err)}</p>` : ''}
            <button class="btn" style="width:100%;margin-top:8px" onclick="partager()">Confirmer le partage</button>
            <hr class="sep">
            <b style="font-size:13px">Accès actifs sur ce document</b>
            ${mine.length ? mine.map(x => `
              <div style="padding:10px 0;border-bottom:1px solid var(--bd-soft);display:flex;justify-content:space-between;align-items:center;gap:8px">
                <div>
                  <b>Dr ${e(x.prenom + ' ' + x.nom)}</b><br>
                  <span class="mu sm-txt">Partagé le ${fd(x.date_partage)} · ${x.duree}</span>
                </div>
                <button class="btn sm danger" onclick="revoquer(${x.id})">Révoquer</button>
              </div>`).join('') : `<p class="mu sm-txt" style="margin-top:6px">Aucun accès actif pour le moment.</p>`}`;
        })()}
      </div>
    </div>`;

  m.innerHTML = h;

  if (F.up) setupDropzone();

  // Recherche en direct sans perte de focus
  const sq = $('#sq');
  if (sq) {
    let timer;
    sq.addEventListener('input', ev => {
      F.q = ev.target.value;
      clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          const fresh = await api(`/documents?q=${encodeURIComponent(F.q)}&categorie=${F.c}&statut=${F.s}&favori=${F.fav ? '1' : ''}&sort=${F.sort}`);
          const tb = $('#docs-tbody');
          if (tb) tb.innerHTML = renderDocRows(fresh);
        } catch {}
      }, 180);
    });
  }
}

function renderDocRows(docs) {
  if (!docs.length) {
    return `<tr><td colspan="5" class="empty-state"><h3>Aucun document trouvé</h3><p class="mu">Ajoutez un fichier PDF/JPG ou modifiez vos filtres de recherche.</p></td></tr>`;
  }
  return docs.map(x => `
    <tr class="${x.id === F.sel ? 'sel' : ''}">
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <span class="ico ${x.type_fichier === 'JPG' ? 'jpg' : ''}">${x.type_fichier}</span>
          <div>
            <b>${e(x.titre)}</b>
            ${x.notes ? `<div class="mu sm-txt">${e(x.notes)}</div>` : ''}
          </div>
        </div>
      </td>
      <td>${e(x.categorie)}</td>
      <td class="mu">${fd(x.date_ajout)}</td>
      <td>${stt(x.statut)}</td>
      <td>
        <div style="display:flex;gap:2px;align-items:center">
          <button class="btn icon-btn fav ${x.favori ? 'on' : ''}" title="${x.favori ? 'Retirer des favoris' : 'Ajouter aux favoris'}" onclick="toggleFav(${x.id},${x.favori ? 0 : 1})">${IC.star(!!x.favori)}</button>
          <button class="btn icon-btn" title="Aperçu" onclick="voir(${x.id},0)">${IC.eye}</button>
          <button class="btn icon-btn" title="Télécharger" onclick="voir(${x.id},1)">${IC.dl}</button>
          <button class="btn icon-btn" title="Modifier" onclick="editDocModal(${x.id})">${IC.edit}</button>
          <button class="btn icon-btn" title="Partager" onclick="F.sel=${x.id};F.err='';route()">${IC.share}</button>
          <button class="btn icon-btn del" title="Supprimer" onclick="suppr(${x.id},'${e(x.titre).replace(/'/g, "\\'")}')">${IC.trash}</button>
        </div>
      </td>
    </tr>`).join('');
}

function setupDropzone() {
  const dz = $('#dz');
  const uf = $('#uf');
  if (!dz || !uf) return;
  const pick = (file) => {
    if (!file) return;
    F.pendingFile = file;
    $('#dz-label').innerHTML = `<b>${e(file.name)}</b> (${(file.size / 1024).toFixed(0)} Ko)`;
    const ut = $('#ut');
    if (ut && !ut.value.trim()) ut.value = file.name.replace(/\.[^.]+$/, '');
  };
  uf.onchange = () => pick(uf.files[0]);
  dz.ondragover = ev => { ev.preventDefault(); dz.classList.add('drag'); };
  dz.ondragleave = () => dz.classList.remove('drag');
  dz.ondrop = ev => { ev.preventDefault(); dz.classList.remove('drag'); pick(ev.dataTransfer.files[0]); };
}

async function upload() {
  F.err = '';
  const f = F.pendingFile || ($('#uf') && $('#uf').files[0]);
  const t = ($('#ut') && $('#ut').value.trim()) || '';
  const notes = ($('#un') && $('#un').value.trim()) || '';
  if (!t || !f) { F.err = 'Titre et fichier PDF ou JPG requis.'; return route(); }
  const ty = /\.pdf$/i.test(f.name) ? 'PDF' : /\.jpe?g$/i.test(f.name) ? 'JPG' : null;
  if (!ty || f.size > 5e6) { F.err = 'Format accepté : PDF ou JPG (5 Mo maximum).'; return route(); }
  const btn = $('#up-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Enregistrement…'; }
  const rd = new FileReader();
  rd.onload = async () => {
    try {
      await api('/documents', { method: 'POST', body: { titre: t, categorie_id: $('#uc').value, type_fichier: ty, contenu: rd.result, notes } });
      F.up = false;
      F.pendingFile = null;
      toast(`Document « ${t} » ajouté.`);
      route();
    } catch (x) {
      F.err = x;
      route();
    }
  };
  rd.readAsDataURL(f);
}

async function toggleFav(id, val) {
  try {
    await api('/documents/' + id, { method: 'PATCH', body: { favori: val } });
    toast(val ? 'Ajouté aux favoris.' : 'Retiré des favoris.');
    route();
  } catch (x) { toast(x, 'err'); }
}

async function editDocModal(id) {
  const [d, cats] = await Promise.all([api('/documents/' + id), api('/categories')]);
  openModal({
    title: 'Modifier le document',
    body: `
      <div class="field"><label for="ed-t">Titre</label><input id="ed-t" value="${e(d.titre)}"></div>
      <div class="field" style="margin-top:12px"><label for="ed-c">Catégorie</label>
        <select id="ed-c">${cats.map(c => `<option value="${c.id}" ${c.id === d.categorie_id ? 'selected' : ''}>${e(c.libelle)}</option>`).join('')}</select>
      </div>
      <div class="field" style="margin-top:12px"><label for="ed-n">Notes personnelles</label><textarea id="ed-n">${e(d.notes || '')}</textarea></div>`,
    footer: `<button class="btn s" onclick="closeModal()">Annuler</button><button class="btn" id="ed-save">Enregistrer</button>`
  });
  $('#ed-save').onclick = async () => {
    try {
      await api('/documents/' + id, { method: 'PATCH', body: { titre: $('#ed-t').value, categorie_id: $('#ed-c').value, notes: $('#ed-n').value } });
      closeModal();
      toast('Document mis à jour.');
      route();
    } catch (x) { toast(x, 'err'); }
  };
}

async function voir(id, dl) {
  try {
    const d = await api('/documents/' + id);
    if (dl) {
      if (!d.contenu) { toast('Document de démonstration sans fichier binaire associé.', 'err'); return; }
      const b = await (await fetch(d.contenu)).blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = `${d.titre}.${d.type_fichier.toLowerCase()}`;
      a.click();
      return;
    }
    let previewHtml = '';
    if (!d.contenu) {
      previewHtml = `
        <div class="card" style="background:var(--bg);text-align:center;padding:32px">
          <div class="ico ${d.type_fichier === 'JPG' ? 'jpg' : ''}" style="font-size:14px;padding:8px 14px;margin-bottom:12px">${d.type_fichier}</div>
          <h3>${e(d.titre)}</h3>
          <p class="mu">Catégorie : ${e(d.categorie)} · Ajouté le ${fd(d.date_ajout)}</p>
          ${d.notes ? `<p style="margin-top:10px"><i>« ${e(d.notes)} »</i></p>` : ''}
          <p class="mu sm-txt" style="margin-top:14px">Document de démonstration pré-enregistré (aucun fichier binaire importé).</p>
        </div>`;
    } else if (d.type_fichier === 'JPG') {
      previewHtml = `<img src="${d.contenu}" alt="${e(d.titre)}" style="max-width:100%;max-height:65vh;border-radius:10px;display:block;margin:0 auto">`;
    } else {
      previewHtml = `<iframe src="${d.contenu}" title="${e(d.titre)}" style="width:100%;height:65vh;border:1px solid var(--bd);border-radius:10px"></iframe>`;
    }
    openModal({
      title: d.titre,
      wide: true,
      body: previewHtml,
      footer: `${d.contenu ? `<button class="btn s" onclick="voir(${d.id},1)">${IC.dl} Télécharger</button>` : ''}<button class="btn" onclick="closeModal()">Fermer</button>`
    });
  } catch (x) { toast(x, 'err'); }
}

function suppr(id, titre) {
  confirmModal({
    title: 'Supprimer le document',
    message: `Voulez-vous vraiment supprimer « ${titre} » ? Tous les partages associés seront également supprimés.`,
    confirmLabel: 'Supprimer',
    danger: true,
    onConfirm: async () => {
      await api('/documents/' + id, { method: 'DELETE' });
      if (F.sel === id) F.sel = null;
      toast('Document supprimé.');
      route();
    }
  });
}

async function partager() {
  F.err = '';
  if (!F.pro) { F.err = 'Veuillez sélectionner un professionnel.'; return route(); }
  try {
    await api('/partages', { method: 'POST', body: { document_id: F.sel, professionnel_id: F.pro, duree: F.dur } });
    toast('Partage confirmé.');
  } catch (x) { F.err = x; }
  route();
}

function revoquer(id) {
  confirmModal({
    title: 'Révoquer l’accès',
    message: 'Le professionnel ne pourra plus consulter ce document. Confirmer la révocation ?',
    confirmLabel: 'Révoquer',
    danger: true,
    onConfirm: async () => {
      await api('/partages/' + id + '/revoquer', { method: 'PATCH' });
      toast('Accès révoqué.');
      route();
    }
  });
}

async function consulter(id) {
  await api('/partages/' + id + '/consulter', { method: 'POST' });
  toast('Consultation enregistrée dans l’historique.');
  route();
}

/* ---------- HISTORIQUE DES ACCÈS ---------- */
async function historique(m) {
  const a = await api('/acces');
  const filtered = a.filter(x => {
    const q = F.histQ.trim().toLowerCase();
    return !q || x.titre.toLowerCase().includes(q) || x.nom.toLowerCase().includes(q) || x.prenom.toLowerCase().includes(q);
  });
  m.innerHTML = `
    <div class="bar">
      <div><h1>Historique des accès</h1><span class="mu">Traçabilité complète des consultations de vos documents.</span></div>
      <button class="btn s no-print" onclick="window.print()">${IC.print} Imprimer</button>
    </div>
    <div class="row no-print" style="margin-top:0">
      <input style="flex:1;max-width:360px" placeholder="Filtrer par document ou médecin…" value="${e(F.histQ)}" oninput="F.histQ=this.value;historique($('#m'))">
    </div>
    <div class="timeline" style="margin-top:12px">
      ${filtered.length ? filtered.map(x => `
        <div class="tl-item">
          <div class="tl-dot">${IC.eye}</div>
          <div style="flex:1">
            <b>Dr ${e(x.prenom + ' ' + x.nom)}</b> <span class="mu sm-txt">(${e(x.specialite || 'Professionnel')})</span> a consulté <a onclick="voir(${x.document_id},0)"><b>« ${e(x.titre)} »</b></a>
            <div class="mu sm-txt" style="margin-top:4px">${ft(x.date_consultation)}</div>
          </div>
          <span class="ico ${x.type_fichier === 'JPG' ? 'jpg' : ''}">${x.type_fichier}</span>
        </div>`).join('') : `<div class="card empty-state"><h3>Aucune consultation enregistrée</h3><p class="mu">Les consultations effectuées par les professionnels apparaîtront ici.</p></div>`}
    </div>`;
}

/* ---------- NOTIFICATIONS ---------- */
async function notifs(m) {
  const n = await api('/notifications');
  const list = F.notifFilter === 'unread' ? n.filter(x => !x.lue) : n;
  m.innerHTML = `
    <div class="bar">
      <div><h1>Notifications</h1><span class="mu">${n.filter(x => !x.lue).length} non lue(s) sur ${n.length}</span></div>
      <div class="row" style="margin:0">
        <button class="btn s sm" onclick="clearReadNotifs()">Effacer les lues</button>
        <button class="btn sm" onclick="lues()">Tout marquer comme lu</button>
      </div>
    </div>
    <div class="tabs">
      <button class="tab ${F.notifFilter === 'all' ? 'on' : ''}" onclick="F.notifFilter='all';route()">Toutes (${n.length})</button>
      <button class="tab ${F.notifFilter === 'unread' ? 'on' : ''}" onclick="F.notifFilter='unread';route()">Non lues (${n.filter(x => !x.lue).length})</button>
    </div>
    <div class="timeline">
      ${list.length ? list.map(x => `
        <div class="tl-item ${x.lue ? '' : 'unread'}" style="cursor:pointer" onclick="markOneRead(${x.id})">
          <div class="tl-dot" style="${x.lue ? 'background:var(--bg);color:var(--mu)' : ''}">${IC.bell}</div>
          <div style="flex:1">
            <div style="font-weight:${x.lue ? '400' : '600'}">${e(x.message)}</div>
            <div class="mu sm-txt" style="margin-top:4px">${ft(x.date_creation)}</div>
          </div>
          ${x.lue ? '' : `<span class="pill-g" style="background:var(--b-soft);color:var(--b)">Nouveau</span>`}
        </div>`).join('') : `<div class="card empty-state"><h3>Aucune notification</h3><p class="mu">Vous êtes à jour !</p></div>`}
    </div>`;
}
async function lues() { await api('/notifications/lues', { method: 'PATCH' }); toast('Toutes les notifications ont été marquées comme lues.'); route(); }
async function markOneRead(id) { await api('/notifications/' + id + '/lue', { method: 'PATCH' }); route(); }
async function clearReadNotifs() { await api('/notifications/lues', { method: 'DELETE' }); toast('Notifications lues supprimées.'); route(); }

/* ---------- PROFIL & PARAMÈTRES ---------- */
async function profil(m, me) {
  m.innerHTML = `
    <div class="bar">
      <div><h1>Mon profil & paramètres</h1><span class="mu">Informations personnelles, fiche médicale d’urgence et sécurité.</span></div>
      <button class="btn s" onclick="exportDossier()">${IC.dl} Exporter mes données (JSON)</button>
    </div>

    <div class="two">
      <form class="card" onsubmit="event.preventDefault();saveProfile()">
        <h3>Informations personnelles & médicales</h3>
        <div class="grid2" style="margin-top:12px">
          <div class="field"><label for="pr-p">Prénom</label><input id="pr-p" value="${e(me.prenom)}" required></div>
          <div class="field"><label for="pr-n">Nom</label><input id="pr-n" value="${e(me.nom)}" required></div>
        </div>
        <div class="grid2" style="margin-top:12px">
          <div class="field"><label for="pr-tel">Téléphone</label><input id="pr-tel" placeholder="+212 6 00 00 00 00" value="${e(me.telephone || '')}"></div>
          <div class="field"><label for="pr-gs">Groupe sanguin</label>
            <select id="pr-gs">
              ${['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => `<option value="${g}" ${me.groupe_sanguin === g ? 'selected' : ''}>${g || 'Non renseigné'}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field" style="margin-top:12px"><label for="pr-al">Allergies connues</label><input id="pr-al" placeholder="Ex : Pénicilline, arachides…" value="${e(me.allergies || '')}"></div>
        <div class="field" style="margin-top:12px"><label for="pr-cu">Contact d’urgence</label><input id="pr-cu" placeholder="Nom et téléphone" value="${e(me.contact_urgence || '')}"></div>
        <div style="margin-top:16px"><button class="btn" type="submit">Enregistrer les modifications</button></div>
      </form>

      <div style="display:grid;gap:16px;align-content:start">
        <form class="card" onsubmit="event.preventDefault();changePassword()">
          <h3>Sécurité du compte</h3>
          <p class="mu sm-txt">E-mail : <b>${e(me.email || '')}</b></p>
          <div class="field" style="margin-top:12px"><label for="pw-cur">Mot de passe actuel</label><input id="pw-cur" type="password" required></div>
          <div class="field" style="margin-top:12px"><label for="pw-new">Nouveau mot de passe (6 car. min.)</label><input id="pw-new" type="password" required></div>
          <div style="margin-top:16px"><button class="btn s" type="submit">Mettre à jour le mot de passe</button></div>
        </form>

        <div class="card">
          <h3>Session & portabilité</h3>
          <p class="mu">Téléchargez une copie structurée de votre dossier ou déconnectez-vous de cet appareil.</p>
          <div class="row" style="margin-top:12px">
            <button class="btn s" onclick="window.print()">${IC.print} Imprimer la fiche</button>
            <button class="btn danger" onclick="logout()">${IC.logout} Déconnexion</button>
          </div>
        </div>
      </div>
    </div>`;
}

async function saveProfile() {
  try {
    await api('/me', {
      method: 'PATCH',
      body: {
        prenom: $('#pr-p').value,
        nom: $('#pr-n').value,
        telephone: $('#pr-tel').value,
        groupe_sanguin: $('#pr-gs').value,
        allergies: $('#pr-al').value,
        contact_urgence: $('#pr-cu').value
      }
    });
    toast('Profil mis à jour.');
    route();
  } catch (x) { toast(x, 'err'); }
}

async function changePassword() {
  try {
    await api('/me/password', { method: 'PATCH', body: { currentPassword: $('#pw-cur').value, newPassword: $('#pw-new').value } });
    $('#pw-cur').value = '';
    $('#pw-new').value = '';
    toast('Mot de passe modifié avec succès.');
  } catch (x) { toast(x, 'err'); }
}

async function exportDossier() {
  try {
    const data = await api('/export');
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `medipass-dossier-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    toast('Export JSON téléchargé.');
  } catch (x) { toast(x, 'err'); }
}

/* ---------- ROUTEUR & RACCOURCIS CLAVIER ---------- */
async function route() {
  const h = location.hash.slice(2) || '';
  if (h === '') { $('#root').innerHTML = landing(); return; }
  if (h === 'login') { $('#root').innerHTML = login(); return; }
  if (!T()) { location.hash = '#/login'; return; }
  try {
    if (h === 'dashboard') await shell(h, dashboard);
    else if (h === 'documents' || h === 'partages') await shell(h, pgDocs);
    else if (h === 'historique') await shell(h, historique);
    else if (h === 'notifications') await shell(h, notifs);
    else if (h === 'profil') await shell(h, profil);
    else location.hash = '#/dashboard';
  } catch (x) {
    if (x) console.error(x);
  }
}

window.onhashchange = () => {
  if (location.hash === '#/documents') TAB = 'docs';
  if (location.hash === '#/partages') TAB = 'auth';
  F.err = '';
  closeModal();
  route();
};

document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') closeModal();
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k' && T()) {
    ev.preventDefault();
    openCommandPalette();
  }
});

if (location.hash === '#/partages') TAB = 'auth';
route();
