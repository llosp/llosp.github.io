/*
  O cemitério das ideias. Lógica do jogo.
  JavaScript puro, sem módulos, sem rede, sem armazenamento.
  Depende de BASES e IDEIAS (data/ideias.js).
*/
(function () {
  "use strict";

  /* ---------- regras ---------- */
  var MESA_INICIAL = 8;
  var ACOES_PARA_TERMINAR = 12;
  var ACOES_MAXIMAS = 25;
  var CHANCE_RARA_ENXURRADA = 0.07; // cada card novo da enxurrada
  var CHANCE_RARA_RAMO = 0.08;      // cada filho de um Ramificar
  var CHANCE_MESMA_BASE = 0.6;      // a enxurrada puxa para a base que você acabou de escolher

  /* ---------- dados ---------- */
  var POR_ID = {};
  IDEIAS.forEach(function (c) { POR_ID[c.id] = c; });
  var IDS_BASES = Object.keys(BASES);

  /* Estilos da superfície: é a variedade que esconde a repetição. */
  var FONTES = [
    { f: 'Georgia, "Times New Roman", serif', w: 400 },
    { f: '"Courier New", Courier, monospace', w: 400 },
    { f: '"Helvetica Neue", Helvetica, Arial, sans-serif', w: 500 },
    { f: '"Trebuchet MS", "Segoe UI", sans-serif', w: 400 },
    { f: '"Arial Black", "Helvetica Neue", Arial, sans-serif', w: 900 },
    { f: 'Palatino, "Palatino Linotype", "Book Antiqua", serif', w: 400, i: true },
    { f: '"Gill Sans", "Gill Sans MT", Calibri, sans-serif', w: 400 },
    { f: '"American Typewriter", "Courier New", monospace', w: 400 },
    { f: 'Verdana, Geneva, sans-serif', w: 400 },
    { f: 'Didot, "Bodoni 72", "Bodoni MT", Georgia, serif', w: 400, i: true },
    { f: 'Impact, "Arial Narrow Bold", sans-serif', w: 400, u: true }
  ];
  var PAPEIS = [
    ["#fffdf6", "#221d18"], ["#f6e27a", "#2a2200"], ["#f4c4c0", "#3a1518"],
    ["#c3e2cf", "#13301f"], ["#c8dbef", "#14263b"], ["#d9c4a1", "#2d2213"],
    ["#1f1c19", "#f3efe6"], ["#c23a1c", "#fff6ee"], ["#ffffff", "#1d3fbb"],
    ["#eae7df", "#3b3630"], ["#ff8a3d", "#2a1000"], ["#2f4a3a", "#eef5e9"]
  ];
  var BORDAS = ["none", "none", "1px solid rgba(0,0,0,.25)", "2px dashed currentColor", "3px solid currentColor", "none"];

  function aleatorio(n) { return Math.floor(Math.random() * n); }
  function sortear(lista) { return lista.length ? lista[aleatorio(lista.length)] : null; }
  function embaralhar(lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = aleatorio(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function plural(n, um, varios) { return n + " " + (n === 1 ? um : varios); }

  function estiloAleatorio() {
    var fonte = sortear(FONTES);
    var papel = sortear(PAPEIS);
    return {
      fonte: fonte.f, peso: fonte.w, italico: !!fonte.i, caixa: !!fonte.u,
      bg: papel[0], fg: papel[1],
      tam: (14 + aleatorio(9)) + "px",
      rot: ((Math.random() * 5) - 2.5).toFixed(2) + "deg",
      borda: sortear(BORDAS),
      raio: sortear(["0", "2px", "10px", "18px 2px", "0 22px 0 0"]),
      pad: sortear(["14px", "18px 16px", "22px 18px", "12px 14px"])
    };
  }

  /* ---------- estado (só em memória) ---------- */
  var estado;
  function novoEstado() {
    return {
      mesa: [],          // ids na mesa, na ordem em que aparecem
      guardadas: [],
      enterradas: [],
      vistas: {},        // id -> true quando chegou à mesa
      ramificadas: {},   // id -> true quando já ramificou
      estilos: {},
      acoes: 0,
      ultimaBase: null,
      acabou: false,
      fimAutomatico: false
    };
  }

  /* ---------- sorteio ---------- */
  function disponiveis(filtro) {
    return IDEIAS.filter(function (c) { return !estado.vistas[c.id] && filtro(c); });
  }
  function rarasDisponiveis() { return disponiveis(function (c) { return c.rara; }); }

  function baseDaEnxurrada() {
    if (estado.ultimaBase && Math.random() < CHANCE_MESMA_BASE &&
        disponiveis(function (c) { return c.base === estado.ultimaBase; }).length) {
      return estado.ultimaBase;
    }
    var comCards = IDS_BASES.filter(function (b) {
      return disponiveis(function (c) { return c.base === b; }).length;
    });
    return sortear(comCards);
  }

  function cardDaEnxurrada() {
    if (Math.random() < CHANCE_RARA_ENXURRADA) {
      var r = sortear(rarasDisponiveis());
      if (r) return r;
    }
    var b = baseDaEnxurrada();
    var c = b ? sortear(disponiveis(function (x) { return x.base === b; })) : null;
    return c || sortear(disponiveis(function () { return true; }));
  }

  function filhoDe(pai) {
    if (Math.random() < CHANCE_RARA_RAMO) {
      var r = sortear(rarasDisponiveis());
      if (r) return r;
    }
    var filhos = disponiveis(function (c) { return c.pai === pai.id; });
    if (filhos.length) return sortear(filhos);
    if (pai.base) {
      var irmaos = disponiveis(function (c) { return c.base === pai.base; });
      if (irmaos.length) return sortear(irmaos);
    }
    return cardDaEnxurrada();
  }

  function mesaInicial() {
    var raizes = IDEIAS.filter(function (c) { return !c.rara && c.pai === null; });
    var escolhidas = [];
    // uma raiz de cada base, para a mesa parecer diversa
    embaralhar(IDS_BASES).forEach(function (b) {
      escolhidas.push(sortear(raizes.filter(function (c) { return c.base === b; })));
    });
    var resto = embaralhar(raizes.filter(function (c) { return escolhidas.indexOf(c) < 0; }));
    var comRara = Math.random() < 0.5;
    while (escolhidas.length < MESA_INICIAL - (comRara ? 1 : 0)) escolhidas.push(resto.shift());
    if (comRara) escolhidas.push(sortear(IDEIAS.filter(function (c) { return c.rara; })));
    return embaralhar(escolhidas);
  }

  /* ---------- DOM ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var el = {
    telas: {
      inicio: $("tela-inicio"), jogo: $("tela-jogo"),
      revelacao: $("tela-revelacao"), fontes: $("tela-fontes")
    },
    mesa: $("mesa"),
    contador: $("contador"),
    terminar: $("btn-terminar"),
    listaGuardadas: $("lista-guardadas"),
    nGuardadas: $("n-guardadas"),
    vazioGuardadas: $("vazio-guardadas"),
    lapides: $("lista-lapides"),
    nEnterradas: $("n-enterradas"),
    anuncio: $("anuncio"),
    zonaGuardadas: $("zona-guardadas"),
    zonaCemiterio: $("zona-cemiterio")
  };
  var semMovimento = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var telaAntesDasFontes = "inicio";

  function mostrar(nome) {
    Object.keys(el.telas).forEach(function (k) { el.telas[k].hidden = (k !== nome); });
    document.body.setAttribute("data-tela", nome);
    window.scrollTo(0, 0);
    var alvo = el.telas[nome].querySelector("[tabindex='-1']");
    if (alvo) alvo.focus({ preventScroll: true });
  }

  function aplicarEstilo(no, est) {
    no.style.setProperty("--bg", est.bg);
    no.style.setProperty("--fg", est.fg);
    no.style.setProperty("--fonte", est.fonte);
    no.style.setProperty("--peso", est.peso);
    no.style.setProperty("--tam", est.tam);
    no.style.setProperty("--rot", est.rot);
    no.style.setProperty("--borda", est.borda);
    no.style.setProperty("--raio", est.raio);
    no.style.setProperty("--pad", est.pad);
    if (est.italico) no.classList.add("italico");
    if (est.caixa) no.classList.add("caixa");
  }

  function criarCard(id) {
    var c = POR_ID[id];
    var est = estado.estilos[id];
    var art = document.createElement("article");
    art.className = "card";
    art.id = "card-" + id;
    art.setAttribute("data-id", id);
    art.draggable = true;
    aplicarEstilo(art, est);

    var p = document.createElement("p");
    p.className = "card-texto";
    p.id = "texto-" + id;
    p.textContent = c.texto;
    art.appendChild(p);

    var acoes = document.createElement("div");
    acoes.className = "card-acoes";
    [["guardar", "Guardar"], ["enterrar", "Enterrar"], ["ramificar", "Ramificar"]].forEach(function (a) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "acao acao-" + a[0];
      b.textContent = a[1];
      b.setAttribute("data-acao", a[0]);
      b.setAttribute("aria-describedby", p.id);
      if (a[0] === "ramificar" && estado.ramificadas[id]) b.disabled = true;
      acoes.appendChild(b);
    });
    art.appendChild(acoes);
    return art;
  }

  function colocarNaMesa(card, posicao) {
    estado.vistas[card.id] = true;
    estado.estilos[card.id] = estiloAleatorio();
    if (posicao === undefined || posicao > estado.mesa.length) posicao = estado.mesa.length;
    estado.mesa.splice(posicao, 0, card.id);
    var no = criarCard(card.id);
    var proximo = estado.mesa[posicao + 1];
    var depoisDe = proximo ? $("card-" + proximo) : null;
    el.mesa.insertBefore(no, depoisDe);
    if (!semMovimento) {
      no.classList.add("chegando");
      setTimeout(function () { no.classList.remove("chegando"); }, 30);
    }
  }

  function tirarDaMesa(id, classeSaida, depois) {
    var i = estado.mesa.indexOf(id);
    if (i >= 0) estado.mesa.splice(i, 1);
    var no = $("card-" + id);
    if (!no) { depois(); return; }
    if (semMovimento) { no.remove(); depois(); return; }
    no.classList.add(classeSaida);
    no.style.pointerEvents = "none";
    setTimeout(function () { no.remove(); depois(); }, 380);
  }

  function addGuardada(id) {
    var li = document.createElement("li");
    li.className = "mini";
    aplicarEstilo(li, estado.estilos[id]);
    li.textContent = POR_ID[id].texto;
    el.listaGuardadas.appendChild(li);
    el.nGuardadas.textContent = estado.guardadas.length;
    el.vazioGuardadas.hidden = true;
    el.listaGuardadas.scrollTop = el.listaGuardadas.scrollHeight;
  }

  function addLapide(id) {
    var li = document.createElement("li");
    li.className = "lapide";
    li.title = POR_ID[id].texto;
    var s = document.createElement("span");
    s.textContent = POR_ID[id].texto;
    li.appendChild(s);
    if (!semMovimento) li.classList.add("descendo");
    el.lapides.appendChild(li);
    setTimeout(function () { li.classList.remove("descendo"); }, 30);
    el.nEnterradas.textContent = estado.enterradas.length;
    el.lapides.scrollLeft = el.lapides.scrollWidth;
  }

  function atualizarContador() {
    el.contador.textContent = plural(estado.acoes, "ação", "ações");
    el.terminar.hidden = estado.acoes < ACOES_PARA_TERMINAR;
  }

  /* ---------- ações ---------- */
  function agir(id, tipo, teclado) {
    if (estado.acabou || estado.mesa.indexOf(id) < 0) return;
    var card = POR_ID[id];
    var indice = estado.mesa.indexOf(id);
    var novos = 0;

    function depoisDaAcao() {
      estado.acoes++;
      // a enxurrada: cada ação traz 1 ou 2 cards novos, em lugares aleatórios
      if (tipo !== "ramificar") {
        var n = 1 + aleatorio(2);
        for (var k = 0; k < n; k++) {
          var c = cardDaEnxurrada();
          if (c) { colocarNaMesa(c, aleatorio(estado.mesa.length + 1)); novos++; }
        }
      }
      atualizarContador();
      anunciar(tipo, novos);
      if (estado.acoes >= ACOES_MAXIMAS) { estado.fimAutomatico = true; terminar(); return; }
      if (teclado) focarPerto(indice);
    }

    if (tipo === "guardar") {
      estado.guardadas.push(id);
      if (card.base) estado.ultimaBase = card.base;
      tirarDaMesa(id, "saindo-guardar", function () { addGuardada(id); depoisDaAcao(); });
    } else if (tipo === "enterrar") {
      estado.enterradas.push(id);
      tirarDaMesa(id, "saindo-enterrar", function () { addLapide(id); depoisDaAcao(); });
    } else if (tipo === "ramificar") {
      if (estado.ramificadas[id]) return;
      estado.ramificadas[id] = true;
      if (card.base) estado.ultimaBase = card.base;
      var btn = document.querySelector("#card-" + id + " .acao-ramificar");
      if (btn) btn.disabled = true;
      for (var k = 0; k < 3; k++) {
        var f = filhoDe(card);
        if (f) { colocarNaMesa(f, estado.mesa.indexOf(id) + 1 + k); novos++; }
      }
      indice = estado.mesa.indexOf(id) + 1;
      depoisDaAcao();
    }
  }

  function anunciar(tipo, novos) {
    var verbo = { guardar: "Guardada.", enterrar: "Enterrada.", ramificar: "Ramificada." }[tipo];
    el.anuncio.textContent = verbo + " " + (novos ? plural(novos, "card novo", "cards novos") + " na mesa." : "");
  }

  function focarPerto(indice) {
    var cards = el.mesa.querySelectorAll(".card");
    if (!cards.length) { el.mesa.focus(); return; }
    var alvo = cards[Math.min(indice, cards.length - 1)];
    alvo.querySelector(".acao").focus();
  }

  el.mesa.addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-acao]");
    if (!b || b.disabled) return;
    var card = b.closest(".card");
    // detail 0 = ativado por teclado: o foco segue para o card mais próximo
    var teclado = ev.detail === 0;
    if (teclado && b.getAttribute("data-acao") !== "ramificar") el.mesa.focus({ preventScroll: true });
    agir(card.getAttribute("data-id"), b.getAttribute("data-acao"), teclado);
  });

  /* Arrastar é opcional: mesa para guardadas ou cemitério. */
  el.mesa.addEventListener("dragstart", function (ev) {
    var card = ev.target.closest && ev.target.closest(".card");
    if (!card) return;
    ev.dataTransfer.setData("text/plain", card.getAttribute("data-id"));
    ev.dataTransfer.effectAllowed = "move";
    card.classList.add("arrastando");
  });
  el.mesa.addEventListener("dragend", function (ev) {
    var card = ev.target.closest && ev.target.closest(".card");
    if (card) card.classList.remove("arrastando");
  });
  [[el.zonaGuardadas, "guardar"], [el.zonaCemiterio, "enterrar"]].forEach(function (par) {
    var zona = par[0];
    zona.addEventListener("dragover", function (ev) { ev.preventDefault(); zona.classList.add("alvo"); });
    zona.addEventListener("dragleave", function () { zona.classList.remove("alvo"); });
    zona.addEventListener("drop", function (ev) {
      ev.preventDefault();
      zona.classList.remove("alvo");
      var id = ev.dataTransfer.getData("text/plain");
      if (id && POR_ID[id]) agir(id, par[1]);
    });
  });

  /* ---------- começar ---------- */
  function limparJogo() {
    el.mesa.innerHTML = "";
    el.listaGuardadas.innerHTML = "";
    el.lapides.innerHTML = "";
    el.nGuardadas.textContent = "0";
    el.nEnterradas.textContent = "0";
    el.vazioGuardadas.hidden = false;
    el.anuncio.textContent = "";
  }

  function comecar() {
    estado = novoEstado();
    limparJogo();
    mostrar("jogo");
    mesaInicial().forEach(function (c) { colocarNaMesa(c); });
    atualizarContador();
  }

  /* ---------- a revelação ---------- */
  function terminar() {
    if (estado.acabou) return;
    estado.acabou = true;
    montarRevelacao();
    mostrar("revelacao");
    if (semMovimento) agrupar(false);
    else setTimeout(function () { agrupar(true); }, 1400);
  }

  function montarRevelacao() {
    var g = estado.guardadas;
    var rarasGuardadas = g.filter(function (id) { return POR_ID[id].rara; });
    var bases = {};
    g.forEach(function (id) { if (POR_ID[id].base) bases[POR_ID[id].base] = true; });
    var nBases = Object.keys(bases).length;

    $("rev-fim").textContent = estado.fimAutomatico
      ? "A mesa fechou sozinha depois de " + ACOES_MAXIMAS + " ações."
      : "Você parou depois de " + plural(estado.acoes, "ação", "ações") + ".";

    var titulo;
    if (!g.length) {
      titulo = "Você não guardou nenhuma ideia.";
    } else if (g.length === rarasGuardadas.length) {
      titulo = "Você guardou " + plural(g.length, "ideia", "ideias") + ". Nenhuma delas veio da enxurrada.";
    } else {
      titulo = "Você guardou " + plural(g.length, "ideia", "ideias") + ". " +
        (g.length === 1 ? "Ela vem de " : "Elas vêm de ") + plural(nBases, "ideia‑base", "ideias‑base") +
        (rarasGuardadas.length ? ", mais " + plural(rarasGuardadas.length, "projeto real", "projetos reais") + "." : ".");
    }
    $("titulo-revelacao").textContent = titulo;

    // as guardadas aparecem primeiro como estavam no jogo, misturadas
    var mesa = $("rev-mesa");
    mesa.innerHTML = "";
    mesa.className = "rev-mesa";
    var pilha = document.createElement("div");
    pilha.className = "rev-pilha";
    g.forEach(function (id) {
      var d = document.createElement("div");
      d.className = "rev-card";
      d.setAttribute("data-id", id);
      aplicarEstilo(d, estado.estilos[id]);
      var c = POR_ID[id];
      if (c.rara) {
        d.style.setProperty("--cor-base", "#d8d4cb");
        d.style.setProperty("--tinta-base", "#1d1a17");
        d.classList.add("rev-rara");
      } else {
        d.style.setProperty("--cor-base", BASES[c.base].cor);
        d.style.setProperty("--tinta-base", BASES[c.base].tinta);
      }
      d.textContent = c.texto;
      pilha.appendChild(d);
    });
    if (!g.length) {
      var vazio = document.createElement("p");
      vazio.className = "rev-sub";
      vazio.textContent = "A mesa estava cheia. Talvez nenhuma parecesse sua.";
      pilha.appendChild(vazio);
    }
    mesa.appendChild(pilha);

    montarCova(rarasGuardadas);
  }

  /* FLIP: guarda onde cada card estava, reorganiza em grupos e anima a diferença. */
  function agrupar(animar) {
    var mesa = $("rev-mesa");
    var cards = Array.prototype.slice.call(mesa.querySelectorAll(".rev-card"));
    if (!cards.length) return;
    var antes = cards.map(function (c) { return c.getBoundingClientRect(); });

    var ordem = IDS_BASES.concat(["rara"]);
    var grupos = {};
    cards.forEach(function (c) {
      var info = POR_ID[c.getAttribute("data-id")];
      var chave = info.rara ? "rara" : info.base;
      (grupos[chave] = grupos[chave] || []).push(c);
    });

    var novo = document.createElement("div");
    novo.className = "rev-grupos";
    ordem.forEach(function (chave) {
      if (!grupos[chave]) return;
      var g = document.createElement("section");
      g.className = "rev-base";
      var h = document.createElement("h3");
      var nome = chave === "rara" ? "Projetos reais" : BASES[chave].nome;
      h.innerHTML = "";
      var marca = document.createElement("span");
      marca.className = "rev-marca";
      marca.style.background = chave === "rara" ? "#d8d4cb" : BASES[chave].cor;
      h.appendChild(marca);
      h.appendChild(document.createTextNode(nome + " "));
      var n = document.createElement("span");
      n.className = "rev-n";
      n.textContent = grupos[chave].length;
      h.appendChild(n);
      g.appendChild(h);
      var lista = document.createElement("div");
      lista.className = "rev-lista";
      grupos[chave].forEach(function (c) { lista.appendChild(c); });
      g.appendChild(lista);
      novo.appendChild(g);
    });
    mesa.innerHTML = "";
    mesa.appendChild(novo);
    mesa.classList.add("agrupada");
    cards.forEach(function (c) { c.classList.add("uniforme"); });

    if (!animar) return;
    cards.forEach(function (c, i) {
      var depois = c.getBoundingClientRect();
      var dx = antes[i].left - depois.left;
      var dy = antes[i].top - depois.top;
      c.style.transition = "none";
      c.style.transform = "translate(" + dx + "px," + dy + "px) rotate(" + c.style.getPropertyValue("--rot") + ")";
    });
    void mesa.offsetHeight;
    cards.forEach(function (c, i) {
      c.style.transition = "transform .9s cubic-bezier(.2,.75,.2,1) " + (i * 45) + "ms, background-color .7s ease " + (i * 45) + "ms, color .7s ease " + (i * 45) + "ms";
      c.style.transform = "";
    });
  }

  function montarCova(rarasGuardadas) {
    var raras = IDEIAS.filter(function (c) { return c.rara; });
    var ol = $("rev-raras");
    ol.innerHTML = "";
    var enterradasRaras = 0, nuncaVistas = 0;
    raras.forEach(function (c) {
      var li = document.createElement("li");
      var status;
      if (estado.guardadas.indexOf(c.id) >= 0) { status = "Você guardou."; li.className = "salva"; }
      else if (estado.enterradas.indexOf(c.id) >= 0) { status = "Você enterrou."; enterradasRaras++; li.className = "enterrada"; }
      else if (estado.vistas[c.id]) { status = "Ficou na mesa, sem resposta."; li.className = "esquecida"; }
      else { status = "Nem chegou à mesa."; nuncaVistas++; li.className = "nunca"; }
      var t = document.createElement("p"); t.className = "rara-texto"; t.textContent = c.texto;
      var s = document.createElement("p"); s.className = "rara-status"; s.textContent = status;
      li.appendChild(t); li.appendChild(credito(c)); li.appendChild(s);
      ol.appendChild(li);
    });

    var nEnt = estado.enterradas.length;
    var sub = "Você enterrou " + plural(nEnt, "ideia", "ideias") +
      (nEnt ? (enterradasRaras ? ", e " + plural(enterradasRaras, "delas era rara", "delas eram raras") + "." : ". Nenhuma delas era rara.") : ".") +
      " " + (nuncaVistas ? plural(nuncaVistas, "rara nem chegou", "raras nem chegaram") + " a aparecer no meio da enxurrada." : "");
    $("rev-cova-sub").textContent = sub;

    var rec = $("rev-reconhece");
    if (rarasGuardadas.length) {
      rec.hidden = false;
      rec.textContent = rarasGuardadas.length === 1
        ? "Uma das ideias que você guardou é uma dessas. Ela apareceu sem destaque, no meio das outras, e você parou nela."
        : "Você guardou " + rarasGuardadas.length + " dessas. Elas apareceram sem destaque, no meio das outras, e você parou nelas.";
    } else {
      rec.hidden = true;
    }
  }

  /* Crédito de uma rara: área, obra, autor, ano, com link para a fonte. */
  function credito(c) {
    var p = document.createElement("p");
    p.className = "credito";
    p.appendChild(document.createTextNode(c.area + ". "));
    var a = document.createElement("a");
    a.href = c.fonte;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    var obra = document.createElement("cite");
    obra.textContent = c.obra;
    a.appendChild(obra);
    p.appendChild(a);
    p.appendChild(document.createTextNode(", " + c.autor + ", " + c.ano + "."));
    return p;
  }

  function montarCreditos() {
    var ol = $("lista-creditos");
    IDEIAS.filter(function (c) { return c.rara; }).forEach(function (c) {
      var li = document.createElement("li");
      var t = document.createElement("p");
      t.textContent = c.texto;
      li.appendChild(t);
      li.appendChild(credito(c));
      ol.appendChild(li);
    });
  }
  montarCreditos();

  /* ---------- navegação ---------- */
  $("btn-comecar").addEventListener("click", comecar);
  $("btn-denovo").addEventListener("click", comecar);
  el.terminar.addEventListener("click", terminar);
  document.querySelectorAll("[data-jogar]").forEach(function (b) { b.addEventListener("click", comecar); });
  document.querySelectorAll("[data-ir='fontes']").forEach(function (b) {
    b.addEventListener("click", function () {
      telaAntesDasFontes = document.body.getAttribute("data-tela") || "inicio";
      mostrar("fontes");
    });
  });
  $("btn-voltar-fontes").addEventListener("click", function () { mostrar(telaAntesDasFontes); });

  document.body.setAttribute("data-tela", "inicio");
})();
