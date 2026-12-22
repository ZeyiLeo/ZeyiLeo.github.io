(() => {
 'use strict';
 const connection=document.querySelector('[data-unfold]');
 if(!connection)return;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)'), wide=matchMedia('(min-width:1100px) and (min-height:680px)'), phone=matchMedia('(max-width:767px)');
 const tabs=[...connection.querySelectorAll('[data-connection-select]')], pairs=[...connection.querySelectorAll('[data-connection]')], openButton=connection.querySelector('.connection-open');
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 let currentConnection=0,manual=null,geometry={},scheduled=false,manualTimer,lastUnfold=-1;
 function bindTabs(items,select){items.forEach((tab,i)=>{tab.addEventListener('click',()=>select(i));tab.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight')n=(i+1)%items.length;else if(e.key==='ArrowLeft')n=(i-1+items.length)%items.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=items.length-1;else return;e.preventDefault();select(n);items[n].focus({preventScroll:true});});});}
 function selectConnection(index,explicit=false){currentConnection=index;tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;pairs[i].hidden=!reduced.matches&&i!==index;pairs[i].setAttribute('role','tabpanel');});connection.dataset.activeConnection=String(index);if(explicit&&!reduced.matches){manual=1;connection.classList.add('is-opening-manually');clearTimeout(manualTimer);manualTimer=setTimeout(()=>connection.classList.remove('is-opening-manually'),700);}measure();update();}
 bindTabs(tabs,i=>selectConnection(i,true));
 openButton.addEventListener('click',()=>{manual=Number(connection.dataset.openProgress||0)>.9?0:1;connection.classList.add('is-opening-manually');clearTimeout(manualTimer);manualTimer=setTimeout(()=>connection.classList.remove('is-opening-manually'),700);update();});
 function measure(){const y=scrollY,cs=connection.querySelector('.connection-sticky');geometry={connectionTop:connection.getBoundingClientRect().top+y,connectionRange:Math.max(1,connection.offsetHeight-cs.offsetHeight)};}
 function update(){scheduled=false;if(reduced.matches)return;const y=scrollY;
  const u=manual!==null?manual:connection.classList.contains('is-pinned')?clamp((y-geometry.connectionTop+54)/geometry.connectionRange):phone.matches?0:1;
  if(Math.abs(u-lastUnfold)<.0005)return;lastUnfold=u;
  connection.style.setProperty('--unfold',u.toFixed(4));connection.dataset.openProgress=u.toFixed(3);connection.dataset.unfoldState=u<.05?'compact':u>.95?'open':'opening';connection.classList.toggle('is-open',u>.9);openButton.setAttribute('aria-expanded',String(u>.9));openButton.firstChild.textContent=u>.9?'Close the connection ':'Open the connection ';pairs.forEach(pair=>pair.querySelector('.connection-copy').inert=u<.55);connection.querySelector('[data-unfold-state]').textContent=phone.matches?(u>.9?'Choose another theme to continue.':'Open the story, or choose a theme.'):(u>.95?'Both sides, now in view. Choose a theme to explore.':'Scroll to open both sides, or use the open button.');
 }
 function configure(){lastUnfold=-1;connection.classList.add('is-unfold-ready');connection.classList.toggle('is-pinned',wide.matches&&!reduced.matches);connection.querySelector('.connection-controls').hidden=reduced.matches;openButton.hidden=!wide.matches&&!phone.matches;connection.querySelector('.connection-foot').hidden=reduced.matches;manual=null;
  if(reduced.matches){connection.style.setProperty('--unfold','1');pairs.forEach(x=>{x.hidden=false;x.querySelector('.connection-copy').inert=false;x.removeAttribute('role');});}else selectConnection(currentConnection);
  measure();update();
 }
 if(scrollY>10)document.documentElement.classList.add('home-resumed');configure();
 const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}};
 const releaseManual=e=>{if(connection.classList.contains('is-pinned')){connection.classList.remove('is-opening-manually');clearTimeout(manualTimer);if(manual===1&&((e.type==='wheel'&&e.deltaY>0)||(e.type==='keydown'&&['ArrowDown','PageDown','End',' '].includes(e.key))))return;manual=null;}};addEventListener('wheel',releaseManual,{passive:true});addEventListener('touchmove',releaseManual,{passive:true});addEventListener('keydown',e=>{if(!e.target.closest('button,a,input,textarea,select')&&['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))releaseManual(e);});
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',()=>{measure();schedule();},{passive:true});wide.addEventListener('change',configure);phone.addEventListener('change',configure);reduced.addEventListener('change',configure);addEventListener('load',()=>{measure();schedule();},{once:true});addEventListener('pageshow',e=>{if(e.persisted||scrollY>10)document.documentElement.classList.add('home-resumed');measure();schedule();});
})();
