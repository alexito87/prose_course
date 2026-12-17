const units=document.querySelector('#units'), template=units.firstElementChild, row=template.nextElementSibling, certificate=row.nextElementSibling;
template.remove();row.remove();
const overview=units.parentElement.parentElement.parentElement;
const article=document.createElement('article');
article.className='reading';overview.after(article);
const key='storytelling-progress-v1';
let done=new Set();
try{done=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
const all=[],groups=[];
function toggle(group,open){
 group.list.hidden=!open;
 group.head.setAttribute('aria-expanded',String(open))
}
course.forEach(({section,lessons},i)=>{
 const box=template.cloneNode(true),head=box.firstElementChild,list=document.createElement('div');
 box.id='section-'+(i+1);
 head.querySelector('.select-text').textContent=section;
 const number=head.querySelector('.progress-bar div div');
 number.textContent=i+1;
 list.className='mt-5 lg:mt-9 pl-4';
 const group={head,list,number,box,entries:[]};groups.push(group);
 head.onclick=()=>toggle(group,list.hidden);
 head.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();head.click()}};
 toggle(group,i===1);
 lessons.forEach((lesson,j)=>{
  const id='lesson-'+(i+1)+'-'+(j+1),link=row.cloneNode(true);
  link.href='#'+id;link.querySelector('p').textContent=lesson.title;
  list.append(link);
  const item={lesson,id,link,group,section};all.push(item);group.entries.push(item);
 });
 box.append(list);units.insertBefore(box,certificate)
});
function progress(){
 for(const {head,entries,number} of groups){
  let n=0;
  for(const {id,link} of entries){
   link.querySelector('.status').textContent=done.has(id)?'✓':'';
   if(done.has(id))n++;
  }
  head.querySelector('p.text-gray-400').textContent=n+' of '+entries.length+' lessons completed';
  head.querySelector('.progress-bar').style.setProperty('--progress-bar-circle',100*n/entries.length+'%');
  number.textContent=n===entries.length?'✓':groups.findIndex(g=>g.head===head)+1;
 }
 document.querySelector('.progress > div').style.width=100*all.filter(x=>done.has(x.id)).length/all.length+'%';
}
function add(tag,text,parent=article){
 const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
}
function media(src){
 if(!src)return '';
 try{const u=new URL(src,location.href);return u.protocol==='https:'||u.origin===location.origin&&['file:','http:'].includes(u.protocol)?u.href:''}catch{return ''}
}
let last;
function route(){
 const item=all.find(x=>'#'+x.id===location.hash);
 article.replaceChildren();article.hidden=!item;overview.hidden=!!item;
 if(!item){
  if(last){last.link.scrollIntoView({block:'center'});last.link.focus({preventScroll:true});last=null}
  return
 }
 last=item;
 const {group,lesson,id,section}=item;
 toggle(group,true);
 add('a','← Программа курса').href='#course';
 add('p',section).className='muted';
 add('h1',lesson.title);
 if(lesson.text)add('p',lesson.text);
 for(const type of ['video','audio','pdf']){
  const url=media(lesson[type]);if(!url)continue;
  const el=add(type==='pdf'?'iframe':type,'');el.src=url;el.controls=true;el.title=lesson.title;
  if(type==='pdf'){const a=add('a','Открыть PDF');a.href=url;a.target='_blank';a.rel='noopener'}
 }
 for(const ref of lesson.links||[]){
  const url=media(ref.url);if(url){const a=add('a',ref.title||url);a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
 }
 if(article.children.length===3)add('p','Материалы урока пока не добавлены.').className='muted';
 const nav=add('nav',''),i=all.indexOf(item);
 if(i)add('a','← Назад',nav).href='#'+all[i-1].id;
 const button=add('button','',nav);
 function label(){button.textContent=done.has(id)?'✓ Пройдено':'Отметить пройденным'}
 label();button.onclick=()=>{
  if(done.has(id))done.delete(id);else done.add(id);
  try{localStorage.setItem(key,JSON.stringify([...done]))}catch{}
  label();progress()
 };
 if(all[i+1])add('a','Далее →',nav).href='#'+all[i+1].id;
 article.scrollIntoView({block:'start'})
}
certificate.onclick=e=>{e.preventDefault();alert('Выдача сертификатов в копии курса не предусмотрена.')};
document.querySelectorAll('footer a').forEach(x=>x.removeAttribute('href'));
window.addEventListener('hashchange',route);progress();route();
