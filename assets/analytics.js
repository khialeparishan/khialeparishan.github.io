(() => {
  'use strict';
  // Local previews must not add visits to the live site's statistics.
  if (location.hostname !== 'khialeparishan.github.io') return;
  const endpoint = 'https://khialeparishan.goatcounter.com';
  const path = location.pathname === '/index.html' ? '/' : location.pathname;
  window.goatcounter = {path};
  const tracker = document.createElement('script');
  tracker.src = 'https://gc.zgo.at/count.js';
  tracker.async = true;
  tracker.dataset.goatcounter = endpoint + '/count';
  tracker.addEventListener('load', trackReading);
  document.head.append(tracker);

  const counter = document.querySelector('#poem-view-count');
  if (counter) {
    fetch(endpoint + '/counter/' + encodeURIComponent(path) + '.json')
      .then(response => {
        if (!response.ok) throw new Error('Counter unavailable');
        return response.json();
      })
      .then(data => {
        if (data.count === undefined || data.count === null) return;
        counter.textContent = String(data.count).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
        counter.closest('.poem-stats').hidden = false;
      })
      .catch(() => {}); // Keep unavailable statistics hidden, rather than showing zero.
  }

  function trackReading() {
    const poem = document.querySelector('.poem');
    const lastVerse = poem && poem.querySelector('.beit:last-child');
    const gc = window.goatcounter;
    if (!lastVerse || !gc || !gc.count || gc.filter()) return;
    const key = 'estimated-read:' + path;
    try { if (sessionStorage.getItem(key)) return; } catch (_) {}
    let visible = false;
    let reachedEnd = false;
    let activeTime = 0;
    let previous = performance.now();
    let sent = false;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === poem) visible = entry.isIntersecting;
        if (entry.target === lastVerse && entry.isIntersecting && !document.hidden) reachedEnd = true;
      }
    });
    observer.observe(poem);
    observer.observe(lastVerse);
    const timer = setInterval(() => {
      const now = performance.now();
      if (!document.hidden && visible && document.hasFocus()) activeTime += Math.min(now - previous, 1000);
      previous = now;
      if (sent || activeTime < 30000 || !reachedEnd) return;
      sent = true;
      gc.count({path: 'estimated-read-' + path, title: 'Estimated poem read (30 seconds and final couplet seen)', event: true});
      try { sessionStorage.setItem(key, '1'); } catch (_) {}
      clearInterval(timer);
      observer.disconnect();
    }, 1000);
  }
})();
