// Efeitos sonoros sintetizados na hora (WebAudio): nenhum arquivo para carregar.
// Pensados para caixa de notebook e telão: o corpo do som fica nos médios.
let ctx;
let saida; // volume geral + compressor, por onde tudo passa
let chiado; // ruído branco reaproveitado
let ligado = true; // o site começa COM som

function criar() {
  ctx = new AudioContext();
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -12;
  compressor.ratio.value = 8;
  saida = ctx.createGain();
  saida.gain.value = 1;
  saida.connect(compressor).connect(ctx.destination);
  chiado = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const dados = chiado.getChannelData(0);
  for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
}

function ac() {
  // Antes do primeiro clique/tecla o navegador bloqueia áudio (e reclama no console).
  if (!ligado || navigator.userActivation?.hasBeenActive === false) return null;
  if (!ctx) criar();
  if (ctx.state !== "running") ctx.resume();
  return ctx;
}

// Envelope: ataque curto, sustenta e solta.
function envelope(c, t, dur, vol, ataque) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  g.gain.setValueAtTime(vol, t + Math.max(ataque, dur * 0.4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(saida);
  return g;
}

function tom({ freq, ate, dur = 0.3, tipo = "triangle", vol = 0.4, atraso = 0, ataque = 0.012 }) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + atraso;
  const osc = c.createOscillator();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, t);
  if (ate) osc.frequency.exponentialRampToValueAtTime(ate, t + dur);
  osc.connect(envelope(c, t, dur, vol, ataque));
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function ruido({ dur = 0.5, de = 300, ate = 3000, vol = 0.5, atraso = 0, tipo = "bandpass", q = 0.8, ataque = dur * 0.3 }) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + atraso;
  const src = c.createBufferSource();
  src.buffer = chiado;
  src.loop = true;
  const filtro = c.createBiquadFilter();
  filtro.type = tipo;
  filtro.Q.value = q;
  filtro.frequency.setValueAtTime(de, t);
  filtro.frequency.exponentialRampToValueAtTime(ate, t + dur);
  src.connect(filtro).connect(envelope(c, t, dur, vol, ataque));
  src.start(t, Math.random());
  src.stop(t + dur + 0.05);
}

// Pancada grave com estalo: bumbo/impacto.
function impacto(atraso = 0, vol = 0.8) {
  tom({ freq: 160, ate: 45, dur: 0.5, tipo: "sine", vol, atraso, ataque: 0.005 });
  ruido({ dur: 0.18, de: 2500, ate: 300, vol: vol * 0.7, atraso, tipo: "lowpass", ataque: 0.005 });
}

// Prato: chiado agudo que vai sumindo.
const prato = (atraso = 0, dur = 1.4, vol = 0.35) =>
  ruido({ dur, de: 7000, ate: 5000, vol, atraso, tipo: "highpass", ataque: 0.008 });

// Metais: duas serras levemente desafinadas por nota.
function metais(notas, atraso, dur, vol = 0.14) {
  for (const f of notas) {
    tom({ freq: f, dur, tipo: "sawtooth", vol, atraso, ataque: 0.03 });
    tom({ freq: f * 1.007, dur, tipo: "square", vol: vol * 0.5, atraso, ataque: 0.03 });
  }
}

