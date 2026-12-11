import { gsap } from "gsap";
import config from "./config.js";
import { som } from "./som.js";
import { estouro } from "./efeitos.js";
import { esc, html, existe, asset } from "./util.js";
import { climaPortas } from "./pre-portas.js";

let jaEscolheu = false; // a contagem só roda até a primeira porta aberta

export function cenaPortas() {
  const p = config.portas;
  const el = html(`
    <section class="cena portas">
      <h2>${esc(p.titulo)}</h2>
      <p class="sub">${esc(p.subtitulo)}</p>
      <div class="corredor">
        ${p.lista.map((porta, i) => `
          <button type="button" class="porta porta-${i + 1}" data-porta="${i}" aria-label="Abrir ${esc(porta.rotulo)}">
            <span class="vao"><span class="luz"></span></span>
            <span class="folha">
              <span class="placa">${i + 1}</span>
              <span class="almofada"></span><span class="almofada"></span>
              <span class="macaneta"></span>
            </span>
            <span class="rotulo">${esc(porta.rotulo)}</span>
          </button>`).join("")}
      </div>
    </section>`);

  const portas = [...el.querySelectorAll(".porta")];
  const clima = climaPortas(el, portas);
  let sala = null; // tela do vídeo aberta
  let abrindo = null; // timeline da porta abrindo
  let aberta = -1;

  function criarSala(i) {
    const porta = p.lista[i];
    const tela = html(`
      <div class="sala" role="dialog" aria-label="${esc(porta.rotulo)}">
        <div class="moldura"><div class="midia"></div></div>
        <div class="acoes">
          <button type="button" class="botao secundario" data-sala="voltar">Voltar às portas</button>
          <button type="button" class="botao" data-sala="seguir">Revelar o nome</button>
        </div>
      </div>`);
    const midia = tela.querySelector(".midia");

    const reserva = () => {
      midia.innerHTML = `
        <div class="reserva">
          <div class="rolo" aria-hidden="true"></div>
          <h3>${esc(porta.rotulo)}: o vídeo ainda está no forno</h3>
          <p>Coloque o arquivo em <code>public${esc(porta.video)}</code></p>
        </div>`;
      gsap.from(midia.querySelectorAll(".reserva > *"), { opacity: 0, y: 40, stagger: 0.15 });
      gsap.to(midia.querySelector(".rolo"), { rotation: 360, duration: 6, repeat: -1, ease: "none" });
    };

    existe(asset(porta.video), "video").then((ok) => {
      if (sala !== tela) return;
      if (!ok) return reserva();
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.muted = !som.ligado;
      video.addEventListener("error", () => sala === tela && reserva());
      video.src = asset(porta.video);
      midia.append(video);
      // Se o navegador barrar o autoplay, os controles continuam visíveis.
      video.play().catch(() => {});
    });
    return tela;
  }

  function abrir(i) {
    if (aberta !== -1 || clima.contando || !portas[i]) return;
    aberta = i;
    jaEscolheu = true;
    clima.parar();
    const porta = portas[i];
    const outra = portas.filter((x) => x !== porta);
    const r = porta.getBoundingClientRect();
    const x = (r.left + r.width / 2) / innerWidth;
    // as artes têm maçaneta à direita; as portas desenhadas em CSS são espelhadas
    const dobradicaEsquerda = i === 0 || document.documentElement.classList.contains(`tem-porta-${i + 1}`);
    som.rufar(1.2);
    abrindo = gsap.timeline()
      .to(outra, { opacity: 0.2, scale: 0.9, duration: 0.5 })
      .to(porta, { scale: 1.06, duration: 1, ease: "power1.in" }, 0)
      .to(porta.querySelector(".folha"), { x: 5, duration: 0.06, repeat: 15, yoyo: true }, 0.2)
      .add(() => som.porta(), 1.2)
      .to(porta.querySelector(".folha"), { rotationY: dobradicaEsquerda ? -112 : 112, transformOrigin: dobradicaEsquerda ? "left center" : "right center", duration: 1.3, ease: "power3.inOut" }, 1.2)
      .to(porta.querySelector(".luz"), { opacity: 1, duration: 0.8 }, 1.4)
      .add(() => estouro(x, 0.6, 160), 1.9)
      .to(".clarao", { opacity: 1, duration: 0.45, ease: "power2.in" }, 2.3)
      .add(() => {
        sala = criarSala(i);
        el.append(sala);
        gsap.fromTo(sala.querySelector(".moldura"), { scale: 0.4 }, { scale: 1, duration: 0.9, ease: "back.out(1.4)" });
      })
      .to(".clarao", { opacity: 0, duration: 0.7 });
  }

  function fechar() {
    if (aberta === -1) return false;
    abrindo?.kill();
    abrindo = null;
    gsap.set(".clarao", { opacity: 0 });
    sala?.querySelector("video")?.pause();
    sala?.remove();
    sala = null;
    const porta = portas[aberta];
    aberta = -1;
    gsap.to(portas, { opacity: 1, scale: 1, duration: 0.5 });
    gsap.to(porta.querySelector(".folha"), { rotationY: 0, x: 0, duration: 0.8, ease: "power2.out" });
    gsap.to(porta.querySelector(".luz"), { opacity: 0, duration: 0.4 });
    som.cortina();
    clima.retomar();
    return true;
  }

  const cena = {
    el,
    passos: 0,
    entrar() {
      if (jaEscolheu) clima.retomar();
      else clima.iniciar();
      gsap.from(el.querySelector("h2"), { scale: 3, opacity: 0, duration: 0.7, ease: "power4.in" });
      gsap.from(el.querySelector(".sub"), { opacity: 0, y: 20, delay: 0.8 });
      gsap.from(portas, { y: "70vh", stagger: 0.25, duration: 1, delay: 0.3, ease: "back.out(1.2)" });
    },
    irAoFim() {
      clima.pular();
    },
    sair() {
      fechar();
      clima.parar();
    },
    // Teclado próprio da cena. Devolve true quando "consumiu" a tecla.
    tecla(k) {
      if (k === "1" || k === "2") {
        abrir(Number(k) - 1);
        return true;
      }
      if (k === "Escape" || k === "Backspace") return fechar();
      return false;
    },
    // Avançar: só segue para o nome depois que uma porta foi aberta.
    prender() {
      if (clima.contando) {
        clima.pular();
        return true;
      }
      if (aberta !== -1) return !sala;
      portas.forEach((x) => gsap.fromTo(x, { rotation: -2 }, { rotation: 0, duration: 0.6, ease: "elastic.out(1, 0.2)" }));
      return true;
    },
    recuar: fechar,
    aoClicar(alvo, avancar) {
      if (clima.contando) return clima.pular();
      const porta = alvo.closest(".porta");
      if (porta) abrir(Number(porta.dataset.porta));
      const acao = alvo.closest("[data-sala]")?.dataset.sala;
      if (acao === "voltar") fechar();
      if (acao === "seguir") avancar();
    },
  };
  return cena;
}
