// Register plugins safely
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
}

// Grapheme-aware typewriter
function splitGraphemes(text){
  if (typeof Intl!=='undefined' && Intl.Segmenter){
    const seg=new Intl.Segmenter('en',{granularity:'grapheme'});
    return Array.from(seg.segment(text),s=>s.segment);
  }
  return Array.from(text);
}
function typewrite(el,text,base=22){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!el) return Promise.resolve();
  if(reduce || !text){ el.textContent=text||''; return Promise.resolve(); }
  const units=splitGraphemes(text); el.textContent='';
  return new Promise(res=>{
    let i=0;
    const step=()=>{ if(i>=units.length) return res(); el.textContent+=units[i++]; setTimeout(step, /[.,!?…]/.test(units[i-1])? base*2.2: base); };
    setTimeout(step,240);
  });
}

// Intro animation
function startIntro(){
  const hero=document.getElementById('hero');
  if(!hero || !window.gsap) return;
  gsap.timeline({defaults:{ease:'power3.out'}})
    .fromTo(hero,{opacity:0,y:16},{opacity:1,y:0,duration:0.7})
    .fromTo('.silhouette--dog',{opacity:0,y:10},{opacity:.12,y:0,duration:0.8},'-=0.4')
    .fromTo('.silhouette--cat',{opacity:0,y:10},{opacity:.12,y:0,duration:0.8},'-=0.6');
}

// Orbs ambience
function spawnOrb(){
  const wrap=document.querySelector('.orbs'); if(!wrap || !window.gsap) return;
  const orb=document.createElement('div');
  const size=gsap.utils.random(6,16);
  orb.className='orb';
  orb.style.width=`${size}px`; orb.style.height=`${size}px`;
  orb.style.left=`${gsap.utils.random(8,92)}%`; orb.style.top='105%';
  orb.style.background=`radial-gradient(circle at 30% 30%, rgba(240,198,116,.75), rgba(240,198,116,0) 60%)`;
  wrap.appendChild(orb);
  gsap.fromTo(orb,{y:0,opacity:0},{y:gsap.utils.random(-window.innerHeight*.9,-window.innerHeight*.6),opacity:gsap.utils.random(.18,.42),duration:gsap.utils.random(8,14),ease:'sine.inOut',onComplete:()=>orb.remove()});
}

// Ink reveal
function inkReveal(){
  const el=document.querySelector('.ink-reveal');
  if(!el || !window.gsap) return;
  const tl=gsap.timeline();
  tl.to(el,{opacity:1,duration:.2})
    .to({},{
      duration:2.2,
      onUpdate(){
        const p=this.progress(); const r=Math.round(100+p*140);
        const mask=`radial-gradient(circle ${r}px at 50% 60%, black 60%, transparent 62%)`;
        el.style.webkitMaskImage=mask; el.style.maskImage=mask;
      }
    },0);
  return tl;
}

// Aftershock show/hide
async function runCopySequence(){
  const h=document.getElementById('headline');
  const s=document.getElementById('subline');
  const a=document.querySelector('.aftershock');
  const i=document.querySelector('.ink-reveal');
  const ht=h?.dataset.text||'', st=s?.dataset.text||'', at=a?.dataset.text||'';

  await typewrite(h,ht,20);
  await new Promise(r=>setTimeout(r,160));
  await typewrite(s,st,16);

  if(a){
    a.style.opacity=1; a.style.filter='blur(0px)';
    await typewrite(a,at,16);
    await new Promise(r=>setTimeout(r,1200));
    gsap.to(a,{opacity:0,filter:'blur(6px)',duration:1.2,ease:'sine.inOut'});
  }
  setTimeout(()=>{ if(i) inkReveal(); }, 700);
}

// Scroll hint: smooth scroll to #toast
function initScrollHint(){
  const btn=document.getElementById('scrollHint');
  const target=document.getElementById('toast');
  if(!btn || !target) return;
  btn.addEventListener('click',()=>{
    target.scrollIntoView({behavior:'smooth',block:'start'});
  });
}

