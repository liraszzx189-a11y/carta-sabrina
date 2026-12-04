/* =====================================================================
   CARTA PARA SABRINA — comportamento
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- ⚙️ CONFIGURAÇÕES (pode mexer aqui) ---------- */
  var TOTAL_FOTOS  = 6;          // quantas fotos usar: foto1.jpg ... fotoN.jpg
  var PASTA_FOTOS  = 'fotos/';   // pasta das fotos
  // O script tenta sozinho estas extensões, nesta ordem (minúsculas e MAIÚSCULAS):
  var EXTENSOES    = ['.jpg', '.jpeg', '.png', '.webp', '.JPG', '.JPEG', '.PNG', '.WEBP'];
  var LEGENDAS     = [];         // opcional. Ex.: ['Nosso primeiro date', '', 'Praia']

  /* Posições das fotos no computador (em % do palco), alternando esquerda/direita.
     No celular elas viram uma fileira acima e abaixo da carta automaticamente. */
  var POSICOES = [
    { x: 2,  y: 6,  r: -7 }, { x: 84, y: 5,  r: 6  },
    { x: 5,  y: 36, r: 5  }, { x: 82, y: 35, r: -6 },
    { x: 2,  y: 66, r: -4 }, { x: 85, y: 65, r: 4  }
  ];

  var reduzMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id) { return document.getElementById(id); }

  /* ---------- Corações flutuantes ---------- */
  function criarCoracoes() {
    if (reduzMovimento) return;
    var area = $('coracoes');
    var cores = ['#e9a9ae', '#d9777f', '#c9444f', '#f2bcc0'];
    var qtd = window.innerWidth < 700 ? 10 : 16;
    for (var i = 0; i < qtd; i++) {
      var h = document.createElement('span');
      h.className = 'coracao';
      h.textContent = '❤';
      h.style.setProperty('--l', (Math.random() * 96) + '%');
      h.style.setProperty('--s', (12 + Math.random() * 16) + 'px');
      h.style.setProperty('--c', cores[Math.floor(Math.random() * cores.length)]);
      h.style.setProperty('--d', (11 + Math.random() * 9) + 's');
      h.style.setProperty('--atraso', (-Math.random() * 14) + 's');
      area.appendChild(h);
    }
  }

  /* ---------- Fotos Polaroid ---------- */
  function criarFotos() {
    var topo = $('fotosA'), base = $('fotosB');
    var noTopo = Math.ceil(TOTAL_FOTOS / 3); // no celular: 1/3 acima da carta, o resto abaixo
    for (var i = 0; i < TOTAL_FOTOS; i++) {
      var n = i + 1;
      var p = POSICOES[i % POSICOES.length];
      var extra = i >= POSICOES.length; // fotos além das posições: sobrepõem as outras
      var fig = document.createElement('figure');
      fig.className = 'polaroid';
      fig.style.setProperty('--x', p.x + '%');
      fig.style.setProperty('--y', (extra ? p.y + (p.y > 50 ? -12 : 12) : p.y) + '%');
      fig.style.setProperty('--r', (extra ? -p.r : p.r) + 'deg');
      fig.style.setProperty('--atraso', (1.2 + i * 0.45) + 's');

      var img = new Image();
      img.alt = 'Foto ' + n + ' de nós dois';
      img.decoding = 'async';
      img.onerror = (function (imagem, num) {
        var tentativa = 0;
        return function () {
          tentativa++;
          if (tentativa < EXTENSOES.length) { // tenta a próxima extensão
            imagem.src = PASTA_FOTOS + 'foto' + num + EXTENSOES[tentativa];
            return;
          }
          // nenhuma funcionou: mostra um espaço reservado com o nome esperado
          var ph = document.createElement('div');
          ph.className = 'ph';
          ph.innerHTML = '❤<small>foto' + num + '.jpg</small>';
          if (imagem.parentNode) imagem.parentNode.replaceChild(ph, imagem);
        };
      })(img, n);
      img.src = PASTA_FOTOS + 'foto' + n + EXTENSOES[0];
      fig.appendChild(img);

      if (LEGENDAS[i]) {
        var cap = document.createElement('figcaption');
        cap.textContent = LEGENDAS[i];
        fig.appendChild(cap);
      }
      (i < noTopo ? topo : base).appendChild(fig);
    }
  }

  /* ---------- Abertura do envelope ---------- */
  var aberto = false;
  function abrirCarta() {
    if (aberto) return;
    aberto = true;
    $('envelope').classList.add('aberto'); // aba abre e o papelzinho sobe

    setTimeout(function () {
      $('telaInicial').classList.add('saindo');
      var cena = $('cena');
      cena.classList.add('ativa');           // carta grande aparece e as fotos entram uma a uma
      cena.setAttribute('aria-hidden', 'false');
    }, reduzMovimento ? 100 : 1900);

    setTimeout(function () { $('telaInicial').style.display = 'none'; }, reduzMovimento ? 400 : 3000);
  }

  /* ---------- Música (opcional) ---------- */
  var avisoTimer;
  function avisar(texto) {
    var el = $('aviso');
    el.textContent = texto;
    el.classList.add('visivel');
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(function () { el.classList.remove('visivel'); }, 3500);
  }
  function configurarMusica() {
    var btn = $('btnMusica'), audio = $('audio');
    function atualizar(tocando) {
      btn.classList.toggle('tocando', tocando);
      btn.setAttribute('aria-pressed', tocando ? 'true' : 'false');
      btn.setAttribute('aria-label', tocando ? 'Pausar música' : 'Tocar música');
      btn.textContent = tocando ? '❚❚' : '♪';
    }
    btn.addEventListener('click', function () {
      if (audio.paused) {
        var r = audio.play(); // só toca depois do clique, por isso funciona no celular
        if (r && r.then) {
          r.then(function () { atualizar(true); })
           .catch(function () { atualizar(false); avisar('Coloque a música em audio/musica.mp3'); });
        } else { atualizar(true); }
      } else {
        audio.pause();
        atualizar(false);
      }
    });
    audio.addEventListener('ended', function () { atualizar(false); });
  }

  /* ---------- Início ---------- */
  criarCoracoes();
  criarFotos();
  configurarMusica();
  $('envelopeBtn').addEventListener('click', abrirCarta);
})();
