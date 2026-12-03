import {DatabaseSync} from 'node:sqlite';
import {createServer} from 'node:http';
import {mkdirSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import './build.js';
import {resolve} from 'node:path';
export function connect(path) {
  const sql=new DatabaseSync(path);
  sql.exec('PRAGMA foreign_keys=ON');
  if(!sql.prepare("SELECT name FROM sqlite_master WHERE name='imports'").get()) sql.exec('BEGIN;'+readFileSync('drizzle/0000_course.sql','utf8')+'COMMIT;');
  function prepare(query,args=[]) {
    const stmt=sql.prepare(query);
    return {bind:(...params)=>prepare(query,params),first:()=>stmt.get(...args),all:()=>({results:stmt.all(...args)})};
  }
  return {prepare,batch(statements){
    sql.exec('BEGIN');
    try {const result=statements.map(s=>s.all()); sql.exec('COMMIT'); return result;}
    catch(error){sql.exec('ROLLBACK');throw error;}
  }};
}
if(import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  mkdirSync('.local',{recursive:true});
  const DB=connect('.local/course.sqlite');
  const {default:worker}=await import('../dist/server/index.js');
  const port=Number(process.env.PORT||3000);
  createServer(async(req,res)=>{
    try{
      const response=await worker.fetch(new Request('http://localhost'+req.url,{method:req.method}),{DB});
      res.writeHead(response.status,Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch(error){console.error(error);res.writeHead(500);res.end('Ошибка сервера');}
  }).listen(port,'127.0.0.1',()=>console.log('http://localhost:'+port));
}
