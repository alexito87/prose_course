export async function initialize(db, sections) {
  const version = 'notion-course-v1';
  if (await db.prepare('SELECT version FROM imports WHERE version = ?').bind(version).first()) return;
  const lessons = sections.flatMap(s => s.lessons.map((l,i) => ({id:l.id, section:s.id, title:l.title, position:i})));
  const blocks = sections.flatMap(s => s.lessons.flatMap(l => l.blocks.map((label,position) => ({
    lesson:l.id, position, label, kind:/\.pdf$/i.test(label) ? 'pdf' : /^(Видеоплеер|Видео на )/i.test(label) ? 'video' : 'text'
  }))));
  function insert(table, columns, fields, rows) {
    const values = fields.map(f => "json_extract(value, '$." + f + "')").join(',');
    return db.prepare('INSERT INTO ' + table + '(' + columns + ') SELECT ' + values + ' FROM json_each(?) WHERE true ON CONFLICT DO NOTHING').bind(JSON.stringify(rows));
  }
  await db.batch([
    insert('sections','id,title,position',['id','title','position'],sections.map((s,position)=>({id:s.id,title:s.title,position}))),
    insert('lessons','id,section_id,title,position',['id','section','title','position'],lessons),
    insert('blocks','lesson_id,position,label,kind',['lesson','position','label','kind'],blocks),
    db.prepare('INSERT INTO imports VALUES (?) ON CONFLICT DO NOTHING').bind(version)
  ]);
}
export async function readCourse(db) {
  const [sections,lessons] = await db.batch([db.prepare('SELECT id,title FROM sections ORDER BY position'),db.prepare('SELECT id,title,section_id FROM lessons ORDER BY position')]);
  return sections.results.map(s=>({...s,lessons:lessons.results.filter(l=>l.section_id===s.id)}));
}
export async function readLesson(db,id) {
  const lesson = await db.prepare('SELECT id,title,section_id FROM lessons WHERE id=?').bind(id).first();
  if (!lesson) return null;
  const {results} = await db.prepare('SELECT position,label,kind,file_url FROM blocks WHERE lesson_id=? ORDER BY position').bind(id).all();
  return {...lesson,blocks:results};
}
