/* MediPass – serveur (Express + SQLite + API REST) – GDS 2026-2027
   Lancement : npm install && node server.js  →  http://localhost:3000
   Compte de démo : ayoub@medipass.ma / demo1234 */
const express = require('express');
const Database = require('better-sqlite3');
const crypto = require('crypto');
const path = require('path');

/* ---------- BASE DE DONNÉES ---------- */
const db = new Database(path.join(__dirname, 'medipass.db'));
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS utilisateur(
  id INTEGER PRIMARY KEY,
  nom TEXT,
  prenom TEXT,
  email TEXT UNIQUE,
  mdp TEXT,
  role TEXT,
  specialite TEXT
);
CREATE TABLE IF NOT EXISTS categorie(
  id INTEGER PRIMARY KEY,
  libelle TEXT
);
CREATE TABLE IF NOT EXISTS document(
  id INTEGER PRIMARY KEY,
  patient_id INT REFERENCES utilisateur(id),
  categorie_id INT REFERENCES categorie(id),
  titre TEXT,
  type_fichier TEXT,
  contenu TEXT,
  date_ajout TEXT,
  statut TEXT DEFAULT 'prive'
);
CREATE TABLE IF NOT EXISTS partage(
  id INTEGER PRIMARY KEY,
  document_id INT REFERENCES document(id) ON DELETE CASCADE,
  professionnel_id INT REFERENCES utilisateur(id),
  date_partage TEXT,
  duree TEXT,
  date_expiration TEXT,
  statut TEXT DEFAULT 'actif'
);
CREATE TABLE IF NOT EXISTS acces(
  id INTEGER PRIMARY KEY,
  partage_id INT REFERENCES partage(id) ON DELETE CASCADE,
  date_consultation TEXT
);
CREATE TABLE IF NOT EXISTS notification(
  id INTEGER PRIMARY KEY,
  utilisateur_id INT REFERENCES utilisateur(id),
  message TEXT,
  date_creation TEXT,
  lue INT DEFAULT 0
);
CREATE TABLE IF NOT EXISTS session(
  token TEXT PRIMARY KEY,
  utilisateur_id INT REFERENCES utilisateur(id) ON DELETE CASCADE,
  created_at TEXT,
  expires_at TEXT
);
`);

// Migrations douces pour préserver les bases existantes
function ensureColumn(table, column, def) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map(c => c.name);
  if (!cols.includes(column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${def}`);
  }
}
ensureColumn('utilisateur', 'telephone', 'TEXT');
ensureColumn('utilisateur', 'groupe_sanguin', 'TEXT');
ensureColumn('utilisateur', 'allergies', 'TEXT');
ensureColumn('utilisateur', 'contact_urgence', 'TEXT');
ensureColumn('document', 'favori', 'INTEGER DEFAULT 0');
ensureColumn('document', 'notes', 'TEXT');

const legacyHash = s => crypto.createHash('sha256').update(s + 'medipass').digest('hex');
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}
function verifyPassword(password, stored) {
  if (!stored) return false;
  if (stored.startsWith('scrypt:')) {
    const [, salt, key] = stored.split(':');
    const derived = crypto.scryptSync(password, salt, 64);
    const keyBuf = Buffer.from(key, 'hex');
    return keyBuf.length === derived.length && crypto.timingSafeEqual(keyBuf, derived);
  }
  return legacyHash(password) === stored;
}

const now = () => new Date().toISOString();

