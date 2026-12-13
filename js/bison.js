/* Bison.sys · página da ementa: idioma (PT/EN) com a mesma chave do hub e do jogo. */
(function () {
  'use strict';
  var CHAVE = 'code-fauna-idioma';
  var doc = document.documentElement;
  doc.classList.add('js');
  var TEXTOS = {
    pt: { titulo: 'Curso de arquitetura de computadores grátis · ementa do Bison.sys', troca: ' (Switch to English)', rotulo: 'EN',
      descricao: 'Ementa do Bison.sys, curso grátis de arquitetura de computadores do zero, jogando: binário, portas lógicas, somadores, memória, ALU, CPU, assembly, cache e pipeline. 12 mundos em pixel art.' },
    en: { titulo: 'Free computer architecture course · Bison.sys syllabus', troca: ' (Mudar para português)', rotulo: 'PT',
      descricao: 'Bison.sys syllabus, a free computer architecture course from zero, by playing: binary, logic gates, adders, memory, ALU, CPU, assembly, cache and pipelines. 12 worlds in pixel art.' }
  };
  function ler() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(CHAVE, v); } catch (e) { /* modo privado */ } }
  var b = document.getElementById('b-idioma');
  function aplicar(lang) {
    var T = TEXTOS[lang];
    doc.lang = lang === 'en' ? 'en' : 'pt-BR';
    document.querySelectorAll('[data-' + lang + ']').forEach(function (el) { el.textContent = el.getAttribute('data-' + lang); });
    document.querySelectorAll('[data-' + lang + '-aria-label]').forEach(function (el) { el.setAttribute('aria-label', el.getAttribute('data-' + lang + '-aria-label')); });
    document.title = T.titulo;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', T.descricao);
    var rot = document.getElementById('b-idioma-rot'), dica = document.getElementById('b-idioma-dica');
    rot.textContent = T.rotulo; dica.textContent = T.troca;
    rot.setAttribute('lang', lang === 'en' ? 'pt-BR' : 'en'); dica.setAttribute('lang', lang === 'en' ? 'pt-BR' : 'en');
  }
  b.addEventListener('click', function () {
    var novo = doc.lang === 'en' ? 'pt' : 'en';
    guardar(novo);
    aplicar(novo);
  });
  var url = new URLSearchParams(location.search).get('lang');
  var inicial = url === 'en' || url === 'pt' ? url : (ler() || (/^pt/i.test(navigator.language || '') ? 'pt' : 'en'));
  if (inicial === 'en') aplicar('en');
})();
