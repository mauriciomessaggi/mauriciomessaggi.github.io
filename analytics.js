/* Contador de acessos do site — gratuito, sem conta, sem cookies.
   Só números agregados: acessos, origem (categoria), aberturas por imóvel
   e cliques no WhatsApp/Instagram. Nenhum nome, IP ou dado pessoal é
   guardado por nós; a origem é classificada no navegador e só a categoria
   (ex.: "instagram") é enviada. Serviço de contadores: Abacus. */
(function () {
  'use strict';
  var NS = 'mmstats-ebca9aaf3de528c8';
  var API = 'https://abacus.jasoncameron.dev/hit/' + NS + '/';
  try {
    if (location.hostname !== 'mauriciomessaggi.github.io') return;
    if (navigator.webdriver) return;
    var q = new URLSearchParams(location.search);
    if (q.get('me') === '1') localStorage.setItem('mm-nao-contar', '1');
    if (q.get('me') === '0') localStorage.removeItem('mm-nao-contar');
    if (localStorage.getItem('mm-nao-contar') === '1') return;
  } catch (e) { /* segue sem travar a página */ }

  var fila = [], enviando = false;
  function hit(chave) { fila.push(chave); drenar(); }
  function drenar() {
    if (enviando || !fila.length) return;
    enviando = true;
    var chave = fila.shift();
    fetch(API + chave, { credentials: 'omit', cache: 'no-store', keepalive: true, referrerPolicy: 'no-referrer' })
      .catch(function () {})
      .then(function () { enviando = false; setTimeout(drenar, 120); });
  }
  function hoje() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function origem() {
    var utm = '';
    try { utm = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase(); } catch (e) {}
    var ref = '';
    try { ref = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ''; } catch (e) {}
    var t = utm + ' ' + ref;
    if (/instagram|(^| )ig( |$)|l\.instagram/.test(t)) return 'instagram';
    if (/facebook|fb\.|(^| )fb( |$)/.test(t)) return 'facebook';
    if (/whatsapp|(^| )wa( |$)/.test(t)) return 'whatsapp';
    if (/google/.test(t)) return 'google';
    if (/tiktok/.test(t)) return 'tiktok';
    if (/youtube|youtu\.be/.test(t)) return 'youtube';
    if (ref && ref.indexOf('mauriciomessaggi.github.io') === -1) return 'outro-site';
    return 'direto';
  }

  hit('acessos-total');
  hit('acessos-' + hoje());
  hit('origem-' + origem());

  var vistos = {};
  function imovel(codigo) {
    if (!/^MM\d{3}$/.test(codigo) || vistos[codigo]) return;
    vistos[codigo] = 1;
    hit('imovel-' + codigo);
  }
  var inicial = (location.hash || '').replace('#', '').toUpperCase();
  if (/^MM\d{3}$/.test(inicial)) imovel(inicial);
  window.addEventListener('hashchange', function () {
    var c = (location.hash || '').replace('#', '').toUpperCase();
    if (/^MM\d{3}$/.test(c)) imovel(c);
  });

  var ultimoWa = 0;
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var m = href.match(/^#(MM\d{3})$/i);
    if (m) { imovel(m[1].toUpperCase()); return; }
    if (href.indexOf('instagram.com') !== -1) { hit('instagram-cliques'); return; }
    if (href.indexOf('wa.me/') !== -1) {
      var agora = Date.now();
      if (agora - ultimoWa < 3000) return;
      ultimoWa = agora;
      hit('whatsapp-total');
      var codigo = null;
      var card = a.closest ? a.closest('[data-codigo], article.card') : null;
      if (card) {
        var el = card.querySelector ? card.querySelector('[data-codigo]') : null;
        codigo = (card.getAttribute && card.getAttribute('data-codigo')) || (el && el.getAttribute('data-codigo'));
      }
      if (!codigo) {
        var dec = '';
        try { dec = decodeURIComponent(href); } catch (err) { dec = href; }
        var mm = dec.match(/MM\d{3}/);
        if (mm) codigo = mm[0];
      }
      if (!codigo && /^MM\d{3}$/.test((location.hash || '').replace('#', '').toUpperCase())) {
        codigo = location.hash.replace('#', '').toUpperCase();
      }
      hit(codigo ? 'whatsapp-' + codigo : 'whatsapp-geral');
    }
  }, true);

  window.mmContar = hit; // usado pelo formulário "Quero vender"
})();
