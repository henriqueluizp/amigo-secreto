// Tela dos suspeitos: elimina um por um até sobrarem as finalistas.
// Controle manual: cada "avançar" (espaço, seta, clique) derruba UM nome; entre um e
// outro o holofote varre e o tambor toca baixo. "P" pula direto para o final.
import { gsap } from "gsap";
import config from "./config.js";
import { som } from "./som.js";
import { estouro } from "./efeitos.js";
import { esc, html } from "./util.js";
import "./suspeitos-espera.css";
import { EFEITOS_PROFISSOES, DETALHES_FINALISTAS } from "./suspeitos-profissoes.js";

const sorteio = (min, max) => gsap.utils.random(min, max);

// Junta o roteiro do config.js com quem estiver na lista mas sem frase própria.
function montarRoteiro(nomes) {
  const fora = nomes.filter((n) => !config.finalistas.includes(n));
  const escritas = config.eliminacoes.filter((e) => fora.includes(e.nome));
  const esquecidos = fora.filter((n) => !escritas.some((e) => e.nome === n));
  const tipos = GENERICOS; // quem não tem roteiro nunca herda uma piada de profissão
  return [...escritas, ...esquecidos.map((nome) => ({ nome }))].map((e, i) => ({
    nome: e.nome,
    frase: e.frase || "Sem álibi, sem chance.",
    profissao: e.profissao,
    efeito: EFEITOS[e.efeito] ? e.efeito : tipos[i % tipos.length],
  }));
}

// ---------- efeitos de eliminação ----------
// Cada um recebe o cartão e devolve uma timeline que termina com ele fora de cena.
// Tudo que for criado aqui leva a classe "extra", para ser limpo ao pular.

function extra(pai, classe, texto = "") {
  const e = document.createElement("span");
  e.className = `extra ${classe}`;
  e.textContent = texto;
  pai.append(e);
  return e;
}

// Partículas soltas na tela, saindo da área do cartão.
function particulas(cena, cartao, quantidade, classe) {
  const r = cartao.getBoundingClientRect();
  return Array.from({ length: quantidade }, () => {
    const p = extra(cena, classe);
    gsap.set(p, { left: sorteio(r.left, r.right), top: sorteio(r.top, r.bottom) });
    return p;
  });
}

