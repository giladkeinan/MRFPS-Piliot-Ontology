/* נתוני האונטולוגיה – גרף פינוי היישובים, MRFPS שכבה 1.
   מקור: "אונטולוגיית גרף פינוי היישובים – MRFPS שכבה 1.docx" (11.12.2026),
   ורשימת הצמתים מהסקריפט gemini-code-1795634267899-fixed.cypher.
   כדי לעדכן את האתר – משנים כאן בלבד. */

window.ONTO = {
  title: `אונטולוגיית גרף פינוי היישובים – MRFPS שכבה 1`,
  asOf: `11.12.2026`,
  graph: { instance: `MRFPS Near Border Evacuation`, id: `fde0881d`, nodes: 38, labels: 9, rels: 72, relTypes: 10 },

  sources: [
    { name: `מבנה בפועל`, text: `סקריפט ה-Cypher המתוקן (gemini-code-1795634267899-fixed.cypher). ממנו נלקחו התוויות, השדות, הקשרים והערכים.` },
    { name: `מבנה מתוכנן`, text: `המסמך "הגדרת תבניות משימה". ממנו נלקחו הישויות והשדות שעוד לא נבנו בגרף.` },
    { name: `תוכן הפיילוט`, text: `תיקיית פיילוט פינוי יישובים: תוכניות "מלון אורחים", "מרחק בטוח" ו"משב רוח", דוח מבקר המדינה (פברואר 2026), ומסמכי שכבות 1–7.` }
  ],

  /* ----------------------------------------------------------------------- */
  entities: [
    {
      id: `MissionTemplate`, he: `תבנית משימה`, key: `template_id`, count: 1,
      desc: `תבנית-אב בספריית התבניות. מופעי משימה נגזרים ממנה, ושער האיכות משווה אותם אליה.`,
      fields: [
        { name: `template_id`, type: `String`, req: `מפתח`, values: `TPL-MIS-<תחום>-<nnn>`, example: `TPL-MIS-EVAC-001`, meaning: `מזהה קבוע של התבנית`,
          form: { label: `מזהה תבנית`, control: `text`, create: true, edit: false, pattern: `^TPL-MIS-[A-Z]+-\\d{3}$` } },
        { name: `name_he`, type: `String`, req: `כן`, values: `טקסט חופשי`, example: `תבנית משימה: פינוי אוכלוסייה וקליטתה בחירום`, meaning: `שם בעברית`,
          form: { label: `שם בעברית`, control: `text`, create: true, edit: true, max: 200 } },
        { name: `name_en`, type: `String`, req: `כן`, values: `טקסט חופשי`, example: `Population Evacuation & Reception Template`, meaning: `שם באנגלית`,
          form: { label: `שם באנגלית`, control: `text`, create: true, edit: true, max: 200, ltr: true } },
        { name: `domain`, type: `String (enum)`, req: `כן`, values: `EMERGENCY_CIVIL_DEFENSE`, example: `EMERGENCY_CIVIL_DEFENSE`, meaning: `תחום, לאיתור תבניות דומות (רכיב 10)`,
          form: { label: `תחום`, control: `select`, enum: `domain`, create: true, edit: true } },
        { name: `version`, type: `String`, req: `כן`, values: `major.minor`, example: `1.0`, meaning: `גרסת התבנית`,
          form: { label: `גרסה`, control: `text`, create: true, edit: true, pattern: `^\\d+\\.\\d+$` } },
        { name: `mandatory_task_codes`, type: `List<String>`, req: `כן`, values: `רשימת מזהי TSK`, example: `TSK-01 … TSK-12`, meaning: `משימות החובה שכל מופע חייב לכסות`,
          form: { label: `משימות חובה`, control: `multi`, from: `CriticalTask`, create: true, edit: true } }
      ],
      instances: [ { id: `TPL-MIS-EVAC-001`, name: `תבנית משימה: פינוי אוכלוסייה וקליטתה בחירום` } ],
      json: `{"template_id": "TPL-MIS-EVAC-002", "name_he": "", "name_en": "", "domain": "EMERGENCY_CIVIL_DEFENSE", "version": "1.0", "mandatory_task_codes": ["TSK-01"]}`
    },
    {
      id: `OrganizationalPurpose`, he: `תכלית ארגונית`, key: `node_id`, count: 1,
      desc: `העוגן של שכבה 1. כל משימה מממשת תכלית.`,
      fields: [
        { name: `node_id`, type: `String`, req: `מפתח`, values: `PUR-<nnn>`, example: `PUR-001`, meaning: `מזהה התכלית`,
          form: { label: `מזהה תכלית`, control: `text`, create: true, edit: false, pattern: `^PUR-\\d{3}$` } },
        { name: `description`, type: `String`, req: `כן`, values: `משפט אחד`, example: `הגנה על חיי אזרחים באזור מאוים ושמירה על רציפות חייהם וקהילתם עד חזרתם הביתה`, meaning: `ניסוח התכלית`,
          form: { label: `ניסוח התכלית`, control: `textarea`, create: true, edit: true, max: 500 } }
      ],
      instances: [ { id: `PUR-001`, name: `הגנה על חיי אזרחים באזור מאוים ושמירה על רציפות חייהם וקהילתם עד חזרתם הביתה` } ],
      json: `{"node_id": "PUR-002", "description": ""}`
    },
    {
      id: `Mission`, he: `מופע משימה (כרטיס משימה)`, key: `node_id`, count: 4, center: true,
      desc: `תוכנית או משימה קונקרטית, לאומית או מקומית. זה הצומת העשיר ביותר בגרף.`,
      fields: [
        { name: `node_id`, type: `String`, req: `מפתח`, values: `MIS-EVAC-NAT-<nn> / MIS-EVAC-LOC-<nn>`, example: `MIS-EVAC-NAT-02`, meaning: `מזהה המופע; NAT = לאומי, LOC = מקומי`,
          form: { label: `מזהה משימה`, control: `text`, create: true, edit: false, pattern: `^MIS-EVAC-(NAT|LOC)-\\d{2}$` } },
        { name: `name_he`, type: `String`, req: `כן`, values: `טקסט חופשי`, example: `פינוי מבצעי מהיר של יישובים צמודי-גדר תחת אש ("מרחק בטוח צפון")`, meaning: `שם בעברית`,
          form: { label: `שם בעברית`, control: `text`, create: true, edit: true, max: 200 } },
        { name: `name_en`, type: `String`, req: `כן`, values: `טקסט חופשי`, example: `Merchak Batuach North - Tactical Border Evacuation`, meaning: `שם באנגלית`,
          form: { label: `שם באנגלית`, control: `text`, create: true, edit: true, max: 200, ltr: true } },
        { name: `normative_source`, type: `String`, req: `כן`, values: `מסמך + תאריך`, example: `החלטת ממשלה 4877 (06.07.2012)`, meaning: `המקור המחייב של המשימה`,
          form: { label: `מקור מחייב`, control: `text`, create: true, edit: true } },
        { name: `owner`, type: `String`, req: `כן (R1)`, values: `גורם יחיד, או UNASSIGNED`, example: `פיקוד הצפון / פיקוד העורף (מחוז צפון)`, meaning: `בעל המשימה. UNASSIGNED מחולל ממצא MISSING_SINGLE_OWNER`,
          form: { label: `בעל המשימה`, control: `text`, create: true, edit: true, emptyAs: `UNASSIGNED`, hint: `ריק נשמר כ-UNASSIGNED (כלל R1)` } },
        { name: `owner_notes`, type: `String`, req: `לא`, values: `טקסט חופשי`, example: `אחריות לשלב היציאה בלבד…`, meaning: `הסבר על חלוקת האחריות`,
          form: { label: `הערות לאחריות`, control: `textarea`, create: false, edit: true } },
        { name: `criticality`, type: `String (enum)`, req: `כן`, values: `CRITICAL / HIGH / MEDIUM / LOW`, example: `CRITICAL`, meaning: `חומרת ההשלכות של כישלון`,
          form: { label: `קריטיות`, control: `select`, enum: `criticality`, create: true, edit: true } },
        { name: `geographic_scope`, type: `String`, req: `כן`, values: `טקסט חופשי`, example: `0-2 ק"מ מגבול לבנון (28 יישובים סמוכי-גדר…)`, meaning: `גבולות הגזרה`,
          form: { label: `גזרה`, control: `textarea`, create: true, edit: true } },
        { name: `population_capacity`, type: `Integer`, req: `לא`, values: `מספר אנשים ≥ 0`, example: `35000`, meaning: `קיבולת האוכלוסייה המתוכננת`,
          form: { label: `קיבולת (אנשים)`, control: `number`, min: 0, create: false, edit: true } },
        { name: `planned_duration_days`, type: `Integer`, req: `לא`, values: `ימים ≥ 1`, example: `14`, meaning: `משך מתוכנן`,
          form: { label: `משך מתוכנן (ימים)`, control: `number`, min: 1, create: false, edit: true } },
        { name: `status`, type: `String (enum)`, req: `כן`, values: `ראו מילוני ערכים`, example: `MILITARY_APPROVED_INTERMINISTERIAL_DRAFT`, meaning: `מצב התוכנית במחזור החיים`,
          form: { label: `מצב`, control: `select`, enum: `missionStatus`, create: true, edit: true } },
        { name: `quality_gate_status`, type: `String (enum)`, req: `כן`, values: `ראו מילוני ערכים`, example: `READY_WITH_WARNINGS`, meaning: `תוצאת שער האיכות`,
          form: { label: `שער איכות`, control: `select`, enum: `gateStatus`, create: true, edit: true } },
        { name: `version`, type: `String`, req: `כן`, values: `major.minor`, example: `1.0`, meaning: `גרסת המופע`,
          form: { label: `גרסה`, control: `text`, create: true, edit: true, pattern: `^\\d+\\.\\d+$` } },
        { name: `valid_from`, type: `DateTime`, req: `כן`, values: `ISO 8601`, example: `2021-08-01T00:00:00Z`, meaning: `תחילת תוקף`,
          form: { label: `בתוקף מ-`, control: `date`, create: true, edit: true } }
      ],
      formRels: [
        { name: `template_id`, label: `נגזר מתבנית`, rel: `→ MissionTemplate · INSTANTIATED_FROM {version}`, control: `select`, from: `MissionTemplate`, create: true },
        { name: `purpose_id`, label: `מממש תכלית`, rel: `← OrganizationalPurpose · IS_REALIZED_BY`, control: `select`, from: `OrganizationalPurpose`, create: true },
        { name: `parent_missions`, label: `משימת-על`, rel: `→ Mission · SUB_MISSION_OF, רק למופע LOC`, control: `multi`, from: `Mission`, create: false },
        { name: `objectives`, label: `יעדים`, rel: `→ MissionObjective · HAS_OBJECTIVE, לפחות יעד אחד`, control: `multi`, from: `MissionObjective`, create: true }
      ],
      instances: [
        { id: `MIS-EVAC-NAT-01`, name: `קליטה וטיפול באוכלוסייה מפונה בשעת חירום ("מלון אורחים")` },
        { id: `MIS-EVAC-NAT-02`, name: `פינוי מבצעי מהיר של יישובים צמודי-גדר תחת אש ("מרחק בטוח צפון")` },
        { id: `MIS-EVAC-NAT-03`, name: `תוכנית ריענון והפוגה לאוכלוסייה בעוטף עזה ("משב רוח")` },
        { id: `MIS-EVAC-LOC-01`, name: `פינוי תושבי הרשות/היישוב, מרשם אוכלוסין ורציפות קהילתית (ק"ש / מטה אשר / חניתה)` }
      ],
      json: `{"node_id": "MIS-EVAC-LOC-02", "name_he": "", "name_en": "", "normative_source": "", "owner": "UNASSIGNED", "owner_notes": "", "criticality": "CRITICAL", "geographic_scope": "", "population_capacity": null, "planned_duration_days": null, "status": "DRAFT", "quality_gate_status": "REQUIRES_CLARIFICATION", "version": "1.0", "valid_from": "2026-12-11T00:00:00Z", "template_id": "TPL-MIS-EVAC-001", "purpose_id": "PUR-001", "parent_missions": ["MIS-EVAC-NAT-02"], "objectives": ["OBJ-01", "OBJ-02"]}`,
      cypher: `CREATE (m:Mission {node_id: $node_id})
SET m += $props, m.valid_from = datetime($valid_from), m.created_at = datetime(), m.updated_at = datetime()
WITH m
MATCH (tpl:MissionTemplate {template_id: $template_id}), (pur:OrganizationalPurpose {node_id: $purpose_id})
MERGE (m)-[:INSTANTIATED_FROM {version: tpl.version}]->(tpl)
MERGE (pur)-[:IS_REALIZED_BY]->(m)
WITH m
UNWIND $objectives AS oid
MATCH (o:MissionObjective {node_id: oid})
MERGE (m)-[:HAS_OBJECTIVE]->(o)
WITH DISTINCT m
UNWIND $parent_missions AS pid
MATCH (p:Mission {node_id: pid})
MERGE (m)-[:SUB_MISSION_OF {relation_type: 'LOCAL_EXECUTION_LAYER'}]->(p)
RETURN m`,
      cypherNote: `כש-parent_missions ריק, השורה UNWIND האחרונה לא מחזירה את הצומת. לכן מריצים את קישור משימת-העל כפקודה נפרדת, באותה טרנזקציה.`
    },
    {
      id: `MissionObjective`, he: `יעד משימה`, key: `node_id`, count: 6,
      desc: `תוצאה שהמשימה צריכה להשיג. כרגע יש 6 יעדים משותפים לכל המופעים.`,
      fields: [
        { name: `node_id`, type: `String`, req: `מפתח`, values: `OBJ-<nn>`, example: `OBJ-03`, meaning: `מזהה היעד`,
          form: { label: `מזהה יעד`, control: `text`, create: true, edit: false, pattern: `^OBJ-\\d{2}$`, hint: `מוצע: המספר הבא` } },
        { name: `name`, type: `String`, req: `כן`, values: `משפט קצר`, example: `רציפות חיים ושירותים חיוניים במתקני הקליטה`, meaning: `ניסוח היעד`,
          form: { label: `ניסוח היעד`, control: `text`, create: true, edit: true, max: 200 } }
      ],
      formRels: [
        { name: `missions`, label: `משימות שמכילות את היעד`, rel: `← Mission · HAS_OBJECTIVE`, control: `multi`, from: `Mission`, create: false }
      ],
      instances: [
        { id: `OBJ-01`, name: `יציאה בטוחה ומהירה מאזור הסכנה` },
        { id: `OBJ-02`, name: `קליטה ראויה, שיבוץ ורישום מפונים` },
        { id: `OBJ-03`, name: `רציפות חיים ושירותים חיוניים במתקני הקליטה` },
        { id: `OBJ-04`, name: `שמירה על לכידות הקהילה ותפקוד הרשות המפונה` },
        { id: `OBJ-05`, name: `הסדרה חוקית, סמכותית ותקציבית` },
        { id: `OBJ-06`, name: `ניהול פינוי ממושך וחזרה בטוחה הביתה` }
      ],
      json: `{"node_id": "OBJ-07", "name": "", "missions": ["MIS-EVAC-NAT-01"]}`
    },
    {
      id: `CriticalTask`, he: `משימה קריטית`, key: `node_id`, count: 12,
      desc: `מטלה שהצלחת המשימה תלויה בה. כל משימה קריטית שייכת ליעד אחד בדיוק.`,
      fields: [
        { name: `node_id`, type: `String`, req: `מפתח`, values: `TSK-<nn>`, example: `TSK-07`, meaning: `מזהה המשימה`,
          form: { label: `מזהה משימה קריטית`, control: `text`, create: true, edit: false, pattern: `^TSK-\\d{2}$`, hint: `מוצע: המספר הבא` } },
        { name: `name`, type: `String`, req: `כן`, values: `משפט קצר`, example: `אספקת שירותים בסיסיים (לינה, מזון, תרופות)`, meaning: `ניסוח המשימה`,
          form: { label: `ניסוח המשימה`, control: `text`, create: true, edit: true, max: 200 } },
        { name: `criticality`, type: `String (enum)`, req: `כן`, values: `CRITICAL / HIGH / MEDIUM / LOW`, example: `HIGH`, meaning: `חשיבות המשימה`,
          form: { label: `קריטיות`, control: `select`, enum: `criticality`, create: true, edit: true } }
      ],
      formRels: [
        { name: `objective_id`, label: `שייך ליעד`, rel: `→ MissionObjective · BELONGS_TO_OBJECTIVE, בדיוק יעד אחד`, control: `select`, from: `MissionObjective`, create: true },
        { name: `missions`, label: `מופעים שמכסים`, rel: `← Mission · HAS_CRITICAL_TASK, רק מופעים שהיעד מוגדר בהם`, control: `multi`, from: `Mission`, create: false }
      ],
      instances: [
        { id: `TSK-01`, name: `קבלת החלטת פינוי והפעלה`, extra: `OBJ-01 · CRITICAL` },
        { id: `TSK-02`, name: `התרעה, שינוע והסעות בצירים מאובטחים`, extra: `OBJ-01 · CRITICAL` },
        { id: `TSK-03`, name: `תיאום רשות–צבא בזמן אמת (צח"י וחטמ"ר)`, extra: `OBJ-01 · CRITICAL` },
        { id: `TSK-04`, name: `הכנת מתקני קליטה לאומיים (בתי ספר מול מלונות)`, extra: `OBJ-02 · HIGH` },
        { id: `TSK-05`, name: `היערכות קליטה רשותית (יעד 4% לרשות קולטת)`, extra: `OBJ-02 · HIGH` },
        { id: `TSK-06`, name: `רישום מפונים ותמונת אוכלוסייה (כולל מתפנים עצמאיים)`, extra: `OBJ-02 · HIGH` },
        { id: `TSK-07`, name: `אספקת שירותים בסיסיים (לינה, מזון, תרופות)`, extra: `OBJ-03 · HIGH` },
        { id: `TSK-08`, name: `רציפות חינוך, בריאות ורווחה בפיזור גיאוגרפי`, extra: `OBJ-03 · HIGH` },
        { id: `TSK-09`, name: `פינוי וקליטה קהילתיים ושמירת לכידות היישוב`, extra: `OBJ-04 · HIGH` },
        { id: `TSK-10`, name: `הסדרה חוקית ותקציבית מראש (הסכמי מסגרת ושיפוי)`, extra: `OBJ-05 · HIGH` },
        { id: `TSK-11`, name: `ניהול פינוי ממושך וקריטריונים לחזרה בטוחה הביתה`, extra: `OBJ-06 · HIGH` },
        { id: `TSK-12`, name: `איתור ופינוי אוכלוסיות מיוחדות וסיעודיות`, extra: `OBJ-01 · CRITICAL` }
      ],
      json: `{"node_id": "TSK-13", "name": "", "criticality": "HIGH", "objective_id": "OBJ-03", "missions": ["MIS-EVAC-NAT-01"]}`,
      cypher: `// החלפת יעד של משימה קריטית (עדכון)
MATCH (t:CriticalTask {node_id: $node_id}), (o:MissionObjective {node_id: $objective_id})
OPTIONAL MATCH (t)-[old:BELONGS_TO_OBJECTIVE]->()
DELETE old
MERGE (t)-[:BELONGS_TO_OBJECTIVE]->(o)
SET t.updated_at = datetime()
RETURN t`
    },
    {
      id: `MissionCondition`, he: `תנאי הפעלה`, key: `node_id`, count: 2,
      desc: `תנאי ביצוע, בגרסת בסיס ובגרסת לחץ. כך המוכנות נבדקת גם בתנאים חריגים, לא רק בשגרה.`,
      fields: [
        { name: `node_id`, type: `String`, req: `מפתח`, values: `CON-<נושא>`, example: `CON-GEO-2KM`, meaning: `מזהה התנאי`,
          form: { label: `מזהה תנאי`, control: `text`, create: true, edit: false, pattern: `^CON-[A-Z0-9-]+$` } },
        { name: `category`, type: `String (enum)`, req: `כן`, values: `ראו מילוני ערכים`, example: `GEOGRAPHIC_RANGE`, meaning: `סוג התנאי`,
          form: { label: `סוג תנאי`, control: `select`, enum: `conditionCategory`, create: true, edit: true } },
        { name: `baseline_value`, type: `String`, req: `כן`, values: `טקסט חופשי`, example: `0-2 ק"מ מגבול לבנון (28 יישובים)`, meaning: `התנאי שלפיו תוכננה המשימה`,
          form: { label: `תנאי בסיס`, control: `textarea`, create: true, edit: true } },
        { name: `stress_value`, type: `String`, req: `כן (R6)`, values: `טקסט חופשי`, example: `הרחבה ל-0-5 ק"מ וערים (קריית שמונה ושלומי)`, meaning: `התנאי החריג שהמשימה חייבת לעמוד בו`,
          form: { label: `תנאי לחץ`, control: `textarea`, create: true, edit: true, hint: `חובה (כלל R6), ושונה מתנאי הבסיס` } }
      ],
      formRels: [
        { name: `missions`, label: `מופעים`, rel: `← Mission · OPERATES_UNDER`, control: `multi`, from: `Mission`, create: false }
      ],
      instances: [
        { id: `CON-DURATION-14D`, name: `בסיס: עד 14 יום (תרחיש לחימה קצר) · לחץ: פינוי ממושך של חודשים עד שנה וחצי`, extra: `DURATION` },
        { id: `CON-GEO-2KM`, name: `בסיס: 0-2 ק"מ מגבול לבנון (28 יישובים) · לחץ: הרחבה ל-0-5 ק"מ וערים (קריית שמונה ושלומי)`, extra: `GEOGRAPHIC_RANGE` }
      ],
      json: `{"node_id": "CON-WARNING", "category": "WARNING_AND_FIRE", "baseline_value": "", "stress_value": "", "missions": ["MIS-EVAC-NAT-02"]}`
    },
    {
      id: `MissionConstraint`, he: `אילוץ`, key: `node_id`, count: 2,
      desc: `גבול משפטי, תפעולי או משאבי שהמשימה פועלת בתוכו.`,
      fields: [
        { name: `node_id`, type: `String`, req: `מפתח`, values: `CTR-<נושא>`, example: `CTR-PRIVACY-DATA`, meaning: `מזהה האילוץ`,
          form: { label: `מזהה אילוץ`, control: `text`, create: true, edit: false, pattern: `^CTR-[A-Z0-9-]+$` } },
        { name: `description`, type: `String`, req: `כן`, values: `משפט אחד`, example: `מגבלות הגנת פרטיות המונעות העברת נתוני אוכלוסיות מיוחדות…`, meaning: `ניסוח האילוץ`,
          form: { label: `ניסוח האילוץ`, control: `textarea`, create: true, edit: true, max: 500 } }
      ],
      formRels: [
        { name: `missions`, label: `מופעים`, rel: `← Mission · CONSTRAINED_BY`, control: `multi`, from: `Mission`, create: false }
      ],
      instances: [
        { id: `CTR-AUTH-SPLIT`, name: `היעדר סמכות מחייבת לרח"ל כלפי משרדי ממשלה ומחלוקת מול משרד הפנים והאוצר` },
        { id: `CTR-PRIVACY-DATA`, name: `מגבלות הגנת פרטיות המונעות העברת נתוני אוכלוסיות מיוחדות בין קופות חולים, רווחה ורשות` }
      ],
      json: `{"node_id": "CTR-BUDGET", "description": "", "missions": ["MIS-EVAC-NAT-01"]}`
    },
    {
      id: `PerformanceCriterion`, he: `קריטריון ביצוע`, key: `node_id`, count: 2,
      desc: `סף הצלחה מדיד. כשאין סף, הצומת לא כולל את target_value, ו-threshold_status מקבל THRESHOLD_MISSING. המערכת לא ממציאה ספים.`,
      fields: [
        { name: `node_id`, type: `String`, req: `מפתח`, values: `PCR-<נושא>`, example: `PCR-NAT-CAPACITY`, meaning: `מזהה הקריטריון`,
          form: { label: `מזהה קריטריון`, control: `text`, create: true, edit: false, pattern: `^PCR-[A-Z0-9-]+$` } },
        { name: `name`, type: `String`, req: `כן`, values: `משפט קצר`, example: `קיבולת קליטה ארצית מוצהרת`, meaning: `מה נמדד`,
          form: { label: `מה נמדד`, control: `text`, create: true, edit: true } },
        { name: `target_value`, type: `Number`, req: `לא`, values: `מספר`, example: `300000`, meaning: `הסף. ריק כשהסף חסר`,
          form: { label: `סף`, control: `number`, create: false, edit: true, hint: `ריק = THRESHOLD_MISSING (כלל R5)` } },
        { name: `unit`, type: `String`, req: `אם יש סף`, values: `persons / minutes / hours / days / %`, example: `persons`, meaning: `יחידת המדידה`,
          form: { label: `יחידה`, control: `select`, enum: `unit`, create: false, edit: true } },
        { name: `is_measurable`, type: `Boolean`, req: `כן`, values: `true / false`, example: `true`, meaning: `האם אפשר למדוד`,
          form: { label: `מדיד`, control: `checkbox`, create: true, edit: true } },
        { name: `is_verifiable`, type: `Boolean`, req: `כן`, values: `true / false`, example: `false`, meaning: `האם אפשר לאמת מול ראיה`,
          form: { label: `ניתן לאימות`, control: `checkbox`, create: true, edit: true } },
        { name: `threshold_status`, type: `String (enum)`, req: `כן`, values: `ראו מילוני ערכים`, example: `DECLARED_UNVERIFIED`, meaning: `מעמד הסף`,
          form: { label: `מעמד הסף`, control: `select`, enum: `thresholdStatus`, create: true, edit: true } }
      ],
      formRels: [
        { name: `missions`, label: `מופעים`, rel: `← Mission · EVALUATED_BY`, control: `multi`, from: `Mission`, create: false }
      ],
      instances: [
        { id: `PCR-NAT-CAPACITY`, name: `קיבולת קליטה ארצית מוצהרת`, extra: `300000 persons · DECLARED_UNVERIFIED` },
        { id: `PCR-EVAC-TIME`, name: `משך זמן השלמת פינוי מרגע קבלת החלטה`, extra: `THRESHOLD_MISSING` }
      ],
      json: `{"node_id": "PCR-RECEPTION-TIME", "name": "", "target_value": null, "unit": null, "is_measurable": false, "is_verifiable": false, "threshold_status": "THRESHOLD_MISSING", "missions": ["MIS-EVAC-NAT-01"]}`
    },
    {
      id: `Finding`, he: `ממצא שער איכות`, key: `finding_id`, count: 8,
      desc: `ליקוי שהתגלה בהגדרת משימה, ומקושר לכלל התקינות שהופר.`,
      fields: [
        { name: `finding_id`, type: `String`, req: `מפתח`, values: `FND-<מופע>-<nn>`, example: `FND-NAT02-01`, meaning: `מזהה הממצא`,
          form: { label: `מזהה ממצא`, control: `text`, create: true, edit: false, pattern: `^FND-[A-Z0-9]+-\\d{2}$`, hint: `מחושב מהמופע + מספר רץ` } },
        { name: `finding_type`, type: `String (enum)`, req: `כן`, values: `ראו מילוני ערכים`, example: `SCOPE_BLIND_SPOT`, meaning: `סוג הליקוי`,
          form: { label: `סוג ליקוי`, control: `select`, enum: `findingType`, create: true, edit: true } },
        { name: `severity`, type: `String (enum)`, req: `כן`, values: `CRITICAL / HIGH / MEDIUM / LOW`, example: `CRITICAL`, meaning: `חומרה`,
          form: { label: `חומרה`, control: `select`, enum: `criticality`, create: true, edit: true } },
        { name: `gate_rule`, type: `String (enum)`, req: `כן`, values: `R<n>_<שם הכלל>`, example: `R6_CONDITION_STRESS_COVERAGE`, meaning: `הכלל שהופר`,
          form: { label: `כלל שהופר`, control: `select`, enum: `gateRule`, create: true, edit: true } },
        { name: `description`, type: `String`, req: `כן`, values: `משפט או שניים`, example: `התוכנית מוגבלת ל-28 יישובים בטווח 0-2 ק"מ…`, meaning: `פירוט הממצא`,
          form: { label: `פירוט`, control: `textarea`, create: true, edit: true } },
        { name: `detected_at`, type: `DateTime`, req: `מערכת`, values: `ISO 8601`, example: `נקבע ביצירה בלבד`, meaning: `מועד הגילוי. לא משתנה בעדכון`,
          form: { label: `מועד גילוי`, control: `system` } }
      ],
      formRels: [
        { name: `mission_id`, label: `מופע`, rel: `← Mission · HAS_FINDING, מופע אחד (נעול בעדכון)`, control: `select`, from: `Mission`, create: true, locked: true }
      ],
      instances: [
        { id: `FND-NAT01-01`, name: `פיצול אחריות בין רח"ל/משהב"ט (תכלול) למשרד הפנים/פס"ח (ביצוע) ללא גורם מתכלל בעל סמכות מחייבת`, extra: `MISSING_SINGLE_OWNER · CRITICAL` },
        { id: `FND-NAT01-02`, name: `דוח מבקר המדינה (2016, 2022) קבע כי התוכנית אינה בת-ביצוע: לא הוכנו תשתיות פיזיות ולא הוקצה תקציב`, extra: `NOT_EXECUTABLE_PAPER_PLAN · CRITICAL` },
        { id: `FND-NAT01-03`, name: `חסרים מנגנונים מוסדרים למתפנים עצמאיים (TSK-06), לקליטה קהילתית (TSK-09) ולשהייה ממושכת מעל 14 יום (TSK-11)`, extra: `MISSING_CRITICAL_TASKS · HIGH` },
        { id: `FND-NAT02-01`, name: `התוכנית מוגבלת ל-28 יישובים בטווח 0-2 ק"מ בצפון ואינה כוללת את טווח 2-5 ק"מ וערים (קריית שמונה ושלומי)`, extra: `SCOPE_BLIND_SPOT · CRITICAL` },
        { id: `FND-NAT02-02`, name: `התוכנית אושרה צבאית (אוגוסט 2021) אך המעטפת האזרחית-ממשלתית נותרה טיוטה לא מאושרת`, extra: `INTERMINISTERIAL_DRAFT_ONLY · HIGH` },
        { id: `FND-NAT03-01`, name: `תוכנית ריענון והפוגה קיימת לעוטף עזה (4-7 ק"מ ושדרות) אך נעדרת לחלוטין בגזרת הצפון טרום 2023`, extra: `MISSING_NORTHERN_INSTANCE · CRITICAL` },
        { id: `FND-LOC01-01`, name: `היעדר מערכת רישום אחודה בזמן אמת; הרשויות נאלצו לאלתר טבלאות אקסל ידניות לאיתור תושבים`, extra: `MISSING_POPULATION_REGISTRY · CRITICAL` },
        { id: `FND-LOC01-02`, name: `לראש הרשות המפונה אין סמכות סטטוטורית ותקציב להפעיל שירותי חינוך ורווחה בתוך רשויות קולטות`, extra: `EXTRATERRITORIAL_AUTHORITY_GAP · HIGH` }
      ],
      json: `{"finding_id": "FND-NAT02-03", "mission_id": "MIS-EVAC-NAT-02", "finding_type": "UNMEASURABLE_CRITERION", "severity": "HIGH", "gate_rule": "R5_VERIFIABILITY_AND_BUDGET", "description": ""}`,
      cypher: `MATCH (m:Mission {node_id: $mission_id})
CREATE (f:Finding {finding_id: $finding_id})
SET f += $props, f.detected_at = datetime(), f.updated_at = datetime()
MERGE (m)-[:HAS_FINDING]->(f)
RETURN f`
    }
  ],

  /* ----------------------------------------------------------------------- */
  relations: [
    { type: `IS_REALIZED_BY`, from: `OrganizationalPurpose`, to: `Mission`, card: `1 : n`, props: `—`, count: 4, meaning: `המשימה מממשת את התכלית` },
    { type: `INSTANTIATED_FROM`, from: `Mission`, to: `MissionTemplate`, card: `n : 1`, props: `version (String, חובה)`, count: 4, meaning: `המופע נגזר מהתבנית, בגרסה מסוימת` },
    { type: `SUB_MISSION_OF`, from: `Mission`, to: `Mission`, card: `n : n`, props: `relation_type (enum: LOCAL_EXECUTION_LAYER)`, count: 2, meaning: `משימה מקומית היא שכבת ביצוע של משימה לאומית` },
    { type: `HAS_OBJECTIVE`, from: `Mission`, to: `MissionObjective`, card: `n : n`, props: `—`, count: 13, meaning: `היעדים של המופע` },
    { type: `BELONGS_TO_OBJECTIVE`, from: `CriticalTask`, to: `MissionObjective`, card: `n : 1`, props: `—`, count: 12, meaning: `כל משימה קריטית שייכת ליעד אחד` },
    { type: `HAS_CRITICAL_TASK`, from: `Mission`, to: `CriticalTask`, card: `n : n`, props: `—`, count: 22, meaning: `המשימות הקריטיות שהמופע מכסה` },
    { type: `OPERATES_UNDER`, from: `Mission`, to: `MissionCondition`, card: `n : n`, props: `—`, count: 3, meaning: `תנאי ההפעלה של המופע` },
    { type: `CONSTRAINED_BY`, from: `Mission`, to: `MissionConstraint`, card: `n : n`, props: `—`, count: 2, meaning: `האילוצים על המופע` },
    { type: `EVALUATED_BY`, from: `Mission`, to: `PerformanceCriterion`, card: `n : n`, props: `—`, count: 2, meaning: `הקריטריונים להערכת המופע` },
    { type: `HAS_FINDING`, from: `Mission`, to: `Finding`, card: `1 : n`, props: `—`, count: 8, meaning: `ממצאי שער האיכות של המופע` }
  ],
  relationRules: [
    { name: `משימה קריטית ויעד`, text: `משימה קריטית שמקושרת למופע ב-HAS_CRITICAL_TASK צריכה להיות שייכת ליעד שגם הוא מקושר לאותו מופע ב-HAS_OBJECTIVE. בגרף הנוכחי, כל 22 הקישורים עומדים בכלל הזה. בטופס הקישור יש להציג רק משימות מתוך היעדים של המופע.` },
    { name: `ממצא`, text: `ממצא שייך למופע אחד בלבד. בטופס יצירת ממצא, בחירת המופע היא שדה חובה.` },
    { name: `גרסה`, text: `קשר INSTANTIATED_FROM נושא את גרסת התבנית שהייתה בתוקף כשהמופע נוצר. שינוי גרסת תבנית לא משנה קשרים קיימים.` }
  ],

  /* ----------------------------------------------------------------------- */
  planned: {
    lead: `המסמך "הגדרת תבניות משימה" מגדיר גשר משכבה 1 לשכבה 2, ושדות נוספים לצמתים הקיימים. אף אחד מהם עוד לא קיים בגרף. כשהם יתווספו, הממשק יצטרך טפסים גם להם.`,
    fields: [
      { label: `MissionTemplate`, field: `scope_level`, type: `String (enum)`, meaning: `NATIONAL / LOCAL. מבדיל בין TPL-MIS-EVAC-NATIONAL ל-TPL-MIS-EVAC-LOCAL`, source: `ארכיטקטורה דו-שכבתית של תבניות` },
      { label: `Mission`, field: `mission_type`, type: `String (enum)`, meaning: `EVACUATION_AND_RECEPTION. סיווג לספריית התבניות`, source: `כרטיס המשימה, חלק א'` },
      { label: `Mission`, field: `target_population`, type: `String`, meaning: `תושבים קבועים, אוכלוסיות מיוחדות, מתפנים עצמאיים`, source: `שדה scope בכרטיס המשימה` },
      { label: `Mission`, field: `valid_to`, type: `DateTime`, meaning: `סוף תוקף, לניהול גרסאות בי-טמפורלי`, source: `כרטיס המשימה, חלק א'` },
      { label: `CriticalTask`, field: `owner_role`, type: `String`, meaning: `הגורם האחראי למשימה, למשל פיקוד העורף`, source: `דוגמת Cypher, חלק ג'` },
      { label: `CriticalTask`, field: `definition_status`, type: `String (enum)`, meaning: `DEFINED_IN_PLANS / PARTIAL / MISSING`, source: `דוגמת Cypher, חלק ג'` },
      { label: `MissionConstraint`, field: `constraint_type`, type: `String (enum)`, meaning: `LEGAL / OPERATIONAL / RESOURCE`, source: `טבלת שבעת הרכיבים` },
      { label: `PerformanceCriterion`, field: `is_specific, is_condition_aware, is_time_bounded`, type: `Boolean`, meaning: `שלוש בדיקות האיכות שחסרות בגרף. השתיים האחרות (is_measurable, is_verifiable) כבר קיימות`, source: `ענפי הרוחב, חלק ב'` }
    ],
    entities: [
      { label: `Capability`, he: `יכולת`, key: `node_id = CAP-<nn>`, fields: `name`, rels: `(CriticalTask)-[:REQUIRES_CAPABILITY]->(Capability)` },
      { label: `ReadinessRequirement`, he: `דרישת מוכנות`, key: `node_id = RR-<nn>`, fields: `name, req_type, criticality, acceptance_threshold, activation_condition, owner, required_evidence, source_ref, threshold_status, version (Integer), approval_status, approved_by`, rels: `(Capability)-[:HAS_REQUIREMENT]->(ReadinessRequirement), (ReadinessRequirement)-[:EVALUATED_BY_RULE]->(DecisionRule), (ReadinessRequirement)-[:EVIDENCED_BY]->(Evidence)` },
      { label: `RequiredOutcome`, he: `תוצאה נדרשת`, key: `node_id = OUT-<nn>`, fields: `name, target_value, unit (הצעה)`, rels: `(CriticalTask)-[:PRODUCES]->(RequiredOutcome) (הצעה)` },
      { label: `DecisionRule`, he: `כלל החלטה`, key: `node_id = DR-<nn>`, fields: `name, dmn_ref, expression (הצעה)`, rels: `קישור ל-Camunda DMN` },
      { label: `Evidence`, he: `ראיה`, key: `node_id = EV-<nn>`, fields: `title, evidence_type, source_ref, collected_at, confidence (הצעה)`, rels: `שכבה 4` }
    ],
    note: `בשדות של ReadinessRequirement, approval_status מקבל PROPOSED_BY_AI, APPROVED או REPLACED. השדה req_type מקבל למשל PERFORMANCE. השדות שמסומנים "הצעה" לא מוגדרים במסמכים, ויש לאשר אותם לפני שבונים להם טפסים.`,
    rels: [
      { sig: `(Mission)-[:REPLACED_BY {changed_at, reason}]->(Mission)`, text: `גרסה קודמת מקושרת לגרסה החדשה. כך הערכת מוכנות ישנה מקושרת תמיד לגרסת הדרישות שהייתה בתוקף אז.` },
      { sig: `(Mission)-[:DEPENDS_ON]->(Mission)`, text: `תלות של תבנית רשותית בתבנית הלאומית.` }
    ]
  },

  /* ----------------------------------------------------------------------- */
  enums: {
    criticality: [`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`],
    domain: [`EMERGENCY_CIVIL_DEFENSE`],
    missionStatus: [`DRAFT`, `AI_ANALYZED`, `HUMAN_REVIEW_REQUIRED`, `APPROVED`, `ACTIVE`, `APPROVED_ON_PAPER`, `MILITARY_APPROVED_INTERMINISTERIAL_DRAFT`, `ACTIVE_SOUTH_MISSING_NORTH`, `INCOMPLETE_LOCAL_READINESS`],
    gateStatus: [`READY_FOR_MODELING`, `READY_WITH_WARNINGS`, `REQUIRES_CLARIFICATION`, `NOT_YET_AUTHORIZED`, `FAILED_QUALITY_GATE`, `MISSING_NORTHERN_INSTANCE`],
    conditionCategory: [`WARNING_AND_FIRE`, `GEOGRAPHIC_RANGE`, `EXIT_PATTERN`, `DURATION`, `INFRASTRUCTURE_DISRUPTION`],
    thresholdStatus: [`THRESHOLD_MISSING`, `DECLARED_UNVERIFIED`, `DECLARED_VERIFIED`],
    unit: [`persons`, `minutes`, `hours`, `days`, `percent`, `binary`],
    findingType: [`MISSING_SINGLE_OWNER`, `NOT_EXECUTABLE_PAPER_PLAN`, `MISSING_CRITICAL_TASKS`, `SCOPE_BLIND_SPOT`, `INTERMINISTERIAL_DRAFT_ONLY`, `MISSING_NORTHERN_INSTANCE`, `MISSING_POPULATION_REGISTRY`, `EXTRATERRITORIAL_AUTHORITY_GAP`, `AMBIGUITY`, `UNMEASURABLE_CRITERION`, `MISSING_CAPABILITY_OR_REQUIREMENT`],
    gateRule: [`R1_SINGLE_ACCOUNTABLE_OWNER`, `R1_AUTHORITY_BUDGET_ALIGNMENT`, `R4_TEMPLATE_COMPLETENESS`, `R4_DATA_INFRASTRUCTURE`, `R5_VERIFIABILITY_AND_BUDGET`, `R6_CONDITION_STRESS_COVERAGE`, `R6_GEOGRAPHIC_PARITY`, `R7_AUTHORIZATION_STATUS`]
  },
  enumTable: [
    { key: `criticality`, field: `criticality (Mission, CriticalTask), severity (Finding)`, inGraph: `CRITICAL, HIGH, MEDIUM`, inDocs: `—`, recommended: `CRITICAL, HIGH, MEDIUM, LOW` },
    { key: `domain`, field: `MissionTemplate.domain`, inGraph: `EMERGENCY_CIVIL_DEFENSE`, inDocs: `—`, recommended: `EMERGENCY_CIVIL_DEFENSE` },
    { key: `missionStatus`, field: `Mission.status`, inGraph: `APPROVED_ON_PAPER, MILITARY_APPROVED_INTERMINISTERIAL_DRAFT, ACTIVE_SOUTH_MISSING_NORTH, INCOMPLETE_LOCAL_READINESS`, inDocs: `DRAFT, AI_ANALYZED, HUMAN_REVIEW_REQUIRED, APPROVED, ACTIVE`, recommended: `מחזור החיים מהמסמך (5 הערכים). הערכים שבגרף מתארים ממצא, ומקומם ב-Finding` },
    { key: `gateStatus`, field: `Mission.quality_gate_status`, inGraph: `NOT_YET_AUTHORIZED, READY_WITH_WARNINGS, MISSING_NORTHERN_INSTANCE, FAILED_QUALITY_GATE`, inDocs: `READY_FOR_MODELING, REQUIRES_CLARIFICATION`, recommended: `READY_FOR_MODELING, READY_WITH_WARNINGS, REQUIRES_CLARIFICATION, NOT_YET_AUTHORIZED, FAILED_QUALITY_GATE` },
    { key: `conditionCategory`, field: `MissionCondition.category`, inGraph: `DURATION, GEOGRAPHIC_RANGE`, inDocs: `WARNING_AND_FIRE, GEOGRAPHIC_SCOPE`, recommended: `WARNING_AND_FIRE, GEOGRAPHIC_RANGE, EXIT_PATTERN, DURATION, INFRASTRUCTURE_DISRUPTION (מותאם ל-CON-01..05 במסמך)` },
    { key: `thresholdStatus`, field: `PerformanceCriterion.threshold_status`, inGraph: `DECLARED_UNVERIFIED, THRESHOLD_MISSING`, inDocs: `DECLARED`, recommended: `THRESHOLD_MISSING, DECLARED_UNVERIFIED, DECLARED_VERIFIED` },
    { key: `unit`, field: `PerformanceCriterion.unit`, inGraph: `persons`, inDocs: `—`, recommended: `persons, minutes, hours, days, percent, binary` },
    { key: `findingType`, field: `Finding.finding_type`, inGraph: `MISSING_SINGLE_OWNER, NOT_EXECUTABLE_PAPER_PLAN, MISSING_CRITICAL_TASKS, SCOPE_BLIND_SPOT, INTERMINISTERIAL_DRAFT_ONLY, MISSING_NORTHERN_INSTANCE, MISSING_POPULATION_REGISTRY, EXTRATERRITORIAL_AUTHORITY_GAP`, inDocs: `AMBIGUITY, UNMEASURABLE_CRITERION, MISSING_CAPABILITY_OR_REQUIREMENT`, recommended: `רשימה פתוחה: כל 11 הערכים + אפשרות להוסיף ערך חדש באישור` },
    { key: `gateRule`, field: `Finding.gate_rule`, inGraph: `R1_SINGLE_ACCOUNTABLE_OWNER, R1_AUTHORITY_BUDGET_ALIGNMENT, R4_TEMPLATE_COMPLETENESS, R4_DATA_INFRASTRUCTURE, R5_VERIFIABILITY_AND_BUDGET, R6_CONDITION_STRESS_COVERAGE, R6_GEOGRAPHIC_PARITY, R7_AUTHORIZATION_STATUS`, inDocs: `R2, R3, R8 (ללא שם מפורט)`, recommended: `שתי רשימות מדורגות: כלל (R1–R8), ואז תת-כלל` },
    { key: `relationType`, field: `SUB_MISSION_OF.relation_type`, inGraph: `LOCAL_EXECUTION_LAYER`, inDocs: `—`, recommended: `LOCAL_EXECUTION_LAYER` }
  ],
  enumNotes: [
    `Mission.status מערבב שני נושאים. בגרף הוא מתאר את מצב התוכנית במציאות (למשל "אושרה רק על הנייר"). במסמך הוא מתאר את מצב הרשומה במערכת. כדאי לפצל לשני שדות, למשל plan_status ו-record_status.`,
    `שתי צורות לאותה קטגוריה. בגרף מופיע GEOGRAPHIC_RANGE, ובמסמך GEOGRAPHIC_SCOPE. יש לבחור אחת ולאחד.`
  ],

  /* ----------------------------------------------------------------------- */
  genericCypher: `// יצירה (POST): נכשלת על אילוץ הייחודיות אם המפתח כבר קיים → 409
CREATE (n:<Label> {<key>: $key})
SET n += $props, n.created_at = datetime(), n.updated_at = datetime()
RETURN n

// עדכון (PATCH): רק השדות שנשלחו. ערך null מוחק שדה אופציונלי
MATCH (n:<Label> {<key>: $key})
SET n += $props, n.updated_at = datetime()
RETURN n

// קישור / ניתוק
MATCH (a:<From> {<key>: $from}), (b:<To> {<key>: $to})
MERGE (a)-[r:<REL>]->(b) SET r += $rel_props
// MATCH (a:<From> {<key>: $from})-[r:<REL>]->(b:<To> {<key>: $to}) DELETE r`,

  gaps: {
    lead: `ממשק העדכון UPDATE_TKS_07.py עודכן ב-11.12.2026 לפי האונטולוגיה. הוא מזהה את התווית לפי תחילית המזהה (TSK-, MIS-, FND- וכן הלאה), ומחפש לפי שדה המפתח הנכון. לכל תווית יש רשימת שדות מותרים, ושדה לא מוכר או ערך מחוץ לרשימה הסגורה מחזירים 422. הוא גם אוכף את כללי R1 ו-R5. שתי השורות הראשונות בטבלה פתורות כבר בממשק. השאר עדיין פתוחות בגרף.`,
    rows: [
      { gap: `שם שדה המפתח`, state: `node_id, ובנוסף template_id ו-finding_id`, impact: `חיפוש לפי id לא מוצא אף צומת`, fix: `מפת תווית → מפתח בקוד, ונתיב /nodes/{label}/{key}`, solved: true },
      { gap: `שדות מותרים`, state: `status, owner, due_date`, impact: `אף אחד מהם לא קיים ב-CriticalTask, ועדכון ייצור שדות חדשים ללא בקרה`, fix: `רשימת שדות מותרים לכל תווית, לפי המילון במסמך זה`, solved: true },
      { gap: `שמות שדות שונים לאותו תוכן`, state: `Mission ו-MissionTemplate: name_he/name_en; שאר התוויות: name`, impact: `רכיב תצוגה כללי צריך לבדוק שני שמות`, fix: `להציג coalesce(n.name_he, n.name), או לאחד ל-name_he` },
      { gap: `חותמות זמן`, state: `רק Finding.detected_at`, impact: `אי אפשר לדעת מתי צומת נוצר או שונה`, fix: `created_at ו-updated_at בכל כתיבה, ושדה updated_by למשתמש שעדכן` },
      { gap: `Mission.status`, state: `מתאר ממצא, לא מצב רשומה`, impact: `רשימה נפתחת לא תכסה את הערכים הקיימים`, fix: `פיצול ל-plan_status ו-record_status, והעברת הערכים הקיימים ל-plan_status` },
      { gap: `ספים חסרים`, state: `PCR-EVAC-TIME ללא target_value`, impact: `תקין: זה מצב THRESHOLD_MISSING`, fix: `הטופס לא ידרוש ערך ולא יציע ברירת מחדל מספרית` },
      { gap: `אילוצי ייחודיות`, state: `קיימים ל-9 התוויות`, impact: `יצירה כפולה נכשלת, כנדרש`, fix: `להוסיף אילוצים גם לתוויות המתוכננות, לפני שמוסיפים צמתים` }
    ],
    rules: [
      { name: `R1 – בעלים יחיד`, text: `owner ריק נשמר כ-UNASSIGNED. הממשק מציע ליצור ממצא MISSING_SINGLE_OWNER.` },
      { name: `R4 – שלמות מול התבנית`, text: `בשמירת Mission, הממשק מציג את קודי המשימות מ-mandatory_task_codes שאינם מקושרים למופע.` },
      { name: `R5 – סף בר-אימות`, text: `כש-target_value ריק, הערך של threshold_status חייב להיות THRESHOLD_MISSING.` },
      { name: `R6 – תנאי לחץ`, text: `לא ניתן לשמור MissionCondition בלי stress_value.` },
      { name: `שיוך משימה קריטית`, text: `משימה קריטית שייכת ליעד אחד בלבד, ומקושרת רק למופעים שהיעד הזה מוגדר בהם.` }
    ],
    r4Query: `MATCH (tpl:MissionTemplate)<-[:INSTANTIATED_FROM]-(m:Mission)
OPTIONAL MATCH (m)-[:HAS_CRITICAL_TASK]->(t:CriticalTask)
WITH tpl, m, collect(t.node_id) AS covered
RETURN m.node_id AS mission,
       [c IN tpl.mandatory_task_codes WHERE NOT c IN covered] AS missing_tasks`
  }
};
