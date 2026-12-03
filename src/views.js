function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function renderBlock(block) {
  const title = escapeHtml(block.label);
  if (block.kind==='text') return '<li>'+title+'</li>';
  const type = block.kind==='pdf' ? 'PDF' : 'Видео';
  const url = block.file_url && /^https:\/\//.test(block.file_url) && escapeHtml(block.file_url);
  const control = url ? (block.kind==='video' ? '<video controls preload="metadata" src="'+url+'"></video>' : '<a href="'+url+'">Открыть PDF</a>') : '<small>Файл ещё не добавлен</small>';
  return '<li class="attachment"><b>'+type+'</b><div>'+title+control+'</div></li>';
}
function materialType(title) {
  if (/лекция/i.test(title)) return 'Лекция';
  if (/задани|практик/i.test(title)) return 'Практика';
  if (/сертификат/i.test(title)) return 'Сертификат';
  return 'Материал';
}
function render(course,selected,item) {
  const e=escapeHtml;
  const sectionUrl='/sections/'+selected.id;
  const nav=course.map(s=>'<a '+(s.id===selected.id?'class="active" aria-current="true"':'')+' href="/sections/'+s.id+'"><span>'+e(s.title)+'</span><small>'+s.lessons.length+'</small></a>').join('');
  const entries = selected.lessons.map(l=>'<li><a class="entry" href="/lessons/'+l.id+'"><small>'+materialType(l.title)+'</small><strong>'+e(l.title)+'</strong></a></li>').join('');
  let body='<h2>'+e(selected.title)+'</h2><ul class="entries">'+entries+'</ul>';
  if(item) {
    const flat=course.flatMap(s=>s.lessons);
    const idx=flat.findIndex(l=>l.id===item.id);
    const step=(l,label)=>l?'<a href="/lessons/'+l.id+'">'+label+'<strong>'+e(l.title)+'</strong></a>':'';
    body='<a class="back" href="'+sectionUrl+'">'+e(selected.title)+'</a><h2>'+e(item.title)+'</h2><ul class="blocks">'+item.blocks.map(renderBlock).join('')+'</ul><div class="steps">'+step(flat[idx-1],'Предыдущий материал')+step(flat[idx+1],'Следующий материал')+'</div>';
  }
  return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(item?.title||selected.title)+' · Базовый курс прозы</title><link rel="stylesheet" href="/style.css"></head><body><header><div class="wrap"><a class="brand" href="/">Мастерская прозы</a><p>Майя Кучерская · Creative Writing School</p><h1>Базовый курс прозы</h1><div class="stats">10 недель <i></i> '+course.reduce((n,s)=>n+s.lessons.length,0)+' материал</div></div></header><main class="wrap"><aside><h2>Программа курса</h2><nav aria-label="Разделы курса">'+nav+'</nav></aside><article>'+body+'</article></main></body></html>';
}
