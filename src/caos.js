// Bagunça ambiente: holofotes coloridos, faíscas, confete e nomes da galera,
// tudo ATRÁS do conteúdo, mais o tremor de tela nas batidas dos sons.
// Intensidade em config.js (bloco `caos`). Nada depende do mouse.
import confetti from "canvas-confetti";
import "./caos.css";
import config from "./config.js";
import { som } from "./som.js";

const INTENSIDADE = config.caos?.intensidade ?? 1;
const TREMOR = config.caos?.tremor ?? 1;
const CORES = ["#ffc53d", "#ff3d68", "#35e0d0", "#fff4e0", "#b583ff"];
const NOMES = config.suspeitos.length ? config.suspeitos : ["Hen", "Pedro", "Lari", "Bia", "Bruna", "Natica", "Barbara", "Marcão", "Xvideos", "Renata", "Abbud", "Guilherme"];

const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const entre = (a, b) => a + Math.random() * (b - a);
const um = (lista) => lista[Math.floor(Math.random() * lista.length)];

// Usa a propriedade `translate` (separada de `transform`) para não brigar com o GSAP.
export function tremer(forca = 1, ms = 350) {
  const px = 9 * forca;
  const quadros = Array.from({ length: Math.max(4, Math.round(ms / 40)) }, (_, i, todos) => {
    const resto = 1 - i / todos.length;
    return { translate: `${entre(-px, px) * resto}px ${entre(-px, px) * resto}px` };
  });
  document.querySelector("#palco").animate([{ translate: "0px 0px" }, ...quadros, { translate: "0px 0px" }], { duration: ms });
}

// Treme junto com as pancadas dos sons (segundos até a pancada, força).
const BATIDAS = {
  batida: [[0, 0.6], [0.22, 0.45]],
  carimbo: [[0.33, 1.2]],
  rachar: [[0.42, 1]],
  esmagar: [[0.5, 1.4]],
  alcapao: [[0.1, 0.5], [2, 1]],
  revela: [[0, 0.8]],
  suspense: [[0, 1]],
  plantao: [[0.52, 0.8]],
  porta: [[0, 0.7], [1, 0.9]],
  fanfarra: [[0.48, 1], [1.08, 1.3]],
};

function tremerComOsSons() {
  for (const [nome, golpes] of Object.entries(BATIDAS)) {
    const original = som[nome];
    if (!original) continue;
    som[nome] = function (...args) {
      for (const [s, forca] of golpes) setTimeout(() => tremer(forca * TREMOR), s * 1000);
      return original.apply(this, args);
    };
  }
}

let fundo, disparar;

export function nomeVoando(nome = um(NOMES)) {
  if (!fundo) return;
  const el = document.createElement("span");
  el.textContent = nome;
  // fica nas faixas de cima e de baixo, longe do texto principal
  el.style.top = `${Math.random() < 0.5 ? entre(2, 18) : entre(70, 86)}%`;
  el.style.color = um(CORES);
  el.style.fontSize = `${entre(5, 11)}vmin`;
  fundo.append(el);
  const ida = Math.random() < 0.5;
  const giro = entre(-12, 12);
  const de = `translateX(${ida ? "-110%" : "100vw"}) rotate(${giro}deg)`;
  const ate = `translateX(${ida ? "100vw" : "-110%"}) rotate(${-giro}deg)`;
  el.animate([{ transform: de }, { transform: ate }], { duration: entre(6000, 11000), fill: "both" }).onfinish = () => el.remove();
}

const faisca = () =>
  disparar({ particleCount: 28, spread: 360, startVelocity: 17, gravity: 0.7, ticks: 55, scalar: 0.7, shapes: ["star", "circle"], colors: ["#ffc53d", "#fff4e0", "#ff7a1a"], origin: { x: entre(0.05, 0.95), y: entre(0.1, 0.8) } });

const papel = () => {
  const esquerda = Math.random() < 0.5;
  disparar({ particleCount: 35, angle: esquerda ? 55 : 125, spread: 60, startVelocity: 48, colors: CORES, origin: { x: esquerda ? 0 : 1, y: entre(0.6, 0.95) } });
};

// Repete `fazer` em intervalos sorteados; descansa com a aba escondida ou vídeo aberto.
function deVezEmQuando(fazer, min, max) {
  setTimeout(() => {
    if (!document.hidden && !document.querySelector(".sala")) fazer();
    deVezEmQuando(fazer, min, max);
  }, entre(min, max) / INTENSIDADE);
}

export function ligarCaos() {
  if (!calmo && TREMOR > 0) tremerComOsSons();
  if (calmo || INTENSIDADE <= 0) return;

  fundo = document.createElement("div");
  fundo.id = "caos";
  fundo.setAttribute("aria-hidden", "true");
  fundo.style.setProperty("--forca", Math.min(2, INTENSIDADE));
  fundo.innerHTML = `<i></i><i></i><i></i><i></i><canvas></canvas>`;
  document.querySelector("#palco").before(fundo);
  disparar = confetti.create(fundo.querySelector("canvas"), { resize: true, disableForReducedMotion: true });

  deVezEmQuando(faisca, 500, 1800);
  deVezEmQuando(papel, 2500, 6000);
  deVezEmQuando(() => nomeVoando(), 2000, 5000);
}