export const som = {
  get ligado() {
    return ligado;
  },
  // Chamado no primeiro clique/tecla: cria e acorda o áudio dentro do gesto.
  destravar() {
    ac();
  },
  alternar() {
    ligado = !ligado;
    if (!ligado) ctx?.suspend();
    else {
      // Religar descarta o que estava agendado e confirma com um toque.
      ctx?.close();
      ctx = null;
      this.clique();
    }
    return ligado;
  },
  clique() {
    tom({ freq: 660, ate: 990, dur: 0.12, vol: 0.45 });
    tom({ freq: 1320, dur: 0.18, tipo: "sine", vol: 0.25, atraso: 0.07 });
  },
  // Começo do show: subida e acorde.
  abertura() {
    ruido({ dur: 0.8, de: 300, ate: 5000, vol: 0.4, ataque: 0.6 });
    [392, 523, 659, 784].forEach((f, i) => metais([f], 0.1 + i * 0.1, 0.22, 0.2));
    metais([523, 659, 784, 1047], 0.55, 1.1);
    impacto(0.55);
    prato(0.55);
  },
  // Troca de tela.
  cortina() {
    ruido({ dur: 0.6, de: 300, ate: 3500, vol: 0.9 });
    ruido({ dur: 0.55, de: 3000, ate: 400, vol: 0.7, atraso: 0.6 });
    impacto(0.45, 0.45);
  },
  revela() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => {
      tom({ freq: f, dur: 0.7, vol: 0.35, atraso: i * 0.07 });
      tom({ freq: f * 2, dur: 0.5, tipo: "sine", vol: 0.14, atraso: i * 0.07 });
    });
    impacto(0, 0.55);
    prato(0.28, 1, 0.25);
  },
  // Suspeito eliminado.
  corta() {
    tom({ freq: 420, ate: 110, dur: 0.45, tipo: "sawtooth", vol: 0.3 });
    tom({ freq: 315, ate: 82, dur: 0.45, tipo: "square", vol: 0.16 });
    impacto(0, 0.6);
  },
  // ---------- tela dos suspeitos ----------
  // Holofote passando de um nome a outro.
  tique() {
    tom({ freq: 1500, ate: 900, dur: 0.07, tipo: "square", vol: 0.12, ataque: 0.003 });
    impacto(0, 0.18);
  },
  // Coração.
  batida() {
    tom({ freq: 110, ate: 50, dur: 0.25, tipo: "sine", vol: 0.9, ataque: 0.005 });
    tom({ freq: 95, ate: 45, dur: 0.3, tipo: "sine", vol: 0.7, atraso: 0.22, ataque: 0.005 });
  },
  // Um som para cada efeito de eliminação (mesmo nome do efeito).
  carimbo() {
    impacto(0.33, 1);
    tom({ freq: 300, ate: 70, dur: 0.6, tipo: "sawtooth", vol: 0.25, atraso: 0.9 });
  },
  rachar() {
    for (let i = 0; i < 7; i++) ruido({ dur: 0.05, de: 4000, ate: 1500, vol: 0.5, atraso: i * 0.06, ataque: 0.003 });
    impacto(0.42, 0.9);
    prato(0.42, 0.8, 0.3);
  },
  queimar() {
    ruido({ dur: 1.6, de: 600, ate: 2500, vol: 0.5, tipo: "lowpass" });
    for (let i = 0; i < 28; i++) ruido({ dur: 0.03, de: 5000, ate: 3000, vol: 0.3, atraso: Math.random() * 1.5, ataque: 0.002 });
  },
  puxar() {
    tom({ freq: 700, ate: 250, dur: 0.45, tipo: "sine", vol: 0.3 });
    tom({ freq: 200, ate: 1800, dur: 0.55, tipo: "sawtooth", vol: 0.2, atraso: 1 });
    ruido({ dur: 0.55, de: 400, ate: 5000, vol: 0.5, atraso: 1 });
  },
  glitch() {
    for (let i = 0; i < 16; i++) tom({ freq: 80 + Math.random() * 1800, dur: 0.06, tipo: "square", vol: 0.18, atraso: i * 0.065, ataque: 0.002 });
    tom({ freq: 2000, ate: 60, dur: 0.3, tipo: "square", vol: 0.2, atraso: 1 });
  },
  desintegrar() {
    ruido({ dur: 1.6, de: 8000, ate: 600, vol: 0.45, ataque: 0.3 });
    [1568, 1319, 1047, 784, 523].forEach((f, i) => tom({ freq: f, dur: 0.5, tipo: "sine", vol: 0.2, atraso: 0.3 + i * 0.13 }));
  },
  foguete() {
    ruido({ dur: 1.5, de: 200, ate: 4000, vol: 0.8, ataque: 0.7 });
    tom({ freq: 120, ate: 1400, dur: 1.4, tipo: "sawtooth", vol: 0.15, ataque: 0.5 });
  },
  buraco() {
    tom({ freq: 900, ate: 40, dur: 1.6, tipo: "sawtooth", vol: 0.25 });
    tom({ freq: 910, ate: 47, dur: 1.6, tipo: "sine", vol: 0.35 });
    impacto(1.55, 0.7);
  },
  esmagar() {
    tom({ freq: 1400, ate: 250, dur: 0.5, tipo: "sine", vol: 0.3 });
    impacto(0.5, 1);
    impacto(0.54, 1);
    prato(0.5, 0.7, 0.2);
  },
  alcapao() {
    impacto(0.1, 0.5);
    tom({ freq: 1200, ate: 120, dur: 1.1, tipo: "triangle", vol: 0.35, atraso: 0.9 });
    impacto(2, 0.8);
  },
  // As finalistas no centro: acorde tenso.
  suspense() {
    metais([196, 233, 277, 370], 0, 1.8, 0.11);
    impacto(0, 1);
    prato(0, 1.6, 0.3);
  },
  // Vinheta de plantão de notícias.
  plantao() {
    [0, 0.16, 0.32].forEach((t) => metais([880, 1109], t, 0.12, 0.2));
    metais([587, 880, 1175], 0.52, 0.8);
    impacto(0.52);
    prato(0.52, 0.9, 0.25);
  },
  // Rufar de tambor, crescendo até o fim.
  rufar(dur = 1.4) {
    const passo = 0.05;
    const batidas = Math.floor(dur / passo);
    for (let i = 0; i < batidas; i++) {
      const vol = 0.3 + (i / batidas) * 0.6;
      ruido({ dur: 0.07, de: 1800, ate: 900, vol, atraso: i * passo, ataque: 0.004 });
      tom({ freq: 190, ate: 120, dur: 0.07, vol: vol * 0.5, atraso: i * passo, ataque: 0.004 });
    }
    // tensão subindo por baixo
    tom({ freq: 110, ate: 330, dur, tipo: "sawtooth", vol: 0.12, ataque: dur * 0.8 });
  },
  // Fechadura, rangido e a luz saindo.
  porta() {
    impacto(0, 0.7);
    tom({ freq: 230, ate: 420, dur: 1.2, tipo: "sawtooth", vol: 0.2, atraso: 0.1, ataque: 0.2 });
    tom({ freq: 241, ate: 395, dur: 1.2, tipo: "sawtooth", vol: 0.2, atraso: 0.1, ataque: 0.2 });
    ruido({ dur: 1.5, de: 300, ate: 6000, vol: 0.6, atraso: 0.3, ataque: 1 });
    [784, 988, 1175, 1568].forEach((f, i) => tom({ freq: f, dur: 0.9, tipo: "sine", vol: 0.2, atraso: 1 + i * 0.09 }));
  },
  // Revelação do nome.
  fanfarra() {
    [[392, 0], [523, 0.16], [659, 0.32]].forEach(([f, t]) => metais([f, f * 1.5], t, 0.15, 0.18));
    metais([523, 659, 784, 1047], 0.48, 0.3);
    metais([587, 740, 880], 0.82, 0.22);
    metais([523, 659, 784, 1047, 1319], 1.08, 1.9, 0.13);
    [0.48, 1.08].forEach((t) => {
      impacto(t);
      prato(t, 1.8);
    });
    // palmas
    for (let i = 0; i < 90; i++) {
      ruido({ dur: 0.05, de: 1500, ate: 1200, vol: 0.1 + Math.random() * 0.15, atraso: 1.4 + Math.random() * 2.2, ataque: 0.003 });
    }
  },
};

