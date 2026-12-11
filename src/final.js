// Revelação final: fogos, nome gigante quebrando o chão, clarão dourado e confete sem fim.
import { gsap } from "gsap";
import confetti from "canvas-confetti";
import { som } from "./som.js";
import { html } from "./util.js";
import "./final.css";

const rnd = gsap.utils.random;
const OURO = ["#ffc53d", "#fff4e0", "#ffd98a", "#ff3d68", "#35e0d0", "#b583ff"];
// Confete de moda: etiqueta de roupa (com furo) e cabide.
const MODA = [
  "M0 6L6 0H18V16H0ZM6 3a2 2 0 1 0 .01 0Z",
  "M11 7L20 14V16H0V14L9 7V4.5H11C12 4.5 12 2.5 10 2.5C9 2.5 8.5 3 8.3 3.8L6.5 3.2C7 1.5 8.3 .8 10 .8C14.5 .8 14.5 6 11 6.2ZM10 9.2L3.5 14.2H16.5Z",
];

export function espetaculoFinal(el, letras) {
  let camadas = [];
  let relogios = [];
  let animacoes = [];
  let quadro = 0;
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const anima = (a) => (animacoes.push(a), a);

  function camada(classe) {
    const c = html(`<div class="festa ${classe}" aria-hidden="true"></div>`);
    el.append(c);
    camadas.push(c);
    return c;
  }

  function limpar() {
    cancelAnimationFrame(quadro);
    relogios.forEach(clearInterval);
    animacoes.forEach((a) => a.kill());
    camadas.forEach((c) => {
      gsap.killTweensOf([c, ...c.querySelectorAll("*")]);
      c.remove();
    });
    camadas = [];
    relogios = [];
    animacoes = [];
    gsap.killTweensOf(letras);
    gsap.set(letras, { clearProps: "transform,opacity" });
    gsap.set(el, { x: 0, y: 0 });
    el.classList.remove("explodiu");
  }

  // ---------- fogos de artifício (canvas) ----------
  function fogos(pai) {
    const tela = document.createElement("canvas");
    pai.append(tela);
    const c = tela.getContext("2d");
    const w = (tela.width = innerWidth);
    const h = (tela.height = innerHeight);
    const foguetes = [];
    let faiscas = [];

    function lancar() {
      foguetes.push({ x: rnd(0.08, 0.92) * w, y: h, alvo: rnd(0.08, 0.5) * h, cor: gsap.utils.random(OURO) });
    }
    function explodir(f) {
      const forca = rnd(4, 8);
      for (let i = 0; i < 70; i++) {
        const ang = (i / 70) * Math.PI * 2;
        const v = forca * (i % 3 ? rnd(0.75, 1) : 0.5);
        faiscas.push({ x: f.x, y: f.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: 1, cor: f.cor });
      }
    }
    (function desenhar() {
      // apaga aos poucos para deixar rastro, sem escurecer o fundo
      c.globalCompositeOperation = "destination-out";
      c.fillStyle = "rgb(0 0 0 / 0.22)";
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter";
      for (let i = foguetes.length - 1; i >= 0; i--) {
        const f = foguetes[i];
        f.y -= h / 55;
        c.fillStyle = "#fff4e0";
        c.fillRect(f.x - 2, f.y, 4, 12);
        if (f.y <= f.alvo) {
          explodir(f);
          foguetes.splice(i, 1);
        }
      }
      for (const p of faiscas) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy = p.vy * 0.97 + 0.08;
        p.vida -= 0.014;
        c.globalAlpha = Math.max(0, p.vida);
        c.fillStyle = p.cor;
        c.beginPath();
        c.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
      faiscas = faiscas.filter((p) => p.vida > 0);
      quadro = requestAnimationFrame(desenhar);
    })();

    for (let i = 0; i < 6; i++) anima(gsap.delayedCall(i * 0.15, lancar));
    relogios.push(setInterval(() => {
      lancar();
      if (Math.random() < 0.4) lancar();
    }, 420));
  }

  // ---------- chão rachando sob cada letra ----------
  function rachadura(pai, x, y) {
    const riscos = Array.from({ length: 9 }, (_, i) => {
      let ang = (i / 9) * Math.PI * 2 + rnd(-0.25, 0.25);
      let px = x;
      let py = y;
      let d = `M${px} ${py}`;
      const passo = rnd(0.025, 0.06) * innerWidth;
      for (let n = 0; n < 5; n++) {
        ang += rnd(-0.6, 0.6);
        px += Math.cos(ang) * passo;
        py += Math.sin(ang) * passo * 0.45; // achatado: parece chão
        d += `L${px.toFixed(1)} ${py.toFixed(1)}`;
      }
      return `<path d="${d}" pathLength="1"/>`;
    }).join("");
    const svg = html(`<svg class="racha">${riscos}</svg>`);
    pai.append(svg);
    anima(gsap.fromTo(svg.querySelectorAll("path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.25, ease: "power2.out" }));

    for (let i = 0; i < 16; i++) {
      const caco = document.createElement("i");
      caco.className = "caco";
      Object.assign(caco.style, { left: `${x}px`, top: `${y}px` });
      pai.append(caco);
      anima(gsap.timeline({ onComplete: () => caco.remove() })
        .fromTo(caco, { scale: rnd(0.5, 2) }, { x: rnd(-220, 220), y: -rnd(60, 280), rotation: rnd(-360, 360), duration: 0.45, ease: "power2.out" })
        .to(caco, { y: innerHeight - y + 60, x: `+=${rnd(-80, 80)}`, rotation: `+=${rnd(-360, 360)}`, duration: 0.7, ease: "power2.in" }));
    }
  }

  function tremer() {
    anima(gsap.fromTo(el, { x: () => rnd(-24, 24), y: () => rnd(14, 30) }, { x: 0, y: 0, duration: 0.45, ease: "elastic.out(1.4, 0.2)" }));
  }

  function revelar() {
    limpar();
    el.classList.add("explodiu");
    const fundo = camada("atras");
    const brilho = camada("clarao-ouro");

    // mede onde cada letra vai bater antes de jogá-la lá para cima
    const alvos = letras.map((l) => l.getBoundingClientRect());
    letras.forEach((letra, i) => {
      anima(gsap.timeline({ delay: 0.15 + i * 0.5 })
        .fromTo(letra, { y: -innerHeight, rotation: rnd(-35, 35), opacity: 1 }, { y: 0, rotation: 0, duration: 0.45, ease: "power3.in" })
        .add(() => {
          som.quebraChao();
          tremer();
          rachadura(fundo, alvos[i].left + alvos[i].width / 2, alvos[i].bottom - alvos[i].height * 0.12);
        })
        .to(letra, { scaleY: 0.7, scaleX: 1.2, transformOrigin: "50% 100%", duration: 0.08, yoyo: true, repeat: 1 }));
    });
    anima(gsap.to(letras, { y: "-0.07em", duration: 0.5, yoyo: true, repeat: -1, stagger: { each: 0.12, repeat: -1, yoyo: true }, ease: "sine.inOut", delay: 0.4 + letras.length * 0.5 }));

    if (!calmo) {
      // piscadas fortes na chegada, depois um pulsar mais manso (sem estrobo)
      anima(gsap.fromTo(brilho, { opacity: 0 }, { opacity: 0.85, duration: 0.25, yoyo: true, repeat: 9, onComplete: () => anima(gsap.to(brilho, { opacity: 0.35, duration: 0.9, yoyo: true, repeat: -1, ease: "sine.inOut" })) }));
      fogos(fundo);
    }

    const base = { colors: OURO, zIndex: 60, disableForReducedMotion: true };
    const roupas = MODA.map((path) => confetti.shapeFromPath({ path }));
    const canhao = () => {
      confetti({ ...base, shapes: roupas, flat: true, scalar: 2.6, particleCount: 3, spread: 150, startVelocity: 25, gravity: 0.8, ticks: 280, origin: { x: Math.random(), y: -0.05 } });
      confetti({ ...base, particleCount: 28, angle: 60, spread: 70, startVelocity: 65, origin: { x: 0, y: 0.8 } });
      confetti({ ...base, particleCount: 28, angle: 120, spread: 70, startVelocity: 65, origin: { x: 1, y: 0.8 } });
      confetti({ ...base, particleCount: 18, spread: 160, startVelocity: 20, ticks: 260, origin: { x: Math.random(), y: -0.1 } });
    };
    confetti({ ...base, particleCount: 220, spread: 140, startVelocity: 60, scalar: 1.3, origin: { x: 0.5, y: 0.55 } });
    canhao();
    relogios.push(setInterval(canhao, 500)); // só para quando sair da tela

    // estouros sonoros por uns 20 segundos
    let estouros = 0;
    relogios.push(setInterval(() => estouros++ < 24 && som.fogos(), 850));
  }

  return { revelar, limpar };
}
