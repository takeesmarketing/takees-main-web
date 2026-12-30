/* ==========================================================================
   TAKEES WEBSITE LANDING PAGE (/website-landing-page/)
   Standalone: this file is only loaded by website-landing-page/index.html.
   ========================================================================== */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '918137890091';
  var LOGOS = [
    ['toothent', 'Toothent'], ['kyma-gold', 'Kyma Gold'], ['feliz-dentistry', 'Feliz Dentistry'],
    ['keycee-constructions', 'Keycee Constructions'], ['the-cakery', 'The Cakery'], ['elor-lighting', 'Elor Lighting'],
    ['vastragni', 'Vastragni'], ['hikaya', 'Hikaya'], ['namma-cafe', 'Namma Cafe'], ['icd', 'iCD'],
    ['aroma-tours-and-travels', 'Aroma Tours and Travels'], ['roomskart', 'Roomskart'], ['snooze-living', 'Snooze Living'],
    ['flyscanner', 'Flyscanner'], ['eqtaad', 'Eqtaad'], ['adaxes', 'Adaxes'], ['sorbete', 'Sorbete'],
    ['specs-mart', 'Specs Mart'], ['zafcon', 'Zafcon'], ['struqta', 'Struqta']
  ];

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* Sends events to Google Tag Manager (dataLayer) and the Meta Pixel */
  function track(event, detail) {
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(Object.assign({ event: event, lp: 'website-landing-page' }, detail || {}));
      if (typeof window.fbq === 'function') {
        if (event === 'generate_lead') window.fbq('track', 'Lead');
        else if (event === 'lp_contact_click') window.fbq('track', 'Contact', { method: detail && detail.method });
      }
    } catch (e) { /* tracking must never break the page */ }
  }

  /* Campaign source (utm_* in the ad link), kept for the visit */
  function campaignInfo() {
    var params = new URLSearchParams(window.location.search);
    var info = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
      if (params.get(k)) info[k] = params.get(k).slice(0, 80);
    });
    try {
      if (Object.keys(info).length) sessionStorage.setItem('lpCampaign', JSON.stringify(info));
      else info = JSON.parse(sessionStorage.getItem('lpCampaign') || '{}');
    } catch (e) { /* storage blocked */ }
    return info;
  }

  /* Client logos, written twice so the strip loops without a gap */
  function initLogos() {
    var html = LOGOS.map(function (l) {
      return '<img src="/assets/images/clients/' + l[0] + '-logo.png" alt="' + l[1] + '" loading="lazy" height="46">';
    }).join('');
    $('#lpLogoTrack').innerHTML = html + html.replace(/alt="[^"]*"/g, 'alt="" aria-hidden="true"');
  }

  /* Hero: choose which website scrolls in the browser window */
  function initStage() {
    var stage = $('#wlStage'), pause = $('#wlPause');
    var load = function (img) { if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; } };
    $$('.wl-pick button').forEach(function (btn) {
      // A website's pictures are fetched only when someone is about to open it
      var fetchIt = function () { $$('[data-src]', stage).forEach(function (img) { if (img.dataset.site === btn.dataset.pick) load(img); }); };
      btn.addEventListener('pointerenter', fetchIt);
      btn.addEventListener('focus', fetchIt);
      btn.addEventListener('click', function () {
        $$('.wl-pick button').forEach(function (b) {
          b.classList.toggle('is-on', b === btn);
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        $$('[data-site]', stage).forEach(function (img) {
          var on = img.dataset.site === btn.dataset.pick;
          if (on) load(img);
          img.classList.toggle('is-on', on);
        });
        $('.wl-screen', stage).scrollTop = 0;
        $('.wl-browser__url', stage).textContent = btn.dataset.url;
      });
    });
    pause.addEventListener('click', function () {
      var paused = stage.classList.toggle('is-paused');
      pause.setAttribute('aria-label', paused ? 'Play the website preview' : 'Pause the website preview');
    });
  }

  /* Website check: the points left unticked go into the enquiry */
  function initCheck() {
    var boxes = $$('.wl-list input');
    var update = function () {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      $('#wlScore').textContent = n;
      $('#wlVerdict').textContent =
        n === boxes.length ? 'Your website is in good shape. Talk to us when you want more visitors on it.' :
        n >= 4 ? 'Nearly there. A few fixes can bring you more enquiries.' :
        n >= 1 ? 'These gaps can cost you customers. A redesign can fix them.' :
        'No website yet? That is fine. We can start from zero.';
    };
    boxes.forEach(function (b) { b.addEventListener('change', update); });
    update();
    $('#wlCheckSend').addEventListener('click', function () {
      var ticked = boxes.filter(function (b) { return b.checked; });
      var missing = boxes.filter(function (b) { return !b.checked; }).map(function (b) { return b.value; });
      var box = $('#lpMessage');
      if (ticked.length && missing.length && !box.value.trim()) box.value = 'My website needs: ' + missing.join(', ') + '.';
      if (ticked.length && !$('#lpType').value) $('#lpType').value = 'Redesign my website';
      track('lp_website_check', { score: ticked.length });
    });
  }

  /* The site has no mail server, so the enquiry opens in WhatsApp with
     every filled-in field, ready for the visitor to tap Send. */
  function initForm() {
    var form = $('#lpForm'), feedback = $('#lpFeedback');
    var labels = { name: 'Name', phone: 'Phone', business: 'Business', type: 'I need', site: 'Current website', message: 'Details' };

    form.addEventListener('input', function (e) {
      var field = e.target.closest('.lp-field');
      if (field) field.classList.remove('is-invalid');
    });
    function fail(input, text) {
      input.closest('.lp-field').classList.add('is-invalid');
      input.focus();
      feedback.className = 'lp-form__feedback is-error';
      feedback.textContent = text;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      if (!f.name.value.trim()) return fail(f.name, 'Please enter your name.');
      if (f.phone.value.replace(/\D/g, '').length < 8) return fail(f.phone, 'Please enter a valid phone number.');

      var lines = ['Hi Takees Marketing, I would like to talk about a website.', ''];
      Object.keys(labels).forEach(function (key) {
        var v = f[key].value.trim();
        if (v) lines.push(labels[key] + ': ' + v);
      });
      var camp = campaignInfo();
      var from = [camp.utm_source, camp.utm_campaign].filter(Boolean).join(' / ');
      lines.push('', 'Sent from the Takees website page' + (from ? ' (' + from + ')' : ''));
      var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));

      track('generate_lead', { method: 'form', service: f.type.value || 'Website' });
      var win = window.open(url, '_blank');
      if (win) win.opener = null;

      feedback.className = 'lp-form__feedback is-ok';
      feedback.textContent = win ? 'WhatsApp has opened with your details. Tap Send there and we will reply soon. ' : 'Your enquiry is ready. ';
      var a = document.createElement('a');
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = win ? 'Open WhatsApp again' : 'Open WhatsApp to send it';
      feedback.appendChild(a);
    });
  }

  /* Header line, phone bar and contact clicks */
  function initChrome() {
    var header = $('#lpHeader'), bar = $('#lpMobileBar'), hero = $('.wl-hero'), contact = $('#contact');
    var onScroll = function () {
      var y = window.scrollY, c = contact.getBoundingClientRect(), h = window.innerHeight;
      header.classList.toggle('is-scrolled', y > 8);
      bar.classList.toggle('is-shown', y > hero.offsetHeight * 0.6 && !(c.top < h * 0.6 && c.bottom > h * 0.4));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    $('#lpYear').textContent = new Date().getFullYear();
    document.addEventListener('click', function (e) {
      var link = e.target.closest('[data-track]');
      if (link) track('lp_contact_click', { method: link.dataset.track });
    });
  }

  campaignInfo();
  initLogos();
  initStage();
  initCheck();
  initForm();
  initChrome();
})();
