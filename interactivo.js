// Interacción de la guía. Todo funciona con teclado y, si el teléfono pide menos movimiento,
// el carrusel no avanza solo y nada se anima. Sin este archivo la página se lee entera igual.
(function () {
  'use strict';
  var reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var ICONO = {
    pausa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    seguir: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>',
    cerrar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    arriba: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m0 0-6 6m6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lupa: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    corazon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 6.1 12.3 6.4 12.6a.8.8 0 0 0 1.2 0C12.9 21.3 19 14.2 19 9a7 7 0 0 0-7-7Zm0 9.6A2.6 2.6 0 1 1 12 6.4a2.6 2.6 0 0 1 0 5.2Z"/></svg>'
  };
  var maps = function (q) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); };

  /* ---- Barra de progreso, botón arriba y sección activa ---- */
  var progreso = $('.progreso'), arriba = $('.arriba');
  if (arriba) { arriba.innerHTML = ICONO.arriba; arriba.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reducir ? 'auto' : 'smooth' }); }); }
  function alDesplazar() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    if (progreso) progreso.style.transform = 'scaleX(' + (max > 0 ? h.scrollTop / max : 0) + ')';
    if (arriba) arriba.classList.toggle('visible', h.scrollTop > window.innerHeight);
  }
  window.addEventListener('scroll', alDesplazar, { passive: true }); alDesplazar();
  if ('IntersectionObserver' in window) {
    var enlaces = $$('.barra a');
    var obsSec = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        enlaces.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id ? 'true' : 'false'); });
        var act = $('.barra a[aria-current="true"]'), caja = $('.barra-dentro'); if (act && caja) caja.scrollLeft = act.offsetLeft - (caja.clientWidth - act.offsetWidth) / 2;
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    enlaces.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) obsSec.observe(s); });
  }

  /* ---- Carrusel de la portada ---- */
  var diapos = $$('.diapo'), puntos = $('.puntos'), pausa = $('.pausa'), actual = 0, temporizador = null, pausado = reducir;
  function mostrar(i) {
    actual = (i + diapos.length) % diapos.length;
    diapos.forEach(function (d, j) { d.classList.toggle('activa', j === actual); d.setAttribute('aria-hidden', j === actual ? 'false' : 'true'); });
    $$('button', puntos).forEach(function (b, j) { b.setAttribute('aria-current', j === actual ? 'true' : 'false'); });
  }
  function programar() { clearInterval(temporizador); if (!pausado) temporizador = setInterval(function () { mostrar(actual + 1); }, 5500); }
  function pintarPausa() { pausa.innerHTML = pausado ? ICONO.seguir : ICONO.pausa; pausa.setAttribute('aria-label', pausado ? 'Seguir pasando las fotos' : 'Pausar las fotos'); }
  if (diapos.length && puntos && pausa) {
    diapos.forEach(function (d, j) {
      var b = document.createElement('button'); b.type = 'button';
      b.setAttribute('aria-label', 'Foto ' + (j + 1) + ': ' + (d.querySelector('figcaption') || {}).textContent);
      b.addEventListener('click', function () { mostrar(j); programar(); });
      puntos.appendChild(b);
    });
    pausa.addEventListener('click', function () { pausado = !pausado; pintarPausa(); programar(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearInterval(temporizador); else programar(); });
    pintarPausa(); mostrar(0); programar();
  }

  /* ---- Visor de fotos ---- */
  var visor = $('.visor');
  if (visor && visor.showModal) {
    var vImg = $('img', visor), vPie = $('p', visor), vCerrar = $('.cerrar', visor);
    vCerrar.innerHTML = ICONO.cerrar;
    vCerrar.addEventListener('click', function () { visor.close(); });
    visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
    $$('main .foto').forEach(function (f) {
      var img = $('img', f); if (!img) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ampliar';
      b.setAttribute('aria-label', 'Ampliar la foto: ' + img.alt); b.innerHTML = ICONO.lupa;
      b.addEventListener('click', function () { vImg.src = img.currentSrc || img.src; vImg.alt = img.alt; vPie.textContent = img.alt; visor.showModal(); });
      f.appendChild(b);
      img.style.cursor = 'zoom-in'; img.addEventListener('click', function () { b.click(); });
    });
  }

  /* ---- Quiero ir + Mi ruta (se guarda en este teléfono) ---- */
  var CLAVE = 'guia-caracas-hatillo-ruta', ruta = [];
  try { ruta = JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch (e) { ruta = []; }
  var panel = $('.panel-ruta'), botonRuta = $('.mi-ruta-boton'), contador = $('.contador');
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(ruta)); } catch (e) {} }
  function consulta(nombre) { var l = (window.LUGARES || []).filter(function (x) { return x.n === nombre; })[0]; return l ? l.q : nombre; }
  function pintarRuta() {
    contador.textContent = ruta.length;
    if (botonRuta && panel && panel.showModal) botonRuta.hidden = ruta.length === 0;
    $$('.quiero').forEach(function (b) {
      var si = ruta.indexOf(b.dataset.lugar) !== -1;
      b.setAttribute('aria-pressed', si ? 'true' : 'false');
      b.lastChild.textContent = si ? 'En mi ruta' : 'Quiero ir';
    });
    if (!panel) return;
    var lista = $('.ruta-lista', panel); lista.innerHTML = '';
    ruta.forEach(function (n) {
      var li = document.createElement('li');
      li.innerHTML = '<span></span><span class="ruta-acc"><a class="como-llegar" target="_blank" rel="noopener">' + ICONO.pin + 'Llegar</a><button type="button" class="quitar">' + ICONO.cerrar + '</button></span>';
      li.firstChild.textContent = n;
      $('a', li).href = maps(consulta(n));
      $('.quitar', li).setAttribute('aria-label', 'Quitar ' + n + ' de mi ruta');
      $('.quitar', li).addEventListener('click', function () { ruta.splice(ruta.indexOf(n), 1); guardar(); pintarRuta(); });
      lista.appendChild(li);
    });
    $('.ruta-vacia', panel).hidden = ruta.length > 0;
    var gm = $('.ruta-maps', panel), vaciar = $('.ruta-vaciar', panel);
    gm.hidden = vaciar.hidden = ruta.length === 0;
    if (ruta.length) {
      var paradas = ruta.map(consulta), destino = paradas[paradas.length - 1];
      var u = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(destino);
      if (paradas.length > 1) u += '&waypoints=' + encodeURIComponent(paradas.slice(0, -1).join('|'));
      gm.href = u;
    }
  }
  $$('.lugar').forEach(function (art) {
    var b = $('.quiero', art); if (!b) return;
    b.dataset.lugar = $('h3', art).textContent.trim();
    b.addEventListener('click', function () {
      var i = ruta.indexOf(b.dataset.lugar);
      if (i === -1) ruta.push(b.dataset.lugar); else ruta.splice(i, 1);
      guardar(); pintarRuta();
      if (!reducir) { [b, botonRuta].forEach(function (x) { x.classList.remove('late'); void x.offsetWidth; x.classList.add('late'); }); }
    });
  });
  if (panel && panel.showModal) {
    var pc = $('.cerrar', panel); pc.innerHTML = ICONO.cerrar;
    pc.addEventListener('click', function () { panel.close(); });
    panel.addEventListener('click', function (e) { if (e.target === panel) panel.close(); });
    botonRuta.addEventListener('click', function () { pintarRuta(); panel.showModal(); });
    $('.ruta-vaciar', panel).addEventListener('click', function () { ruta = []; guardar(); pintarRuta(); });
  } else if (botonRuta) { botonRuta.hidden = true; }
  pintarRuta();

  /* ---- Mapa (Leaflet + OpenStreetMap) ---- */
  function iniciarMapa() {
    var caja = document.getElementById('mapa');
    if (!caja || !window.L || !window.LUGARES) return;
    var mapa = L.map(caja, { scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(mapa);
    var grupos = { dc: L.featureGroup().addTo(mapa), eh: L.featureGroup().addTo(mapa) }, cuenta = { dc: 0, eh: 0 };
    window.LUGARES.forEach(function (l) {
      cuenta[l.d] += 1;
      var icono = L.divIcon({ className: '', html: '<div class="pin ' + l.d + '"><span>' + cuenta[l.d] + '</span></div>', iconSize: [34, 34], iconAnchor: [17, 41], popupAnchor: [0, -38] });
      var div = document.createElement('div');
      var t = document.createElement('strong'); t.textContent = l.n; div.appendChild(t);
      var a = document.createElement('a'); a.className = 'como-llegar'; a.target = '_blank'; a.rel = 'noopener'; a.href = maps(l.q); a.innerHTML = ICONO.pin + 'Cómo llegar'; div.appendChild(a);
      L.marker([l.lat, l.lon], { icon: icono, title: l.n, alt: l.n }).bindPopup(div).addTo(grupos[l.d]);
    });
    function encuadrar(f) {
      var g = f === 'todos' ? L.featureGroup([grupos.dc, grupos.eh]) : grupos[f];
      mapa.fitBounds(g.getBounds(), { padding: [40, 40], maxZoom: 17 });
    }
    $$('.mapa-leyenda button').forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.dataset.filtro;
        $$('.mapa-leyenda button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        ['dc', 'eh'].forEach(function (k) { if (f === 'todos' || f === k) mapa.addLayer(grupos[k]); else mapa.removeLayer(grupos[k]); });
        encuadrar(f);
      });
    });
    encuadrar('todos');
  }
  if (window.L) iniciarMapa(); else window.addEventListener('load', iniciarMapa);

  /* ---- Aparición escalonada de las tarjetas ---- */
  if (!reducir && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    var alto = window.innerHeight;
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; e.target.classList.add('abierta'); e.target.classList.remove('por-abrir'); obs.unobserve(e.target); });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('.tarjeta, .carta li, .tradicion, .cierre').forEach(function (el) {
      if (el.getBoundingClientRect().top <= alto) return;
      var hermanos = [].slice.call(el.parentNode.children);
      el.style.setProperty('--retraso', (hermanos.indexOf(el) % 3) * 90 + 'ms');
      el.classList.add('por-abrir'); obs.observe(el);
    });
  }
})();
