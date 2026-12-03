import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {connect} from './local.js';
const {default:app}=await import('../dist/server/index.js');
const seed=JSON.parse(readFileSync('data/course.json','utf8'));
test('Все разделы, страницы и компоненты доступны через SQL, API и фронтенд',async()=>{
  const DB=connect(':memory:');
  const get=path=>app.fetch(new Request('http://localhost'+path),{DB});
  const course=await (await get('/api/course')).json();
  assert.equal(course.length,12);
  assert.equal(course.flatMap(s=>s.lessons).length,61);
  for(const [i,s] of seed.entries()){
    assert.equal(s.title,course[i].title);
    assert.deepEqual(course[i].lessons.map(l=>l.id),s.lessons.map(l=>l.id));
    assert.equal((await get('/sections/'+s.id)).status,200);
    for(const l of s.lessons){
      const detail=await (await get('/api/lessons/'+l.id)).json();
      assert.deepEqual(detail.blocks.map(b=>b.label),l.blocks);
      assert.equal((await get('/lessons/'+l.id)).status,200);
    }
  }
  assert.equal((await get('/lessons/m999')).status,404);
});