const EFEITOS = {
  carimbo({ cartao, vaga }) {
    const selo = extra(vaga, "selo", "ELIMINADO");
    return gsap.timeline()
      .fromTo(selo, { scale: 7, autoAlpha: 0, rotation: -40 }, { scale: 1, autoAlpha: 1, rotation: -14, duration: 0.35, ease: "power4.in" })
      .to(cartao, { scale: 0.9, filter: "grayscale(1) brightness(0.6)", duration: 0.12 })
      .to([cartao, selo], { y: "80vh", rotation: 35, duration: 0.8, ease: "back.in(1.6)" }, "+=0.5");
  },

  rachar({ cartao, vaga }) {
    const metades = [
      "polygon(0 0, 58% 0, 44% 30%, 60% 55%, 42% 78%, 50% 100%, 0 100%)",
      "polygon(58% 0, 100% 0, 100% 100%, 50% 100%, 42% 78%, 60% 55%, 44% 30%)",
    ].map((recorte) => {
      const m = cartao.cloneNode(true);
      m.classList.add("extra", "metade");
      m.style.clipPath = recorte;
      vaga.append(m);
      return m;
    });
    gsap.set(metades, { autoAlpha: 0 });
    return gsap.timeline()
      .to(cartao, { x: 7, duration: 0.04, repeat: 9, yoyo: true })
      .set(cartao, { autoAlpha: 0 })
      .set(metades, { autoAlpha: 1 })
      .to(metades, { x: (i) => (i ? 24 : -24), rotation: (i) => (i ? 8 : -8), duration: 0.35, ease: "power3.out" })
      .to(metades, { y: "85vh", rotation: (i) => (i ? 70 : -70), duration: 0.9, ease: "power2.in" }, "+=0.25");
  },

  queimar({ cena, cartao }) {
    const brasas = particulas(cena, cartao, 45, "brasa");
    gsap.set(brasas, { autoAlpha: 0 });
    return gsap.timeline()
      .to(cartao, { backgroundColor: "#ff6a00", color: "#2b0b00", boxShadow: "0 0 7vmin #ff6a00", duration: 0.45 })
      .to(brasas, { autoAlpha: 1, duration: 0.1, stagger: 0.02 }, 0.2)
      .to(brasas, { y: () => sorteio(-220, -60), x: () => sorteio(-50, 50), scale: 0, duration: 0.8, stagger: 0.02 }, 0.2)
      .to(cartao, { backgroundColor: "#1a1210", color: "#6b5a52", borderColor: "#3a2a22", duration: 0.5 }, 0.5)
      .to(cartao, { clipPath: "inset(100% 0% 0% 0%)", duration: 0.8, ease: "power1.in" }, 0.8);
  },

  puxar({ cartao, vaga }) {
    const gancho = extra(vaga, "gancho");
    return gsap.timeline()
      .fromTo(gancho, { y: "-100vh" }, { y: 0, duration: 0.5, ease: "power2.out" })
      .to(cartao, { rotation: 9, duration: 0.12, repeat: 3, yoyo: true })
      .to([cartao, gancho], { y: 16, duration: 0.2 })
      .to([cartao, gancho], { y: "-100vh", duration: 0.55, ease: "power4.in" });
  },

  glitch({ cartao }) {
    const nome = cartao.textContent;
    const lixo = "#%&@$/\\<>01";
    const falhar = () => (cartao.textContent = [...nome].map((l) => (Math.random() < 0.5 ? gsap.utils.random([...lixo]) : l)).join(""));
    const tl = gsap.timeline();
    for (let i = 0; i < 14; i++) {
      tl.add(() => {
        falhar();
        gsap.set(cartao, { x: sorteio(-22, 22), skewX: sorteio(-35, 35), filter: `hue-rotate(${sorteio(0, 360)}deg) contrast(2)` });
      }, i * 0.07);
    }
    return tl
      .to(cartao, { scaleY: 0.03, scaleX: 1.7, x: 0, skewX: 0, duration: 0.12 }, 1)
      .to(cartao, { scaleX: 0, autoAlpha: 0, duration: 0.15 });
  },

  desintegrar({ cena, cartao }) {
    const graos = particulas(cena, cartao, 90, "grao");
    gsap.set(graos, { autoAlpha: 0 });
    return gsap.timeline()
      .to(cartao, { filter: "brightness(2)", duration: 0.35 })
      .set(graos, { autoAlpha: 1 })
      .to(cartao, { autoAlpha: 0, filter: "blur(2vmin)", duration: 0.7 })
      .to(graos, { x: () => sorteio(60, 420), y: () => sorteio(-200, 80), autoAlpha: 0, scale: 0, duration: 0.9, stagger: { amount: 0.5, from: "random" }, ease: "power1.in" }, "<");
  },

  foguete({ cartao, vaga }) {
    const fogo = extra(vaga, "fogo");
    return gsap.timeline()
      .fromTo(fogo, { scaleY: 0 }, { scaleY: 1, duration: 0.3 })
      .to([cartao, fogo], { x: 6, duration: 0.04, repeat: 13, yoyo: true }, 0)
      .to([cartao, fogo], { y: "-110vh", duration: 0.8, ease: "power3.in" })
      .to(cartao, { rotation: 20, duration: 0.8 }, "<");
  },

  buraco({ cartao, vaga }) {
    const disco = extra(vaga, "disco");
    return gsap.timeline()
      .fromTo(disco, { scale: 0 }, { scale: 1, rotation: 360, duration: 0.5, ease: "back.out(1.6)" })
      .to(cartao, { rotation: 1080, scale: 0, duration: 1, ease: "power2.in" })
      .to(disco, { rotation: 900, duration: 1, ease: "none" }, "<")
      .to(disco, { scale: 0, duration: 0.3, ease: "back.in(2)" });
  },

  esmagar({ cartao, vaga }) {
    const peso = extra(vaga, "peso", "10 TON");
    return gsap.timeline()
      .fromTo(peso, { y: "-100vh" }, { y: 0, duration: 0.55, ease: "power4.in" })
      .to(cartao, { scaleY: 0.08, scaleX: 1.5, transformOrigin: "50% 100%", duration: 0.12 }, "-=0.07")
      .to(peso, { y: "45%", duration: 0.12 }, "<")
      .to([peso, cartao], { autoAlpha: 0, duration: 0.35 }, "+=0.6");
  },

  alcapao({ cartao, vaga }) {
    const fenda = extra(vaga, "fenda");
    return gsap.timeline()
      .fromTo(fenda, { scaleX: 0 }, { scaleX: 1, duration: 0.25 })
      .to(cartao, { rotation: 78, transformOrigin: "8% 20%", duration: 0.8, ease: "elastic.out(1, 0.35)" })
      .to(cartao, { y: "90vh", rotation: 140, duration: 0.65, ease: "power2.in" })
      .to(fenda, { scaleX: 0, duration: 0.25 });
  },
};

