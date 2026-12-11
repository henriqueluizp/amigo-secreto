// Comandos secretos para disparar ao vivo. As teclas estão listadas no README.
// Livres de propósito: setas, espaço, Enter, Backspace, F, M, P, 1, 2, Esc, Home.
import { gsap } from "gsap";
import { som } from "./som.js";
import { estouro } from "./efeitos.js";
import { tremer, nomeVoando } from "./caos.js";
import config from "./config.js";

function confete() {
  som.revela();
  estouro(0.5, 0.65, 200);
  estouro(0.08, 0.8, 90);
  estouro(0.92, 0.8, 90);
}

function flash() {
  som.disparoFoto();
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = "position:fixed;inset:0;z-index:58;background:#fff;pointer-events:none;opacity:0";
  document.body.append(el);
  gsap.timeline({ onComplete: () => el.remove() })
    .to(el, { opacity: 1, duration: 0.04 })
    .to(el, { opacity: 0.15, duration: 0.1 })
    .to(el, { opacity: 0.9, duration: 0.04 })
    .to(el, { opacity: 0, duration: 0.7 });
}

const comandos = {
  c: confete,
  b: () => {
    som.buzina();
    tremer(1.2, 900);
  },
  t: () => {
    som.tremorGrave();
    tremer(3, 900);
  },
  x: flash,
  r: () => {
    som.rufar(1.8);
    tremer(0.5, 1800);
    setTimeout(() => {
      som.revela();
      tremer(2, 500);
    }, 1800);
  },
  a: () => som.aplausos(),
  n: () => config.suspeitos.forEach((nome, i) => setTimeout(() => nomeVoando(nome), i * 220)),
};

export function ligarTeclas() {
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    comandos[e.key.toLowerCase()]?.();
  });
}
