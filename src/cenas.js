// Cada cena devolve: { el, passos, entrar(), passo(n), sair() }.
// `passos` = quantos "avançar" a cena consome antes de ir para a próxima.
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import config from "./config.js";
import { som } from "./som.js";
import { estouro, pararConfete } from "./efeitos.js";
import { esc, html, fotoOpcional } from "./util.js";
import { cenaPortas } from "./portas.js";
import { cenaSuspeitos } from "./suspeitos.js";
import { icones } from "./icones.js";
import { cenaManchete } from "./plantao.js";
import { showDaPista } from "./show-pistas.js";
import { espetaculoFinal } from "./final.js";

gsap.registerPlugin(SplitText);

// Quebra em palavras + letras (as palavras não se partem no fim da linha).
const partir = (el) => new SplitText(el, { type: "words,chars", wordsClass: "palavra" });

function letreiro() {
  const lampadas = [];
  const colunas = 22;
  const linhas = 9;
  for (let i = 0; i < colunas; i++) lampadas.push([(i / (colunas - 1)) * 100, 0]);
  for (let i = 1; i < linhas; i++) lampadas.push([100, (i / linhas) * 100]);
  for (let i = colunas - 1; i >= 0; i--) lampadas.push([(i / (colunas - 1)) * 100, 100]);
  for (let i = linhas - 1; i > 0; i--) lampadas.push([0, (i / linhas) * 100]);
  return lampadas.map(([x, y], i) => `<i style="left:${x}%;top:${y}%;--i:${i % 3}"></i>`).join("");
}

function cenaAbertura({ avancar }) {
  const a = config.abertura;
  const el = html(`
    <section class="cena abertura">
      <p class="chamada">${esc(a.chamada)}</p>
      <div class="letreiro">
        <div class="lampadas">${letreiro()}</div>
        <h1>${a.titulo.map((l) => `<span>${esc(l)}</span>`).join("")}</h1>
      </div>
      <p class="assinatura">${esc(a.assinatura)}</p>
      <button type="button" class="botao">${esc(a.botao)}</button>
    </section>`);
  el.querySelector(".botao").addEventListener("click", (e) => {
    e.stopPropagation();
    avancar();
  });
  return {
    el,
    passos: 0,
    entrar() {
      const letras = partir(el.querySelector("h1")).chars;
      gsap.timeline()
        .from(el.querySelector(".chamada"), { y: -40, opacity: 0, duration: 0.6, ease: "back.out(2)" }, 0.2)
        .from(el.querySelector(".letreiro"), { scale: 0.6, opacity: 0, duration: 0.8, ease: "back.out(1.6)" }, 0.3)
        .from(letras, { yPercent: -180, rotation: () => gsap.utils.random(-60, 60), opacity: 0, stagger: 0.06, duration: 0.9, ease: "bounce.out" }, 0.6)
        .from([el.querySelector(".assinatura"), el.querySelector(".botao")], { y: 30, opacity: 0, stagger: 0.15, duration: 0.6 }, "-=0.3");
      gsap.to(letras, { y: "-0.06em", repeat: -1, yoyo: true, duration: 0.9, stagger: { each: 0.08, repeat: -1, yoyo: true }, delay: 2.4, ease: "sine.inOut" });
    },
  };
}

function cenaAviso() {
  const a = config.aviso;
  const el = html(`
    <section class="cena aviso">
      <h2>${esc(a.titulo)}</h2>
      <ol>${a.itens.map((i) => `<li>${esc(i)}</li>`).join("")}</ol>
    </section>`);
  const itens = el.querySelectorAll("li");
  return {
    el,
    passos: itens.length,
    entrar() {
      gsap.set(itens, { opacity: 0, x: -120 });
      gsap.from(partir(el.querySelector("h2")).chars, { opacity: 0, scale: 3, stagger: 0.03, duration: 0.5, ease: "power3.out" });
    },
    passo(n) {
      som.clique();
      itens.forEach((li, i) => gsap.to(li, { opacity: i < n ? 1 : 0, x: i < n ? 0 : -120, duration: 0.6, ease: "back.out(1.8)", overwrite: true }));
    },
  };
}