if (!db.prepare('SELECT COUNT(*) c FROM utilisateur').get().c) {
  const U = db.prepare('INSERT INTO utilisateur(nom,prenom,email,mdp,role,specialite) VALUES(?,?,?,?,?,?)');
  U.run('Benaddi', 'Ayoub', 'ayoub@medipass.ma', hashPassword('demo1234'), 'patient', null);
  U.run('Bennani', 'Karim', 'karim.bennani@medipass.ma', hashPassword('demo1234'), 'professionnel', 'Cardiologue');
  U.run('Idrissi', 'Laila', 'laila.idrissi@medipass.ma', hashPassword('demo1234'), 'professionnel', 'Médecin généraliste');
  ['Analyses', 'Imagerie', 'Ordonnances', 'Comptes rendus', 'Vaccins'].forEach(l =>
    db.prepare('INSERT INTO categorie(libelle) VALUES(?)').run(l)
  );
  const D = db.prepare('INSERT INTO document(patient_id,categorie_id,titre,type_fichier,date_ajout,statut) VALUES(1,?,?,?,?,?)');
  D.run(1, 'Analyse sanguine – oct. 2026', 'PDF', '2026-10-28', 'partage');
  D.run(2, 'Radiographie thorax', 'JPG', '2026-10-25', 'prive');
  D.run(3, 'Ordonnance – Dr Idrissi', 'PDF', '2026-11-02', 'en_attente');
  D.run(4, 'Compte rendu de cardiologie', 'PDF', '2026-11-03', 'partage');
  D.run(5, 'Carnet de vaccination', 'PDF', '2026-11-01', 'revoque');
  const P = db.prepare('INSERT INTO partage(document_id,professionnel_id,date_partage,duree,date_expiration,statut) VALUES(?,?,?,?,?,?)');
  P.run(1, 3, '2026-11-03', '30j', '2027-12-31', 'actif');
  P.run(4, 2, '2026-11-03', '30j', '2027-12-31', 'actif');
  P.run(5, 2, '2026-10-30', '7j', '2026-11-06', 'revoque');
  db.prepare('INSERT INTO acces(partage_id,date_consultation) VALUES(2,?)').run('2026-11-03T14:32:00');
  db.prepare('INSERT INTO acces(partage_id,date_consultation) VALUES(1,?)').run('2026-11-03T16:18:00');
  db.prepare('INSERT INTO notification(utilisateur_id,message,date_creation) VALUES(1,?,?)')
    .run('Votre compte rendu de cardiologie a été ajouté au dossier.', '2026-11-03T10:00:00');
}

function createSession(userId) {
  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 30 * 864e5).toISOString();
  db.prepare('INSERT INTO session(token,utilisateur_id,created_at,expires_at) VALUES(?,?,?,?)')
    .run(token, userId, now(), expiresAt);
  return token;
}

/* ---------- API REST ---------- */
const app = express();
app.disable('x-powered-by');
app.use((q, r, n) => {
  r.setHeader('X-Content-Type-Options', 'nosniff');
  r.setHeader('X-Frame-Options', 'SAMEORIGIN');
  r.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  n();
});
app.use(express.json({ limit: '10mb' }));

app.post('/api/auth/register', (q, r) => {
  const { nom, prenom, email, password } = q.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanNom = String(nom || '').trim();
  const cleanPrenom = String(prenom || '').trim();
  if (
    !cleanNom ||
    !cleanPrenom ||
    !cleanEmail ||
    !password ||
    String(password).length < 6 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
  ) {
    return r.status(400).json({
      erreur: 'Champs invalides (mot de passe : 6 caractères min., e-mail valide requis)'
    });
  }
  try {
    const i = db
      .prepare("INSERT INTO utilisateur(nom,prenom,email,mdp,role) VALUES(?,?,?,?,'patient')")
      .run(cleanNom, cleanPrenom, cleanEmail, hashPassword(String(password)));
    const t = createSession(i.lastInsertRowid);
    r.status(201).json({ token: t });
  } catch {
    r.status(409).json({ erreur: 'Cet e-mail existe déjà' });
  }
});

app.post('/api/auth/login', (q, r) => {
  const email = String((q.body && q.body.email) || '').trim().toLowerCase();
  const password = String((q.body && q.body.password) || '');
  const u = db.prepare("SELECT id,mdp FROM utilisateur WHERE email=? AND role='patient'").get(email);
  if (!u || !verifyPassword(password, u.mdp)) {
    return r.status(401).json({ erreur: 'Identifiants invalides' });
  }
  if (!u.mdp.startsWith('scrypt:')) {
    db.prepare('UPDATE utilisateur SET mdp=? WHERE id=?').run(hashPassword(password), u.id);
  }
  const t = createSession(u.id);
  r.json({ token: t });
});

