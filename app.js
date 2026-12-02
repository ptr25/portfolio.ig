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
 const mailSection = document.getElementById('moments');
 const mailStage = mailSection?.querySelector('.mail-stage');
 const memoryCards = document.getElementById('memory-cards');
 const postcard = document.getElementById('postcard-reveal');
 const mailAction = mailToggle?.querySelector('.mail-action');
 if (mailSection && mailToggle && mailStage && memoryCards && postcard && mailAction) {
  mailToggle.addEventListener('click', () => {
   const open = mailSection.classList.toggle('is-open');
   postcard.hidden = !open;
   memoryCards.setAttribute('aria-hidden', String(!open));
   mailToggle.setAttribute('aria-expanded', String(open));
   mailAction.textContent = open ? 'Close the postcard' : 'A small postcard from Pranathi';
   if (open && mailStage.getBoundingClientRect().top < 12) {
    mailSection.scrollIntoView({block:'start', behavior: reduced ? 'instant' : 'smooth'});
   }
  });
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
 const dockSection = link => link.dataset.section || link.hash.slice(1);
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
     if (dockSection(link) === entry.target.id) link.setAttribute('aria-current', 'location');
     else link.removeAttribute('aria-current');
    });
    if (entry.isIntersecting) requestAnimationFrame(moveHighlight);
   });
  }, {rootMargin:'-30% 0px -55% 0px'});
  navLinks.forEach(link => { const section = document.getElementById(dockSection(link)); if (section) navObserver.observe(section); });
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
 document.querySelectorAll('[data-open-dialog]').forEach(button => {
  const dialog = document.getElementById(button.dataset.openDialog);
  button.addEventListener('click', () => dialog?.showModal());
 });

 document.querySelectorAll('.journey-tabs').forEach(tabList => {
  const tabs = Array.from(tabList.querySelectorAll('button'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const selectTab = selected => {
   tabs.forEach((tab, index) => {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[index].hidden = !active;
   });
  };
  tabList.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
   tab.setAttribute('role', 'tab');
   panels[index].setAttribute('role', 'tabpanel');
   panels[index].setAttribute('aria-labelledby', tab.id);
   panels[index].tabIndex = 0;
   tab.addEventListener('click', () => selectTab(tab));
  });
  tabList.addEventListener('keydown', event => {
   const index = tabs.indexOf(event.target);
   const offsets = { ArrowLeft: -1, ArrowRight: 1 };
   let nextIndex;
   if (event.key === 'Home') nextIndex = 0;
   else if (event.key === 'End') nextIndex = tabs.length - 1;
   else if (event.key in offsets) nextIndex = (index + offsets[event.key] + tabs.length) % tabs.length;
   else return;
   event.preventDefault();
   selectTab(tabs[nextIndex]);
   tabs[nextIndex].focus();
  });
  selectTab(tabs[0]);
 });

 const journey = document.querySelector('.journey');
 const track = document.querySelector('.journey-track');
 const journeyViewport = document.querySelector('.journey-viewport');
 const journeySticky = document.querySelector('.journey-sticky');
 const allowPinnedJourney = window.matchMedia('(prefers-reduced-motion: no-preference)');
 if (journey && track && journeyViewport && journeySticky) {
  const clamp = value => Math.max(0, Math.min(1, value));
  let scheduled = false;
  let scrollRange;

  const updateJourney = () => {
   scheduled = false;
   if (!scrollRange) return;
   const { rest, bloom, entry, travel, sweep, length } = scrollRange;
   const scrolled = -journey.getBoundingClientRect().top;
   const reveal = clamp((Math.min(scrolled, length - scrolled) - rest) / bloom);
   const eased = reveal * reveal * (3 - 2 * reveal);
   const opacity = clamp((reveal - .42) / .52);
   const across = clamp((scrolled - entry) / Math.max(1, sweep));
   journey.style.setProperty('--orb-scale', String(.035 + .965 * eased));
   journey.style.setProperty('--bow-background', String(clamp((reveal - .22) / .68)));
   journey.style.setProperty('--journey-opacity', String(opacity));
   journey.style.setProperty('--journey-interaction', opacity > .9 ? 'auto' : 'none');
   journey.style.setProperty('--journey-x', `${-travel * across}px`);
  };
  const schedule = () => {
   if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(updateJourney);
   }
  };
  const resize = () => {
   const pinned = allowPinnedJourney.matches;
   journey.classList.toggle('is-scroll-driven', pinned);
   if (!pinned) {
    scrollRange = null;
    journey.style.removeProperty('height');
    return;
   }
   const height = journeySticky.clientHeight;
   const rest = Math.round(height * .18);
   const bloom = Math.max(160, Math.round(height * .58));
   const entry = rest + bloom;
   const travel = Math.max(0, track.scrollWidth - journeyViewport.clientWidth);
   const sweep = travel / .9;
   const length = 2 * entry + sweep;
   scrollRange = { rest, bloom, entry, travel, sweep, length };
   journey.style.height = `${height + length}px`;
   schedule();
  };
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', resize);
  allowPinnedJourney.addEventListener('change', resize);
  document.fonts.ready.then(resize);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(journeyViewport);
  track.addEventListener('focusin', event => {
   if (!scrollRange) return;
   const card = event.target.closest('.journey-card');
   if (!card) return;
   const { left, right, top, bottom } = event.target.getBoundingClientRect();
   const isVisible = left >= 0 && right <= innerWidth && top >= 0 && bottom <= innerHeight;
   if (isVisible && Number(journey.style.getPropertyValue('--journey-opacity')) > .9) return;
   const { entry, travel, sweep } = scrollRange;
   const gutter = parseFloat(getComputedStyle(track).paddingLeft);
   const position = clamp((card.offsetLeft - gutter) / Math.max(1, travel));
   const start = scrollY + journey.getBoundingClientRect().top;
   scrollTo({top: start + entry + sweep * position, behavior:'instant'});
   updateJourney();
  });
  resize();
  updateJourney();
 }

})();