// Beer animation
function initBeer(){
  const beer=document.querySelector('.beer'); if(!beer || !window.gsap) return;
  const fill=beer.querySelector('.beer-fill');
  const foam=beer.querySelector('.beer-foam');
  const bubblesWrap=beer.querySelector('.bubbles');

  // Fill timeline
  const tl=gsap.timeline({defaults:{ease:'power2.out'}});
  tl.fromTo(fill,{height:'0%'},{height:'72%', duration:1.4})
    .to(foam, { '--level':'72%', duration:0.001 }, 0);

  // spawn bubbles periodically
  const spawn=()=>{
    const b=document.createElement('span');
    const size=gsap.utils.random(4,9);
    b.style.position='absolute';
    b.style.left=gsap.utils.random(12,88)+'%';
    b.style.bottom='0%';
    b.style.width=size+'px';
    b.style.height=size+'px';
    b.style.borderRadius='50%';
    b.style.background='rgba(255,255,255,.85)';
    b.style.filter='blur(.2px)';
    b.style.opacity='0';
    bubblesWrap.appendChild(b);
    gsap.to(b,{y:gsap.utils.random(-220,-260), opacity:gsap.utils.random(.3,.8), duration:gsap.utils.random(2.2,3.2), ease:'sine.out',
      onComplete:()=>b.remove()});
  };
  const bubbleTimer=setInterval(spawn, 180);

  // Cleanup on nav away
  window.addEventListener('beforeunload', ()=>clearInterval(bubbleTimer));
}

// Messages: floating notes + parallax
function initNotes(){
  const notes=Array.from(document.querySelectorAll('.note')); if(!notes.length || !window.gsap) return;
  gsap.fromTo(notes,{y:12,opacity:0},{y:0,opacity:1,duration:0.9,ease:'power2.out',stagger:0.08});

  const hero=document.getElementById('hero');
  if(hero){
    let raf=0;
    hero.addEventListener('pointermove',e=>{
      cancelAnimationFrame(raf);
      raf=requestAnimationFrame(()=>{
        const r=hero.getBoundingClientRect();
        const rx=(e.clientX - (r.left + r.width/2))/(r.width/2);
        const ry=(e.clientY - (r.top + r.height/2))/(r.height/2);
        notes.forEach(n=>{
          const depth=parseFloat(n.getAttribute('data-depth')||'0.7');
          gsap.to(n,{x:rx*20*depth,y:ry*12*depth,duration:0.4,ease:'sine.out'});
        });
      });
    });
  }
}

// Page bootstrap
document.addEventListener('DOMContentLoaded', async ()=>{
  const page=document.body.dataset.page||'home';

  // Ambient orbs
  setInterval(spawnOrb, 1400);

  if(page==='home'){
    startIntro();
    runCopySequence();
    initScrollHint();
    initBeer();

    // CTA to messages
    const cta=document.getElementById('toMessages');
    if(cta){ cta.addEventListener('click',()=>window.location.assign('messages.html')); }

    // Optional: Scroll-trigger the beer fill again if user scrolls back
    if (window.ScrollTrigger){
      ScrollTrigger.create({
        trigger: '.toast',
        start: 'top 80%',
        onEnter: ()=>initBeer()
      });
    }
  }

  if(page==='messages'){
    startIntro();
    initNotes();
    // Flying hearts
(function spawnHearts(){
  const layer = document.querySelector('.hearts-layer');
  if (!layer) return;
  const heart = document.createElement('div');
  heart.className = 'heart';
  const size = gsap.utils.random(14, 34);
  heart.style.width = heart.style.height = `${size}px`;
  heart.style.left = gsap.utils.random(0, 96) + '%';
  heart.style.animationDuration = gsap.utils.random(8, 16) + 's';
  heart.style.animationDelay = '-' + gsap.utils.random(0, 8) + 's';
  layer.appendChild(heart);
  setTimeout(()=> heart.remove(), 17000);
  setTimeout(spawnHearts, gsap.utils.random(500, 1200));
})();

  }
});