app.post('/api/auth/logout', (q, r) => {
  const token = (q.headers.authorization || '').slice(7);
  if (token) db.prepare('DELETE FROM session WHERE token=?').run(token);
  r.json({ ok: true });
});

app.use('/api', (q, r, n) => {
  const token = (q.headers.authorization || '').slice(7);
  if (!token) return r.status(401).json({ erreur: 'Non authentifié' });
  const s = db.prepare('SELECT utilisateur_id,expires_at FROM session WHERE token=?').get(token);
  if (!s || (s.expires_at && s.expires_at < now())) {
    if (s) db.prepare('DELETE FROM session WHERE token=?').run(token);
    return r.status(401).json({ erreur: 'Session expirée, veuillez vous reconnecter' });
  }
  const u = db
    .prepare('SELECT id,nom,prenom,email,role,telephone,groupe_sanguin,allergies,contact_urgence FROM utilisateur WHERE id=?')
    .get(s.utilisateur_id);
  if (!u) return r.status(401).json({ erreur: 'Non authentifié' });
  q.u = u;
  db.prepare("UPDATE partage SET statut='expire' WHERE statut='actif' AND date_expiration IS NOT NULL AND date_expiration<?").run(now());
  db.prepare("UPDATE document SET statut='prive' WHERE statut='partage' AND id NOT IN(SELECT document_id FROM partage WHERE statut='actif')").run();
  n();
});

app.get('/api/me', (q, r) =>
  r.json({
    ...q.u,
    nonLues: db.prepare('SELECT COUNT(*) c FROM notification WHERE utilisateur_id=? AND lue=0').get(q.u.id).c
  })
);

app.patch('/api/me', (q, r) => {
  const { nom, prenom, telephone, groupe_sanguin, allergies, contact_urgence } = q.body || {};
  const cleanNom = String(nom || '').trim();
  const cleanPrenom = String(prenom || '').trim();
  if (!cleanNom || !cleanPrenom) {
    return r.status(400).json({ erreur: 'Nom et prénom requis' });
  }
  db.prepare(
    'UPDATE utilisateur SET nom=?,prenom=?,telephone=?,groupe_sanguin=?,allergies=?,contact_urgence=? WHERE id=?'
  ).run(
    cleanNom,
    cleanPrenom,
    String(telephone || '').trim() || null,
    String(groupe_sanguin || '').trim() || null,
    String(allergies || '').trim() || null,
    String(contact_urgence || '').trim() || null,
    q.u.id
  );
  r.json({ ok: true });
});

app.patch('/api/me/password', (q, r) => {
  const { currentPassword, newPassword } = q.body || {};
  if (!newPassword || String(newPassword).length < 6) {
    return r.status(400).json({ erreur: 'Le nouveau mot de passe doit contenir au moins 6 caractères' });
  }
  const u = db.prepare('SELECT mdp FROM utilisateur WHERE id=?').get(q.u.id);
  if (!u || !verifyPassword(String(currentPassword || ''), u.mdp)) {
    return r.status(400).json({ erreur: 'Mot de passe actuel incorrect' });
  }
  db.prepare('UPDATE utilisateur SET mdp=? WHERE id=?').run(hashPassword(String(newPassword)), q.u.id);
  r.json({ ok: true });
});

app.get('/api/categories', (q, r) => r.json(db.prepare('SELECT * FROM categorie').all()));
app.get('/api/professionnels', (q, r) =>
  r.json(db.prepare("SELECT id,nom,prenom,specialite FROM utilisateur WHERE role='professionnel'").all())
);