// ---------- suspeitos (espera), plantão e clima das portas ----------
Object.assign(som, {
  // Tambor baixo enquanto a galera dá palpite.
  tamborBaixo() {
    [0, 0.17, 0.34, 0.68].forEach((t, i) => {
      tom({ freq: 130, ate: 70, dur: 0.16, tipo: "sine", vol: i === 3 ? 0.45 : 0.24, atraso: t, ataque: 0.005 });
      ruido({ dur: 0.06, de: 900, ate: 300, vol: 0.12, atraso: t, tipo: "lowpass", ataque: 0.004 });
    });
  },
  // Vinheta de telejornal: teletipo, escada de metais e pancada.
  telejornal() {
    for (let i = 0; i < 12; i++) tom({ freq: i % 2 ? 1760 : 1320, dur: 0.05, tipo: "square", vol: 0.1, atraso: i * 0.07, ataque: 0.002 });
    [[523, 0.85], [523, 1], [523, 1.15], [784, 1.3]].forEach(([f, t]) => metais([f, f * 1.5], t, 0.13, 0.18));
    metais([587, 784, 988, 1175], 1.5, 1.1);
    impacto(0.85, 0.7);
    impacto(1.5, 1);
    prato(1.5, 1.2, 0.3);
  },
  // Chamada falsa pipocando.
  pipoca() {
    tom({ freq: 880, ate: 1760, dur: 0.09, tipo: "square", vol: 0.1, ataque: 0.003 });
    tom({ freq: 1320, dur: 0.1, tipo: "sine", vol: 0.14, atraso: 0.1 });
  },
  // Coração com força variável (0 a 1).
  coracao(forca = 0.5) {
    tom({ freq: 115, ate: 48, dur: 0.18, tipo: "sine", vol: 0.35 + forca * 0.6, ataque: 0.005 });
    tom({ freq: 100, ate: 44, dur: 0.2, tipo: "sine", vol: 0.25 + forca * 0.5, atraso: 0.16, ataque: 0.005 });
  },
  // Número da contagem regressiva, cada vez mais agudo.
  contagem(n) {
    const f = 440 + (5 - n) * 110;
    tom({ freq: f, dur: 0.22, tipo: "square", vol: 0.16 });
    tom({ freq: f * 2, dur: 0.3, tipo: "sine", vol: 0.16 });
  },
  // Fim da contagem.
  valendo() {
    metais([523, 659, 784, 1047], 0, 0.9, 0.14);
    impacto(0, 1);
    prato(0, 1.4, 0.35);
  },
});

