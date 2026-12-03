export default {
  async fetch(request,env) {
    const path = new URL(request.url).pathname;
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
    if (path === '/style.css') return new Response(styles,{headers:{'Content-Type':'text/css;charset=utf-8'}});
    if (path === '/favicon.ico') return new Response(null,{status:204});
    const lesson = /^\/(api\/)?lessons\/(m\d+)$/.exec(path);
    const section = /^\/sections\/([a-z0-9-]+)$/.exec(path);
    if (!lesson && !section && path!=='/' && path!=='/api/course') return new Response('Страница не найдена',{status:404});
    await initialize(env.DB,seed);
    const item = lesson ? await readLesson(env.DB,lesson[2]) : null;
    if (lesson && !item) return Response.json({error:'Материал не найден'},{status:404});
    if (lesson?.[1]) return Response.json(item);
    const course = await readCourse(env.DB);
    if (path==='/api/course') return Response.json(course);
    const selected = course.find(s=>s.id===(item?.section_id || section?.[1] || course[0].id));
    if (!selected) return new Response('Раздел не найден',{status:404});
    return new Response(render(course,selected,item),{headers:{'Content-Type':'text/html;charset=utf-8'}});
  }
};
