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
  const links = [...dock.querySelectorAll('a[href^="#"]')];
  const labels = links.map(link => link.querySelector('span'));
  const sections = links.map(link => ({
   link,
   section: document.getElementById(link.hash.slice(1))
  })).filter(({ section }) => section);
  let current = dock.querySelector('[aria-current]');
  let navigating = false;
  let settleTimer;
  let frame = 0;

  const measureLabels = () => {
   const range = document.createRange();
   const widths = labels.map(label => {
    range.selectNodeContents(label);
    return Math.ceil(range.getBoundingClientRect().width);
   });
   labels.forEach((label, index) => {
    label.style.setProperty('--dock-label-width', `${widths[index]}px`);
   });
  };

  const select = link => {
   if (current === link) return;
   current?.removeAttribute('aria-current');
   link.setAttribute('aria-current', 'location');
   current = link;
  };

  const syncDock = () => {
   frame = 0;
   const visible = scrollY > Math.min(hero.offsetHeight * .55, 480);
   dock.classList.toggle('dock-visible', visible);
   dock.inert = !visible;
   if (navigating) return;

   if (visible && scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
    select(sections.at(-1).link);
    return;
   }

   const readingLine = innerHeight * .35;
   let nearest = -Infinity;
   let active = links[0];
   for (const { link, section } of sections) {
    const { top } = section.getBoundingClientRect();
    if (top <= readingLine && top > nearest) {
     nearest = top;
     active = link;
    }
   }
   select(active);
  };

  const scheduleSync = () => {
   if (!frame) frame = requestAnimationFrame(syncDock);
  };
  const finishNavigation = () => {
   clearTimeout(settleTimer);
   navigating = false;
   scheduleSync();
  };
  const waitForScrollToSettle = () => {
   clearTimeout(settleTimer);
   settleTimer = setTimeout(finishNavigation, 150);
  };
  const startNavigation = link => {
   // Keep the destination selected while native smooth scrolling passes other sections.
   select(link);
   navigating = true;
   waitForScrollToSettle();
  };

  links.forEach(link => link.addEventListener('click', event => {
   if (event.defaultPrevented || event.button !== 0 ||
       event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
   startNavigation(link);
  }));
  addEventListener('hashchange', () => {
   const destination = links.find(link => link.hash === location.hash);
   if (destination) startNavigation(destination);
   else finishNavigation();
  });
  addEventListener('scroll', () => {
   if (navigating) waitForScrollToSettle();
   scheduleSync();
  }, {passive:true});
  addEventListener('wheel', finishNavigation, {passive:true});
  addEventListener('touchmove', finishNavigation, {passive:true});
  addEventListener('resize', () => {
   measureLabels();
   scheduleSync();
  });
  document.fonts.ready.then(measureLabels);
  measureLabels();
  syncDock();
 }
 const rabbitHole = document.getElementById('rabbit-hole');
 if (rabbitHole) {
  const headline = rabbitHole.querySelector('.rabbit-hole-headline a');
  const shuffle = rabbitHole.querySelector('.rabbit-hole-shuffle');
  const dot = rabbitHole.querySelector('.rabbit-hole-dot');
  const api = 'https://hacker-news.firebaseio.com/v0';
  let stories = [];
  let remaining = [];
  let currentId;

  const getHackerNews = async (path, signal) => {
   const response = await fetch(`${api}/${path}`, {cache:'no-store', signal});
   if (!response.ok) throw new Error('Hacker News feed unavailable');
   return response.json();
  };
  const showStory = ({ id, title, url }) => {
   currentId = id;
   headline.textContent = title;
   headline.title = title;
   headline.href = /^https?:\/\//i.test(url || '') ? url : `https://news.ycombinator.com/item?id=${id}`;
  };
  const setFeedStatus = (live, label) => {
   rabbitHole.classList.toggle('is-live', live);
   dot.setAttribute('aria-label', label);
   dot.title = label;
  };
  const refreshStories = async () => {
   try {
    const signal = AbortSignal.timeout?.(10000);
    const ids = await getHackerNews('topstories.json', signal);
    const items = await Promise.allSettled(ids.slice(0, 12).map(id => getHackerNews(`item/${id}.json`, signal)));
    const fresh = items.map(item => item.value).filter(story =>
     story?.type === 'story' && !story.dead && !story.deleted &&
     Number.isSafeInteger(story.id) && typeof story.title === 'string' && story.title.trim()
    );
    if (!fresh.length) throw new Error('No trending stories available');

    stories = fresh;
    showStory(stories.find(story => story.id !== currentId) || stories[0]);
    remaining = stories.filter(story => story.id !== currentId);
    shuffle.disabled = stories.length < 2;
    setFeedStatus(true, 'Live Hacker News feed');
   } catch {
    if (!stories.length) headline.textContent = 'Browse Hacker News ↗';
    setFeedStatus(false, stories.length ? 'Showing the last update' : 'Hacker News feed unavailable');
   }
  };

  shuffle.addEventListener('click', () => {
   if (!remaining.length) remaining = stories.filter(story => story.id !== currentId);
   if (!remaining.length) return;
   const [story] = remaining.splice(Math.floor(Math.random() * remaining.length), 1);
   showStory(story);
  });
  headline.textContent = 'Finding a story…';
  refreshStories();
  setInterval(refreshStories, 15 * 60 * 1000);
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