// ---------- transições e comandos do teclado ----------
Object.assign(som, {
  tvAntiga() {
    ruido({ dur: 0.55, de: 3000, ate: 5000, vol: 0.45, tipo: "highpass", ataque: 0.02 });
    tom({ freq: 1800, ate: 60, dur: 0.35, tipo: "square", vol: 0.14, atraso: 0.45 });
    impacto(0.6, 0.4);
    ruido({ dur: 0.4, de: 5000, ate: 3000, vol: 0.3, atraso: 0.9, tipo: "highpass", ataque: 0.01 });
  },
  vidro() {
    impacto(0, 0.8);
    for (let i = 0; i < 22; i++) tom({ freq: 2200 + Math.random() * 4000, dur: 0.12, tipo: "triangle", vol: 0.1, atraso: Math.random() * 0.5, ataque: 0.002 });
    prato(0.02, 0.6, 0.4);
    prato(0.75, 0.8, 0.25);
  },
  zoomAtravessa() {
    ruido({ dur: 0.65, de: 200, ate: 6000, vol: 0.8, ataque: 0.5 });
    tom({ freq: 90, ate: 900, dur: 0.6, tipo: "sawtooth", vol: 0.18, ataque: 0.3 });
    impacto(0.55, 0.8);
    tom({ freq: 700, ate: 220, dur: 0.5, tipo: "sine", vol: 0.25, atraso: 0.6 });
  },
  // Obturador de câmera e o flash carregando.
  disparoFoto(atraso = 0) {
    ruido({ dur: 0.05, de: 4000, ate: 2000, vol: 0.9, atraso, ataque: 0.002 });
    ruido({ dur: 0.07, de: 2500, ate: 1200, vol: 0.8, atraso: atraso + 0.09, ataque: 0.002 });
    tom({ freq: 900, ate: 3200, dur: 0.6, tipo: "sine", vol: 0.08, atraso: atraso + 0.15, ataque: 0.2 });
  },
  buzina() {
    [[0, 0.18], [0.24, 0.18], [0.48, 0.8]].forEach(([t, d]) => metais([415, 440, 554], t, d, 0.18));
  },
  tremorGrave() {
    tom({ freq: 70, ate: 35, dur: 0.9, tipo: "sawtooth", vol: 0.5 });
    ruido({ dur: 0.9, de: 400, ate: 80, vol: 0.9, tipo: "lowpass", ataque: 0.05 });
    impacto(0, 0.9);
  },
  aplausos() {
    for (let i = 0; i < 140; i++) ruido({ dur: 0.05, de: 1500, ate: 1200, vol: 0.1 + Math.random() * 0.2, atraso: Math.random() * 2.6, ataque: 0.003 });
  },
});

// ---------- show das pistas e revelação final ----------
const DURACAO_REGGAE = 3.2; // um compasso de 4 tempos, bem preguiçoso

