(()=>{
 const dialog=document.createElement('dialog');dialog.id='memoryCoverDialog';dialog.setAttribute('aria-labelledby','memoryCoverHeading');
 dialog.innerHTML='<form id="memoryCoverForm"><h2 id="memoryCoverHeading">设置这段回忆的封面</h2><img id="memoryCoverPreview" alt="选中的封面照片"><p id="memoryCoverName"></p><label for="memoryCoverToken">GitHub 专用上传令牌</label><input id="memoryCoverToken" type="password" autocomplete="off" spellcheck="false" autocapitalize="none" placeholder="github_pat_…" required><p class="cover-help">填写手机上传时使用的令牌。保存后会同步到网站，无需重新上传照片；令牌不会保存在设备中。</p><p id="memoryCoverStatus" role="status"></p><div class="cover-actions"><button type="button" id="memoryCoverCancel">取消</button><button type="submit" id="memoryCoverSave">保存封面</button></div></form>';
 const style=document.createElement('style');style.textContent='#detail .detail-art{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);overflow:hidden}#detail .detail-art img{min-width:0;min-height:0}#memoryCoverDialog{box-sizing:border-box;width:min(440px,calc(100% - 28px));max-height:88dvh;padding:22px;border:1px solid #c5d1da;border-radius:18px;background:#fffdf8;color:#304b62;overflow:auto}#memoryCoverDialog::backdrop{background:#152a40a0}#memoryCoverHeading{font-size:21px;margin:0 0 14px}#memoryCoverPreview{display:block;width:100%;height:190px;object-fit:contain;background:#edf1f3;border-radius:10px}#memoryCoverName{font-size:14px}#memoryCoverDialog label{font-size:14px}#memoryCoverToken{box-sizing:border-box;display:block;width:100%;margin-top:8px;padding:12px;border:1px solid #bdcbd4;border-radius:9px;font:16px system-ui}#memoryCoverDialog .cover-help{font-size:13px;line-height:1.7;color:#627787}#memoryCoverStatus{font-size:14px;line-height:1.6;white-space:pre-wrap}#memoryCoverDialog .cover-actions{display:flex;gap:12px;justify-content:flex-end}#memoryCoverDialog button{min-height:44px;padding:9px 16px;border:1px solid #b9c9d5;border-radius:10px;font:15px system-ui;background:#f0f4f6;color:#304b62}#memoryCoverDialog #memoryCoverSave{background:#385a76;color:#fff}#memoryCoverDialog button:disabled{opacity:.55}#memoryCoverButton{display:block;margin:10px 0 16px}';
 document.head.append(style);document.body.append(dialog);
 const el=id=>document.getElementById(id);let selected=null,saving=false;
 window.updateMemoryCoverControl=()=>{
  const story=document.querySelector('#detail .album-story');if(!story||!activeMemory?.photos.length)return;
  let button=el('memoryCoverButton');if(!button){button=document.createElement('button');button.id='memoryCoverButton';button.type='button';button.className='film-pick';story.querySelector('.story-end').before(button);button.onclick=open;}
  const current=(activeMemory.cover||0)===activePhoto;
  button.textContent=current?'已是这段回忆的封面':'将这张设为回忆封面';button.disabled=current||saving;
 };
 function open(){
  if(saving||!activeMemory)return;
  selected={memory:activeMemory,index:activePhoto,photo:activeMemory.photos[activePhoto]};
  el('memoryCoverPreview').src=window.privateReadyView(selected.photo)||activeMemory.thumbs[activePhoto];
  el('memoryCoverName').textContent=activeMemory.title+' · 第 '+(activePhoto+1)+' 张';
  el('memoryCoverToken').value='';el('memoryCoverStatus').textContent='只更换这段回忆的封面，照片顺序和备注保持不变。';el('memoryCoverSave').disabled=false;dialog.showModal();
 }
 el('memoryCoverCancel').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{el('memoryCoverToken').value='';el('memoryCoverPreview').removeAttribute('src');});
 el('memoryCoverForm').onsubmit=async event=>{
  event.preventDefault();if(saving||!selected)return;
  let token=el('memoryCoverToken').value.trim();if(!token.startsWith('github_pat_')){el('memoryCoverStatus').textContent='请填写 GitHub 专用上传令牌，和手机上传时使用的相同。';return;}
  const target=selected;saving=true;el('memoryCoverSave').disabled=true;window.updateMemoryCoverControl();el('memoryCoverStatus').textContent='正在加密保存封面选择…';
  try{
   await parent.savePrivateCover(target.memory.id,target.photo,token);
   for(const record of [...memories,...window.localMemories])if(String(record.id)===String(target.memory.id)){const index=record.photos.indexOf(target.photo);if(index>=0)record.cover=index;}
   render();dialog.close();toast('封面已保存，网站正在更新；另一台手机稍后重新打开即可看到。');
  }catch(error){const message=error.message||'未能保存，请重试。';el('memoryCoverStatus').textContent=message;if(!dialog.open)toast(message);}
  finally{token='';el('memoryCoverToken').value='';saving=false;el('memoryCoverSave').disabled=false;window.updateMemoryCoverControl();}
 };
 window.addEventListener('pagehide',()=>{el('memoryCoverToken').value='';selected=null;dialog.close();});
})();
