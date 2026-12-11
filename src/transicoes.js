// Transições entre telas. A cada troca entra a próxima da lista:
// cortina de teatro, TV antiga, tela em cacos, zoom atravessando, flash de foto.
// Cada uma cobre a tela, chama `trocar()` escondido e revela a cena nova.
import { gsap } from "gsap";
import "./transicoes.css";
import { som } from "./som.js";

const sorteio = gsap.utils.random;

function camada(classe, dentro = "") {
  const el = document.createElement("div");
  el.className = `transicao ${classe}`;
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = dentro;
  document.body.append(el);
  return el;
}

function cortina(tl, trocar, abrindoShow) {
  const pano = document.querySelector(".cortina");
  const fora = (n) => (n ? 101 : -101);
  if (!abrindoShow) som.cortina();
  tl.set(pano, { autoAlpha: 1 })
    .fromTo(pano.children, { xPercent: fora, skewX: (n) => (n ? 8 : -8) }, { xPercent: 0, skewX: 0, duration: 0.65, ease: "bounce.out" })
    .add(trocar)
    .to(pano.children, { scaleX: 1.04, duration: 0.14, ease: "power1.out" })
    .to(pano.children, { xPercent: fora, skewX: (n) => (n ? -12 : 12), scaleX: 1, duration: 0.7, ease: "back.in(1.3)" })
    .set(pano, { autoAlpha: 0 })
    .set(pano.children, { clearProps: "transform" });
}

function tvAntiga(tl, trocar, abrindoShow) {
  const el = camada("tv", `<canvas width="240" height="135"></canvas><i class="faixa"></i><i class="faixa"></i><i class="faixa"></i><b class="cima"></b><b class="baixo"></b><s></s>`);
  const c = el.querySelector("canvas").getContext("2d");
  const img = c.createImageData(240, 135);
  const chiar = () => {
    for (let i = 0; i < img.data.length; i += 4) {
      img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.random() * 255;
      img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  };
  chiar();
  const tela = el.querySelector("canvas");
  const faixas = el.querySelectorAll(".faixa");
  const tampas = el.querySelectorAll("b");
  const linha = el.querySelector("s");
  if (!abrindoShow) som.tvAntiga();
  tl.eventCallback("onUpdate", chiar);
  tl.fromTo(tela, { opacity: 0 }, { opacity: 0.9, duration: 0.3, ease: "steps(5)" })
    .fromTo(faixas, { top: () => `${sorteio(-10, 40)}%`, opacity: 1 }, { top: () => `${sorteio(60, 110)}%`, duration: 0.45, ease: "steps(9)", stagger: 0.05 }, 0)
    // desliga: a imagem fecha numa linha, a linha vira um ponto
    .fromTo(tampas, { scaleY: 0 }, { scaleY: 1, duration: 0.22, ease: "power3.in" })
    .set(linha, { opacity: 1 }, "-=0.05")
    .set([tela, ...faixas], { opacity: 0 })
    .add(trocar)
    .to(linha, { scaleX: 0.004, duration: 0.22, ease: "power4.in" })
    .to(linha, { scaleX: 1, duration: 0.15, ease: "power2.out" }, "+=0.08")
    // religa já na cena nova, com um resto de chiado
    .set(tela, { opacity: 0.55 })
    .to(tampas, { scaleY: 0, duration: 0.3, ease: "power3.out" })
    .to(linha, { opacity: 0, scaleY: 8, duration: 0.2 }, "<")
    .fromTo(faixas, { top: "-10%", opacity: 0.8 }, { top: "110%", duration: 0.4, ease: "steps(10)", stagger: 0.07, immediateRender: false }, "<")
    .to(tela, { opacity: 0, duration: 0.4, ease: "steps(6)" }, "<");
  return el;
}

function cacos(tl, trocar, abrindoShow) {
  const w = innerWidth;
  const h = innerHeight;
  const colunas = 6;
  const linhas = 4;
  // grade com os pontos de dentro bagunçados, cada célula cortada em dois triângulos
  const pontos = Array.from({ length: linhas + 1 }, (_, y) =>
    Array.from({ length: colunas + 1 }, (_, x) => [
      ((x + (x && x < colunas ? sorteio(-0.35, 0.35) : 0)) / colunas) * w,
      ((y + (y && y < linhas ? sorteio(-0.35, 0.35) : 0)) / linhas) * h,
    ]),
  );
  const cores = ["#2a1250", "#3b1a6e", "#5e0824", "#140a26", "#0f4f52"];
  let formas = "";
  for (let y = 0; y < linhas; y++)
    for (let x = 0; x < colunas; x++) {
      const [a, b, c, d] = [pontos[y][x], pontos[y][x + 1], pontos[y + 1][x + 1], pontos[y + 1][x]];
      for (const t of [[a, b, c], [a, c, d]])
        formas += `<polygon points="${t.join(" ")}" fill="${cores[Math.floor(Math.random() * cores.length)]}"/>`;
    }
  const [ix, iy] = [w * sorteio(0.35, 0.65), h * sorteio(0.35, 0.65)];
  const rachas = Array.from({ length: 14 }, (_, i) => {
    const ang = (i / 14) * Math.PI * 2 + sorteio(-0.15, 0.15);
    const raio = Math.max(w, h);
    const meio = [ix + Math.cos(ang + sorteio(-0.2, 0.2)) * raio * 0.3, iy + Math.sin(ang + sorteio(-0.2, 0.2)) * raio * 0.3];
    return `<polyline points="${ix},${iy} ${meio} ${ix + Math.cos(ang) * raio},${iy + Math.sin(ang) * raio}" pathLength="1"/>`;
  }).join("");
  const el = camada("cacos", `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><g class="pecas">${formas}</g><g class="rachas">${rachas}</g></svg>`);
  const pecas = el.querySelectorAll("polygon");
  const linhasRacha = el.querySelectorAll("polyline");
  if (!abrindoShow) som.vidro();
  tl.set(pecas, { opacity: 0, transformOrigin: "50% 50%" })
    .fromTo(linhasRacha, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.18, ease: "power4.out" })
    .fromTo(pecas, { scale: 1.8, rotation: () => sorteio(-40, 40) }, { opacity: 1, scale: 1, rotation: 0, duration: 0.3, ease: "power3.in", stagger: { amount: 0.22, from: "random" } }, 0.2)
    .add(trocar)
    .set(linhasRacha, { opacity: 0 }, "+=0.15")
    .to(pecas, {
      x: () => sorteio(-w * 0.2, w * 0.2),
      y: () => h * sorteio(1.1, 1.6),
      rotation: () => sorteio(-220, 220),
      duration: 0.85,
      ease: "power2.in",
      stagger: { amount: 0.25, from: "random" },
    });
  return el;
}

