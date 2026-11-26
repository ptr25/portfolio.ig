(() => {
 const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const intro = document.getElementById('intro');
 let timer;
 const done = () => {intro.hidden=true;document.body.classList.remove('intro-running');clearTimeout(timer)};
 const play = () => {if(reduced){done();return}intro.hidden=false;intro.classList.remove('is-leaving');intro.style.animation='none';void intro.offsetWidth;intro.style.animation='';intro.querySelector('.signature').getAnimations({subtree:true}).forEach(a=>a.currentTime=0);document.body.classList.add('intro-running');timer=setTimeout(done,4400)};
 document.getElementById('skip-intro').addEventListener('click',done);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')done()});
 document.getElementById('replay')?.addEventListener('click',()=>{window.scrollTo({top:0,behavior:'instant'});play()});
 play();
 document.fonts.ready.then(()=>{if(!intro.hidden){const signature=intro.querySelector('.signature');signature.getAnimations({subtree:true}).forEach(a=>a.currentTime=0)}});
 document.getElementById('github-days').textContent=Math.floor((Date.now()-Date.UTC(2020,2,30))/86400000).toLocaleString('en-IN');
 if('IntersectionObserver' in window){const ob=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');ob.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>ob.observe(el))}else{document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'))}

 // Trigger all four contact tiles together when the grid enters view.
 if (!reduced && 'IntersectionObserver' in window) {
  const grid = document.querySelector('.contact-grid');
  if (grid) {
   const contactObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
     if (entry.isIntersecting && entry.intersectionRatio >= .2) {
      grid.classList.add('contact-arriving');
     } else if (!entry.isIntersecting) {
      grid.classList.remove('contact-arriving');
     }
    });
   }, {threshold: [0, .2]});
   contactObserver.observe(grid);
  }
 }

 const mailToggle = document.getElementById('mail-toggle');
 const mailStage = document.getElementById('mail-stage');
 const memoryCards = document.getElementById('memory-cards');
 if (mailToggle && mailStage && memoryCards) {
  mailToggle.addEventListener('click', () => {
   const isOpen = mailToggle.getAttribute('aria-expanded') !== 'true';
   mailToggle.setAttribute('aria-expanded', String(isOpen));
   mailStage.classList.toggle('is-open', isOpen);
   memoryCards.setAttribute('aria-hidden', String(!isOpen));
   mailToggle.firstChild.textContent = isOpen ? 'Close the envelope ' : 'Open the envelope ';
  });
 }

 const laptopToggle = document.getElementById('laptop-toggle');
 const techPaper = document.getElementById('tech-paper');
 const paperClose = document.getElementById('paper-close');
 if (laptopToggle && techPaper && paperClose) {
  const setPaper = open => {
   techPaper.hidden = !open;
   laptopToggle.setAttribute('aria-expanded', String(open));
   laptopToggle.setAttribute('aria-label', open ? 'Close tech stack' : 'Open tech stack');
   laptopToggle.classList.toggle('is-open', open);
  };
  laptopToggle.addEventListener('click', () => setPaper(techPaper.hidden));
  paperClose.addEventListener('click', () => { setPaper(false); laptopToggle.focus(); });
 }
 const dock = document.querySelector('.section-dock');
 const hero = document.getElementById('home');
 if (dock && hero) {
  const updateDock = () => {
   const visible = window.scrollY > Math.min(hero.offsetHeight * .55, 480);
   dock.classList.toggle('dock-visible', visible);
   dock.inert = !visible;
  };
  addEventListener('scroll', updateDock, {passive:true});
  addEventListener('resize', updateDock);
  updateDock();
 }
 const navLinks = document.querySelectorAll('.section-dock a');
 const highlight = document.querySelector('.dock-highlight');
 const moveHighlight = () => {
  const current = dock?.querySelector('a[aria-current]');
  if (!current || !highlight) return;
  const dockRect = dock.getBoundingClientRect();
  const linkRect = current.getBoundingClientRect();
  highlight.style.transform = `translateX(${linkRect.left - dockRect.left + dock.scrollLeft - dock.clientLeft}px)`;
  highlight.style.width = `${linkRect.width}px`;
  highlight.style.height = `${linkRect.height}px`;
  highlight.style.top = `${linkRect.top - dockRect.top - dock.clientTop}px`;
 };
 if (dock && highlight) {
  moveHighlight();
  requestAnimationFrame(() => highlight.classList.add('ready'));
  if ('ResizeObserver' in window) { const observer = new ResizeObserver(moveHighlight); observer.observe(dock); navLinks.forEach(link => observer.observe(link)); }
  addEventListener('resize', moveHighlight);
  dock.addEventListener('scroll', moveHighlight, {passive:true});
 }
 if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(entries => {
   entries.forEach(entry => {
    if (entry.isIntersecting) navLinks.forEach(link => {
     if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
     else link.removeAttribute('aria-current');
    });
    if (entry.isIntersecting) requestAnimationFrame(moveHighlight);
   });
  }, {rootMargin:'-30% 0px -55% 0px'});
  navLinks.forEach(link => { const section = document.querySelector(link.getAttribute('href')); if (section) navObserver.observe(section); });
 }
 const trackEl = document.getElementById('spotify-track');
 const artistEl = document.getElementById('spotify-artist');
 if (trackEl && artistEl) {
  const updateListening = async () => {
   try {
    const response = await fetch('https://pranathi-spotify-now.onrender.com/now-playing', {cache:'no-store'});
    if (!response.ok) throw new Error('unavailable');
    const data = await response.json();
    if (data.status === 'playing' && data.title && data.artist) {
     trackEl.textContent = data.title;
     artistEl.textContent = data.artist;
    } else {
     trackEl.textContent = data.status === 'idle' ? 'taking a music break' : 'music is offline';
     artistEl.textContent = 'on Spotify ♫';
    }
   } catch { trackEl.textContent = 'music is offline'; artistEl.textContent = 'on Spotify ♫'; }
  };
  updateListening(); setInterval(updateListening, 60000);
 }
 const crevixDialog = document.querySelector('.crevix-dialog');
 document.querySelector('.crevix-trigger')?.addEventListener('click', () => crevixDialog?.showModal());
 const journey = document.querySelector('.journey');
 const track = document.querySelector('.journey-track');
 if (journey && track && !reduced) {
  let scheduled = false;
  const resizeJourney = () => { const travel = Math.max(0, track.scrollWidth - innerWidth); journey.style.height = `${innerHeight + travel / .72}px`; };
  resizeJourney();
  const updateJourney = () => {
   const rect = journey.getBoundingClientRect();
   const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, journey.offsetHeight - innerHeight)));
   const travel = Math.max(0, track.scrollWidth - innerWidth);
   journey.style.setProperty('--orb-scale', String(Math.min(1, .025 + progress * 8)));
   journey.style.setProperty('--bow-background', String(Math.min(1, Math.max(0, (progress - .015) * 15))));
   journey.style.setProperty('--journey-opacity', String(Math.min(1, Math.max(0, (progress - .04) * 9))));
   journey.style.setProperty('--journey-x', `${-travel * Math.min(1, Math.max(0, (progress - .16) / .72))}px`);
   scheduled = false;
  };
  const schedule = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(updateJourney); } };
  addEventListener('scroll', schedule, {passive:true}); addEventListener('resize', () => { resizeJourney(); schedule(); });
  track.addEventListener('focusin', event => { const card = event.target.closest('.journey-card'); if (!card) return; const travel = Math.max(1, track.scrollWidth - innerWidth); const position = Math.max(0, Math.min(1, (card.offsetLeft - innerWidth * .15) / travel)); window.scrollTo({top: window.scrollY + journey.getBoundingClientRect().top + (journey.offsetHeight - innerHeight) * (.16 + .72 * position), behavior:'smooth'}); });
  updateJourney();
 }

})();