const GENERICOS = Object.keys(EFEITOS);
// Efeitos temáticos (pizza, toca-discos, martelo...) ficam em suspeitos-profissoes.js.
Object.assign(EFEITOS, EFEITOS_PROFISSOES);

export function cenaSuspeitos() {
  const d = config.drama;
  const nomes = [...new Set(config.suspeitos)];
  const finalistas = nomes.filter((n) => config.finalistas.includes(n));
  const roteiro = montarRoteiro(nomes);

  const el = html(`
    <section class="cena suspeitos">
      <h2>${esc(d.titulo)}</h2>
      <p class="contador"></p>
      <ul>${nomes.map((n) => `<li data-nome="${esc(n)}"><span class="cartao">${esc(n)}</span></li>`).join("")}</ul>
      <p class="legenda" aria-live="polite"><strong></strong><span></span></p>
      <p class="palpite"></p>
      <div class="foco" aria-hidden="true"></div>
      <div class="duelo">
        <h3>${esc(d.finalTitulo)}</h3>
        <div class="par">${finalistas.map((n) => `<span class="finalista">${esc(n)}${DETALHES_FINALISTAS[config.detalhesFinalistas?.[n]]?.(n) ?? ""}</span>`).join(`<i>${esc(d.entre)}</i>`)}</div>
        <p>${esc(d.finalTexto)}</p>
      </div>
      <button type="button" class="pular">${esc(d.pular)}</button>
    </section>`);

  const q = (s) => el.querySelector(s);
  const vagas = new Map([...el.querySelectorAll("li")].map((li) => [li.dataset.nome, li]));
  const foco = q(".foco");
  const legenda = q(".legenda");
  const duelo = q(".duelo");
  const palpite = q(".palpite");

  let atualIdx = 0; // quantos já foram resolvidos
  let fase = "intro"; // intro | espera | golpe | final | fim
  let tl;
  let pulsos;
  let tambor; // loop de suspense entre um comando e outro
  let varredura;

  const contar = (n) => (q(".contador").textContent = `${d.contador}: ${n}`);
  const centro = (li) => {
    const r = li.getBoundingClientRect();
    return { "--hx": `${r.left + r.width / 2}px`, "--hy": `${r.top + r.height / 2}px` };
  };
  const tremer = (forca = 12) => gsap.fromTo(q("ul"), { y: forca }, { y: 0, duration: 0.55, ease: "elastic.out(1.4, 0.2)" });

  function falar(nome, frase) {
    legenda.querySelector("strong").textContent = nome;
    legenda.querySelector("span").textContent = frase;
    gsap.fromTo(legenda, { autoAlpha: 0, scale: 1.6 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2)", overwrite: true });
  }

  // Estado definitivo de um eliminado (usado também ao pular no meio do efeito).
  function enterrar(nome) {
    const vaga = vagas.get(nome);
    vaga.classList.remove("mira");
    vaga.classList.add("vazia");
    gsap.set(vaga.querySelector(".cartao:not(.extra)"), { autoAlpha: 0 });
  }

  function pararEspera() {
    tambor?.kill();
    varredura?.kill();
    gsap.killTweensOf(palpite);
    gsap.set(palpite, { autoAlpha: 0 });
  }

  function limpar() {
    tl?.kill();
    pararEspera();
    const extras = el.querySelectorAll(".extra");
    gsap.killTweensOf(extras);
    extras.forEach((x) => x.remove());
  }

  const sobreviventes = () => roteiro.slice(atualIdx).map((e) => vagas.get(e.nome)).concat(finalistas.map((n) => vagas.get(n)));

  // Suspense em loop: holofote passeando e tambor baixo até o próximo comando.
  function esperar() {
    limpar();
    fase = "espera";
    const acabaram = atualIdx >= roteiro.length;
    let anterior = null;
    const varrer = () => {
      anterior = gsap.utils.random(sobreviventes().filter((v) => v !== anterior));
      varredura = gsap.to(foco, { ...centro(anterior), opacity: 0.8, duration: sorteio(0.7, 1.2), ease: "sine.inOut", onComplete: varrer });
    };
    varrer();
    tambor = gsap.timeline({ repeat: -1 })
      .add(() => som.tamborBaixo(), 0.01)
      .to({}, { duration: 1.4 });
    palpite.textContent = acabaram ? d.verFinalistas : d.espera;
    gsap.fromTo(palpite, { autoAlpha: 0.25, scale: 0.97 }, { autoAlpha: 1, scale: 1.03, duration: 0.7, repeat: -1, yoyo: true, ease: "sine.inOut" });
  }

  // 1º tempo: o holofote procura e trava na vítima.
  function buscar() {
    limpar();
    fase = "golpe";
    const { nome } = roteiro[atualIdx];
    const alvo = vagas.get(nome);
    const vivos = sobreviventes();
    const restantes = roteiro.length - atualIdx;
    const decisivo = restantes <= 2;
    const primeiro = atualIdx === 0;
    // o ritmo acelera até as duas últimas, que voltam a ser lentas
    const saltos = primeiro ? 0 : decisivo ? 8 : Math.max(2, 6 - atualIdx);
    const duracao = decisivo ? 0.38 : Math.max(0.16, 0.36 - atualIdx * 0.025);

    gsap.to(legenda, { autoAlpha: 0, duration: 0.2, overwrite: true });
    tl = gsap.timeline({ onComplete: golpear });
    tl.to(foco, { opacity: 1, duration: 0.3 });
    if (decisivo) {
      tl.add(() => {
        falar("", restantes === 1 ? d.ultimaPausa : d.penultimaPausa);
        som.batida();
      })
        .add(() => som.batida(), "+=0.8")
        .add(() => som.rufar(1.4), "+=0.8");
    }
    let anterior = null;
    for (let i = 0; i < saltos; i++) {
      anterior = gsap.utils.random(vivos.filter((v) => v !== anterior));
      tl.to(foco, { ...centro(anterior), duration: duracao, ease: "power2.inOut" }).add(() => som.tique());
    }
    tl.to(foco, { ...centro(alvo), duration: 0.35, ease: "back.out(2)" })
      .add(() => {
        alvo.classList.add("mira");
        som.tique();
      })
      .to({}, { duration: decisivo ? 1 : 0.35 });
  }

  // 2º tempo: o golpe e a frase, que fica na tela até o próximo comando.
  function golpear() {
    limpar();
    const { nome, frase, efeito, profissao } = roteiro[atualIdx];
    const vaga = vagas.get(nome);
    const cartao = vaga.querySelector(".cartao");
    vaga.classList.add("mira");
    gsap.set(foco, { opacity: 1, ...centro(vaga) });
    falar(nome, frase);
    som[efeito]();
    tl = gsap.timeline()
      .add(EFEITOS[efeito]({ cena: el, vaga, cartao, nome, profissao }))
      .add(() => {
        enterrar(nome);
        atualIdx++;
        contar(nomes.length - atualIdx);
        tremer();
      })
      .to({}, { duration: 0.4 })
      .add(esperar);
  }

  // Apaga tudo e traz as finalistas para o centro.
  function finalizar() {
    limpar();
    fase = "final";
    const cartoes = [...duelo.querySelectorAll(".finalista")];
    // de onde cada finalista sai (posição na grade) até o lugar no centro
    const origem = cartoes.map((c, i) => {
      const de = vagas.get(finalistas[i]).getBoundingClientRect();
      const para = c.getBoundingClientRect();
      return { x: de.left + de.width / 2 - para.left - para.width / 2, y: de.top + de.height / 2 - para.top - para.height / 2, scale: de.width / para.width };
    });
    contar(finalistas.length);
    el.classList.add("acabou");
    gsap.to(q(".pular"), { autoAlpha: 0, duration: 0.2 });
    som.batida();
    tl = gsap.timeline({ onComplete: pulsar })
      .to(legenda, { autoAlpha: 0, duration: 0.2 })
      .to(foco, { opacity: 0, duration: 0.3 }, 0)
      .to([q("h2"), q(".contador"), q("ul")], { autoAlpha: 0, duration: 0.7 }, 0)
      .add(() => som.batida(), 0.9)
      .set(duelo, { autoAlpha: 1 }, 1.2)
      .set(duelo.querySelectorAll("h3, p, i"), { autoAlpha: 0 }, 1.2)
      .fromTo(cartoes, { x: (i) => origem[i].x, y: (i) => origem[i].y, scale: (i) => origem[i].scale }, { x: 0, y: 0, scale: 1, duration: 1.3, ease: "power3.inOut", immediateRender: false }, 1.2)
      .add(() => som.rufar(1.3), 1.2)
      .add(() => {
        som.suspense();
        estouro(0.5, 0.55, 140);
      }, 2.5)
      .fromTo(duelo.querySelectorAll("h3, i, p"), { autoAlpha: 0, scale: 3 }, { autoAlpha: 1, scale: 1, stagger: 0.35, duration: 0.45, ease: "power4.in", immediateRender: false }, 2.5);
  }

  // Coração batendo enquanto a galera decide.
  function pulsar() {
    fase = "fim";
    pulsos?.kill();
    pulsos = gsap.timeline({ repeat: -1, repeatDelay: 0.7 })
      .add(() => som.batida())
      .fromTo(duelo.querySelectorAll(".finalista"), { scale: 1.1 }, { scale: 1, duration: 0.7, ease: "power2.out" });
  }

  function irAoFim() {
    limpar();
    pulsos?.kill();
    roteiro.forEach((e) => enterrar(e.nome));
    atualIdx = roteiro.length;
    contar(finalistas.length);
    el.classList.add("acabou");
    gsap.killTweensOf([q("h2"), q(".contador"), q("ul"), legenda, foco, q(".pular")]);
    gsap.set([q("h2"), q(".contador"), q("ul"), legenda, q(".pular")], { autoAlpha: 0 });
    gsap.set(foco, { opacity: 0 });
    gsap.set(duelo, { autoAlpha: 1 });
    gsap.set(duelo.querySelectorAll("h3, i, p, .finalista"), { autoAlpha: 1, x: 0, y: 0, scale: 1 });
    som.suspense();
    pulsar();
  }

  return {
    el,
    passos: 0,
    irAoFim,
    entrar() {
      contar(nomes.length);
      gsap.set([legenda, duelo], { autoAlpha: 0 });
      gsap.set(foco, { opacity: 0, "--hx": `${innerWidth / 2}px`, "--hy": `${innerHeight / 2}px` });
      som.rufar(1.4);
      gsap.from(el.querySelector("h2"), { yPercent: -200, opacity: 0, duration: 0.8, ease: "bounce.out" });
      gsap.from(el.querySelectorAll(".cartao"), { scale: 0, rotation: () => sorteio(-90, 90), stagger: { each: 0.08, from: "random" }, duration: 0.6, ease: "back.out(2)", delay: 0.3 });
      tl = gsap.timeline().add(esperar, 2);
    },
    // Avançar: um comando por eliminação. Apertos durante a animação são ignorados,
    // para um toque duplo não atropelar a piada.
    prender() {
      if (fase === "fim") return false;
      if (fase === "espera") atualIdx < roteiro.length ? buscar() : finalizar();
      else if (fase === "final") tl.progress(1, true), pulsar();
      return true;
    },
    tecla(k) {
      if (k.toLowerCase() !== "p" || fase === "fim") return false;
      irAoFim();
      return true;
    },
    aoClicar(alvo, avancar) {
      if (alvo.closest(".pular")) return irAoFim();
      if (!alvo.closest("button")) avancar();
    },
    sair() {
      limpar();
      pulsos?.kill();
    },
  };
}
