// Plantão de notícias: vinheta (passo 0), a notícia (1) e o esclarecimento carimbado (2).
import { gsap } from "gsap";
import config from "./config.js";
import { som } from "./som.js";
import { estouro } from "./efeitos.js";
import { esc, html, fotoOpcional } from "./util.js";
import "./plantao.css";

// Onde as chamadas falsas pipocam (% da tela): sempre nas bordas, longe da manchete.
const CANTOS = [[2, 15], [74, 17], [1, 70], [76, 68], [38, 13], [40, 79], [0, 43], [80, 43]];

export function cenaManchete() {
  const m = config.manchete;
  const fita = (classe) => `<div class="pl-fita ${classe}" aria-hidden="true"><div>${`<span>${esc(m.faixa)}</span>`.repeat(24)}</div></div>`;
  const el = html(`
    <section class="cena manchete">
      <div class="pl-alarme" aria-hidden="true"></div>
      ${fita("pl-cima")}
      <h2 class="pl-vinheta">${esc(m.chamada)}</h2>
      <article class="pl-jornal">
        <header><strong>${esc(m.chamada)}</strong><span>AO VIVO</span></header>
        <div class="pl-materia">
          <div>
            <h3>${esc(m.titulo)}</h3>
            ${m.texto.map((t) => `<p>${esc(t)}</p>`).join("")}
          </div>
          <figure class="foto" hidden></figure>
        </div>
        <div class="pl-selo"><small>${esc(m.esclarecimento)}</small><b>${esc(m.carimbo)}</b></div>
      </article>
      <div class="pl-chamadas" aria-hidden="true"></div>
      <footer class="pl-rodape"><b>${esc(m.faixa)}</b><div><p>${`<span>${esc(m.rodape)}&nbsp;&nbsp;</span>`.repeat(4)}</p></div></footer>
    </section>`);
  fotoOpcional(el.querySelector(".foto"), m.foto);

  const q = (s) => el.querySelector(s);
  const area = q(".pl-chamadas");
  let pipocas; // loop das chamadas falsas
  let proxima = 0;
  let noAr = false; // a matéria já está na tela

  function pipocar() {
    const texto = m.chamadas[proxima % m.chamadas.length];
    const [x, y] = CANTOS[proxima % CANTOS.length];
    proxima++;
    const caixa = html(`<p class="pl-chamada pl-cor-${proxima % 3}">${esc(texto)}</p>`);
    caixa.style.left = `${x}%`;
    caixa.style.top = `${y}%`;
    area.append(caixa);
    som.pipoca();
    gsap.timeline({ onComplete: () => caixa.remove() })
      .fromTo(caixa, { scale: 0, rotation: gsap.utils.random(-35, 35) }, { scale: 1, rotation: gsap.utils.random(-7, 7), duration: 0.5, ease: "back.out(3)" })
      .to(caixa, { x: 8, duration: 0.06, repeat: 5, yoyo: true }, "+=0.9")
      .to(caixa, { scale: 0, autoAlpha: 0, duration: 0.3, ease: "back.in(2)" }, "+=1.4");
  }

  function ligarCaos() {
    if (pipocas || !m.chamadas?.length) return;
    pipocas = gsap.timeline({ repeat: -1 }).add(pipocar, 0.8).to({}, { duration: 0.2 });
  }

  function desligarCaos() {
    pipocas?.kill();
    pipocas = null;
    gsap.killTweensOf(area.children);
    area.replaceChildren();
  }

  return {
    el,
    passos: 2,
    entrar() {
      som.telejornal();
      gsap.set([q(".pl-jornal"), q(".pl-selo")], { autoAlpha: 0 });
      gsap.from(q(".pl-vinheta"), { scale: 0, rotation: -720, duration: 1.4, ease: "power3.out" });
      gsap.to(q(".pl-vinheta"), { scale: 1.08, repeat: -1, yoyo: true, duration: 0.4, delay: 1.5 });
      gsap.to(q(".pl-alarme"), { opacity: 0.85, repeat: -1, yoyo: true, duration: 0.45, ease: "sine.inOut" });
      gsap.from(q(".pl-cima"), { xPercent: -110, duration: 0.6, ease: "power4.out", delay: 0.3 });
      gsap.from(q(".pl-rodape"), { yPercent: 130, duration: 0.5, ease: "back.out(1.6)", delay: 0.8 });
      gsap.to(q(".pl-cima > div"), { xPercent: -50, duration: 14, repeat: -1, ease: "none" });
      gsap.to(q(".pl-rodape p"), { xPercent: -50, duration: 26, repeat: -1, ease: "none" });
    },
    // Define o estado inteiro do passo: serve para avançar, voltar e chegar de trás.
    passo(n) {
      const jornal = q(".pl-jornal");
      const selo = q(".pl-selo");
      gsap.to(q(".pl-vinheta"), { autoAlpha: n ? 0 : 1, duration: 0.25 });
      if (!n) {
        desligarCaos();
        noAr = false;
        return void gsap.to(jornal, { autoAlpha: 0, duration: 0.25, overwrite: true });
      }
      ligarCaos();
      if (!noAr) {
        noAr = true;
        som.cortina();
        gsap.fromTo(jornal, { autoAlpha: 0, scale: 0.05, rotation: 900 }, { autoAlpha: 1, scale: 1, rotation: -1.5, duration: 1.1, ease: "power3.out" });
        gsap.from(el.querySelectorAll(".pl-materia h3, .pl-materia p"), { opacity: 0, y: 30, stagger: 0.25, delay: 0.9 });
      }
      gsap.killTweensOf(selo);
      if (n < 2) return void gsap.set(selo, { autoAlpha: 0 });
      som.carimbo();
      gsap.fromTo(selo, { autoAlpha: 0, scale: 6, rotation: -35 }, { autoAlpha: 1, scale: 1, rotation: -7, duration: 0.35, ease: "power4.in" });
      gsap.delayedCall(0.36, () => {
        if (!el.isConnected) return;
        estouro(0.5, 0.65, 130);
        gsap.fromTo(el, { y: 18 }, { y: 0, duration: 0.7, ease: "elastic.out(1.5, 0.2)" });
      });
    },
    sair: desligarCaos,
  };
}