app.get('/api/documents', (q, r) => {
  const { q: txt = '', categorie = '0', statut = '', favori = '', sort = 'date_desc' } = q.query;
  const orderMap = {
    date_desc: 'd.favori DESC, d.date_ajout DESC, d.id DESC',
    date_asc: 'd.favori DESC, d.date_ajout ASC, d.id ASC',
    titre_asc: 'd.favori DESC, d.titre COLLATE NOCASE ASC',
    titre_desc: 'd.favori DESC, d.titre COLLATE NOCASE DESC'
  };
  const orderBy = orderMap[sort] || orderMap.date_desc;
  r.json(
    db
      .prepare(
        `SELECT d.id,d.titre,d.type_fichier,d.date_ajout,d.statut,d.categorie_id,d.favori,d.notes,
        c.libelle categorie,(d.contenu IS NOT NULL) fichier,
        (SELECT COUNT(*) FROM partage p WHERE p.document_id=d.id AND p.statut='actif') nb_partages_actifs
        FROM document d JOIN categorie c ON c.id=d.categorie_id
        WHERE d.patient_id=? AND d.titre LIKE ? AND (?='0' OR d.categorie_id=?) AND (?='' OR d.statut=?) AND (?!='1' OR d.favori=1)
        ORDER BY ${orderBy}`
      )
      .all(q.u.id, '%' + txt + '%', categorie, categorie, statut, statut, favori)
  );
});

app.post('/api/documents', (q, r) => {
  const { titre, categorie_id, type_fichier, contenu, notes } = q.body || {};
  const cleanTitre = String(titre || '').trim();
  if (!cleanTitre || !categorie_id || !['PDF', 'JPG'].includes(type_fichier)) {
    return r.status(400).json({ erreur: 'Document invalide (titre, catégorie et PDF/JPG requis)' });
  }
  const cat = db.prepare('SELECT id FROM categorie WHERE id=?').get(categorie_id);
  if (!cat) return r.status(400).json({ erreur: 'Catégorie invalide' });
  const i = db
    .prepare(
      "INSERT INTO document(patient_id,categorie_id,titre,type_fichier,contenu,notes,date_ajout,statut) VALUES(?,?,?,?,?,?,?,'prive')"
    )
    .run(q.u.id, categorie_id, cleanTitre, type_fichier, contenu || null, String(notes || '').trim() || null, now().slice(0, 10));
  db.prepare('INSERT INTO notification(utilisateur_id,message,date_creation) VALUES(?,?,?)').run(
    q.u.id,
    `Le document « ${cleanTitre} » a été ajouté au dossier.`,
    now()
  );
  r.status(201).json({ id: i.lastInsertRowid });
});

app.get('/api/documents/:id', (q, r) => {
  const d = db
    .prepare(
      `SELECT d.id,d.titre,d.type_fichier,d.contenu,d.date_ajout,d.statut,d.favori,d.notes,d.categorie_id,c.libelle categorie
       FROM document d JOIN categorie c ON c.id=d.categorie_id WHERE d.id=? AND d.patient_id=?`
    )
    .get(q.params.id, q.u.id);
  d ? r.json(d) : r.status(404).json({ erreur: 'Document introuvable' });
});

app.patch('/api/documents/:id', (q, r) => {
  const existing = db.prepare('SELECT id,titre,categorie_id,favori,notes FROM document WHERE id=? AND patient_id=?').get(q.params.id, q.u.id);
  if (!existing) return r.status(404).json({ erreur: 'Document introuvable' });
  const body = q.body || {};
  const titre = body.titre !== undefined ? String(body.titre).trim() : existing.titre;
  if (!titre) return r.status(400).json({ erreur: 'Le titre ne peut pas être vide' });
  const categorie_id = body.categorie_id !== undefined ? body.categorie_id : existing.categorie_id;
  const favori = body.favori !== undefined ? (body.favori ? 1 : 0) : existing.favori;
  const notes = body.notes !== undefined ? (String(body.notes).trim() || null) : existing.notes;
  db.prepare('UPDATE document SET titre=?,categorie_id=?,favori=?,notes=? WHERE id=? AND patient_id=?').run(
    titre,
    categorie_id,
    favori,
    notes,
    q.params.id,
    q.u.id
  );
  r.json({ ok: true });
});

app.delete('/api/documents/:id', (q, r) => {
  const info = db.prepare('DELETE FROM document WHERE id=? AND patient_id=?').run(q.params.id, q.u.id);
  if (!info.changes) return r.status(404).json({ erreur: 'Document introuvable' });
  r.json({ ok: true });
});

