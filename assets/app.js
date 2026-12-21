(function(){
  var b=document.querySelector('.burger'),n=document.querySelector('nav.main');
  if(b&&n)b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
  document.querySelectorAll('.drop>button').forEach(function(btn){
    btn.addEventListener('click',function(e){e.stopPropagation();btn.parentNode.classList.toggle('open')});
  });
  document.addEventListener('click',function(){document.querySelectorAll('.drop.open').forEach(function(d){d.classList.remove('open')})});

  // pricing toggles
  var state={who:'adult',type:'ind'};
  function upd(){
    document.querySelectorAll('[data-who]').forEach(function(x){x.classList.toggle('on',x.dataset.who===state.who)});
    document.querySelectorAll('[data-type]').forEach(function(x){x.classList.toggle('on',x.dataset.type===state.type)});
    document.querySelectorAll('.ptable').forEach(function(t){
      var ok=t.dataset.t===state.type&&(t.dataset.w==='all'||t.dataset.w===state.who);
      t.classList.toggle('on',ok);
    });
  }
  document.querySelectorAll('.toggle button').forEach(function(x){
    x.addEventListener('click',function(){if(x.dataset.who)state.who=x.dataset.who;if(x.dataset.type)state.type=x.dataset.type;upd()});
  });
  if(document.querySelector('.ptable'))upd();

  // contact method switch
  document.querySelectorAll('form.lead').forEach(function(f){
    var inp=f.querySelector('input[name=contact]');
    f.querySelectorAll('input[name=method]').forEach(function(r){
      r.addEventListener('change',function(){
        if(r.value==='tg'){inp.type='text';inp.placeholder='@username';inp.value=''}
        else{inp.type='tel';inp.placeholder='+380';inp.value='+380'}
      });
    });
    f.addEventListener('submit',function(e){
      e.preventDefault();
      if(f.website&&f.website.value)return;
      var data={};new FormData(f).forEach(function(v,k){data[k]=v});
      data.page=location.pathname;
      var btn=f.querySelector('button[type=submit]');btn.disabled=true;
      fetch('/.netlify/functions/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
        .then(function(r){if(r.ok){f.querySelector('.ok').style.display='block';f.reset();return}return r.text().then(function(t){throw t})})
        .catch(function(t){var e=f.querySelector('.err');e.style.display='block';var d=e.querySelector('.dbg');if(!d){d=document.createElement('small');d.className='dbg';d.style.cssText='display:block;margin-top:8px;opacity:.6;font-weight:400;word-break:break-all';e.appendChild(d)}d.textContent=typeof t==='string'?t.slice(0,160):''})
        .finally(function(){btn.disabled=false});
    });
  });
})();
(function(){
  document.documentElement.classList.add('js');
  // scroll reveal
  var els=document.querySelectorAll('main h2, .cards, .price-cards, .revs, .mosaic, .stats, .steps, .inst, .contact-list, .form, .ptables');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(el){if(el.getBoundingClientRect().top>innerHeight){el.classList.add('rv');io.observe(el)}});
  }
  // marquee speeds up while scrolling
  var mq=[].slice.call(document.querySelectorAll('.marquee div')),last=scrollY,boost=1,raf;
  function tick(){boost=Math.max(1,boost*0.94);mq.forEach(function(m){var a=m.getAnimations&&m.getAnimations()[0];if(a)a.playbackRate=boost});if(boost>1.01)raf=requestAnimationFrame(tick);else raf=null}
  addEventListener('scroll',function(){var d=Math.abs(scrollY-last);last=scrollY;boost=Math.min(5,boost+d/60);if(!raf)raf=requestAnimationFrame(tick)},{passive:true});
  // preset direction from ?dir=
  var dir=new URLSearchParams(location.search).get('dir');
  if(dir)document.querySelectorAll('form.lead select[name=direction] option').forEach(function(o){if(o.dataset.s===dir)o.selected=true});
})();
(function(){
  var on=false;try{on=localStorage.getItem('mz-snd')==='1'}catch(e){}
  var btn=document.querySelector('.snd-toggle');if(!btn)return;
  var cache={},cur=null;
  function set(v){on=v;btn.classList.toggle('on',v);btn.setAttribute('aria-pressed',v);try{localStorage.setItem('mz-snd',v?'1':'0')}catch(e){}}
  function play(k){if(!on||!k)return;try{if(cur){cur.pause();cur.currentTime=0}var a=cache[k]||(cache[k]=new Audio('../snd/'+k+'.mp3'));a.volume=.7;a.currentTime=0;var p=a.play();if(p&&p.catch)p.catch(function(){});cur=a}catch(e){}}
  set(on);
  btn.addEventListener('click',function(){set(!on);if(on)play('drums')});
  document.addEventListener('mouseover',function(e){var t=e.target.closest&&e.target.closest('[data-snd]');if(t&&t!==window.__lastSnd){window.__lastSnd=t;play(t.dataset.snd)}});
  document.addEventListener('mouseout',function(e){var t=e.target.closest&&e.target.closest('[data-snd]');if(t&&!t.contains(e.relatedTarget))window.__lastSnd=null});
  window.mzPlay=play;
})();

/* mobile: #signup → scroll straight to the form, not the contact cards */
(function(){
  function toForm(smooth){
    var s=document.getElementById('signup'); if(!s) return false;
    var f=s.querySelector('form'); if(!f || window.innerWidth>900) return false;
    var h=document.querySelector('header'); var off=(h?h.offsetHeight:0)+16;
    window.scrollTo({top:f.getBoundingClientRect().top+window.pageYOffset-off,behavior:smooth?'smooth':'auto'});
    return true;
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]'); if(!a) return;
    var u; try{u=new URL(a.getAttribute('href'),location.href);}catch(_){return;}
    if(u.hash==='#signup'&&u.pathname===location.pathname&&u.search===location.search){
      if(toForm(true)){e.preventDefault(); history.replaceState(null,'','#signup');}
    }
  });
  if(location.hash==='#signup'){
    window.addEventListener('load',function(){setTimeout(function(){toForm(false);},60);setTimeout(function(){toForm(true);},600);});
  }
})();

/* instagram: click a card -> load the embed */
document.addEventListener('click',function(e){
  var c=e.target.closest&&e.target.closest('button.igc[data-ig]'); if(!c) return;
  var path=c.getAttribute('data-ig'), title=c.querySelector('.igt').textContent;
  var w=document.createElement('div'); w.className='igc on';
  var f=document.createElement('iframe');
  f.src='https://www.instagram.com/'+path+'/embed/';
  f.setAttribute('allow','autoplay; encrypted-media; picture-in-picture; fullscreen');
  f.setAttribute('allowfullscreen',''); f.setAttribute('scrolling','no'); f.title=title;
  var a=document.createElement('a'); a.className='igl'; a.href='https://www.instagram.com/'+path+'/'; a.target='_blank'; a.rel='noopener';
  a.textContent=(document.documentElement.lang==='en'?'Open in Instagram':'Відкрити в Instagram')+' ↗';
  w.appendChild(f); w.appendChild(a); c.parentNode.replaceChild(w,c);
});
