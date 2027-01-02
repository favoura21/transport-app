// spinner and pop-up used by the app and the admin page
document.head.insertAdjacentHTML('beforeend',`<style>#pop{position:fixed;inset:0;z-index:3000;background:#1F293799;display:flex;align-items:center;justify-content:center;padding:24px}
#pop>div{background:#fff;color:#1F2937;border-radius:28px;padding:30px;width:100%;max-width:320px;text-align:center;font:600 18px system-ui;animation:rise .25s}
#pop i{display:flex;margin:0 auto 16px;width:64px;height:64px;border-radius:50%;align-items:center;justify-content:center;font:700 34px system-ui;color:#fff;animation:rise .35s}
#pop i.spin{border:7px solid #EEEDFE;border-top-color:#2E2A6B;animation:spin .8s linear infinite}
#pop button{margin:18px 4px 0;padding:12px 26px;border:0;border-radius:16px;background:#2E2A6B;color:#fff;font:700 16px system-ui}
@keyframes spin{to{transform:rotate(360deg)}}@keyframes rise{from{transform:scale(.6);opacity:0}}</style>`);
const pop={since:0,
 show(icon,color,text,buttons=[]){let p=document.getElementById('pop');if(!p){p=document.createElement('div');p.id='pop';p.setAttribute('role','alertdialog');document.body.appendChild(p)}
  p.innerHTML='<div><i></i><p></p></div>';const i=p.querySelector('i');if(icon){i.textContent=icon;i.style.background=color}else i.className='spin';p.querySelector('p').textContent=text;
  buttons.forEach(([label,fn])=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{p.remove();if(fn)fn()};p.firstChild.appendChild(b)})},
 wait(text){this.since=Date.now();this.show('','',text)},
 // keeps the spinner up for a moment so it can be seen
 async end(icon,color,text){await new Promise(r=>setTimeout(r,Math.max(0,900-(Date.now()-this.since))));this.show(icon,color,text,[['OK']])},
 done(text){return this.end('✓','#0F6E56',text)},
 fail(text){return this.end('!','#C8501F',text)},
 ask(text,yes){this.show('?','#534AB7',text,[['Yes',yes],['No']])}};
