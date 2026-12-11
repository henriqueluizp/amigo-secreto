import "@fontsource/bungee";
import "@fontsource-variable/bricolage-grotesque";
import "./style.css";
import { gsap } from "gsap";
import { roteiro } from "./cenas.js";
import { som } from "./som.js";
import { poeira, pararConfete } from "./efeitos.js";
import { icones } from "./icones.js";
import { carregarImagens } from "./imagens.js";
import { transicionar } from "./transicoes.js";
import { ligarCaos } from "./caos.js";
import { ligarTeclas } from "./teclas.js";

const palco = document.querySelector("#palco");
const medidor = document.querySelector(".medidor i");
const cenas = roteiro();
const indicePortas = cenas.findIndex((c) => c.id === "portas");

let indice = 0;
let passo = 0;
let atual = null;
let troca = null; // timeline de transição em andamento

const contexto = { avancar, irPara, indicePortas };

function montar(i, noFim) {
  atual?.sair?.();
  if (atual) {
    gsap.killTweensOf([atual.el, ...atual.el.querySelectorAll("*")]);
    atual.el.remove();
  }
  pararConfete();
  indice = i;
  atual = cenas[i].criar(contexto);
  passo = 0;
  palco.append(atual.el);
  atual.entrar?.();
  if (noFim && atual.passos) {
    passo = atual.passos;
    atual.passo(passo);
  }
  // Voltando de trás, cenas sem passos mostram direto o desfecho.
  if (noFim) atual.irAoFim?.();
  history.replaceState(null, "", `#${cenas[i].id}`);
  atualizarMedidor();
}

function atualizarMedidor() {
  const progresso = (indice + (atual.passos ? passo / (atual.passos + 1) : 0)) / (cenas.length - 1);
  gsap.to(medidor, { scaleX: Math.min(1, progresso), duration: 0.6, ease: "elastic.out(1, 0.7)" });
  document.body.dataset.cena = cenas[indice].id;
  document.body.style.setProperty("--tensao", progresso.toFixed(2));
}

// A transição (transicoes.js) cobre a tela, troca a cena por trás e revela.
function irPara(i, noFim = false) {
  if (troca || i < 0 || i >= cenas.length || i === indice) return;
  // Saindo da abertura toca a vinheta; nas demais, o som da própria transição.
  const abrindoShow = indice === 0;
  if (abrindoShow) som.abertura();
  troca = transicionar(() => montar(i, noFim), { abrindoShow, aoFim: () => (troca = null) });
}

function avancar() {
  if (troca) return;
  if (atual.prender?.()) return;
  if (passo < atual.passos) {
    atual.passo(++passo);
    atualizarMedidor();
  } else irPara(indice + 1);
}

function voltar() {
  if (troca) return;
  if (atual.recuar?.()) return;
  if (passo > 0) {
    atual.passo(--passo);
    atualizarMedidor();
  } else irPara(indice - 1, true);
}

function telaCheia() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => {});
}

function alternarSom() {
  const ligado = som.alternar();
  const botao = document.querySelector('[data-acao="som"]');
  botao.innerHTML = ligado ? icones.som : icones.mudo;
  botao.classList.toggle("mudo", !ligado);
  const video = document.querySelector(".sala video");
  if (video) video.muted = !ligado;
}

const acoes = { avancar, voltar, som: alternarSom, tela: telaCheia };

// Destrava o áudio já no primeiro gesto (regra de autoplay do navegador).
for (const evento of ["pointerdown", "keydown"]) addEventListener(evento, () => som.destravar(), true);

addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  // Enter/espaço sobre um botão focado: deixa o próprio botão agir.
  if ((k === "Enter" || k === " ") && e.target.closest("button")) return;
  if (!troca && atual.tecla?.(k)) return void e.preventDefault();
  if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) avancar();
  else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) voltar();
  else if (k.toLowerCase() === "f") telaCheia();
  else if (k.toLowerCase() === "m") alternarSom();
  else if (k === "Home") irPara(0);
  else return;
  e.preventDefault();
});

addEventListener("click", (e) => {
  const botao = e.target.closest("[data-acao]");
  // Tira o foco para a próxima tecla de espaço avançar em vez de repetir o botão.
  e.target.closest("button")?.blur();
  if (botao) return acoes[botao.dataset.acao]();
  if (troca) return;
  if (atual.aoClicar) return atual.aoClicar(e.target, avancar);
  if (!e.target.closest("button, a, video")) avancar();
});

// Esconde o cursor e os controles quando ninguém mexe (telão).
let ocioso;
function acordar() {
  document.body.classList.remove("ocioso");
  clearTimeout(ocioso);
  ocioso = setTimeout(() => document.body.classList.add("ocioso"), 3000);
}
addEventListener("mousemove", acordar);
acordar();

for (const botao of document.querySelectorAll("[data-acao]")) botao.innerHTML = icones[botao.dataset.acao];
carregarImagens();
poeira(document.querySelector("#poeira"));
ligarCaos();
ligarTeclas();

// A URL guarda a cena (ex.: #portas), útil para ensaiar ou recarregar sem perder o lugar.
const doEndereco = () => cenas.findIndex((c) => c.id === location.hash.slice(1));
addEventListener("hashchange", () => irPara(doEndereco()));
document.fonts.ready.then(() => montar(Math.max(0, doEndereco())));
