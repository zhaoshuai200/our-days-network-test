// Start the complete album after unlock, independently of scrolling or opening a memory.
window.startAlbumPreload=({records,view,full,onProgress,signal})=>{
 const ordered=records.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 const routes=[...new Set([...ordered.map(m=>m.photos[m.cover||0]),...ordered.flatMap(m=>m.photos)].filter(Boolean))];
 const views=new Set(),highs=new Set();let running=false;
 const report=phase=>onProgress({phase,total:routes.length,views:views.size,full:highs.size});
 async function run(){
  if(running||signal.aborted)return;running=true;
  try{
   for(const [phase,loaded,load]of [['view',views,view],['full',highs,full]]){
    for(const route of routes){signal.throwIfAborted();if(loaded.has(route))continue;report(phase);
     try{await load(route,{priority:-1,signal});signal.throwIfAborted();loaded.add(route);}catch(e){if(signal.aborted)throw e;}
     report(phase);
    }
   }
   report(views.size===routes.length&&highs.size===routes.length?'complete':'partial');
  }catch{if(!signal.aborted)report('partial');}finally{running=false;}
 }
 const done=run();return {done,retry:run};
};
if(typeof document!=='undefined'&&!window.localApp?.photosPrepared){
 const state=document.createElement('p');state.className='private-session-note';state.setAttribute('role','status');state.setAttribute('aria-live','off');
 const retry=document.createElement('button');retry.type='button';retry.textContent='重试未完成的照片';retry.hidden=true;
 document.querySelector('.footer').append(state,retry);
 const controller=new AbortController();window.addEventListener('pagehide',()=>controller.abort());
 const task=window.startAlbumPreload({records:window.localMemories,signal:controller.signal,
  view:(route,options)=>prepareView(route,options),full:(route,options)=>window.resolvePrivatePhoto(route,{...options,quality:'full'}),
  onProgress:p=>{retry.hidden=p.phase!=='partial';
   state.textContent=p.phase==='complete'?'全部 '+p.total+' 张照片已准备好 · 清晰版与高清大图':
    p.phase==='partial'?'后台准备：清晰版 '+p.views+'/'+p.total+'，高清大图 '+p.full+'/'+p.total+' · 部分照片可重试':
    p.phase==='view'?'正在后台准备全部照片 · 清晰版 '+p.views+'/'+p.total:
    '清晰版 '+p.views+'/'+p.total+' · 正在后台准备高清大图 '+p.full+'/'+p.total;
  }});
 retry.onclick=()=>task.retry();
}
