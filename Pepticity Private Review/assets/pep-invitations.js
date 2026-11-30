(() => {
 const root=document.querySelector('[data-module="guide"]'), launch=root?.querySelector('[data-launch]');
 if(!launch)return;
 const key='pep-invitations-v1', gaps=[15000,45000,90000], msgs=['Is there anything I can help you with?','Do you have any questions?','I’m here if you need help navigating the site.'];
 let count=0,timer,finished=false;
 try{count=Math.min(3,Math.max(0,Number(localStorage.getItem(key))||0))}catch{}
 const save=()=>{try{localStorage.setItem(key,String(count))}catch{}};
 const invite=document.createElement('aside');invite.className='pep-help-invite';invite.hidden=true;invite.setAttribute('aria-label','Pep invitation');
 const message=document.createElement('p');message.setAttribute('role','status');
 const ask=document.createElement('button');ask.type='button';ask.textContent='TALK WITH PEP';
 const close=document.createElement('button');close.type='button';close.className='pep-help-dismiss';close.textContent='×';close.setAttribute('aria-label','Dismiss invitation');
 invite.append(message,ask,close);root.append(invite);
 function stop(){finished=true;clearTimeout(timer);invite.hidden=true;count=3;save()}
 function schedule(){if(finished||count>=3)return;clearTimeout(timer);timer=setTimeout(show,gaps[count])}
 function show(){if(finished||count>=3)return;if(document.hidden||launch.hidden||launch.hasAttribute('data-away')||root.hasAttribute('data-open')||document.activeElement?.matches('input,textarea,select')){timer=setTimeout(show,2000);return}message.textContent=msgs[count];count++;save();invite.hidden=false}
 close.addEventListener('click',()=>{invite.hidden=true;schedule()});
 ask.addEventListener('click',()=>{stop();launch.click()});
 launch.addEventListener('click',()=>stop());
 schedule();
})();
