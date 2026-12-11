// Um espetáculo para cada resposta das pistas.
// showDaPista(p, el) devolve { letras, revelar(), limpar() }.
import { gsap } from "gsap";
import confetti from "canvas-confetti";
import { som } from "./som.js";
import { asset, html } from "./util.js";
import "./show-pistas.css";

const rnd = gsap.utils.random;
const LARANJAS = ["#ff7a1a", "#ff9a3c", "#ff5e00", "#ffb347", "#e85d04"];

export function showDaPista(p, el) {
  const tipo = p.tipo === "cor" ? "tinta" : p.tipo === "texto" ? "sonho" : p.icone === "camera" ? "camera" : p.icone === "lua-na-praia" ? "praia" : null;
  let camadas = [];
  let relogios = [];
  let animacoes = [];

  // Mural da câmera: carrega as fotos antes, para aparecerem na hora do flash.
  const fotos = ((tipo === "camera" && p.fotos) || []).map(asset);
  fotos.forEach((src) => (new Image().src = src));
  // abre espaço nas laterais para o mural não cobrir o texto
  if (tipo === "camera") el.classList.add("com-mural");

  // Camada de efeitos: atrás do texto (fundo) ou na frente. Nunca captura clique.
  function camada(classe, conteudo = "") {
    const c = html(`<div class="show ${classe}" aria-hidden="true">${conteudo}</div>`);
    el.append(c);
    camadas.push(c);
    return c;
  }
  const anima = (a) => (animacoes.push(a), a);
  const depois = (s, fn) => anima(gsap.delayedCall(s, fn));
  function peca(pai, classe, estilo = {}) {
    const d = document.createElement("i");
    d.className = classe;
    Object.assign(d.style, estilo);
    pai.append(d);
    return d;
  }

  function limpar() {
    animacoes.forEach((a) => a.kill());
    relogios.forEach(clearInterval);
    camadas.forEach((c) => {
      gsap.killTweensOf([c, ...c.querySelectorAll("*")]);
      c.remove();
    });
    camadas = [];
    relogios = [];
    animacoes = [];
    el.classList.remove("show-tinta", "show-camera", "show-praia", "show-sonho");
  }

  const shows = {
    tinta() {
      som.respingo();
      const fundo = camada("fundo tinta-fundo");
      const frente = camada("frente");
      const alvo = el.querySelector(".valor").getBoundingClientRect();
      const cx = alvo.left + alvo.width / 2;
      const cy = alvo.top + alvo.height / 2;
      anima(gsap.fromTo(fundo, { clipPath: `circle(0% at ${cx}px ${cy}px)` }, { clipPath: `circle(150% at ${cx}px ${cy}px)`, duration: 0.9, ease: "power3.in", delay: 0.15 }));

      function mancha(pai, x, y, tam, atraso) {
        const m = peca(pai, "mancha", { left: `${x}px`, top: `${y}px`, width: `${tam}px`, height: `${tam}px`, background: gsap.utils.random(LARANJAS) });
        for (let i = 0; i < 4; i++) {
          const ang = rnd(0, Math.PI * 2);
          peca(m, "gota", { left: `${50 + Math.cos(ang) * rnd(55, 85)}%`, top: `${50 + Math.sin(ang) * rnd(55, 85)}%`, scale: rnd(0.4, 1.4) });
        }
        anima(gsap.fromTo(m, { x: cx - x, y: cy - y, scale: 0.1, rotation: rnd(-180, 180) }, { x: 0, y: 0, scale: 1, rotation: 0, duration: rnd(0.35, 0.7), delay: atraso, ease: "power4.out" }));
        return m;
      }
      // respingos que saem da palavra e grudam na tela, longe do miolo
      for (let i = 0; i < 38; i++) {
        const ang = (i / 38) * Math.PI * 2 + rnd(-0.2, 0.2);
        const x = cx + Math.cos(ang) * innerWidth * rnd(0.32, 0.55);
        const y = cy + Math.sin(ang) * innerHeight * rnd(0.34, 0.6);
        mancha(fundo, x, y, rnd(30, 190), rnd(0, 0.25));
      }
      // tinta na "lente": bate na frente e escorre
      for (let i = 0; i < 10; i++) {
        const x = i % 2 ? rnd(0, innerWidth * 0.18) : rnd(innerWidth * 0.82, innerWidth);
        const m = mancha(frente, x, rnd(0, innerHeight * 0.85), rnd(50, 120), 0.1 + rnd(0, 0.5));
        const escorre = peca(m, "escorre", { height: `${rnd(60, 260)}px`, background: m.style.background });
        anima(gsap.from(escorre, { scaleY: 0, duration: rnd(2, 4), delay: 0.8, ease: "power1.out" }));
      }
      for (const x of [0.15, 0.5, 0.85]) {
        confetti({ particleCount: 60, spread: 100, startVelocity: 50, origin: { x, y: 0.7 }, colors: LARANJAS, shapes: ["circle"], scalar: 1.6, zIndex: 60, disableForReducedMotion: true });
      }
      relogios.push(setInterval(() => {
        const gota = peca(fundo, "gota-caindo", { left: `${rnd(0, 100)}%`, background: gsap.utils.random(["#ffd29a", "#ffb347", "#c94b00"]) });
        anima(gsap.fromTo(gota, { y: -40, scale: rnd(0.5, 1.4) }, { y: innerHeight + 40, duration: rnd(1, 2), ease: "power2.in", onComplete: () => gota.remove() }));
      }, 140));
    },

    camera() {
      const frente = camada("frente", `
        <div class="visor"><b></b><b></b><b></b><b></b><span class="rec">REC</span></div>
        <div class="lamina cima"></div><div class="lamina baixo"></div>
        <div class="estouro-flash"></div>`);
      const fundo = camada("fundo");
      const flash = frente.querySelector(".estouro-flash");
      const laminas = frente.querySelectorAll(".lamina");

      function clique(forca = 1) {
        som.obturador();
        anima(gsap.fromTo(laminas, { scaleY: 0 }, { scaleY: 1, duration: 0.07, yoyo: true, repeat: 1 }));
        anima(gsap.fromTo(flash, { opacity: forca }, { opacity: 0, duration: 0.8, delay: 0.14, ease: "power2.in" }));
      }
      anima(gsap.from(frente.querySelector(".visor"), { scale: 1.4, opacity: 0, duration: 0.4 }));

      // desenho reserva, para quando faltar o arquivo da foto
      function plateia() {
        const cabecas = Array.from({ length: 6 }, (_, n) => {
          const cx = 12 + n * 19 + rnd(-4, 4);
          const cy = 52 + (n % 2) * 12 + rnd(-6, 6);
          return `<g fill="hsl(${rnd(0, 360)} 55% ${rnd(25, 45)}%)"><circle cx="${cx}" cy="${cy}" r="9"/><path d="M${cx - 15} 90q2-28 15-28t15 28z"/></g>`;
        }).join("");
        return html(`<svg class="imagem" viewBox="0 0 120 90"><rect width="120" height="90" fill="#ffd98a"/><circle cx="${rnd(20, 100)}" cy="18" r="26" fill="#fff4e0"/>${cabecas}</svg>`);
      }

      // mural: cada flash revela uma polaroid, que voa do centro até o seu canto
      const giros = [-6, 5, 6, -5];
      giros.forEach((giro, i) => {
        depois(i * 1.1, () => {
          clique(i ? 0.75 : 1);
          const lugar = html(`<div class="lugar lugar-${i + 1}"><figure class="polaroid"><figcaption>Clique ${i + 1}</figcaption></figure></div>`);
          const foto = lugar.firstElementChild;
          if (fotos[i]) {
            const img = html(`<img class="imagem" alt="">`);
            // arquivo faltando: entra o desenho no lugar
            img.onerror = () => img.replaceWith(plateia());
            img.src = fotos[i];
            foto.prepend(img);
          } else foto.prepend(plateia());
          fundo.append(lugar);
          const r = lugar.getBoundingClientRect();
          anima(gsap.fromTo(
            foto,
            { x: innerWidth / 2 - (r.left + r.width / 2), y: innerHeight / 2 - (r.top + r.height / 2), scale: 0.3, rotation: giro * 8, opacity: 0 },
            { x: 0, y: 0, scale: 1, rotation: giro, opacity: 1, duration: 0.7, ease: "back.out(1.2)" },
          ));
          // revelação de foto instantânea: sai escura e lavada, ganha cor aos poucos
          const revela = foto.querySelector(".imagem");
          anima(gsap.fromTo(revela, { filter: "brightness(0.1) sepia(1) blur(6px)" }, { filter: "brightness(1) sepia(0) blur(0px)", duration: 2.4, delay: 0.4, ease: "power1.in", clearProps: "filter" }));
          anima(gsap.to(foto, { y: rnd(-8, 8), rotation: giro + 2, duration: rnd(1.8, 2.8), yoyo: true, repeat: -1, ease: "sine.inOut", delay: 0.8 }));
        });
      });
      // de vez em quando, mais um clique (espaçado para não cansar a vista)
      relogios.push(setInterval(() => clique(0.5), 5200));
    },

    praia() {
      const onda = (cor, y) =>
        `<svg class="onda" viewBox="0 0 2400 200" preserveAspectRatio="none" style="top:${y}%"><path fill="${cor}" d="M0 40${" q150 -45 300 0 t300 0".repeat(4)} V200 H0Z"/></svg>`;
      const palmeira = `<svg viewBox="0 0 100 160" fill="#05020b"><path d="M46 160C50 110 48 80 56 48l6 2C56 84 58 112 58 160z"/><path d="M59 50C40 30 20 32 4 48c20-8 36-6 55 4zM59 50C48 22 32 12 12 14c20 4 34 16 45 38zM59 50c4-28 22-40 40-38-18 6-28 20-36 40zM59 50c18-16 34-12 40 6-12-10-24-10-39-3z"/></svg>`;
      const cena = camada("fundo praia", `
        <div class="estrelas"></div>
        <div class="lua"></div>
        <div class="mar">${onda("#123a6b", 0)}${onda("#0d2d57", 16)}<div class="reflexo"></div>${onda("#0a2242cc", 38)}${onda("#071a33", 62)}</div>
        <div class="areia"></div>
        <div class="palmeira esq">${palmeira}</div><div class="palmeira dir">${palmeira}</div>
        <svg class="violao" viewBox="0 0 100 180"><g fill="#c4762b" stroke="#05020b" stroke-width="3"><circle cx="50" cy="135" r="38"/><circle cx="50" cy="92" r="27"/><rect x="43" y="8" width="14" height="90" fill="#5a3216"/><rect x="38" y="2" width="24" height="22" rx="4" fill="#5a3216"/></g><circle cx="50" cy="115" r="13" fill="#05020b"/><path d="M46 20v132M50 20v132M54 20v132" stroke="#fff4e0" stroke-width="1" fill="none"/></svg>`);
      const estrelas = cena.querySelector(".estrelas");
      for (let i = 0; i < 70; i++) {
        const e = peca(estrelas, "ponto", { left: `${rnd(0, 100)}%`, top: `${rnd(0, 100)}%` });
        anima(gsap.to(e, { opacity: 0.15, duration: rnd(0.5, 1.8), delay: rnd(0, 2), yoyo: true, repeat: -1 }));
      }
      anima(gsap.from(cena, { opacity: 0, duration: 0.8 }));
      anima(gsap.fromTo(cena.querySelector(".lua"), { y: "62vh", scale: 0.7 }, { y: 0, scale: 1, duration: 5, ease: "power2.out" }));
      anima(gsap.from(cena.querySelector(".reflexo"), { scaleX: 0.1, opacity: 0, duration: 4, delay: 1 }));
      cena.querySelectorAll(".onda").forEach((o, i) => {
        anima(gsap.fromTo(o, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 14 - i * 2.4, ease: "none", repeat: -1 }));
        anima(gsap.to(o, { y: "1.4vh", duration: 1.4 + i * 0.3, yoyo: true, repeat: -1, ease: "sine.inOut" }));
      });
      cena.querySelectorAll(".palmeira").forEach((p, i) => anima(gsap.to(p, { rotation: i ? -4 : 4, transformOrigin: "50% 100%", duration: 2.2, yoyo: true, repeat: -1, ease: "sine.inOut" })));
      const violao = cena.querySelector(".violao");
      anima(gsap.fromTo(violao, { rotation: 12 }, { rotation: 24, duration: 0.79, yoyo: true, repeat: -1, ease: "sine.inOut" }));

      relogios.push(setInterval(() => {
        const n = html(`<svg class="nota" viewBox="0 0 24 24"><path d="M9 18V5l11-2v12" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="6" cy="18" r="3.4" fill="currentColor"/><circle cx="17" cy="16" r="3.4" fill="currentColor"/></svg>`);
        n.style.color = gsap.utils.random(["#ffc53d", "#35e0d0", "#ff3d68", "#7be04a"]);
        cena.append(n);
        const r = violao.getBoundingClientRect();
        anima(gsap.fromTo(n, { x: r.left + r.width / 2, y: r.top, scale: 0.5 }, { x: `+=${rnd(-60, 220)}`, y: `-=${rnd(150, 380)}`, rotation: rnd(-40, 40), scale: 1.2, opacity: 0, duration: 2.8, ease: "power1.out", onComplete: () => n.remove() }));
      }, 400));

      // reggae leve, compasso a compasso, para parar assim que a tela mudar
      let compasso = 0;
      const tocar = () => som.reggae(compasso++);
      depois(1.2, () => {
        tocar();
        relogios.push(setInterval(() => compasso < 12 && tocar(), som.duracaoReggae * 1000));
      });
    },

    sonho() {
      const fundo = camada("fundo sonho", `<div class="halo"></div>`);
      const frente = camada("frente");
      anima(gsap.from(fundo, { opacity: 0, duration: 1 }));
      anima(gsap.to(fundo.querySelector(".halo"), { scale: 1.25, rotation: 25, duration: 3, yoyo: true, repeat: -1, ease: "sine.inOut" }));
      for (let i = 0; i < 90; i++) {
        const e = peca(fundo, "ponto", { left: `${rnd(0, 100)}%`, top: `${rnd(0, 100)}%` });
        anima(gsap.fromTo(e, { opacity: 0.1, scale: 0.5 }, { opacity: 1, scale: rnd(1, 2.2), duration: rnd(0.4, 1.6), delay: rnd(0, 1.5), yoyo: true, repeat: -1 }));
      }
      function cadente() {
        const c = peca(fundo, "cadente", { left: `${rnd(20, 110)}%`, top: `${rnd(-10, 45)}%` });
        const d = rnd(0.35, 0.7) * innerWidth;
        anima(gsap.fromTo(c, { x: 0, y: 0, rotation: -28, opacity: 1 }, { x: -d, y: d * 0.53, opacity: 0, duration: rnd(0.8, 1.5), ease: "power1.in", onComplete: () => c.remove() }));
      }
      for (let i = 0; i < 6; i++) depois(i * 0.18, cadente);
      relogios.push(setInterval(cadente, 320));

      // cada letra chega com um brilho
      el.querySelectorAll(".valor div:not(.palavra)").forEach((letra, i) => {
        depois(i * 0.2 + 0.25, () => {
          som.brilho(i);
          const r = letra.getBoundingClientRect();
          for (let n = 0; n < 7; n++) {
            const f = peca(frente, "faisca", { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px` });
            const ang = rnd(0, Math.PI * 2);
            anima(gsap.fromTo(f, { scale: 0 }, { x: Math.cos(ang) * rnd(30, 110), y: Math.sin(ang) * rnd(30, 110), scale: rnd(0.6, 1.8), rotation: rnd(90, 270), duration: 0.45, ease: "power2.out", yoyo: true, repeat: 1, onComplete: () => f.remove() }));
          }
        });
      });
    },
  };

  return {
    // "É o meu sonho!" entra bem devagar, uma letra de cada vez.
    letras: tipo === "sonho" ? { opacity: 0, scale: 4, y: -80, rotation: 40, stagger: 0.2, duration: 0.6, ease: "back.out(2)" } : null,
    revelar() {
      limpar();
      if (!tipo) return;
      el.classList.add(`show-${tipo}`);
      shows[tipo]();
    },
    limpar,
  };
}