function cenaPista(p, indice, total) {
  const destaque =
    p.tipo === "cor" ? `<div class="bolha" style="--cor:${esc(p.cor)}"></div>`
    : p.tipo === "icone" ? `<div class="iconao">${icones[p.icone] || icones.estrela}</div>`
    : "";
  const el = html(`
    <section class="cena pista pista-${esc(p.tipo)}">
      <p class="numero">Pista ${indice + 1} de ${total}</p>
      <h2>${esc(p.pergunta)}</h2>
      <div class="palco-resposta">
        <div class="misterio" aria-hidden="true">?</div>
        <div class="resposta">
          <figure class="foto" hidden></figure>
          <div>
            ${destaque}
            <p class="valor">${esc(p.resposta)}</p>
            <p class="comentario">${esc(p.comentario || "")}</p>
          </div>
        </div>
      </div>
    </section>`);
  fotoOpcional(el.querySelector(".foto"), p.foto);
  const q = (s) => el.querySelector(s);
  const show = showDaPista(p, el);
  let tl;
  return {
    el,
    passos: 1,
    entrar() {
      gsap.set(q(".resposta"), { autoAlpha: 0 });
      gsap.from(q(".numero"), { opacity: 0, letterSpacing: "1em", duration: 0.8 });
      gsap.from(partir(q("h2")).words, { yPercent: 120, opacity: 0, rotationX: -90, stagger: 0.07, duration: 0.7, ease: "back.out(1.7)", delay: 0.2 });
      gsap.from(q(".misterio"), { scale: 0, rotation: -180, duration: 0.9, delay: 0.6, ease: "elastic.out(1, 0.5)" });
      gsap.to(q(".misterio"), { y: "-0.12em", rotation: 8, repeat: -1, yoyo: true, duration: 1.1, delay: 1.5, ease: "sine.inOut" });
    },
    passo(n) {
      tl?.kill();
      if (n === 0) {
        show.limpar();
        gsap.set(q(".resposta"), { autoAlpha: 0 });
        gsap.to(q(".misterio"), { scale: 1, autoAlpha: 1, duration: 0.3 });
        return;
      }
      const valor = (this.split ??= partir(q(".valor")));
      som.rufar(0.7);
      tl = gsap.timeline()
        .to(q(".misterio"), { scale: 1.5, duration: 0.6, ease: "power2.in" })
        .to(q(".misterio"), { scale: 0, autoAlpha: 0, duration: 0.15 })
        .add(() => {
          som.revela();
          estouro(0.5, 0.65, 90);
          show.revelar();
        })
        .set(q(".resposta"), { autoAlpha: 1 })
        .from(valor.chars, show.letras || { opacity: 0, scale: 0, y: 60, stagger: 0.03, duration: 0.5, ease: "back.out(2.5)" })
        .from(el.querySelectorAll(".bolha, .iconao, .foto"), { scale: 0, rotation: -25, duration: 0.8, ease: "elastic.out(1, 0.6)" }, "<")
        .from(q(".comentario"), { opacity: 0, y: 20, duration: 0.5 }, "-=0.3");
    },
    sair: show.limpar,
  };
}

function cenaFinal({ irPara, indicePortas }) {
  const f = config.final;
  const el = html(`
    <section class="cena final">
      <p class="chamada">${esc(f.chamada)}</p>
      <figure class="foto" hidden></figure>
      <h2>${esc(f.nome)}</h2>
      <p class="mensagem">${esc(f.mensagem)}</p>
      <div class="acoes">
        <button type="button" class="botao secundario" data-ir="portas">Voltar às portas</button>
        <button type="button" class="botao" data-ir="inicio">Recomeçar</button>
      </div>
    </section>`);
  fotoOpcional(el.querySelector(".foto"), f.foto);
  el.querySelector(".acoes").addEventListener("click", (e) => {
    e.stopPropagation();
    const destino = e.target.dataset.ir;
    if (destino) irPara(destino === "inicio" ? 0 : indicePortas);
  });
  const q = (s) => el.querySelector(s);
  let tl;
  let festa;
  return {
    el,
    passos: 1,
    entrar() {
      gsap.set([q("h2"), q(".mensagem"), q(".acoes"), q(".foto")], { autoAlpha: 0 });
      gsap.from(partir(q(".chamada")).chars, { opacity: 0, y: 30, stagger: 0.06, duration: 0.5 });
    },
    passo(n) {
      tl?.kill();
      if (!n) {
        festa?.limpar();
        pararConfete();
        gsap.set([q("h2"), q(".mensagem"), q(".acoes"), q(".foto")], { autoAlpha: 0 });
        return;
      }
      const nome = (this.split ??= partir(q("h2")));
      som.rufar(2);
      tl = gsap.timeline()
        .to(q(".chamada"), { scale: 1.15, duration: 2, ease: "power1.in" })
        .add(() => {
          som.fanfarra();
          festa ??= espetaculoFinal(el, nome.chars);
          festa.revelar();
        })
        .set([q("h2"), q(".foto")], { autoAlpha: 1 })
        .to(q(".chamada"), { scale: 1, duration: 0.3 })
        .from(q(".foto"), { scale: 0, rotation: 360, duration: 1, ease: "back.out(1.4)" }, "<")
        .fromTo([q(".mensagem"), q(".acoes")], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.3 }, "+=1.2");
    },
    sair() {
      festa?.limpar();
      pararConfete();
    },
  };
}

// Lista de "fábricas": a cena é recriada do zero toda vez que aparece.
export function roteiro() {
  const lista = [
    ["abertura", cenaAbertura],
    ["aviso", cenaAviso],
    ...config.pistas.map((p, i) => [`pista-${i + 1}`, () => cenaPista(p, i, config.pistas.length)]),
    config.suspeitos.length && ["suspeitos", cenaSuspeitos],
    config.manchete && ["manchete", cenaManchete],
    ["portas", cenaPortas],
    ["final", cenaFinal],
  ].filter(Boolean);
  return lista.map(([id, criar]) => ({ id, criar }));
}
