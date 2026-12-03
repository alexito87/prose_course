import {readFileSync as read, writeFileSync, mkdirSync, copyFileSync} from 'node:fs';
const source = name => read(name,'utf8');
mkdirSync('dist/server',{recursive:true});
mkdirSync('dist/.openai',{recursive:true});
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
const parts = ['const seed = '+source('data/course.json'), 'const styles = '+JSON.stringify(source('src/style.css')), ...['database','views','worker'].map(name=>source('src/'+name+'.js'))];
writeFileSync('dist/server/index.js',parts.join('\n;\n'));