function zoom(tl, trocar, abrindoShow) {
  const palco = document.querySelector("#palco");
  const el = camada("tunel", "<i></i>".repeat(7));
  const aneis = el.children;
  if (!abrindoShow) som.zoomAtravessa();
  tl.fromTo(aneis, { scale: 0, opacity: 1 }, { scale: 9, duration: 0.8, ease: "power2.in", stagger: 0.08 }, 0)
    .to(palco, { scale: 6, rotation: 12, opacity: 0, duration: 0.55, ease: "power3.in" }, 0)
    // a cena nova é montada com o palco no tamanho normal (medidas corretas)
    .set(palco, { clearProps: "transform,opacity" })
    .add(trocar)
    .fromTo(palco, { scale: 0.05, rotation: -25, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.75, ease: "back.out(1.5)", immediateRender: false })
    .set(palco, { clearProps: "transform,opacity" });
  return el;
}

function flash(tl, trocar, abrindoShow) {
  const el = camada("foto-flash", `<div class="visor"><i></i><i></i><i></i><i></i><span></span></div><b class="cima"></b><b class="baixo"></b><s></s>`);
  const visor = el.querySelector(".visor");
  const tampas = el.querySelectorAll("b");
  const branco = el.querySelector("s");
  if (!abrindoShow) som.disparoFoto(0.4);
  tl.fromTo(visor, { scale: 1.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.32, ease: "back.out(2)" })
    .to(visor, { scale: 0.94, duration: 0.07, repeat: 1, yoyo: true })
    .fromTo(tampas, { scaleY: 0 }, { scaleY: 1, duration: 0.07 })
    .to(tampas, { scaleY: 0, duration: 0.07 })
    .to(branco, { opacity: 1, duration: 0.05 })
    .add(trocar)
    .set(visor, { opacity: 0 })
    .to(branco, { opacity: 0.2, duration: 0.12 }, "+=0.1")
    .to(branco, { opacity: 0.9, duration: 0.05 })
    .to(branco, { opacity: 0, duration: 0.75, ease: "power2.out" });
  return el;
}

const lista = [cortina, tvAntiga, cacos, zoom, flash];
let vez = 0;

// `abrindoShow`: a vinheta de abertura já está tocando, então sem som próprio.
export function transicionar(trocar, { abrindoShow = false, aoFim } = {}) {
  let el;
  const tl = gsap.timeline({
    onComplete: () => {
      el?.remove();
      aoFim?.();
    },
  });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    tl.to("#palco", { opacity: 0, duration: 0.2 }).add(trocar).to("#palco", { opacity: 1, duration: 0.2 });
  } else el = lista[vez++ % lista.length](tl, trocar, abrindoShow);
  return tl;
}