Object.assign(som, {
  duracaoReggae: DURACAO_REGGAE,
  // Tinta batendo na tela.
  respingo() {
    impacto(0, 0.7);
    for (let i = 0; i < 18; i++) ruido({ dur: 0.12, de: 2200, ate: 250, vol: 0.45, atraso: Math.random() * 0.6, tipo: "lowpass", q: 6, ataque: 0.004 });
    tom({ freq: 500, ate: 80, dur: 0.35, tipo: "sine", vol: 0.5 });
  },
  // Obturador: dois estalos secos e o flash recarregando.
  obturador() {
    ruido({ dur: 0.04, de: 6000, ate: 3000, vol: 0.9, tipo: "highpass", ataque: 0.002 });
    ruido({ dur: 0.07, de: 2500, ate: 900, vol: 0.8, atraso: 0.09, ataque: 0.002 });
    tom({ freq: 1500, ate: 5000, dur: 0.5, tipo: "sine", vol: 0.07, atraso: 0.18, ataque: 0.3 });
  },
  // Ritmo de reggae original: violão no contratempo, baixo redondo e o mar ao fundo.
  reggae(compasso = 0) {
    const acordes = [[262, 330, 392], [196, 247, 294], [220, 262, 330], [175, 220, 262]];
    const notas = acordes[compasso % acordes.length];
    const tempo = DURACAO_REGGAE / 4;
    for (let t = 0; t < 4; t++) {
      const contra = t * tempo + tempo / 2;
      notas.forEach((f, i) => {
        tom({ freq: f * 2, dur: 0.18, vol: 0.12, atraso: contra + i * 0.014, ataque: 0.004 });
        tom({ freq: f * 2, dur: 0.1, tipo: "sawtooth", vol: 0.03, atraso: contra + i * 0.014, ataque: 0.004 });
      });
      ruido({ dur: 0.04, de: 8000, ate: 6000, vol: 0.12, atraso: contra, tipo: "highpass", ataque: 0.002 });
    }
    [[0, 1], [1.5, 1.5], [2, 2], [3, 1.5]].forEach(([t, m]) => tom({ freq: (notas[0] / 2) * m, dur: 0.45, tipo: "sine", vol: 0.45, atraso: t * tempo }));
    impacto(2 * tempo, 0.25);
    ruido({ dur: DURACAO_REGGAE, de: 250, ate: 900, vol: 0.12, tipo: "lowpass", ataque: DURACAO_REGGAE * 0.6 });
  },
  // Pingo de estrela, uma nota por letra.
  brilho(i = 0) {
    const f = [784, 880, 1047, 1175, 1319, 1568, 1760, 2093][i % 8];
    tom({ freq: f, dur: 0.6, tipo: "sine", vol: 0.28, ataque: 0.004 });
    tom({ freq: f * 2.01, dur: 0.35, tipo: "sine", vol: 0.1, atraso: 0.03, ataque: 0.004 });
  },
  // Letra gigante caindo: pancada e pedra estalando.
  quebraChao() {
    impacto(0, 1);
    tom({ freq: 80, ate: 30, dur: 0.8, tipo: "sine", vol: 0.9, ataque: 0.005 });
    for (let i = 0; i < 9; i++) ruido({ dur: 0.07, de: 3500, ate: 500, vol: 0.55, atraso: 0.03 + i * 0.045, ataque: 0.003 });
  },
  // Um rojão: assobio, estouro e chuva de estalinhos.
  fogos() {
    tom({ freq: 500 + Math.random() * 300, ate: 1800, dur: 0.35, tipo: "sine", vol: 0.1, ataque: 0.1 });
    impacto(0.36, 0.45);
    ruido({ dur: 0.6, de: 3000, ate: 300, vol: 0.4, atraso: 0.36, tipo: "lowpass", ataque: 0.005 });
    for (let i = 0; i < 12; i++) ruido({ dur: 0.03, de: 6000, ate: 4000, vol: 0.18, atraso: 0.5 + Math.random() * 0.5, ataque: 0.002 });
  },
});

