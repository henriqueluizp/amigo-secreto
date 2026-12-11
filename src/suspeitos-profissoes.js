// Eliminações temáticas, uma para cada profissão/papel do grupo.
// Cada efeito tem o mesmo contrato dos de suspeitos.js: recebe { cena, vaga, cartao, nome,
// profissao } e devolve uma timeline que termina com o cartão fora de cena. O som de mesmo
// nome fica no fim de som.js.
//
// Efeito novo: escreva a função aqui, o som em som.js e use o nome em `efeito` no config.js.
// Tudo é desenhado num SVG de 1000 x 620 que ocupa a área acima da frase.
import { gsap } from "gsap";
import { asset, esc, html } from "./util.js";
import "./suspeitos-profissoes.css";

const sorteio = (min, max) => gsap.utils.random(min, max);
const vezes = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

// ---------- peças comuns ----------
// Abre o palco: o cartão "salta" da grade e vira a cena grande no centro.
function palco({ cena, cartao, profissao }, classe, desenho) {
  const el = html(`
    <div class="extra palco palco-${classe}" aria-hidden="true">
      <svg viewBox="0 0 1000 620">
        ${desenho}
        ${profissao ? `<g class="cracha">${etiqueta(500, 34, profissao.toUpperCase(), 26, "#35e0d0", "#140a26")}</g>` : ""}
      </svg>
    </div>`);
  el.style.height = `${cena.querySelector(".legenda").offsetTop}px`;
  cena.append(el);
  const svg = el.querySelector("svg");
  const de = cartao.getBoundingClientRect();
  const para = svg.getBoundingClientRect();
  const tl = gsap
    .timeline()
    .set(cartao, { autoAlpha: 0 }, 0)
    .fromTo(el, { backgroundColor: "rgba(5,2,11,0)" }, { backgroundColor: "rgba(5,2,11,0.86)", duration: 0.35 }, 0)
    .fromTo(
      svg,
      { x: de.left + de.width / 2 - para.left - para.width / 2, y: de.top + de.height / 2 - para.top - para.height / 2, scale: 0.12 },
      { x: 0, y: 0, scale: 1, duration: 0.4, ease: "back.out(1.4)" },
      0,
    );
  const um = (s) => svg.querySelector(s);
  const todos = (s) => [...svg.querySelectorAll(s)];
  // fecha a cena depois de um respiro
  const fechar = () => tl.to(el, { autoAlpha: 0, duration: 0.35 }, "+=0.7");
  return { tl, um, todos, fechar };
}

function texto(x, y, conteudo, tamanho, cor = "#fff4e0", extras = "") {
  return `<text x="${x}" y="${y}" font-size="${tamanho}" fill="${cor}" ${extras}>${esc(conteudo)}</text>`;
}

// Faixa/etiqueta centrada em (x, y).
function etiqueta(x, y, conteudo, tamanho, fundo, cor) {
  const l = conteudo.length * tamanho * 0.78 + tamanho * 1.4;
  const a = tamanho * 1.7;
  return `<rect x="${x - l / 2}" y="${y - a / 2}" width="${l}" height="${a}" rx="${a * 0.2}" fill="${fundo}"/>${texto(x, y, conteudo, tamanho, cor)}`;
}

// Carimbo de borda dupla, escondido até bater.
function carimbo(classe, x, y, conteudo, tamanho = 64, cor = "#ff2a4f") {
  const l = conteudo.length * tamanho * 0.8 + 60;
  const a = tamanho * 1.7;
  return `<g transform="translate(${x} ${y}) rotate(-11)"><g class="${classe} carimbada">
    <rect x="${-l / 2}" y="${-a / 2}" width="${l}" height="${a}" rx="14" fill="#fff4e0" stroke="${cor}" stroke-width="10"/>
    <rect x="${-l / 2 + 12}" y="${-a / 2 + 12}" width="${l - 24}" height="${a - 24}" rx="8" fill="none" stroke="${cor}" stroke-width="3"/>
    ${texto(0, 2, conteudo, tamanho, cor)}</g></g>`;
}

function bater(tl, alvo, quando) {
  gsap.set(alvo, { autoAlpha: 0 });
  tl.fromTo(alvo, { scale: 4, autoAlpha: 0, transformOrigin: "50% 50%" }, { scale: 1, autoAlpha: 1, duration: 0.25, ease: "power4.in", immediateRender: false }, quando);
}

// Surge com um "pop".
function surgir(tl, alvo, quando, extra = {}) {
  gsap.set(alvo, { autoAlpha: 0 });
  tl.fromTo(alvo, { scale: 0, autoAlpha: 0, transformOrigin: "50% 50%" }, { scale: 1, autoAlpha: 1, duration: 0.3, ease: "back.out(2)", immediateRender: false, ...extra }, quando);
}

const coracao = "M0 22C-30 2-40-14-30-28C-20-40-5-36 0-24C5-36 20-40 30-28C40-14 30 2 0 22Z";

// Foto do espião: já baixada antes da hora para o flash não chegar atrasado.
const FOTO_ESPIAO = asset("/images/hen-espiao.png");
new Image().src = FOTO_ESPIAO;