app.post('/api/partages', (q, r) => {
  const { document_id, professionnel_id, duree } = q.body || {};
  const jours = { '7j': 7, '30j': 30, illimite: null }[duree];
  const d = db.prepare('SELECT titre FROM document WHERE id=? AND patient_id=?').get(document_id, q.u.id);
  const p = db.prepare("SELECT nom FROM utilisateur WHERE id=? AND role='professionnel'").get(professionnel_id);
  if (!d || !p || jours === undefined) return r.status(400).json({ erreur: 'Partage invalide' });
  const exp = jours ? new Date(Date.now() + jours * 864e5).toISOString() : null;
  db.prepare("UPDATE partage SET statut='revoque' WHERE document_id=? AND professionnel_id=? AND statut='actif'").run(
    document_id,
    professionnel_id
  );
  db.prepare('INSERT INTO partage(document_id,professionnel_id,date_partage,duree,date_expiration) VALUES(?,?,?,?,?)').run(
    document_id,
    professionnel_id,
    now(),
    duree,
    exp
  );
  db.prepare("UPDATE document SET statut='partage' WHERE id=?").run(document_id);
  db.prepare('INSERT INTO notification(utilisateur_id,message,date_creation) VALUES(?,?,?)').run(
    q.u.id,
    `« ${d.titre} » partagé avec Dr ${p.nom}.`,
    now()
  );
  r.status(201).json({ ok: true, date_expiration: exp });
});

app.get('/api/partages', (q, r) =>
  r.json(
    db
      .prepare(
        `SELECT p.id,p.document_id,d.titre,d.type_fichier,p.date_partage,p.duree,p.date_expiration,p.statut,u.id pro_id,u.prenom,u.nom,u.specialite,
         (SELECT COUNT(*) FROM acces a WHERE a.partage_id=p.id) nb_acces
         FROM partage p JOIN document d ON d.id=p.document_id JOIN utilisateur u ON u.id=p.professionnel_id
         WHERE d.patient_id=? ORDER BY p.date_partage DESC, p.id DESC`
      )
      .all(q.u.id)
  )
);

app.patch('/api/partages/:id/revoquer', (q, r) => {
  const p = db
    .prepare('SELECT p.document_id FROM partage p JOIN document d ON d.id=p.document_id WHERE p.id=? AND d.patient_id=?')
    .get(q.params.id, q.u.id);
  if (!p) return r.status(404).json({ erreur: 'Partage introuvable' });
  db.prepare("UPDATE partage SET statut='revoque' WHERE id=?").run(q.params.id);
  db.prepare(
    "UPDATE document SET statut='revoque' WHERE id=? AND id NOT IN(SELECT document_id FROM partage WHERE statut='actif')"
  ).run(p.document_id);
  r.json({ ok: true });
});

app.post('/api/partages/:id/consulter', (q, r) => {
  const p = db
    .prepare(
      "SELECT p.id,d.titre,u.nom FROM partage p JOIN document d ON d.id=p.document_id JOIN utilisateur u ON u.id=p.professionnel_id WHERE p.id=? AND d.patient_id=? AND p.statut='actif'"
    )
    .get(q.params.id, q.u.id);
  if (!p) return r.status(404).json({ erreur: 'Partage inactif' });
  db.prepare('INSERT INTO acces(partage_id,date_consultation) VALUES(?,?)').run(p.id, now());
  db.prepare('INSERT INTO notification(utilisateur_id,message,date_creation) VALUES(?,?,?)').run(
    q.u.id,
    `Dr ${p.nom} a consulté « ${p.titre} ».`,
    now()
  );
  r.json({ ok: true });
});

app.get('/api/acces', (q, r) =>
  r.json(
    db
      .prepare(
        `SELECT a.id,a.date_consultation,d.id document_id,d.titre,d.type_fichier,u.prenom,u.nom,u.specialite
         FROM acces a JOIN partage p ON p.id=a.partage_id
         JOIN document d ON d.id=p.document_id JOIN utilisateur u ON u.id=p.professionnel_id
         WHERE d.patient_id=? ORDER BY a.date_consultation DESC`
      )
      .all(q.u.id)
  )
);