// ---------- eliminações por profissão (mesmo nome do efeito; tempos casados com a animação) ----------
const estalo = (atraso, vol = 0.5) => ruido({ dur: 0.06, de: 4000, ate: 1500, vol, atraso, ataque: 0.003 });
const bipe = (freq, atraso, dur = 0.1, vol = 0.2, tipo = "square") => tom({ freq, dur, tipo, vol, atraso, ataque: 0.004 });
const vento = (atraso, dur = 0.4, vol = 0.5, de = 400, ate = 4000) => ruido({ dur, de, ate, vol, atraso });

Object.assign(som, {
  // Massa no ar, recheio caindo, cortador e o forno.
  pizza() {
    vento(0.4, 0.45, 0.4);
    vento(0.85, 0.45, 0.4, 3000, 400);
    impacto(1.3, 0.5);
    for (let i = 0; i < 10; i++) bipe(300 + Math.random() * 300, 1.45 + i * 0.045, 0.08, 0.2, "sine");
    [2.1, 2.32, 2.54].forEach((t) => ruido({ dur: 0.18, de: 6000, ate: 2000, vol: 0.7, atraso: t, tipo: "highpass", ataque: 0.01 }));
    ruido({ dur: 1.4, de: 300, ate: 1200, vol: 0.5, atraso: 2.9, tipo: "lowpass" });
    impacto(4, 0.9);
    bipe(1568, 4.35, 0.8, 0.3, "sine"); // campainha do forno
  },
  // Batida, scratch, subida e o drop.
  tocaDiscos() {
    [0.4, 0.55, 0.7, 0.85].forEach((t) => impacto(t, 0.5));
    for (let i = 0; i < 6; i++) {
      tom({ freq: i % 2 ? 900 : 250, ate: i % 2 ? 250 : 900, dur: 0.13, tipo: "sawtooth", vol: 0.3, atraso: 1 + i * 0.15, ataque: 0.01 });
      ruido({ dur: 0.12, de: 1000, ate: 4000, vol: 0.35, atraso: 1 + i * 0.15, q: 4 });
    }
    tom({ freq: 150, ate: 1600, dur: 0.95, tipo: "sawtooth", vol: 0.18, atraso: 1.9, ataque: 0.7 });
    for (let t = 1.9; t < 2.7; t += 0.09) estalo(t, 0.35);
    impacto(2.85, 1);
    tom({ freq: 90, ate: 30, dur: 1.2, tipo: "sine", vol: 1, atraso: 2.85, ataque: 0.005 });
    prato(2.85, 1.2, 0.4);
    metais([220, 277, 330], 2.85, 0.6, 0.14);
  },
  // Três marteladas, os carimbos e os papéis.
  martelo() {
    [0.7, 1.2, 1.7].forEach((t) => {
      impacto(t, 1);
      bipe(220, t, 0.1, 0.3, "triangle");
    });
    vento(2.15, 0.9, 0.4, 3000, 800);
    impacto(3.35, 0.9);
    metais([196, 233, 294], 3.35, 0.7, 0.12);
  },
  processo() {
    for (let i = 0; i < 9; i++) impacto(0.45 + i * 0.07, 0.25);
    vento(0.7, 0.4, 0.35);
    for (let i = 0; i < 12; i++) estalo(1.1 + i * 0.045, 0.2);
    impacto(2, 1);
    impacto(2.6, 1);
    vento(2.4, 0.8, 0.4, 3000, 800);
    impacto(3.65, 0.9); // gaveta fechando
    bipe(1047, 3.75, 0.5, 0.2, "sine");
  },
  // Sobe todo feliz, despenca e a sirene do circuit breaker.
  bolsa() {
    [523, 587, 659, 784, 880, 1047].forEach((f, i) => bipe(f, 0.4 + i * 0.15, 0.12, 0.18, "triangle"));
    tom({ freq: 1200, ate: 80, dur: 1.05, tipo: "sawtooth", vol: 0.25, atraso: 1.55 });
    impacto(2.6, 1);
    for (let i = 0; i < 6; i++) bipe(i % 2 ? 620 : 880, 2.65 + i * 0.22, 0.2, 0.22);
  },
  // Jingle, pop-ups, contagem, cliques de fechar e o carimbo.
  anuncio() {
    [659, 784, 1047].forEach((f, i) => bipe(f, 0.2 + i * 0.12, 0.15, 0.2, "triangle"));
    for (let i = 0; i < 6; i++) tom({ freq: 600, ate: 1400, dur: 0.08, tipo: "square", vol: 0.12, atraso: 0.7 + i * 0.12, ataque: 0.003 });
    for (let i = 0; i < 6; i++) estalo(2.4 + i * 0.07, 0.6);
    impacto(3.25, 1);
    tom({ freq: 500, ate: 100, dur: 0.7, tipo: "sawtooth", vol: 0.25, atraso: 3.65 });
    impacto(4.4, 0.8);
  },
  // Festa tocando, o disco para, papel rasgando.
  flyer() {
    for (let i = 0; i < 7; i++) {
      impacto(0.3 + i * 0.22, 0.5);
      estalo(0.41 + i * 0.22, 0.2);
    }
    tom({ freq: 600, ate: 60, dur: 0.4, tipo: "sawtooth", vol: 0.25, atraso: 1.6 });
    for (let i = 0; i < 12; i++) ruido({ dur: 0.07, de: 5000, ate: 2000, vol: 0.6, atraso: 1.95 + i * 0.025, ataque: 0.003 });
    impacto(2.7, 0.8);
    impacto(2.95, 0.8);
    tom({ freq: 330, ate: 110, dur: 0.8, tipo: "square", vol: 0.15, atraso: 3.2 });
  },
  // Maquininha pensando, bip de recusado, tesoura e moedas.
  recusado() {
    [0.9, 1.1, 1.3].forEach((t) => bipe(988, t));
    [1.6, 1.82].forEach((t) => bipe(180, t, 0.18, 0.35));
    estalo(2.5, 0.9);
    estalo(2.56, 0.9);
    for (let i = 0; i < 14; i++) bipe(2000 + Math.random() * 1500, 2.8 + i * 0.07, 0.12, 0.1, "triangle");
    impacto(3.3, 1);
  },
  // Musiquinha de carinho, o chinelo voando e o "plaft".
  mae() {
    [[523, 0.4], [659, 0.65], [784, 0.9], [659, 1.15], [880, 1.4], [784, 1.9]].forEach(([f, t]) => bipe(f, t, 0.4, 0.25, "sine"));
    for (let i = 0; i < 6; i++) vento(2.4 + i * 0.09, 0.08, 0.4, 600, 2000);
    impacto(2.95, 0.9);
    estalo(2.95, 1);
    [784, 988, 1175, 1568].forEach((f, i) => bipe(f, 3.2 + i * 0.12, 0.6, 0.2, "sine"));
  },
  // Bips do monitor, linha reta, garranchos e a maca.
  monitor() {
    [0.6, 1.0, 1.4].forEach((t) => bipe(988, t, 0.1, 0.25, "sine"));
    bipe(988, 1.65, 1.4, 0.22, "sine");
    for (let i = 0; i < 8; i++) ruido({ dur: 0.09, de: 3000, ate: 5000, vol: 0.25, atraso: 2.4 + i * 0.08, tipo: "highpass" });
    impacto(3.5, 0.8);
    for (let i = 0; i < 9; i++) bipe(i % 2 ? 1400 : 1200, 3.8 + i * 0.085, 0.05, 0.1);
    vento(3.8, 0.8, 0.5);
  },
});

// ---------- programador ----------
Object.assign(som, {
  // Mira bipando e travando, teclado, flash do espião, acesso negado e o nome sumindo.
  hacker() {
    [0.35, 0.62, 0.85, 1].forEach((t) => bipe(1400, t, 0.06, 0.14));
    bipe(1976, 1.35, 0.35, 0.2, "sine");
    for (let t = 0.5; t < 2.5; t += 0.07) estalo(t + Math.random() * 0.03, 0.18);
    tom({ freq: 300, ate: 2400, dur: 0.3, tipo: "sine", vol: 0.2, atraso: 1.5 });
    [2.65, 2.9].forEach((t) => bipe(160, t, 0.2, 0.35));
    impacto(2.82, 0.9);
    for (let i = 0; i < 8; i++) estalo(3.5 + i * 0.03, 0.3);
    for (let i = 0; i < 12; i++) bipe(1600 - i * 110, 3.65 + i * 0.07, 0.05, 0.18);
    tom({ freq: 900, ate: 50, dur: 0.5, tipo: "sawtooth", vol: 0.25, atraso: 4.55 });
  },
});
