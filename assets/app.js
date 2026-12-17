/* אתר האונטולוגיה – ניווט, דפים וטופס תצוגה מקדימה.
   כל התוכן נמצא ב-data.js. הקובץ הזה רק מציג אותו. */
(function () {
  'use strict';

  const D = window.ONTO;
  const main = document.getElementById('main');
  const nav = document.getElementById('site-nav');
  const byId = Object.fromEntries(D.entities.map(e => [e.id, e]));
  /* "הצג בגרף": גרף הפיילוט האינטראקטיבי. #node=<מזהה> פותח צומת, #type=<תווית> מסמן את כל הצמתים מהסוג.
     הרשימות כאן הן הצמתים והסוגים שבגרף (מתוך neo4j-graph-enrich/build_enrich.py). */
  const GRAPH_URL = 'graph/';
  const GRAPH_TYPES = new Set(["OrganizationalPurpose", "MissionTemplate", "Mission", "MissionCondition", "MissionConstraint", "PerformanceCriterion", "Finding", "MissionObjective", "CriticalTask", "Capability", "ReadinessRequirement", "Claim", "Risk", "SimulationScenario"]);
  const GRAPH_IDS = new Set(["CON-DURATION-14D", "CON-GEO-2KM", "CTR-AUTH-SPLIT", "CTR-PRIVACY-DATA", "FND-LOC01-01", "FND-LOC01-02", "FND-NAT01-01", "FND-NAT01-02", "FND-NAT01-03", "FND-NAT02-01", "FND-NAT02-02", "FND-NAT03-01", "MIS-EVAC-LOC-01", "MIS-EVAC-NAT-01", "MIS-EVAC-NAT-02", "MIS-EVAC-NAT-03", "OBJ-01", "OBJ-02", "OBJ-03", "OBJ-04", "OBJ-05", "OBJ-06", "PCR-EVAC-TIME", "PCR-NAT-CAPACITY", "PUR-001", "TPL-MIS-EVAC-001", "TSK-01", "TSK-02", "TSK-03", "TSK-04", "TSK-05", "TSK-06", "TSK-07", "TSK-08", "TSK-09", "TSK-10", "TSK-11", "TSK-12"]);
  const graphLink = (hash, text) => `<a class="graph-link" href="${GRAPH_URL}#${hash}" target="_blank" rel="noopener" title="פתיחה בגרף האינטראקטיבי, בכרטיסייה חדשה">${text} ↗</a>`;

  /* ---------------- עזרים ---------------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const id = s => `<bdi class="id">${esc(s)}</bdi>`;
  const code = s => `<code>${esc(s)}</code>`;
  const link = (href, text) => `<a href="#${href}">${text}</a>`;
  const enumLink = (key, text) => `<a href="#/enums?row=${encodeURIComponent(key)}" title="קפיצה למילון הערכים של השדה">${text}</a>`;
  const entLink = name => byId[name] ? link(`/e/${name}`, id(name)) : id(name);
  const table = (caption, head, rows) => `
    <div class="table-wrap"><table>
      <caption>${caption}</caption>
      <thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table></div>`;
  const codeBlock = (text, label) => `
    <div class="code-block">
      <button type="button" class="btn secondary copy" data-copy aria-label="העתקת ${esc(label)}">העתק</button>
      <pre><code>${esc(text)}</code></pre>
    </div>`;
  const prettyJson = s => { try { return JSON.stringify(JSON.parse(s), null, 2); } catch (e) { return s; } };

  const CONTROL_HE = { text: 'טקסט', textarea: 'תיבת טקסט', select: 'רשימה נפתחת', multi: 'בחירה מרובה', number: 'מספר', checkbox: 'תיבת סימון', date: 'תאריך', system: 'מוצג בלבד' };

  /* ---------------- סדר הדפים ---------------- */
  const PAGES = [
    { route: '/', title: 'סקירה' },
    ...['OrganizationalPurpose', 'MissionTemplate', 'Mission', 'MissionObjective', 'CriticalTask', 'MissionCondition', 'MissionConstraint', 'PerformanceCriterion', 'Finding']
      .map(n => ({ route: `/e/${n}`, title: byId[n].he.replace(/ \(.*\)/, ''), sub: n })),
    { route: '/relations', title: 'קשרים' },
    { route: '/planned', title: 'ישויות ושדות מתוכננים' },
    { route: '/enums', title: 'מילוני ערכים' },
    { route: '/templates', title: 'תבניות יצירה ועדכון' },
    { route: '/rules', title: 'כללי תקינות ופערים' }
  ];

  function buildNav() {
    const item = p => `<li><a href="#${p.route}" data-route="${p.route}">${esc(p.title)}${p.sub ? `<small>${esc(p.sub)}</small>` : ''}</a></li>`;
    nav.innerHTML = `
      <h2 id="nav-intro">מבוא</h2>
      <ul aria-labelledby="nav-intro">${item(PAGES[0])}</ul>
      <h2 id="nav-ent">ישויות קיימות בגרף</h2>
      <ul aria-labelledby="nav-ent">${PAGES.slice(1, 10).map(item).join('')}</ul>
      <h2 id="nav-struct">מבנה</h2>
      <ul aria-labelledby="nav-struct">${PAGES.slice(10, 12).map(item).join('')}</ul>
      <h2 id="nav-ui">לבניית ממשק העדכון</h2>
      <ul aria-labelledby="nav-ui">${PAGES.slice(12).map(item).join('')}</ul>`;
  }

  function markNav(route) {
    nav.querySelectorAll('a').forEach(a => {
      if (a.dataset.route === route) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function pager(route) {
    const i = PAGES.findIndex(p => p.route === route);
    if (i < 0) return '';
    const prev = PAGES[i - 1], next = PAGES[i + 1];
    return `<nav class="pager" aria-label="דף קודם ודף הבא">
      ${prev ? `<a href="#${prev.route}" rel="prev"><small>הקודם</small>${esc(prev.title)}</a>` : '<span></span>'}
      ${next ? `<a href="#${next.route}" rel="next"><small>הבא</small>${esc(next.title)}</a>` : '<span></span>'}
    </nav>`;
  }

  /* ---------------- תרשים מבט-על ---------------- */
  function diagram() {
    const box = (name, he, cx, cy, w, h, opts = {}) => {
      const x = cx - w / 2, y = cy - h / 2;
      const planned = opts.planned, main = opts.main;
      const rect = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${main ? '#eaf2fc' : '#ffffff'}" stroke="${main ? '#0b5cad' : planned ? '#6b4fa0' : '#8a93a0'}" stroke-width="${main ? 2.5 : 1.3}" ${planned ? 'stroke-dasharray="6 4"' : ''}/>`;
      const t1 = `<text x="${cx}" y="${cy - (opts.rel ? 10 : 4)}" text-anchor="middle" font-size="15" font-weight="700" fill="#1b1f24">${name}</text>`;
      const t2 = `<text x="${cx}" y="${cy + (opts.rel ? 8 : 15)}" text-anchor="middle" direction="rtl" font-size="13" fill="#4a5260">${he}</text>`;
      const t3 = opts.rel ? `<text x="${cx}" y="${cy + 25}" text-anchor="middle" font-size="11.5" fill="#4a5260">${opts.rel}</text>` : '';
      const inner = rect + t1 + t2 + t3;
      return byId[name] ? `<a href="#/e/${name}" aria-label="${name} – ${he}">${inner}</a>` : `<g aria-label="${name} – ${he} (מתוכנן)">${inner}</g>`;
    };
    const lab = (x, y, t) => `<text x="${x}" y="${y}" font-size="11.5" fill="#4a5260">${t}</text>`;
    return `<figure class="diagram" aria-labelledby="dia-cap">
      <svg viewBox="0 0 760 712" direction="ltr" role="group" aria-labelledby="dia-cap">
        <defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#6c7480"/></marker></defs>
        <g fill="none" stroke="#6c7480" stroke-width="1.4">
          <path d="M190 118V150H340V180" marker-end="url(#arr)"/>
          <path d="M430 180V150H570V118" marker-end="url(#arr)"/>
          <path d="M490 200H522V224H490" marker-end="url(#arr)"/>
          <path d="M340 240V270H170V302" marker-end="url(#arr)"/>
          <path d="M270 210H32V430H55" marker-end="url(#arr)"/>
          <path d="M170 402V358" marker-end="url(#arr)"/>
          <path d="M420 240V280H470V570"/>
          <path d="M470 330H495" marker-end="url(#arr)"/><path d="M470 410H495" marker-end="url(#arr)"/>
          <path d="M470 490H495" marker-end="url(#arr)"/><path d="M470 570H495" marker-end="url(#arr)"/>
          <path d="M170 458V502" stroke-dasharray="6 4" marker-end="url(#arr)"/>
          <path d="M170 558V602" stroke-dasharray="6 4" marker-end="url(#arr)"/>
        </g>
        ${lab(198, 143, 'IS_REALIZED_BY')}${lab(438, 143, 'INSTANTIATED_FROM')}${lab(530, 216, 'SUB_MISSION_OF')}
        ${lab(180, 263, 'HAS_OBJECTIVE')}${lab(40, 201, 'HAS_CRITICAL_TASK')}${lab(178, 384, 'BELONGS_TO_OBJECTIVE')}
        ${lab(178, 484, 'REQUIRES_CAPABILITY')}${lab(178, 584, 'HAS_REQUIREMENT')}
        ${box('OrganizationalPurpose', 'תכלית ארגונית · 1', 190, 90, 230, 56)}
        ${box('MissionTemplate', 'תבנית משימה · 1', 570, 90, 230, 56)}
        ${box('Mission', 'מופע משימה · 4', 380, 210, 220, 60, { main: true })}
        ${box('MissionObjective', 'יעד משימה · 6', 170, 330, 230, 56)}
        ${box('CriticalTask', 'משימה קריטית · 12', 170, 430, 230, 56)}
        ${box('Capability', 'יכולת · מתוכנן', 170, 530, 230, 56, { planned: true })}
        ${box('ReadinessRequirement', 'דרישת מוכנות · מתוכנן', 170, 630, 230, 56, { planned: true })}
        ${box('MissionCondition', 'תנאי הפעלה · 2', 610, 330, 230, 64, { rel: 'OPERATES_UNDER' })}
        ${box('MissionConstraint', 'אילוץ · 2', 610, 410, 230, 64, { rel: 'CONSTRAINED_BY' })}
        ${box('PerformanceCriterion', 'קריטריון ביצוע · 2', 610, 490, 230, 64, { rel: 'EVALUATED_BY' })}
        ${box('Finding', 'ממצא שער איכות · 8', 610, 570, 230, 64, { rel: 'HAS_FINDING' })}
        <text x="560" y="700" text-anchor="middle" direction="rtl" font-size="13" fill="#4a5260">מסגרת מקווקות = מתוכנן במסמכים, עוד לא קיים בגרף</text>
      </svg>
      <figcaption id="dia-cap" class="muted">מבנה האונטולוגיה: המשימה (Mission) במרכז. לחיצה על תיבה פותחת את דף הישות.</figcaption>
    </figure>`;
  }

  /* ---------------- דפים ---------------- */
  function pageHome() {
    const g = D.graph;
    return `
      <h1>${esc(D.title)}</h1>
      <p class="muted">נכון ל-${esc(D.asOf)} · מבוסס על הגרף ב-Neo4j Aura (מופע ${esc(g.instance)}, ${id(g.id)})</p>
      <p class="lead">האונטולוגיה מתארת כל ישות בגרף עד רמת השדה, את הקשרים ביניהן, ואת התבנית שבה יוצרים ומעדכנים כל צומת בממשק אדם-מכונה.</p>
      <ul class="stats" aria-label="מספרים עיקריים">
        <li><strong>${g.nodes}</strong>צמתים</li>
        <li><strong>${g.labels}</strong>תוויות (סוגי ישויות)</li>
        <li><strong>${g.rels}</strong>קשרים</li>
        <li><strong>${g.relTypes}</strong>סוגי קשרים</li>
      </ul>
      <h2 id="overview">מבט-על</h2>
      ${diagram()}
      <p>המשימה (Mission) נמצאת במרכז. מעליה העוגנים שלה: התכלית והתבנית. משמאל יורד עץ הפירוק (יעד ← משימה קריטית ← יכולת ← דרישה). מימין מעטפת ההקשר והמדידה של המשימה.</p>
      <h2 id="entities">הישויות</h2>
      <ul class="cards">
        ${D.entities.map(e => `<li><a href="#/e/${e.id}"><span class="name">${esc(e.id)}</span><span class="he">${esc(e.he)}</span><span class="count">${e.count} צמתים בגרף · מפתח ${esc(e.key)}</span></a></li>`).join('')}
        <li><a href="#/planned" class="planned-card"><span class="name">Capability, ReadinessRequirement…</span><span class="he">5 ישויות מתוכננות</span><span class="count">עוד לא בגרף</span></a></li>
      </ul>
      <h2 id="sources">מקורות</h2>
      <ul>${D.sources.map(s => `<li><strong>${esc(s.name)}:</strong> ${esc(s.text)}</li>`).join('')}</ul>
      <p class="note">סימון באתר: <span class="badge exists">קיים בגרף</span> · <span class="badge planned">מתוכנן</span> · <span class="badge key">מפתח</span>. שדה "חובה" הוא שדה שבלעדיו הצומת לא תקין לפי כללי R1–R8.</p>`;
  }

  function fieldRules(f) {
    const r = [];
    if (f.pattern) r.push(`תבנית ${code(f.pattern)}`);
    if (f.max) r.push(`עד ${f.max} תווים`);
    if (f.min !== undefined) r.push(`שלם ≥ ${f.min}`);
    if (f.enum) r.push(enumLink(f.enum, 'enum'));
    if (f.from) r.push(`מתוך ${entLink(f.from)}`);
    if (f.hint) r.push(esc(f.hint));
    return r.join(' · ') || '—';
  }

  function pageEntity(name, hl) {
    const e = byId[name];
    if (!e) return pageNotFound();
    const rels = D.relations.filter(r => r.from === name || r.to === name);
    const fieldRows = e.fields.map(f => `
      <tr${hl && hl === f.name ? ' class="hit" id="hl"' : ''}>
        <th scope="row">${id(f.name)}</th><td>${id(f.type)}</td>
        <td>${f.req === 'מפתח' ? '<span class="badge key">מפתח</span>' : esc(f.req)}</td>
        <td>${f.form && f.form.enum && /מילוני ערכים/.test(f.values) ? enumLink(f.form.enum, esc(f.values)) : esc(f.values)}</td><td>${esc(f.example)}</td><td>${esc(f.meaning)}</td>
      </tr>`);
    const relRows = rels.map(r => {
      const out = r.from === name;
      const other = out ? r.to : r.from;
      return `<tr><th scope="row">${id(r.type)}</th><td>${out ? 'יוצא ←' : 'נכנס →'}</td><td>${entLink(other)}</td><td>${esc(r.card)}</td><td>${r.count}</td><td>${esc(r.meaning)}</td></tr>`;
    });
    const instRows = e.instances.map(i => `<tr><th scope="row">${id(i.id)}</th><td>${esc(i.name)}</td>${e.instances.some(x => x.extra) ? `<td>${i.extra ? id(i.extra) : ''}</td>` : ''}<td>${GRAPH_IDS.has(i.id) ? graphLink('node=' + encodeURIComponent(i.id), 'הצג בגרף') : ''}</td></tr>`);
    const formRows = e.fields.map(f => {
      const fm = f.form;
      if (fm.control === 'system') return `<tr><th scope="row">${id(f.name)}</th><td>${esc(fm.label)}</td><td>${CONTROL_HE.system}</td><td>מערכת</td><td>🔒 נעול</td><td>נקבע בשרת</td></tr>`;
      return `<tr><th scope="row">${id(f.name)}</th><td>${esc(fm.label)}</td><td>${CONTROL_HE[fm.control]}</td><td>${fm.create ? '● חובה' : '○ רשות'}</td><td>${fm.edit ? '✎ ניתן לעריכה' : '🔒 נעול'}</td><td>${fieldRules(fm)}</td></tr>`;
    }).concat((e.formRels || []).map(r => `<tr><th scope="row">${esc(r.rel.split(' · ')[0])}</th><td>${esc(r.label)}</td><td>${CONTROL_HE[r.control]}</td><td>${r.create ? '● חובה' : '○ רשות'}</td><td>${r.locked ? '🔒 נעול' : '✎ ניתן לעריכה'}</td><td>${id(r.rel.split(' · ').slice(1).join(' · '))}</td></tr>`));

    return `
      <p class="breadcrumb">${link('/', 'סקירה')} › ישויות</p>
      <h1>${esc(e.he)} <span class="muted">·</span> ${id(e.id)}</h1>
      <p><span class="badge exists">קיים בגרף · ${e.count} צמתים</span> <span class="badge key">מפתח: ${esc(e.key)}</span></p>
      <p class="lead">${esc(e.desc)}</p>
      <ul class="toc" aria-label="בדף זה">
        <li><a href="#/e/${name}" data-jump="fields">שדות</a></li>
        <li><a href="#/e/${name}" data-jump="rels">קשרים</a></li>
        <li><a href="#/e/${name}" data-jump="instances">צמתים בגרף</a></li>
        <li><a href="#/e/${name}" data-jump="form">תבנית הטופס</a></li>
        <li><a href="#/e/${name}" data-jump="preview">תצוגה מקדימה</a></li>
        <li><a href="#/e/${name}" data-jump="code">תבניות קוד</a></li>
      </ul>

      <h2 id="fields">שדות (${e.fields.length})</h2>
      ${table(`השדות של ${esc(e.id)}`, ['שדה', 'סוג', 'חובה', 'ערכים / פורמט', 'דוגמה בגרף', 'משמעות'], fieldRows)}
      <p class="muted">לכל הצמתים נוסף גם שדה המערכת ${code('updated_at')}. ממשק העדכון ממלא אותו בכל שינוי.</p>

      <h2 id="rels">קשרים (${rels.length})</h2>
      ${table(`הקשרים של ${esc(e.id)}`, ['קשר', 'כיוון', 'ישות אחרת', 'עוצמה', 'בגרף', 'משמעות'], relRows)}

      <h2 id="instances">צמתים בגרף (${e.instances.length})</h2>
      ${GRAPH_TYPES.has(e.id) ? `<p>${graphLink('type=' + e.id, 'הצג את כל הצמתים מסוג זה בגרף')}</p>` : ''}
      ${table(`צמתי ${esc(e.id)} שקיימים היום`, e.instances.some(x => x.extra) ? ['מזהה', 'שם / תיאור', 'פרטים', 'בגרף'] : ['מזהה', 'שם / תיאור', 'בגרף'], instRows)}

      <h2 id="form">תבנית הטופס</h2>
      <p>איך כל שדה מוצג בממשק. ● = חובה ביצירה, ○ = רשות. 🔒 = לא ניתן לשינוי בעדכון.</p>
      ${table(`תבנית הטופס של ${esc(e.id)}`, ['שדה', 'תווית בטופס', 'פקד', 'יצירה', 'עדכון', 'אימות'], formRows)}

      <h2 id="preview">תצוגה מקדימה של הטופס</h2>
      <p>טופס לדוגמה שנבנה מהתבנית. הוא לא שולח דבר לגרף: הוא מראה איזו בקשה הממשק היה שולח, ואיזה כלל תקינות היה נבדק.</p>
      ${formDemo(e)}

      <h2 id="code">תבניות קוד: JSON ו-Cypher</h2>
      <h3>תבנית JSON ליצירה</h3>
      ${codeBlock(prettyJson(e.json), 'תבנית JSON')}
      ${e.cypher ? `<h3>פקודת Cypher ייעודית</h3>${codeBlock(e.cypher, 'פקודת Cypher')}${e.cypherNote ? `<p class="note">${esc(e.cypherNote)}</p>` : ''}` : ''}
      <p>שאר הפקודות (יצירה, עדכון, קישור) משתמשות ב${link('/templates', 'תבנית הכללית')}, עם התווית ${id(e.id)} והמפתח ${id(e.key)}.</p>
      ${pager(`/e/${name}`)}`;
  }

  function pageRelations() {
    const rows = D.relations.map(r => `<tr><th scope="row">${id(r.type)}</th><td>${entLink(r.from)} → ${entLink(r.to)}</td><td>${esc(r.card)}</td><td>${esc(r.props)}</td><td>${r.count}</td><td>${esc(r.meaning)}</td></tr>`);
    return `
      <h1>קשרים</h1>
      <p class="lead">בגרף יש ${D.graph.rels} קשרים מ-${D.graph.relTypes} סוגים. כל הקשרים נוצרים ב-${code('MERGE')}, ולכן הרצה חוזרת של אותה פקודה לא יוצרת כפילות.</p>
      ${table('סוגי הקשרים בגרף', ['קשר', 'מ- → אל', 'עוצמה', 'מאפיינים', 'בגרף', 'משמעות'], rows)}
      <h2>כללי עקביות לממשק</h2>
      <ul>${D.relationRules.map(r => `<li><strong>${esc(r.name)}:</strong> ${esc(r.text)}</li>`).join('')}</ul>
      ${pager('/relations')}`;
  }

  function pagePlanned() {
    const P = D.planned;
    return `
      <h1>ישויות ושדות מתוכננים <span class="badge planned">מתוכנן</span></h1>
      <p class="lead">${esc(P.lead)}</p>
      <h2>שדות נוספים לצמתים הקיימים</h2>
      ${table('שדות מתוכננים', ['תווית', 'שדה', 'סוג', 'ערכים / משמעות', 'מקור'], P.fields.map(f => `<tr><td>${entLink(f.label)}</td><th scope="row">${id(f.field)}</th><td>${id(f.type)}</td><td>${esc(f.meaning)}</td><td>${esc(f.source)}</td></tr>`))}
      <h2>ישויות חדשות: הגשר לשכבה 2</h2>
      <p>השרשרת המתוכננת: משימה ← יכולת ← דרישה ← תנאי הצלחה מדיד.</p>
      ${table('ישויות מתוכננות', ['תווית', 'מפתח', 'שדות', 'קשרים'], P.entities.map(e => `<tr><th scope="row">${id(e.label)}<br><span class="muted">${esc(e.he)}</span></th><td>${id(e.key)}</td><td>${id(e.fields)}</td><td>${id(e.rels)}</td></tr>`))}
      <p class="note">${esc(P.note)}</p>
      <h2>קשרים מתוכננים בין מופעים</h2>
      <ul>${P.rels.map(r => `<li>${code(r.sig)}: ${esc(r.text)}</li>`).join('')}</ul>
      ${pager('/planned')}`;
  }

  function pageEnums(row) {
    const rows = D.enumTable.map(r => `<tr${row && r.key === row ? ' class="hit" id="hl"' : ''}><th scope="row">${id(r.field)}</th><td>${id(r.inGraph)}</td><td>${id(r.inDocs)}</td><td>${esc(r.recommended)}</td></tr>`);
    return `
      <h1>מילוני ערכים</h1>
      <p class="lead">כל שדה שמסומן enum מוצג בממשק כרשימה נפתחת, ולא כתיבה חופשית. כך מונעים איות שונה לאותו ערך.</p>
      ${table('ערכים לשדות סגורים', ['שדה', 'ערכים שקיימים בגרף', 'ערכים נוספים מהמסמכים', 'רשימה מומלצת לממשק'], rows)}
      <h2>שתי הערות לפני שקובעים רשימות סגורות</h2>
      <ul>${D.enumNotes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
      ${pager('/enums')}`;
  }

  function pageTemplates() {
    return `
      <h1>תבניות יצירה ועדכון</h1>
      <p class="lead">לכל תווית יש שלושה חלקים: טופס (איזה פקד מוצג לכל שדה), תבנית JSON (מה הממשק שולח), ופקודת Cypher (מה השרת מריץ). בעדכון, המפתח ושדות המערכת נעולים, ונשלחים רק השדות ששונו (PATCH).</p>
      <h2>התבנית הכללית</h2>
      <p>שתי פקודות משרתות את כל התוויות. התווית ושם שדה המפתח נלקחים מרשימה סגורה בקוד, כי Cypher לא מקבל אותם כפרמטרים. שאר הערכים נשלחים כפרמטרים.</p>
      ${codeBlock(D.genericCypher, 'התבנית הכללית')}
      <h2>התבנית של כל ישות</h2>
      <p>בכל דף ישות יש טבלת טופס, טופס לדוגמה שאפשר למלא, תבנית JSON, ופקודות ייעודיות כשצריך.</p>
      <ul class="cards">${D.entities.map(e => `<li><a href="#/e/${e.id}" data-jump="form"><span class="name">${esc(e.id)}</span><span class="he">${esc(e.he)}</span><span class="count">${e.fields.length} שדות${e.formRels ? ` · ${e.formRels.length} קשרים בטופס` : ''}</span></a></li>`).join('')}</ul>
      ${pager('/templates')}`;
  }

  function pageRules() {
    const G = D.gaps;
    return `
      <h1>כללי תקינות ופערים</h1>
      <p class="lead">${esc(G.lead)}</p>
      ${table('פערים שמשפיעים על ממשק העדכון', ['פער', 'מצב', 'מצב בגרף', 'השלכה על הממשק', 'תיקון מומלץ'], G.rows.map(r => `<tr><th scope="row">${esc(r.gap)}</th><td>${r.solved ? '<span class="badge solved">נפתר בממשק</span>' : '<span class="badge open">פתוח</span>'}</td><td>${esc(r.state)}</td><td>${esc(r.impact)}</td><td>${esc(r.fix)}</td></tr>`))}
      <h2>כללים שהממשק אוכף בזמן שמירה</h2>
      <ul>${G.rules.map(r => `<li><strong>${esc(r.name)}:</strong> ${esc(r.text)}</li>`).join('')}</ul>
      <h2>שאילתת בקרה לכלל R4</h2>
      <p>מציגה לכל מופע את המשימות הקריטיות מהתבנית שעדיין לא מקושרות אליו.</p>
      ${codeBlock(G.r4Query, 'שאילתת R4')}
      ${pager('/rules')}`;
  }

  function pageSearch(q) {
    const term = q.trim().toLowerCase();
    if (!term) return `<h1>חיפוש</h1><p>הקלד מילה בתיבת החיפוש למעלה.</p>`;
    const has = s => String(s ?? '').toLowerCase().includes(term);
    const results = [];
    D.entities.forEach(e => {
      if (has(e.id) || has(e.he) || has(e.desc)) results.push({ href: `/e/${e.id}`, title: `${e.id} – ${e.he}`, what: 'ישות' });
      e.fields.forEach(f => { if (has(f.name) || has(f.meaning) || has(f.form.label) || has(f.values)) results.push({ href: `/e/${e.id}?hl=${f.name}`, title: `${e.id}.${f.name}`, what: `שדה · ${f.meaning}` }); });
      e.instances.forEach(i => { if (has(i.id) || has(i.name)) results.push({ href: `/e/${e.id}`, jump: 'instances', title: i.id, what: `צומת · ${i.name}` }); });
    });
    D.relations.forEach(r => { if (has(r.type) || has(r.meaning)) results.push({ href: '/relations', title: r.type, what: `קשר · ${r.meaning}` }); });
    D.planned.entities.forEach(p => { if (has(p.label) || has(p.he) || has(p.fields)) results.push({ href: '/planned', title: p.label, what: `ישות מתוכננת · ${p.he}` }); });
    D.planned.fields.forEach(p => { if (has(p.field) || has(p.meaning)) results.push({ href: '/planned', title: `${p.label}.${p.field}`, what: 'שדה מתוכנן' }); });
    Object.entries(D.enums).forEach(([k, vals]) => vals.forEach(v => { if (has(v)) results.push({ href: '/enums', title: v, what: `ערך ברשימה ${k}` }); }));
    return `
      <h1>תוצאות חיפוש: ${esc(q)}</h1>
      <p role="status">${results.length ? `נמצאו ${results.length} תוצאות.` : 'לא נמצאו תוצאות. נסו מילה אחרת, למשל owner או משימה.'}</p>
      <ul class="search-results">${results.map(r => `<li><a href="#${r.href}"${r.jump ? ` data-jump="${r.jump}"` : ''}>${id(r.title)}</a> <span class="muted">– ${esc(r.what)}</span></li>`).join('')}</ul>`;
  }

  function pageNotFound() {
    return `<h1>הדף לא נמצא</h1><p>${link('/', 'חזרה לסקירה')}</p>`;
  }

  /* ---------------- טופס תצוגה מקדימה ---------------- */
  function controlHtml(name, spec, label, opts) {
    const fid = `f-${name}`;
    const reqMark = opts.required ? ' <span class="req-mark" aria-hidden="true">*</span>' : '';
    const tech = `<span class="tech">${id(name)}</span>`;
    const describedBy = `${fid}-hint ${fid}-err`;
    const hint = `<p class="hint" id="${fid}-hint">${opts.hint ? esc(opts.hint) : ''}</p><p class="err" id="${fid}-err" aria-live="polite"></p>`;
    const common = `id="${fid}" name="${name}" aria-describedby="${describedBy}" ${opts.required ? 'aria-required="true"' : ''}`;
    let input;
    switch (spec.control) {
      case 'textarea': input = `<textarea ${common}></textarea>`; break;
      case 'number': input = `<input type="number" ${common} ${spec.min !== undefined ? `min="${spec.min}"` : ''} step="any" dir="ltr">`; break;
      case 'date': input = `<input type="date" ${common}>`; break;
      case 'checkbox': return `<div class="field" data-field="${name}"><label><input type="checkbox" ${common}> ${esc(label)} ${tech}</label>${hint}</div>`;
      case 'select': {
        const vals = spec.enum ? D.enums[spec.enum] : (byId[spec.from]?.instances || []).map(i => i.id);
        input = `<select ${common}><option value="">— בחרו —</option>${vals.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('')}</select>`;
        break;
      }
      case 'multi': {
        const vals = (byId[spec.from]?.instances || []).map(i => i.id);
        input = `<select multiple ${common}>${vals.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('')}</select>`;
        break;
      }
      default: input = `<input type="text" ${common} ${spec.ltr || spec.pattern ? 'dir="ltr"' : ''} ${spec.max ? `maxlength="${spec.max}"` : ''}>`;
    }
    return `<div class="field" data-field="${name}"><label for="${fid}">${esc(label)}${reqMark} ${tech}</label>${input}${hint}</div>`;
  }

  function formDemo(e) {
    const fields = e.fields.filter(f => f.form.control !== 'system');
    const keyField = e.fields.find(f => f.req === 'מפתח');
    const ctrls = fields.map(f => controlHtml(f.name, f.form, f.form.label, { required: f.form.create, hint: f.form.hint }));
    const relCtrls = (e.formRels || []).map(r => controlHtml(r.name, r, r.label, { required: r.create, hint: r.rel }));
    return `
      <form class="form-demo" id="demo-form" data-entity="${e.id}" novalidate>
        <fieldset>
          <legend>טופס ${esc(e.he)}</legend>
          <div class="mode" role="radiogroup" aria-label="סוג הפעולה">
            <label><input type="radio" name="mode" value="create" checked> יצירת צומת חדש</label>
            <label><input type="radio" name="mode" value="update"> עדכון צומת קיים</label>
          </div>
          <div class="field" data-update-only hidden>
            <label for="f-target">הצומת לעדכון</label>
            <select id="f-target">${e.instances.map(i => `<option value="${esc(i.id)}">${esc(i.id)} – ${esc(i.name.slice(0, 60))}</option>`).join('')}</select>
          </div>
          ${ctrls.join('')}
          ${relCtrls.length ? `<h3>קשרים</h3>${relCtrls.join('')}` : ''}
          <button type="button" class="btn" data-check>בדיקת הטופס</button>
          <button type="button" class="btn secondary" data-reset>ניקוי הטופס</button>
        </fieldset>
        <div class="output">
          <h3>הבקשה שהממשק ישלח</h3>
          <p id="demo-endpoint" class="ltr"></p>
          <ul class="rule-msgs" id="demo-rules" aria-live="polite"></ul>
          <div class="code-block">
            <button type="button" class="btn secondary copy" data-copy aria-label="העתקת גוף הבקשה">העתק</button>
            <pre aria-live="polite" aria-label="גוף הבקשה ב-JSON"><code id="demo-json"></code></pre>
          </div>
          <p class="hint muted">${keyField ? `מפתח הצומת: ${id(keyField.name)}.` : ''} בעדכון נשלחים רק שדות ששיניתם. שדה רשות שמרוקן נשלח כ-null, וכך נמחק מהצומת.</p>
        </div>
      </form>`;
  }

  function wireForm() {
    const form = document.getElementById('demo-form');
    if (!form) return;
    const e = byId[form.dataset.entity];
    const fields = e.fields.filter(f => f.form.control !== 'system');
    const rels = e.formRels || [];
    const keyName = e.fields.find(f => f.req === 'מפתח').name;
    const dirty = new Set();
    let checkAll = false;

    const el = n => form.querySelector(`#f-${CSS.escape(n)}`);
    const valueOf = (n, spec) => {
      const c = el(n);
      if (!c) return undefined;
      if (spec.control === 'checkbox') return c.checked;
      if (spec.control === 'multi') return [...c.selectedOptions].map(o => o.value);
      if (spec.control === 'number') return c.value === '' ? null : Number(c.value);
      if (spec.control === 'date') return c.value ? `${c.value}T00:00:00Z` : '';
      return c.value.trim();
    };
    const mode = () => form.querySelector('input[name="mode"]:checked').value;
    const setErr = (n, msg) => {
      const box = form.querySelector(`.field[data-field="${CSS.escape(n)}"]`);
      if (!box) return;
      box.classList.toggle('invalid', !!msg);
      box.querySelector('.err').textContent = msg || '';
      const c = el(n); if (c) c.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };

    function applyMode() {
      const upd = mode() === 'update';
      form.querySelector('[data-update-only]').hidden = !upd;
      fields.forEach(f => {
        const c = el(f.name);
        c.disabled = upd && !f.form.edit;
        if (upd && !f.form.edit) c.value = form.querySelector('#f-target').value;
      });
      rels.forEach(r => { const c = el(r.name); c.disabled = upd; });
      if (!upd && el(keyName).value === form.querySelector('#f-target').value) el(keyName).value = '';
      dirty.clear();
      checkAll = false;
      render();
    }

    function render() {
      const upd = mode() === 'update';
      const body = {};
      const msgs = [];
      let errors = 0;
      fields.forEach(f => {
        const spec = f.form; const n = f.name;
        setErr(n, '');
        if (upd && !spec.edit) return;
        if (upd && !dirty.has(n)) return;
        let v = valueOf(n, spec);
        const empty = v === '' || v === null || (Array.isArray(v) && !v.length);
        if (spec.emptyAs && empty) { v = spec.emptyAs; if (dirty.has(n) || checkAll) msgs.push(`${n} ריק – יישמר כ-${spec.emptyAs} (כלל R1). כדאי לפתוח ממצא MISSING_SINGLE_OWNER.`); }
        else if (empty) {
          if (spec.create && spec.control !== 'checkbox' && (dirty.has(n) || checkAll)) { setErr(n, 'שדה חובה'); errors++; }
          v = upd ? null : v;
        } else {
          if (spec.pattern && typeof v === 'string' && !new RegExp(spec.pattern).test(v)) { setErr(n, `לא תואם לתבנית ${spec.pattern}`); errors++; }
          if (spec.max && typeof v === 'string' && v.length > spec.max) { setErr(n, `עד ${spec.max} תווים`); errors++; }
          if (spec.min !== undefined && typeof v === 'number' && v < spec.min) { setErr(n, `ערך מינימלי ${spec.min}`); errors++; }
        }
        body[n] = v;
      });
      if (!upd) rels.forEach(r => {
        const v = valueOf(r.name, r);
        setErr(r.name, '');
        if (r.create && (dirty.has(r.name) || checkAll) && (v === '' || (Array.isArray(v) && !v.length))) { setErr(r.name, 'שדה חובה'); errors++; }
        body[r.name] = v;
      });

      // כללים ייעודיים
      if (e.id === 'PerformanceCriterion') {
        const tv = valueOf('target_value', { control: 'number' });
        const ts = valueOf('threshold_status', { control: 'select' });
        if (tv === null && ts && ts !== 'THRESHOLD_MISSING' && (!upd || dirty.has('target_value') || dirty.has('threshold_status'))) {
          msgs.push('אין סף, ולכן threshold_status צריך להיות THRESHOLD_MISSING (כלל R5).');
        }
        if (upd && dirty.has('target_value') && tv === null && !dirty.has('threshold_status')) {
          body.threshold_status = 'THRESHOLD_MISSING';
          msgs.push('הסף נמחק: הממשק יוסיף threshold_status = THRESHOLD_MISSING (כלל R5).');
        }
        if (tv !== null && !valueOf('unit', { control: 'select' })) msgs.push('יש סף בלי יחידת מדידה. מומלץ לבחור unit.');
      }
      if (e.id === 'MissionCondition') {
        const b = valueOf('baseline_value', { control: 'textarea' }), s = valueOf('stress_value', { control: 'textarea' });
        if (s && b && s === b) { setErr('stress_value', 'תנאי הלחץ חייב להיות שונה מתנאי הבסיס (כלל R6)'); errors++; }
      }
      if (e.id === 'Mission' && !upd) msgs.push('אחרי השמירה, הממשק יציג את משימות החובה מהתבנית שעדיין לא מקושרות למופע (כלל R4).');
      if (upd && rels.length) msgs.push('שינוי קשרים לא נתמך עדיין ב-PATCH של UPDATE_TKS_07.py. בעדכון מוצגים רק שדות הצומת.');

      const target = form.querySelector('#f-target').value;
      document.getElementById('demo-endpoint').textContent = upd
        ? `PATCH /nodes/${target}   (קיים ב-UPDATE_TKS_07.py)`
        : `POST /nodes/${e.id}   (מתוכנן – עדיין לא קיים בממשק)`;
      document.getElementById('demo-rules').innerHTML = msgs.map(m => `<li>${esc(m)}</li>`).join('') + (errors ? `<li>יש ${errors} שגיאות בטופס. הממשק היה מחזיר 422.</li>` : '');
      document.getElementById('demo-json').textContent = upd && !Object.keys(body).length
        ? '// שנו שדה כדי לראות את גוף הבקשה'
        : JSON.stringify(body, null, 2);
    }

    form.addEventListener('input', ev => {
      if (ev.target.name === 'mode') return;
      if (ev.target.id === 'f-target') { applyMode(); return; }
      if (ev.target.name) dirty.add(ev.target.name);
      render();
    });
    form.addEventListener('change', ev => {
      if (ev.target.name === 'mode') applyMode();
      else if (ev.target.id === 'f-target') applyMode();
      else { if (ev.target.name) dirty.add(ev.target.name); render(); }
    });
    form.querySelector('[data-check]').addEventListener('click', () => {
      checkAll = true; render();
      const bad = form.querySelector('.field.invalid input, .field.invalid select, .field.invalid textarea');
      if (bad) bad.focus();
    });
    form.querySelector('[data-reset]').addEventListener('click', () => {
      form.querySelectorAll('input:not([type=radio]), textarea').forEach(c => { if (c.type === 'checkbox') c.checked = false; else c.value = ''; });
      form.querySelectorAll('select:not(#f-target)').forEach(s => { [...s.options].forEach(o => { o.selected = false; }); s.selectedIndex = s.multiple ? -1 : 0; });
      applyMode();
    });
    applyMode();
  }

  /* ---------------- ניתוב ---------------- */
  function parse() {
    const raw = decodeURIComponent(location.hash.slice(1) || '/');
    const [path, query] = raw.split('?');
    const params = new URLSearchParams(query || '');
    return { path, params };
  }

  let first = true;
  function route() {
    const { path, params } = parse();
    let html, navRoute = path, title;
    if (path === '/' || path === '') { html = pageHome(); navRoute = '/'; title = 'סקירה'; }
    else if (path.startsWith('/e/')) { const n = path.slice(3); html = pageEntity(n, params.get('hl')); title = byId[n] ? `${byId[n].he} (${n})` : 'לא נמצא'; }
    else if (path === '/relations') { html = pageRelations(); title = 'קשרים'; }
    else if (path === '/planned') { html = pagePlanned(); title = 'ישויות ושדות מתוכננים'; }
    else if (path === '/enums') { html = pageEnums(params.get('row')); title = 'מילוני ערכים'; }
    else if (path === '/templates') { html = pageTemplates(); title = 'תבניות יצירה ועדכון'; }
    else if (path === '/rules') { html = pageRules(); title = 'כללי תקינות ופערים'; }
    else if (path.startsWith('/search/')) { const q = path.slice(8); html = pageSearch(q); title = `חיפוש: ${q}`; document.getElementById('search-input').value = q; }
    else { html = pageNotFound(); title = 'לא נמצא'; }

    main.innerHTML = html;
    document.title = `${title} · ${D.title}`;
    markNav(navRoute);
    wireForm();
    nav.classList.remove('open');
    document.querySelector('.nav-toggle').setAttribute('aria-expanded', 'false');

    const jump = sessionStorage.getItem('jump');
    sessionStorage.removeItem('jump');
    const hl = document.getElementById('hl');
    const target = jump ? document.getElementById(jump) : hl;
    if (target) { target.scrollIntoView(); }
    else window.scrollTo(0, 0);
    if (!first) (target && target.tagName === 'H2' ? (target.setAttribute('tabindex', '-1'), target) : main.querySelector('h1'))?.focus?.({ preventScroll: !!target });
    if (!first && !target) { const h1 = main.querySelector('h1'); h1.setAttribute('tabindex', '-1'); h1.focus(); }
    first = false;
  }

  /* קישורי "בדף זה": גלילה לכותרת בלי לשבור את הניתוב */
  document.addEventListener('click', ev => {
    const a = ev.target.closest('a[data-jump]');
    if (!a) return;
    const targetHash = a.getAttribute('href');
    if (targetHash === location.hash) {
      ev.preventDefault();
      const t = document.getElementById(a.dataset.jump);
      if (t) { t.setAttribute('tabindex', '-1'); t.scrollIntoView(); t.focus({ preventScroll: true }); }
    } else {
      sessionStorage.setItem('jump', a.dataset.jump);
    }
  });

  /* כפתורי העתקה */
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-copy]');
    if (!b) return;
    const text = b.parentElement.querySelector('pre').innerText;
    const done = () => { const old = b.textContent; b.textContent = 'הועתק'; setTimeout(() => { b.textContent = old; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => {});
    else { const r = document.createRange(); r.selectNodeContents(b.parentElement.querySelector('pre')); getSelection().removeAllRanges(); getSelection().addRange(r); }
  });

  document.getElementById('search-form').addEventListener('submit', ev => {
    ev.preventDefault();
    const q = document.getElementById('search-input').value.trim();
    location.hash = `#/search/${encodeURIComponent(q)}`;
  });

  const toggle = document.querySelector('.nav-toggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    if (open) nav.querySelector('a')?.focus();
  });
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); }
  });

  buildNav();
  window.addEventListener('hashchange', route);
  route();
})();