app.get('/api/notifications', (q, r) =>
  r.json(db.prepare('SELECT * FROM notification WHERE utilisateur_id=? ORDER BY date_creation DESC').all(q.u.id))
);
app.patch('/api/notifications/lues', (q, r) => {
  db.prepare('UPDATE notification SET lue=1 WHERE utilisateur_id=?').run(q.u.id);
  r.json({ ok: true });
});
app.patch('/api/notifications/:id/lue', (q, r) => {
  db.prepare('UPDATE notification SET lue=1 WHERE id=? AND utilisateur_id=?').run(q.params.id, q.u.id);
  r.json({ ok: true });
});
app.delete('/api/notifications/lues', (q, r) => {
  db.prepare('DELETE FROM notification WHERE utilisateur_id=? AND lue=1').run(q.u.id);
  r.json({ ok: true });
});

app.get('/api/export', (q, r) => {
  const docs = db
    .prepare(
      'SELECT d.id,d.titre,d.type_fichier,d.date_ajout,d.statut,d.favori,d.notes,c.libelle categorie FROM document d JOIN categorie c ON c.id=d.categorie_id WHERE d.patient_id=? ORDER BY d.date_ajout DESC'
    )
    .all(q.u.id);
  const partages = db
    .prepare(
      'SELECT p.id,d.titre document,u.prenom,u.nom,u.specialite,p.date_partage,p.duree,p.date_expiration,p.statut FROM partage p JOIN document d ON d.id=p.document_id JOIN utilisateur u ON u.id=p.professionnel_id WHERE d.patient_id=? ORDER BY p.date_partage DESC'
    )
    .all(q.u.id);
  const acces = db
    .prepare(
      'SELECT a.date_consultation,d.titre document,u.prenom,u.nom FROM acces a JOIN partage p ON p.id=a.partage_id JOIN document d ON d.id=p.document_id JOIN utilisateur u ON u.id=p.professionnel_id WHERE d.patient_id=? ORDER BY a.date_consultation DESC'
    )
    .all(q.u.id);
  r.json({
    exportedAt: now(),
    patient: q.u,
    documents: docs,
    partages,
    acces
  });
});

app.get('/api/dashboard', (q, r) => {
  const u = q.u.id;
  const c = (s, ...a) => db.prepare(s).get(...a).c;
  const in7d = new Date(Date.now() + 7 * 864e5).toISOString();
  r.json({
    documents: c('SELECT COUNT(*) c FROM document WHERE patient_id=?', u),
    partages: c("SELECT COUNT(*) c FROM partage p JOIN document d ON d.id=p.document_id WHERE d.patient_id=? AND p.statut='actif'", u),
    ceMois: c('SELECT COUNT(*) c FROM document WHERE patient_id=? AND substr(date_ajout,1,7)=?', u, now().slice(0, 7)),
    nonLues: c('SELECT COUNT(*) c FROM notification WHERE utilisateur_id=? AND lue=0', u),
    favoris: c('SELECT COUNT(*) c FROM document WHERE patient_id=? AND favori=1', u),
    consultations: c('SELECT COUNT(*) c FROM acces a JOIN partage p ON p.id=a.partage_id JOIN document d ON d.id=p.document_id WHERE d.patient_id=?', u),
    expirantBientot: c(
      "SELECT COUNT(*) c FROM partage p JOIN document d ON d.id=p.document_id WHERE d.patient_id=? AND p.statut='actif' AND p.date_expiration IS NOT NULL AND p.date_expiration<=?",
      u,
      in7d
    ),
    categories: db
      .prepare('SELECT c.libelle,COUNT(d.id) n FROM categorie c LEFT JOIN document d ON d.categorie_id=c.id AND d.patient_id=? GROUP BY c.id')
      .all(u),
    mois: db
      .prepare('SELECT substr(date_ajout,1,7) m,COUNT(*) n FROM document WHERE patient_id=? GROUP BY m ORDER BY m DESC LIMIT 6')
      .all(u)
      .reverse()
  });
});

app.use('/api', (q, r) => r.status(404).json({ erreur: 'Route API introuvable' }));

/* ---------- INTERFACE : dossier public/ ---------- */
app.use(express.static(path.join(__dirname, 'public')));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`MediPass : http://localhost:${PORT}`));