// ---------- os efeitos ----------
export const EFEITOS_PROFISSOES = {
  // Programador: HUD verde, mira travando no nome, terminal correndo e o rm -rf.
  hacker(o) {
    const verde = "#39ff6a";
    const nome = o.nome.toUpperCase();
    const linhas = [
      "$ sortear --amigo-secreto",
      "> carregando tropa.json",
      "> alvo encontrado",
      `if (tirou === "${o.nome}") {`,
      '  throw "auto-sorteio";',
      "}",
      "ERRO TS2367: loop em si",
      "build falhou (1 erro)",
      `$ rm -rf ./${o.nome}`,
      `> ${o.nome} removido`,
    ];
    const moldura = (x, y, l, a, t = 34) =>
      `<path d="M${x} ${y + t}V${y}H${x + t}M${x + l - t} ${y}H${x + l}V${y + t}M${x + l} ${y + a - t}V${y + a}H${x + l - t}M${x + t} ${y + a}H${x}V${y + a - t}" fill="none" stroke="${verde}" stroke-width="6"/>`;
    const p = palco(o, "hacker", `
      <g class="terminal">
        <rect x="10" y="100" width="350" height="440" rx="12" fill="#020d06" stroke="${verde}" stroke-width="3"/>
        <rect x="10" y="100" width="350" height="36" rx="12" fill="${verde}"/>
        <text class="mono" x="26" y="119" font-size="18" fill="#02140a" style="text-anchor:start">hen@tropa: ~</text>
        ${linhas.map((l, i) => `<text class="mono linha-term" x="26" y="${170 + i * 37}" font-size="21" fill="${i === 6 || i === 7 ? "#ff4d5e" : verde}" style="text-anchor:start" xml:space="preserve">${esc(l)}</text>`).join("")}
      </g>
      ${moldura(385, 110, 300, 380)}
      <g transform="translate(535 300)">
        <g class="mira-hud"><g class="gira" fill="none" stroke="${verde}">
          <circle r="140" stroke-width="3" stroke-dasharray="60 20"/>
          <circle r="112" stroke-width="2" opacity="0.7"/>
          <path d="M-175 0H-96M96 0H175M0-175V-96M0 96V175" stroke-width="5"/>
        </g></g>
        <text class="alvo-nome mono" font-size="88" font-weight="800" fill="#eafff0">${esc(nome)}</text>
        <text class="travado mono" y="64" font-size="22" fill="${verde}">ALVO TRAVADO</text>
      </g>
      <g class="painel-espiao">
        ${moldura(704, 96, 288, 332, 28)}
        <svg x="716" y="108" width="264" height="308" viewBox="1120 0 800 724" preserveAspectRatio="xMidYMid slice" style="width:264px;height:308px;overflow:hidden">
          <image href="${FOTO_ESPIAO}" width="2172" height="724"/>
        </svg>
        <rect class="varredura" x="716" y="108" width="264" height="5" fill="${verde}" opacity="0.8"/>
        ${etiqueta(848, 428, "AGENTE HEN", 20, verde, "#02140a")}
      </g>
      <g class="grafico">
        <rect x="716" y="466" width="264" height="120" rx="12" fill="#020d06" stroke="${verde}" stroke-width="3"/>
        ${[30, 46, 70, 54, 90].map((a, i) => `<rect class="coluna" x="${744 + i * 44}" y="${570 - a}" width="30" height="${a}" fill="${verde}"/>`).join("")}
      </g>
      ${carimbo("negado", 535, 505, "ACESSO NEGADO", 36)}`);
    const { tl } = p;
    const hud = html(`<div class="extra hud-hacker" aria-hidden="true"><i></i><i></i><i></i><i></i></div>`);
    o.cena.append(hud);
    const [mira, alvo, painel] = [p.um(".mira-hud"), p.um(".alvo-nome"), p.um(".painel-espiao")];
    const lidas = p.todos(".linha-term");
    gsap.set([...lidas, painel, p.um(".travado")], { autoAlpha: 0 });
    tl.fromTo(hud, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0)
      // a mira procura e trava no nome
      .fromTo(mira, { x: -230, y: -120, scale: 2 }, { x: 120, y: 80, scale: 1.4, duration: 0.45, ease: "power1.inOut" }, 0.35)
      .to(mira, { x: -60, y: 40, scale: 1.2, duration: 0.3 }, 0.8)
      .to(mira, { x: 0, y: 0, scale: 1, duration: 0.25, ease: "back.out(3)" }, 1.1)
      .to(p.um(".gira"), { rotation: 270, svgOrigin: "0 0", duration: 5, ease: "none" }, 0.35)
      .to(p.um(".travado"), { autoAlpha: 1, duration: 0.1, repeat: 6, yoyo: true }, 1.35)
      .fromTo(p.todos(".coluna"), { scaleY: 0.1, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.3, stagger: 0.1, repeat: 5, yoyo: true }, 0.4);
    // terminal: as linhas do "rm -rf" só chegam depois do acesso negado
    [0.5, 0.75, 1, 1.35, 1.6, 1.8, 2.15, 2.4, 3.5, 4.55].forEach((t, i) => tl.set(lidas[i], { autoAlpha: 1 }, t));
    // aparição do agente no painel lateral
    tl.fromTo(painel, { autoAlpha: 0, scaleY: 0.02, transformOrigin: "50% 50%" }, { autoAlpha: 1, scaleY: 1, duration: 0.22, ease: "power3.out", immediateRender: false }, 1.5)
      .to(painel, { autoAlpha: 0.25, duration: 0.05, repeat: 3, yoyo: true }, 1.75)
      .fromTo(p.um(".varredura"), { y: 0 }, { y: 300, duration: 0.6, repeat: 1, ease: "none", immediateRender: false }, 1.8)
      .to(painel, { autoAlpha: 0, scaleY: 0.02, duration: 0.2, ease: "power3.in" }, 3.15);
    bater(tl, p.um(".negado"), 2.6);
    // o nome vira lixo e some letra por letra
    const lixo = [..."#%&@$<>01/"];
    const passos = 12;
    for (let i = 0; i <= passos; i++) {
      tl.add(() => {
        const restam = Math.ceil(nome.length * (1 - i / passos));
        alvo.textContent = restam ? Array.from({ length: restam }, (_, k) => (Math.random() < 0.55 ? gsap.utils.random(lixo) : nome[k])).join("") + "_" : "_";
        gsap.set(alvo, { x: restam ? sorteio(-18, 18) : 0, skewX: restam ? sorteio(-25, 25) : 0, fill: i % 2 ? "#ff4d5e" : verde });
      }, 3.65 + i * 0.07);
    }
    tl.to(mira, { scale: 0, autoAlpha: 0, duration: 0.3, ease: "back.in(2)" }, 4.55)
      .to(p.um(".travado"), { autoAlpha: 0, duration: 0.1 }, 3.5);
    p.fechar();
    tl.to(hud, { opacity: 0, duration: 0.35 }, "<");
    return tl;
  },

  // Pizzaiolo: a massa voa girando, ganha recheio, é fatiada e vai para o forno.
  pizza(o) {
    const ponto = (r, g) => `${(r * Math.cos((g * Math.PI) / 180)).toFixed(1)} ${(r * Math.sin((g * Math.PI) / 180)).toFixed(1)}`;
    const fatias = vezes(8, (i) => {
      const [a, b, m] = [i * 45, i * 45 + 45, i * 45 + 22.5];
      const [px, py] = ponto(105, m).split(" ");
      return `<g class="fatia">
        <path d="M0 0L${ponto(180, a)}A180 180 0 0 1 ${ponto(180, b)}Z" fill="#f2c879" stroke="#b9762f" stroke-width="12" stroke-linejoin="round"/>
        <path class="molho" d="M0 0L${ponto(152, a)}A152 152 0 0 1 ${ponto(152, b)}Z" fill="#ffd34d" stroke="#d6361f" stroke-width="5"/>
        <circle class="recheio" cx="${px}" cy="${py}" r="21" fill="#c4261d" stroke="#8f160f" stroke-width="5"/>
        <ellipse class="recheio" cx="${ponto(62, m + 14).split(" ")[0]}" cy="${ponto(62, m + 14).split(" ")[1]}" rx="16" ry="8" fill="#2f8f3a"/>
      </g>`;
    });
    const p = palco(o, "pizza", `
      <g transform="translate(790 360)"><g class="forno">
        <path d="M-170 200V0C-170-220 170-220 170 0V200Z" fill="#9c4a2c" stroke="#5e2616" stroke-width="12"/>
        <path d="M-105 130V10C-105-110 105-110 105 10V130Z" fill="#1d0a05"/>
        ${vezes(5, (i) => `<path class="chama" transform="translate(${-72 + i * 36} 128)" d="M-24 0C-30-34-8-40 0-78C10-42 32-34 24 0Z" fill="${i % 2 ? "#ffc53d" : "#ff6a1a"}"/>`)}
        <rect class="porta-forno" x="-108" y="-80" width="216" height="212" rx="40" fill="#35303a" stroke="#ffc53d" stroke-width="8"/>
      </g></g>
      <g transform="translate(400 350)"><g class="pizza-toda">${fatias}<g class="nome-pizza">${etiqueta(0, 0, o.nome.toUpperCase(), 46, "#fff4e0", "#7a1d10")}</g></g></g>
      <g transform="translate(400 350)"><g class="cortador">
        <circle r="46" fill="#dfe6ee" stroke="#7d8794" stroke-width="8"/><circle r="9" fill="#7d8794"/><rect x="-10" y="-150" width="20" height="112" rx="10" fill="#b3123f"/>
      </g></g>
      ${carimbo("assado", 420, 340, "NO FORNO", 72)}`);
    const { tl } = p;
    const porta = p.um(".porta-forno");
    gsap.set([p.um(".forno"), p.um(".cortador")], { autoAlpha: 0 });
    gsap.set(porta, { transformOrigin: "50% 100%", scaleY: 0.04 });
    gsap.set(p.todos(".molho, .recheio"), { autoAlpha: 0 });
    p.todos(".chama").forEach((c, i) => tl.fromTo(c, { scaleY: 0.6, transformOrigin: "50% 100%" }, { scaleY: 1.2, duration: 0.14 + i * 0.02, repeat: 25, yoyo: true }, 0.4));
    // massa girando no ar
    tl.to(p.um(".pizza-toda"), { y: -170, rotation: 360, scaleY: 0.55, transformOrigin: "50% 50%", duration: 0.45, ease: "power2.out" }, 0.4)
      .to(p.um(".pizza-toda"), { y: 0, rotation: 720, scaleY: 1, duration: 0.45, ease: "power2.in" }, 0.85)
      .to(p.todos(".molho"), { autoAlpha: 1, duration: 0.2 }, 1.25)
      .set(p.todos(".recheio"), { autoAlpha: 1 }, 1.4)
      .fromTo(p.todos(".recheio"), { y: -380, rotation: () => sorteio(-200, 200) }, { y: 0, rotation: 0, duration: 0.35, ease: "bounce.out", stagger: 0.025, immediateRender: false }, 1.4)
      .to(p.um(".nome-pizza"), { autoAlpha: 0, duration: 0.2 }, 2);
    // três cortes
    tl.set(p.um(".cortador"), { autoAlpha: 1 }, 2.1);
    [[-210, -150, 210, 150], [210, -150, -210, 150], [0, -210, 0, 210]].forEach(([x, y, fx, fy], i) => {
      tl.fromTo(p.um(".cortador"), { x, y }, { x: fx, y: fy, duration: 0.18, ease: "none", immediateRender: false }, 2.1 + i * 0.22);
    });
    const angulo = (i) => ((i * 45 + 22.5) * Math.PI) / 180;
    tl.set(p.um(".cortador"), { autoAlpha: 0 }, 2.75)
      .to(p.todos(".fatia"), { x: (i) => 38 * Math.cos(angulo(i)), y: (i) => 38 * Math.sin(angulo(i)), duration: 0.25, ease: "back.out(3)" }, 2.75)
      .fromTo(p.um(".forno"), { autoAlpha: 0, x: 300 }, { autoAlpha: 1, x: 0, duration: 0.35, immediateRender: false }, 2.8)
      .to(p.todos(".fatia"), { x: 390, y: 40, scale: 0.1, autoAlpha: 0, rotation: 300, transformOrigin: "50% 50%", duration: 0.45, ease: "power2.in", stagger: 0.07 }, 3.15)
      .to(porta, { scaleY: 1, duration: 0.18, ease: "power4.in" }, 4);
    bater(tl, p.um(".assado"), 4.15);
    p.fechar();
    return tl;
  },

  // DJ: nome no toca-discos, scratch, equalizador, luzes e o drop que explode tudo.
  tocaDiscos(o) {
    const cores = ["#ff3d68", "#35e0d0", "#b583ff", "#ffc53d"];
    const p = palco(o, "dj", `
      ${vezes(4, (i) => `<polygon class="facho" points="${140 + i * 240},0 ${60 + i * 240},620 ${220 + i * 240},620" fill="${cores[i]}" opacity="0.18"/>`)}
      <g class="equalizador">${vezes(28, (i) => `<rect class="barra" x="${24 + i * 34.2}" y="410" width="24" height="200" rx="6" fill="${cores[i % 4]}"/>`)}</g>
      <g transform="translate(500 310)"><g class="vinil">
        <circle r="205" fill="#0b0b10" stroke="#3a3a48" stroke-width="6"/>
        ${[180, 158, 136, 114].map((r) => `<circle r="${r}" fill="none" stroke="#2a2a36" stroke-width="3"/>`).join("")}
        <path d="M-180-40A185 185 0 0 1-40-180" fill="none" stroke="#fff4e0" stroke-width="8" opacity="0.3"/>
        <circle r="92" fill="#ff3d68"/>${texto(0, -26, o.nome.toUpperCase(), 34)}<circle r="12" fill="#0b0b10"/>${texto(0, 40, "LADO B", 20)}
      </g></g>
      <g class="braco"><path d="M790 120L760 260L650 320" fill="none" stroke="#cfd6e0" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><circle cx="790" cy="120" r="36" fill="#7d8794"/><rect x="625" y="305" width="48" height="30" rx="6" fill="#ffc53d"/></g>
      <g class="estilhacos">${vezes(26, (i) => `<g transform="translate(500 310)"><polygon class="lasca" points="0,-26 22,18 -20,12" fill="${i % 3 ? "#16161f" : cores[i % 4]}"/></g>`)}</g>
      ${vezes(3, () => `<circle class="onda" cx="500" cy="310" r="80" fill="none" stroke="#35e0d0" stroke-width="12"/>`)}
      <g transform="translate(500 310)"><g class="drop">${texto(0, 0, "DROP!", 170, "#ffc53d", 'stroke="#5e0824" stroke-width="8"')}</g></g>`);
    const { tl } = p;
    const vinil = p.um(".vinil");
    gsap.set(p.todos(".lasca, .onda, .drop"), { autoAlpha: 0 });
    gsap.set(vinil, { transformOrigin: "50% 50%" });
    p.todos(".facho").forEach((f, i) => tl.fromTo(f, { skewX: -14, transformOrigin: "50% 0%" }, { skewX: 14, opacity: 0.35, duration: 0.25 + i * 0.05, repeat: 9, yoyo: true }, 0.2));
    p.todos(".barra").forEach((b) => {
      gsap.set(b, { transformOrigin: "50% 100%", scaleY: 0.1 });
      for (let k = 0; k < 17; k++) tl.to(b, { scaleY: sorteio(0.12, 1), duration: 0.14 }, 0.4 + k * 0.15);
    });
    // gira, depois o DJ vai e volta no disco
    tl.to(vinil, { rotation: 240, duration: 0.6, ease: "none" }, 0.4);
    [120, 280, 100, 300, 150, 340].forEach((r, i) => tl.to(vinil, { rotation: r, duration: 0.14, ease: "power1.inOut" }, 1 + i * 0.15));
    tl.to(vinil, { rotation: 1900, duration: 0.9, ease: "power3.in" }, 1.9)
      .to(vinil, { scale: 1.18, duration: 0.9, ease: "power2.in" }, 1.9)
      // drop
      .set([vinil, p.um(".braco")], { autoAlpha: 0 }, 2.85)
      .set(p.todos(".lasca, .onda"), { autoAlpha: 1 }, 2.85)
      .to(p.todos(".lasca"), { x: () => sorteio(-520, 520), y: () => sorteio(-360, 360), rotation: () => sorteio(-600, 600), autoAlpha: 0, duration: 1, ease: "power2.out" }, 2.85)
      .fromTo(p.todos(".onda"), { scale: 0.2, transformOrigin: "50% 50%" }, { scale: 8, autoAlpha: 0, duration: 0.8, stagger: 0.13, immediateRender: false }, 2.85);
    bater(tl, p.um(".drop"), 2.85);
    tl.to(p.um(".drop"), { scale: 1.12, duration: 0.15, repeat: 5, yoyo: true }, 3.15);
    p.fechar();
    return tl;
  },

  // Advogada (julgamento): três marteladas, sentença e papéis voando.
  martelo(o) {
    const p = palco(o, "juiz", `
      <rect x="120" y="520" width="760" height="70" rx="12" fill="#5a3018" stroke="#ffc53d" stroke-width="5"/>
      <g class="reu" transform="translate(0 0)">${etiqueta(340, 330, o.nome.toUpperCase(), 54, "#fff4e0", "#140a26")}${texto(340, 400, "A RÉ", 28, "#35e0d0")}</g>
      <ellipse cx="660" cy="500" rx="110" ry="30" fill="#8a4b22" stroke="#3d1f0d" stroke-width="8"/>
      <g class="martelo">
        <rect x="620" y="405" width="80" height="92" rx="14" fill="#9c5a2a" stroke="#3d1f0d" stroke-width="8"/>
        <rect x="620" y="425" width="80" height="14" fill="#ffc53d"/>
        <rect x="690" y="436" width="260" height="28" rx="14" fill="#7a401c" stroke="#3d1f0d" stroke-width="6"/>
      </g>
      ${vezes(3, () => `<circle class="pancada" cx="660" cy="500" r="50" fill="none" stroke="#fff4e0" stroke-width="10"/>`)}
      <g class="papeis">${vezes(18, () => `<g transform="translate(500 520)"><g class="papel"><rect x="-32" y="-42" width="64" height="84" rx="4" fill="#fff4e0"/>${vezes(5, (i) => `<rect x="-22" y="${-28 + i * 13}" width="${i === 4 ? 24 : 44}" height="5" fill="#8d86a0"/>`)}</g></g>`)}</g>
      ${carimbo("sentenca", 400, 210, "CONDENADA", 76)}
      ${carimbo("encerrado", 520, 450, "CASO ENCERRADO", 50, "#7a1fb0")}`);
    const { tl } = p;
    const m = p.um(".martelo");
    gsap.set(m, { transformOrigin: "100% 60%" });
    gsap.set(p.todos(".pancada, .papel"), { autoAlpha: 0 });
    p.todos(".pancada").forEach((onda, i) => {
      const t = 0.7 + i * 0.5;
      tl.to(m, { rotation: 55, duration: 0.3, ease: "power2.out" }, t - 0.36)
        .to(m, { rotation: 0, duration: 0.08, ease: "power4.in" }, t - 0.06)
        .fromTo(onda, { autoAlpha: 1, scale: 0.4, transformOrigin: "50% 50%" }, { autoAlpha: 0, scale: 4, duration: 0.45, immediateRender: false }, t)
        .fromTo(p.um("svg > rect"), { y: 18 }, { y: 0, duration: 0.3, ease: "elastic.out(1, 0.3)", immediateRender: false }, t);
    });
    bater(tl, p.um(".sentenca"), 1.75);
    tl.set(p.todos(".papel"), { autoAlpha: 1 }, 2.15)
      .to(p.todos(".papel"), { x: () => sorteio(-480, 480), y: () => sorteio(-520, -120), rotation: () => sorteio(-400, 400), duration: 0.7, ease: "power2.out" }, 2.15)
      .to(p.todos(".papel"), { y: "+=700", rotation: "+=200", duration: 1.1, ease: "power1.in" }, 2.85)
      .to(p.um(".reu"), { y: 400, rotation: 30, transformOrigin: "50% 50%", duration: 0.6, ease: "back.in(1.5)" }, 2.5);
    bater(tl, p.um(".encerrado"), 3.1);
    p.fechar();
    return tl;
  },

  // Advogada (processo): a pasta abre, o parecer é carimbado e tudo vai para o arquivo.
  processo(o) {
    const p = palco(o, "processo", `
      <g class="pilha">${vezes(9, (i) => `<g transform="translate(${150 + (i % 3) * 6} ${540 - i * 24})"><rect class="folha-pilha" x="-95" y="-10" width="190" height="20" rx="4" fill="${i % 3 ? "#fff4e0" : "#e8c48a"}" stroke="#8a6a3a" stroke-width="3"/></g>`)}</g>
      <g transform="translate(840 420)"><g class="arquivo">
        <rect x="-110" y="-160" width="220" height="330" rx="14" fill="#5d6678" stroke="#2c313d" stroke-width="8"/>
        <rect x="-86" y="-132" width="172" height="80" fill="#1b1e27"/>
        <rect x="-86" y="-24" width="172" height="80" rx="6" fill="#7b869c"/><rect x="-86" y="74" width="172" height="80" rx="6" fill="#7b869c"/>
        <rect x="-30" y="6" width="60" height="14" rx="7" fill="#2c313d"/><rect x="-30" y="104" width="60" height="14" rx="7" fill="#2c313d"/>
        ${texto(0, -185, "ARQUIVO", 30, "#35e0d0")}
      </g></g>
      <g class="dossie">
        <path d="M300 130H430L460 165H700V520H300Z" fill="#c8923f" stroke="#7c5516" stroke-width="7" stroke-linejoin="round"/>
        <g class="parecer">
          <rect x="325" y="180" width="350" height="320" rx="6" fill="#fff4e0"/>
          ${texto(500, 220, "PROCESSO Nº 13/2026", 20, "#140a26")}
          ${texto(500, 270, o.nome.toUpperCase(), 54, "#b3123f")}
          ${texto(500, 310, "vs. O PALPITE DA GALERA", 17, "#140a26")}
          ${vezes(6, (i) => `<rect class="linha" x="355" y="${345 + i * 24}" width="${i === 5 ? 160 : 290}" height="8" rx="4" fill="#8d86a0"/>`)}
        </g>
        <g class="capa"><rect x="300" y="165" width="400" height="355" fill="#e5ad54" stroke="#7c5516" stroke-width="7"/>${texto(500, 320, "SIGILOSO", 52, "#7c5516")}${texto(500, 385, o.nome.toUpperCase(), 36, "#140a26")}</g>
      </g>
      ${carimbo("indeferido", 500, 400, "INDEFERIDO", 62)}
      ${carimbo("arquivado", 500, 270, "ARQUIVADO", 62, "#1f5fb0")}`);
    const { tl } = p;
    gsap.set(p.um(".arquivo"), { autoAlpha: 0 });
    tl.fromTo(p.todos(".folha-pilha"), { y: -600 }, { y: 0, duration: 0.3, stagger: 0.07, ease: "power3.in" }, 0.2)
      .to(p.um(".capa"), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.45, ease: "power2.in" }, 0.7)
      .fromTo(p.todos(".linha"), { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.18, stagger: 0.08 }, 1.1);
    bater(tl, p.um(".indeferido"), 1.75);
    bater(tl, p.um(".arquivado"), 2.35);
    tl.to(p.todos(".folha-pilha"), { x: () => sorteio(-200, 700), y: () => sorteio(-520, 20), rotation: () => sorteio(-360, 360), transformOrigin: "50% 50%", autoAlpha: 0, duration: 1, ease: "power2.out" }, 2.4)
      .fromTo(p.um(".arquivo"), { autoAlpha: 0, x: 300 }, { autoAlpha: 1, x: 0, duration: 0.35, immediateRender: false }, 2.65)
      .to([p.um(".dossie"), p.um(".indeferido"), p.um(".arquivado")], { scaleY: 0, scaleX: 0.3, autoAlpha: 0, svgOrigin: "840 330", duration: 0.55, ease: "back.in(1.4)" }, 3.15)
      .fromTo(p.um(".arquivo"), { y: 20 }, { y: 0, duration: 0.45, ease: "elastic.out(1.2, 0.3)", immediateRender: false }, 3.7);
    p.fechar();
    return tl;
  },

  // Investimentos: a ação do nome sobe, despenca e dispara o circuit breaker.
  bolsa(o) {
    const sigla = `${o.nome.normalize("NFD").replace(/[^a-z]/gi, "").slice(0, 4).toUpperCase()}3`;
    const p = palco(o, "bolsa", `
      <rect class="tela" x="80" y="80" width="840" height="520" rx="22" fill="#08121a" stroke="#2c4a5c" stroke-width="8"/>
      ${vezes(5, (i) => `<line x1="100" x2="900" y1="${210 + i * 80}" y2="${210 + i * 80}" stroke="#1c3240" stroke-width="3"/>`)}
      ${texto(240, 130, sigla, 52)}${texto(240, 175, o.nome.toUpperCase(), 24, "#8fb4c8")}
      <text class="cotacao" x="680" y="140" font-size="56" fill="#35e06a">R$ 100,00</text>
      <path class="alta" d="M120 500L200 450L250 470L330 380L390 400L470 290L520 310L590 220" fill="none" stroke="#35e06a" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>
      <path class="queda" d="M590 220L640 330L665 300L730 440L755 420L860 575" fill="none" stroke="#ff2a4f" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>
      ${vezes(14, (i) => `<g transform="translate(${130 + i * 57} 100)"><path class="seta" d="M-12-30H12V0H26L0 30L-26 0H-12Z" fill="#ff2a4f"/></g>`)}
      <g class="disjuntor">${etiqueta(500, 300, "CIRCUIT BREAKER", 56, "#ff2a4f", "#fff4e0")}${etiqueta(500, 392, "NEGOCIAÇÃO SUSPENSA", 30, "#140a26", "#ffc53d")}</g>`);
    const { tl } = p;
    const [alta, queda, cotacao] = [p.um(".alta"), p.um(".queda"), p.um(".cotacao")];
    [alta, queda].forEach((l) => gsap.set(l, { strokeDasharray: l.getTotalLength(), strokeDashoffset: l.getTotalLength() }));
    gsap.set(p.todos(".seta, .disjuntor"), { autoAlpha: 0 });
    const valor = { v: 100 };
    const mostrar = () => (cotacao.textContent = `R$ ${valor.v.toFixed(2).replace(".", ",")}`);
    tl.to(alta, { strokeDashoffset: 0, duration: 0.9, ease: "none" }, 0.4)
      .to(valor, { v: 248.5, duration: 0.9, onUpdate: mostrar }, 0.4)
      .to(queda, { strokeDashoffset: 0, duration: 1, ease: "power2.in" }, 1.55)
      .set(cotacao, { fill: "#ff2a4f" }, 1.55)
      .to(valor, { v: 0.01, duration: 1, ease: "power2.in", onUpdate: mostrar }, 1.55)
      .set(p.todos(".seta"), { autoAlpha: 1 }, 1.65)
      .to(p.todos(".seta"), { y: () => sorteio(350, 560), autoAlpha: 0, duration: 0.8, stagger: { amount: 0.8, from: "random" }, ease: "power1.in" }, 1.65)
      .fromTo(p.um(".tela"), { fill: "#08121a" }, { fill: "#4a0714", duration: 0.12, repeat: 11, yoyo: true, immediateRender: false }, 2.55);
    bater(tl, p.um(".disjuntor"), 2.6);
    p.fechar();
    return tl;
  },

  // Publicitário: outdoor, chuva de pop-ups, "pular anúncio" e campanha cancelada.
  anuncio(o) {
    const popups = [
      [90, 120, "GANHE JÁ!", "#ffc53d"], [650, 90, "OFERTA ÚNICA", "#35e0d0"], [720, 370, "CLIQUE AQUI", "#b583ff"],
      [60, 400, "50% OFF", "#ff3d68"], [370, 70, "SÓ HOJE", "#ff8a3d"], [400, 440, "VOCÊ GANHOU!", "#6ee05a"],
    ];
    const p = palco(o, "anuncio", `
      <g class="outdoor">
        <rect x="280" y="480" width="26" height="140" fill="#6d6a78"/><rect x="694" y="480" width="26" height="140" fill="#6d6a78"/>
        <rect x="140" y="130" width="720" height="360" rx="16" fill="#ffc53d" stroke="#fff4e0" stroke-width="14"/>
        <circle cx="760" cy="230" r="70" fill="#ff3d68"/>${texto(760, 230, "NOVO", 30)}
        ${texto(500, 230, o.nome.toUpperCase(), 86, "#140a26")}
        ${texto(500, 325, "O AMIGO SECRETO", 42, "#b3123f")}
        ${texto(500, 380, "QUE VOCÊ MERECE*", 42, "#b3123f")}
        ${texto(500, 455, "*não merece. imagem meramente ilustrativa", 16, "#140a26")}
      </g>
      ${popups.map(([x, y, t, cor]) => `<g class="popup">
        <rect x="${x}" y="${y}" width="270" height="170" rx="10" fill="#fff4e0" stroke="#140a26" stroke-width="5"/>
        <rect x="${x}" y="${y}" width="270" height="40" rx="10" fill="#140a26"/>
        <path d="M${x + 238} ${y + 10}l18 18m0-18l-18 18" stroke="#fff4e0" stroke-width="5"/>
        <rect x="${x + 20}" y="${y + 62}" width="230" height="82" rx="8" fill="${cor}"/>
        ${texto(x + 135, y + 103, t, 22, "#140a26")}</g>`).join("")}
      <g class="pular-anuncio"><rect x="640" y="525" width="330" height="70" rx="10" fill="#000" stroke="#fff4e0" stroke-width="3"/><text class="relogio" x="805" y="560" font-size="24" fill="#fff4e0">PULAR EM 5</text></g>
      ${carimbo("cancelada", 500, 300, "CAMPANHA CANCELADA", 52)}`);
    const { tl } = p;
    const lista = p.todos(".popup");
    gsap.set(lista, { autoAlpha: 0 });
    lista.forEach((x, i) => surgir(tl, x, 0.7 + i * 0.12));
    const relogio = p.um(".relogio");
    [5, 4, 3, 2, 1].forEach((n, i) => tl.add(() => (relogio.textContent = `PULAR EM ${n}`), 0.7 + i * 0.3));
    tl.add(() => (relogio.textContent = "PULAR ANÚNCIO"), 2.2)
      .to(p.um(".pular-anuncio"), { scale: 0.85, transformOrigin: "50% 50%", duration: 0.1, repeat: 1, yoyo: true }, 2.25)
      .to(lista, { scale: 0, autoAlpha: 0, transformOrigin: "50% 50%", duration: 0.15, stagger: 0.07, ease: "back.in(2)" }, 2.4)
      .to(p.um(".pular-anuncio"), { autoAlpha: 0, duration: 0.2 }, 2.6);
    bater(tl, p.um(".cancelada"), 3);
    tl.to([p.um(".outdoor"), p.um(".cancelada")], { rotation: 24, y: 650, svgOrigin: "300 620", duration: 0.8, ease: "power3.in" }, 3.65);
    p.fechar();
    return tl;
  },

  // Publicitária de DJs: o flyer da festa é rasgado ao meio e o evento é cancelado.
  flyer(o) {
    const arte = `
      <rect x="300" y="75" width="400" height="530" rx="14" fill="#2a0f52" stroke="#35e0d0" stroke-width="8"/>
      <circle cx="500" cy="330" r="150" fill="none" stroke="#ff3d68" stroke-width="22" opacity="0.5"/>
      <circle cx="500" cy="330" r="95" fill="none" stroke="#ffc53d" stroke-width="14" opacity="0.5"/>
      ${texto(500, 125, o.nome.toUpperCase(), 60, "#ffc53d")}
      ${texto(500, 178, "APRESENTA", 22, "#35e0d0")}
      ${texto(500, 255, "BAILE DO SEGREDO", 30)}
      ${["DJ PALPITE", "DJ GELO", "DJ CADÊ O PIX", "B2B: A TROPA"].map((n, i) => texto(500, 325 + i * 46, n, 28, i % 2 ? "#35e0d0" : "#ff7a9a")).join("")}
      ${etiqueta(500, 535, "SÁBADO / OPEN GELO", 21, "#ff3d68", "#fff4e0")}`;
    const rasgo = [[500, 0], [535, 130], [465, 230], [545, 330], [455, 430], [530, 520], [490, 620]].map((pt) => pt.join(",")).join(" ");
    const p = palco(o, "flyer", `
      <defs>
        <clipPath id="rasgo-e"><polygon points="0,0 ${rasgo} 0,620"/></clipPath>
        <clipPath id="rasgo-d"><polygon points="1000,0 ${rasgo} 1000,620"/></clipPath>
      </defs>
      <polygon class="facho-festa" points="0,0 120,0 520,620 300,620" fill="#35e0d0" opacity="0.16"/>
      <polygon class="facho-festa" points="880,0 1000,0 700,620 480,620" fill="#ff3d68" opacity="0.16"/>
      <g class="meia"><g clip-path="url(#rasgo-e)">${arte}</g></g>
      <g class="meia"><g clip-path="url(#rasgo-d)">${arte}</g></g>
      ${vezes(24, (i) => `<g transform="translate(500 ${90 + i * 21})"><rect class="picote" x="-6" y="-6" width="${8 + (i % 3) * 5}" height="12" fill="#fff4e0"/></g>`)}
      ${[-14, 12].map((g, i) => `<g transform="translate(500 ${230 + i * 190}) rotate(${g})"><g class="fita"><rect x="-480" y="-34" width="960" height="68" fill="#ffc53d"/>${texto(0, 2, "EVENTO CANCELADO  /  EVENTO CANCELADO", 30, "#140a26")}</g></g>`).join("")}`);
    const { tl } = p;
    const meias = p.todos(".meia");
    gsap.set(p.todos(".picote, .fita"), { autoAlpha: 0 });
    p.todos(".facho-festa").forEach((l, i) => tl.fromTo(l, { x: i ? 120 : -120 }, { x: i ? -160 : 160, duration: 0.35, repeat: 5, yoyo: true }, 0.2));
    // pulso da festa antes do rasgo
    tl.to(meias, { scale: 1.05, svgOrigin: "500 340", duration: 0.2, repeat: 5, yoyo: true }, 0.4)
      .to(meias, { x: 6, duration: 0.04, repeat: 7, yoyo: true }, 1.6)
      .to(meias, { x: (i) => (i ? 70 : -70), rotation: (i) => (i ? 9 : -9), svgOrigin: "500 620", duration: 0.4, ease: "power3.out" }, 1.95)
      .set(p.todos(".picote"), { autoAlpha: 1 }, 1.95)
      .to(p.todos(".picote"), { x: () => sorteio(-200, 200), y: () => sorteio(60, 300), rotation: () => sorteio(-300, 300), autoAlpha: 0, duration: 0.9 }, 1.95)
      .set(p.todos(".fita"), { autoAlpha: 1 }, 2.4)
      .fromTo(p.todos(".fita"), { x: (i) => (i ? 1100 : -1100) }, { x: 0, duration: 0.3, stagger: 0.25, ease: "power4.in", immediateRender: false }, 2.4)
      .to(meias, { y: 700, rotation: (i) => (i ? 50 : -50), duration: 0.8, ease: "power2.in" }, 3.2);
    p.fechar();
    return tl;
  },

  // Sustentado pelos pais: o cartão deles é recusado, cortado e a mesada acaba.
  recusado(o) {
    const frente = `
      <rect x="130" y="210" width="400" height="250" rx="26" fill="#1f4fbf" stroke="#8fb4ff" stroke-width="6"/>
      <rect x="165" y="265" width="70" height="52" rx="10" fill="#ffc53d"/>
      ${texto(330, 245, "CARTÃO DOS PAIS", 24)}
      ${texto(330, 355, "•••• •••• •••• 0000", 28)}
      ${texto(330, 410, o.nome.toUpperCase(), 32, "#ffc53d")}
      ${texto(330, 442, "DEPENDENTE DESDE SEMPRE", 15, "#cfe0ff")}`;
    const p = palco(o, "recusado", `
      <defs><clipPath id="corte-c"><polygon points="0,0 1000,0 1000,250 0,420"/></clipPath><clipPath id="corte-b"><polygon points="0,420 1000,250 1000,620 0,620"/></clipPath></defs>
      <g class="maquina">
        <rect x="600" y="120" width="300" height="460" rx="36" fill="#35303a" stroke="#6d6a78" stroke-width="8"/>
        <rect class="visor" x="630" y="155" width="240" height="180" rx="12" fill="#bfe8d8"/>
        <text class="msg" x="750" y="215" font-size="24" fill="#10231c">INSIRA</text>
        <text class="msg2" x="750" y="270" font-size="24" fill="#10231c">O CARTÃO</text>
        ${vezes(12, (i) => `<rect x="${645 + (i % 3) * 75}" y="${365 + Math.floor(i / 3) * 48}" width="60" height="34" rx="8" fill="#8d86a0"/>`)}
      </g>
      <g class="plastico"><g class="metade-c"><g clip-path="url(#corte-c)">${frente}</g></g><g class="metade-b"><g clip-path="url(#corte-b)">${frente}</g></g></g>
      <g class="tesoura"><g fill="none" stroke="#dfe6ee" stroke-width="16" stroke-linecap="round">
        <g class="lamina-a"><path d="M60 330L270 400"/><circle cx="35" cy="315" r="32"/></g>
        <g class="lamina-b"><path d="M60 400L270 330"/><circle cx="35" cy="415" r="32"/></g></g></g>
      ${vezes(16, () => `<g transform="translate(330 420)"><g class="moeda"><circle r="24" fill="#ffc53d" stroke="#a87912" stroke-width="6"/>${texto(0, 2, "$", 24, "#7a560a")}</g></g>`)}
      ${carimbo("mesada", 500, 140, "MESADA CANCELADA", 46)}`);
    const { tl } = p;
    const [msg, msg2, visor] = [p.um(".msg"), p.um(".msg2"), p.um(".visor")];
    const dizer = (a, b) => () => ((msg.textContent = a), (msg2.textContent = b));
    gsap.set(p.todos(".tesoura, .moeda"), { autoAlpha: 0 });
    const plastico = p.um(".plastico");
    tl.to(plastico, { x: 290, scale: 0.8, svgOrigin: "330 335", duration: 0.35, ease: "power2.in" }, 0.5)
      .add(dizer("PROCESSANDO", ". . ."), 0.9)
      .to(plastico, { x: 270, duration: 0.15, repeat: 3, yoyo: true }, 0.9)
      .add(dizer("RECUSADO", "FALE C/ A MÃE"), 1.6)
      .set(visor, { fill: "#ff2a4f" }, 1.6)
      .to(p.um(".maquina"), { x: 12, duration: 0.04, repeat: 9, yoyo: true }, 1.6)
      .to(plastico, { x: 0, scale: 1, duration: 0.35, ease: "back.out(2)" }, 1.65)
      .set(p.um(".tesoura"), { autoAlpha: 1 }, 2.1)
      .fromTo(p.um(".tesoura"), { x: -300 }, { x: 70, duration: 0.35, immediateRender: false }, 2.1)
      .to(p.um(".lamina-a"), { rotation: -19, svgOrigin: "165 365", duration: 0.12 }, 2.45)
      .to(p.um(".lamina-b"), { rotation: 19, svgOrigin: "165 365", duration: 0.12 }, 2.45)
      .to(p.um(".metade-c"), { x: -40, y: -50, rotation: -13, transformOrigin: "50% 50%", duration: 0.3 }, 2.55)
      .to(p.um(".metade-b"), { x: 30, y: 70, rotation: 16, transformOrigin: "50% 50%", duration: 0.3 }, 2.55)
      .to(p.um(".tesoura"), { autoAlpha: 0, x: -200, duration: 0.3 }, 2.75)
      .set(p.todos(".moeda"), { autoAlpha: 1 }, 2.6)
      .to(p.todos(".moeda"), { x: () => sorteio(-300, 300), y: () => sorteio(150, 300), rotation: () => sorteio(-360, 360), autoAlpha: 0, duration: 1, stagger: 0.04, ease: "power1.in" }, 2.6);
    bater(tl, p.um(".mesada"), 3.05);
    p.fechar();
    return tl;
  },

  // A mãe do grupo: casaco, marmita, bronca, chinelo voador e muito carinho.
  mae(o) {
    const balao = (classe, x, y, t) => `<g class="${classe} balao">${etiqueta(x, y, t, 30, "#fff4e0", "#140a26")}<path d="M${x - 20} ${y + 24}L${x} ${y + 55}L${x + 20} ${y + 24}Z" fill="#fff4e0"/></g>`;
    const p = palco(o, "mae", `
      <g transform="translate(500 330)"><g class="coracao-mae">
        <path d="${coracao}" transform="scale(6.4)" fill="#ff3d68" stroke="#fff4e0" stroke-width="1.5"/>
        ${texto(0, -80, "NOSSA MÃE", 28)}${texto(0, -20, o.nome.toUpperCase(), 52)}
      </g></g>
      <g class="casaco"><g transform="translate(175 360)">
        <path d="M-45-90L-100-50L-120 70L-80 80L-65 0V110H65V0L80 80L120 70L100-50L45-90L0-55Z" fill="#35a89c" stroke="#145f57" stroke-width="8" stroke-linejoin="round"/>
        <path d="M0-55V110" stroke="#145f57" stroke-width="7"/>
      </g></g>
      <g class="marmita"><g transform="translate(820 400)">
        <path d="M-45-70q10-25 0-45M5-70q10-25 0-45M55-70q10-25 0-45" fill="none" stroke="#fff4e0" stroke-width="7" stroke-linecap="round" opacity="0.7"/>
        <rect x="-100" y="-55" width="200" height="34" rx="14" fill="#ff8a3d"/><rect x="-90" y="-22" width="180" height="90" rx="20" fill="#d6dde6" stroke="#7d8794" stroke-width="7"/>
        ${texto(0, 24, "MARMITA", 24, "#140a26")}
      </g></g>
      ${balao("fala1", 210, 170, "LEVA UM CASACO!")}
      ${balao("fala2", 790, 190, "COMEU HOJE?")}
      ${balao("fala3", 500, 90, "AVISA QUANDO CHEGAR")}
      <g transform="translate(500 330)"><g class="chinelo">
        <ellipse rx="52" ry="108" fill="#2f6bff" stroke="#fff4e0" stroke-width="9"/>
        <path d="M-40-10Q0-85 0-75Q0-85 40-10" fill="none" stroke="#ffc53d" stroke-width="14" stroke-linecap="round"/>
      </g></g>
      ${vezes(20, (i) => `<g transform="translate(${60 + i * 46} 640)"><path class="amor" d="${coracao}" fill="${i % 2 ? "#ff7a9a" : "#ff3d68"}"/></g>`)}`);
    const { tl } = p;
    const mae = p.um(".coracao-mae");
    const chinelo = p.um(".chinelo");
    gsap.set(chinelo, { autoAlpha: 0 });
    surgir(tl, p.um(".casaco"), 0.5);
    surgir(tl, p.um(".fala1"), 0.65);
    surgir(tl, p.um(".marmita"), 1.2);
    surgir(tl, p.um(".fala2"), 1.35);
    surgir(tl, p.um(".fala3"), 1.9);
    tl.to(mae, { scale: 1.08, transformOrigin: "50% 50%", duration: 0.25, repeat: 7, yoyo: true }, 0.5)
      // o chinelo vem voando de lado, de brincadeira
      .set(chinelo, { autoAlpha: 1 }, 2.4)
      .fromTo(chinelo, { x: -750, y: -250, rotation: 0, transformOrigin: "50% 50%" }, { x: 0, y: 0, rotation: 1040, duration: 0.55, ease: "power1.in", immediateRender: false }, 2.4)
      .to(chinelo, { x: 300, y: 500, rotation: 1500, duration: 0.6, ease: "power1.in" }, 2.95)
      .to(mae, { x: 560, y: -120, rotation: 50, scale: 0.4, duration: 0.8, ease: "power2.in" }, 2.95)
      .to(p.todos(".balao, .casaco, .marmita"), { autoAlpha: 0, duration: 0.3 }, 3.2)
      .to(p.todos(".amor"), { y: () => sorteio(-620, -260), x: () => sorteio(-60, 60), scale: () => sorteio(0.8, 1.8), transformOrigin: "50% 50%", duration: 1.4, stagger: 0.04, ease: "power1.out" }, 3);
    p.fechar();
    return tl;
  },

  // Médico: o monitor vira linha reta, sai uma receita ilegível e a maca leva embora.
  monitor(o) {
    const pico = (x) => `L${x + 30} 250L${x + 50} 225L${x + 65} 270L${x + 85} 130L${x + 105} 330L${x + 120} 250L${x + 150} 250`;
    const rabisco = (y) => `M650 ${y}q12-22 22 0t20-4q8-30 16 2t26-6q6 20 18-2t14 6q10-26 20 0t30-8`;
    const p = palco(o, "medico", `
      <g class="aparelho">
        <rect x="90" y="80" width="500" height="320" rx="24" fill="#d6dde6" stroke="#7d8794" stroke-width="8"/>
        <rect x="115" y="105" width="450" height="270" rx="10" fill="#04150d"/>
        <g transform="translate(25 0)">
          <path class="batimento" d="M100 250${pico(100)}${pico(250)}" fill="none" stroke="#4dff8a" stroke-width="7" stroke-linejoin="round"/>
          <path class="reta" d="M400 250H535" fill="none" stroke="#ff2a4f" stroke-width="8"/>
        </g>
        <text class="bpm" x="480" y="140" font-size="34" fill="#4dff8a">98 BPM</text>
        ${texto(215, 140, o.nome.toUpperCase(), 24, "#4dff8a")}
      </g>
      <g class="receita"><g transform="rotate(5 740 240)">
        <rect x="630" y="90" width="230" height="310" rx="8" fill="#fff4e0"/>
        ${texto(745, 130, "RECEITA", 30, "#1f5fb0")}
        ${[190, 235, 280, 325].map((y) => `<path class="garrancho" d="${rabisco(y)}" fill="none" stroke="#1f3f8f" stroke-width="5" stroke-linecap="round"/>`).join("")}
      </g></g>
      <g class="maca">
        <rect x="180" y="490" width="520" height="34" rx="17" fill="#fff4e0" stroke="#7d8794" stroke-width="6"/>
        <path d="M250 524L600 570M600 524L250 570" stroke="#7d8794" stroke-width="12"/>
        ${[250, 600].map((x) => `<g transform="translate(${x} 585)"><g class="roda"><circle r="26" fill="#35303a" stroke="#d6dde6" stroke-width="7"/><path d="M-18 0H18" stroke="#d6dde6" stroke-width="6"/></g></g>`).join("")}
        <circle cx="240" cy="458" r="34" fill="#f0c19c"/>
        <path d="M270 495Q300 430 460 450Q620 445 670 495Z" fill="#35e0d0"/>
        ${etiqueta(470, 470, o.nome.toUpperCase(), 30, "#140a26", "#fff4e0")}
      </g>
      ${carimbo("alta", 340, 260, "PLANTÃO ENCERRADO", 36)}`);
    const { tl } = p;
    const [batimento, reta, bpm] = [p.um(".batimento"), p.um(".reta"), p.um(".bpm")];
    const tracos = [batimento, reta, ...p.todos(".garrancho")];
    tracos.forEach((l) => gsap.set(l, { strokeDasharray: l.getTotalLength(), strokeDashoffset: l.getTotalLength() }));
    gsap.set(p.todos(".receita, .maca"), { autoAlpha: 0 });
    tl.to(batimento, { strokeDashoffset: 0, duration: 1.2, ease: "none" }, 0.4)
      .to(reta, { strokeDashoffset: 0, duration: 0.7, ease: "none" }, 1.6)
      .add(() => ((bpm.textContent = "0 BPM"), bpm.setAttribute("fill", "#ff2a4f")), 1.6)
      .set(p.um(".receita"), { autoAlpha: 1 }, 2.1)
      .fromTo(p.um(".receita"), { x: 400 }, { x: 0, duration: 0.3, immediateRender: false }, 2.1)
      .to(p.todos(".garrancho"), { strokeDashoffset: 0, duration: 0.2, stagger: 0.15 }, 2.4)
      .set(p.um(".maca"), { autoAlpha: 1 }, 3)
      .fromTo(p.um(".maca"), { x: -800 }, { x: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, 3)
      .to(p.um(".maca"), { x: 950, duration: 0.8, ease: "power2.in" }, 3.8)
      .to(p.todos(".roda"), { rotation: 1440, transformOrigin: "50% 50%", duration: 1.6, ease: "none" }, 3);
    bater(tl, p.um(".alta"), 3.25);
    p.fechar();
    return tl;
  },
};

// ---------- detalhes das finalistas ----------
// `detalhesFinalistas` no config.js: enfeite que aparece no cartão grande da finalista.
export const DETALHES_FINALISTAS = {
  designer: (nome) => `
    <span class="design" aria-hidden="true">
      <span class="guia guia-h"></span><span class="guia guia-v"></span>
      <span class="selecao">${vezes(8, () => "<b></b>")}</span>
      <span class="medida">${esc(nome)}.fig</span>
      <span class="paleta">${["#ff3d68", "#ffc53d", "#35e0d0", "#b583ff", "#fff4e0"].map((c) => `<b style="background:${c}"></b>`).join("")}</span>
    </span>`,
  // Empreendedora de moda: cabide, costura, fita métrica e etiqueta de preço balançando.
  moda: () => `
    <span class="design moda" aria-hidden="true">
      <span class="costura"></span>
      <svg class="cabide" viewBox="0 0 120 60"><path d="M60 24V18C72 16 70 4 60 4C54 4 51 8 51 12M60 24L8 52Q4 56 10 56H110Q116 56 112 52Z"/></svg>
      <span class="fita-metrica">${vezes(9, (i) => `<b>${(i + 1) * 10}</b>`)}</span>
      <span class="etiqueta-preco"><span><small>NOVA COLEÇÃO</small>R$ ??,??</span></span>
    </span>`,
};
