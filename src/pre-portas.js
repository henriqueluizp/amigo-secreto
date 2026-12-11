// Clima antes da escolha: contagem regressiva, coração acelerando, tela pulsando,
// portas tremendo e luz vazando por baixo. Depois fica em loop até abrirem uma porta.
import { gsap } from "gsap";
import config from "./config.js";
import { som } from "./som.js";
import { estouro } from "./efeitos.js";
import { esc, html } from "./util.js";
import "./pre-portas.css";

export function climaPortas(el, portas) {
  const p = config.portas;
  const total = p.contagem ?? 5;
  const veu = html(`<div class="pp-veu" aria-hidden="true"></div>`);
  const numero = html(`<p class="pp-numero" aria-live="assertive"></p>`);
  el.append(veu, numero);
  const frestas = portas.map((porta) => {
    const f = html(`<span class="pp-fresta" aria-hidden="true"></span>`);
    porta.append(f);
    return f;
  });

  let regressiva = null;
  let ambiente = null;

  // Uma batida: coração, véu vermelho, corredor pulsando, portas tremendo e luz vazando.
  function batida(forca) {
    som.coracao(forca);
    gsap.fromTo(veu, { opacity: 0.35 + forca * 0.65 }, { opacity: 0.1, duration: 0.5, overwrite: true });
    gsap.fromTo(el.querySelector(".corredor"), { scale: 1 + 0.015 + forca * 0.045 }, { scale: 1, duration: 0.45, ease: "power2.out", overwrite: true });
    portas.forEach((porta) => {
      gsap.fromTo(porta, { x: -(2 + forca * 9), rotation: -(0.3 + forca * 1.3) }, { x: 0, rotation: 0, duration: 0.5, ease: "elastic.out(1.6, 0.12)", overwrite: "auto" });
    });
    gsap.fromTo(frestas, { opacity: 1, scaleY: 1 + forca * 0.6 }, { opacity: 0.35 + forca * 0.3, scaleY: 0.7, duration: 0.5, overwrite: true });
  }

  function mostrar(texto) {
    numero.textContent = texto;
    gsap.fromTo(numero, { autoAlpha: 1, scale: 2.6 }, { autoAlpha: 0.9, scale: 1, duration: 0.35, ease: "power4.in", overwrite: true });
  }

  // Loop de espera enquanto a galera decide.
  function esperar() {
    ambiente?.kill();
    ambiente = gsap.timeline({ repeat: -1 })
      .add(() => batida(0.3), 0.01)
      .to({}, { duration: 1.1 });
  }

  function liberar() {
    regressiva?.kill();
    regressiva = null;
    gsap.killTweensOf(numero);
    gsap.set(numero, { autoAlpha: 0 });
    esperar();
  }

  function contar() {
    regressiva = gsap.timeline();
    let t = 1.3; // dá tempo das portas subirem
    for (let n = total; n >= 1; n--) {
      const forca = (total - n + 1) / total;
      const intervalo = 0.5 + (n / total) * 0.6; // cada vez mais rápido
      regressiva
        .add(() => {
          mostrar(String(n));
          som.contagem(n);
          batida(forca);
        }, t)
        .add(() => batida(forca * 0.7), t + intervalo / 2);
      t += intervalo;
    }
    regressiva
      .add(() => {
        mostrar(p.valendo ?? "");
        numero.classList.add("pp-texto");
        som.valendo();
        estouro(0.5, 0.6, 120);
      }, t)
      .add(liberar, t + 1.1);
  }

  return {
    iniciar: contar,
    get contando() {
      return regressiva !== null;
    },
    // Corta a contagem e libera a escolha.
    pular() {
      if (regressiva) liberar();
    },
    retomar: esperar,
    parar() {
      regressiva?.kill();
      regressiva = null;
      ambiente?.kill();
      gsap.killTweensOf([veu, numero, ...frestas]);
      gsap.set([veu, numero, ...frestas], { opacity: 0 });
    },
  };
}
