// ============================================================
//  TODO O CONTEÚDO DO SITE FICA AQUI. Edite, salve e pronto.
// ============================================================
//
//  Fotos (opcionais): coloque o arquivo em public/fotos/ e escreva
//  o caminho assim: "/fotos/minha-foto.jpg". Se não existir, o site
//  simplesmente mostra a tela sem a foto.

export default {
  abertura: {
    chamada: "Fala, tropinha!",
    titulo: ["Amigo", "Secreto"],
    assinatura: "Uma superprodução do Hen",
    botao: "Que comecem os jogos",
  },

  aviso: {
    titulo: "Regras da casa",
    itens: [
      "Palpite alto é obrigatório",
      "Quem rir da pista paga o próximo gelo",
      "Se acertar antes da hora, finge que não",
    ],
  },

  // Cada pista aparece em dois tempos: primeiro a pergunta, depois a resposta.
  // tipo: "texto" | "cor" | "icone"
  // ícones disponíveis: "camera", "lua-na-praia", "caixa-de-som", "relogio", "coroa", "chama", "estrela", "controle"
  pistas: [
    {
      tipo: "cor",
      pergunta: "Se meu amigo secreto fosse uma cor, seria…",
      resposta: "Laranja",
      cor: "#ff7a1a",
      comentario: "Discrição mandou lembranças.",
      foto: "/fotos/pista-1.jpg",
    },
    {
      tipo: "icone",
      pergunta: "Se fosse um objeto, seria…",
      resposta: "Uma câmera fotográfica",
      icone: "camera",
      comentario: "Faz pose, tropinha, que vem clique.",
      // As 4 fotos do mural: uma é revelada a cada flash, nesta ordem
      // (1 alto à esquerda, 2 baixo à esquerda, 3 alto à direita, 4 baixo à direita).
      // Se um arquivo faltar, a polaroid mostra um desenho no lugar.
      fotos: ["/fotos/camera-1.jpg", "/fotos/camera-2.jpg", "/fotos/camera-3.jpg", "/fotos/camera-4.jpg"],
    },
    {
      tipo: "icone",
      pergunta: "Se fosse um lugar, seria…",
      resposta: "Praia Brava, em Itajaí",
      icone: "lua-na-praia",
      comentario: "Detalhe: com lua cheia. O Armandinho já está afinando o violão pro reggae na areia.",
      foto: "/fotos/pista-3.jpg",
    },
    {
      tipo: "texto",
      pergunta: "Uma palavra que representa essa pessoa é…",
      resposta: "“É o meu sonho!”",
      comentario: "Pedimos uma palavra, vieram quatro. Sonho grande não cabe em uma só.",
      foto: "/fotos/pista-4.jpg",
    },
  ],

  // A "notícia bombástica" falsa (aparece depois dos suspeitos). Para pular: manchete: null
  // Três tempos: vinheta, a notícia e o carimbo com o esclarecimento.
  manchete: {
    chamada: "Plantão da Tropa",
    faixa: "URGENTE",
    titulo: "URGENTE: fontes confirmam nova marca de roupas no grupo",
    texto: [
      "Alguém desta sala está abrindo a própria grife e achou que ninguém ia descobrir.",
      "Especialistas em moda de churrasco já falam no lançamento mais aguardado do ano.",
    ],
    esclarecimento: "A redação esclarece:",
    carimbo: "NÃO é a Munavi",
    // Chamadas falsas que ficam pipocando em volta da notícia.
    chamadas: [
      "Não é a Munavi",
      "Munavi não quis comentar (nem é com ela)",
      "Grupo do zap em chamas",
      "Já tem gente pedindo desconto",
      "Repetindo: NÃO é a Munavi",
      "Exclusivo: provador será o banheiro",
      "Influencer já quer permuta",
      "Estoque esgotado antes de existir",
      "Mãe do estilista garante que vai comprar",
    ],
    rodape: "URGENTE  /  nova marca de roupas na tropa  /  NÃO é a Munavi  /  especialistas pedem calma  /  ninguém tem calma  /  desfile marcado para depois do terceiro gelo  /",
    foto: "/fotos/manchete.jpg",
  },

  // Todos que entram na grade de suspeitos. Para pular a tela: suspeitos: []
  suspeitos: ["Hen", "Pedro", "Lari", "Bia", "Bruna", "Natica", "Barbara", "Marcão", "Xvideos", "Renata", "Abbud", "Guilherme", "Luigi"],
  // Quem sobra no final da eliminação (escreva igual à lista acima).
  finalistas: ["Bia", "Barbara"],
  // Enfeite no cartão grande de uma finalista. Disponíveis: "designer", "moda"
  detalhesFinalistas: { Barbara: "designer", Bia: "moda" },

  // A ordem desta lista é a ordem das eliminações. Edite as frases à vontade.
  // efeito (temáticos): "pizza" | "tocaDiscos" | "martelo" | "processo" | "bolsa" | "anuncio"
  //                     | "flyer" | "recusado" | "mae" | "monitor" | "hacker"
  // efeito (gerais):    "carimbo" | "rachar" | "queimar" | "puxar" | "glitch" | "desintegrar"
  //                     | "foguete" | "buraco" | "esmagar" | "alcapao"
  // profissao (opcional): texto curto que aparece como crachá no alto dos efeitos temáticos.
  eliminacoes: [
    { nome: "Hen", efeito: "hacker", profissao: "Programador", frase: "Referência circular: o Hen não pode tirar o Hen. Apresentador deletado com rm -rf." },
    { nome: "Xvideos", efeito: "recusado", profissao: "Sustentado pelos pais", frase: "Transação recusada. Os pais cortaram a mesada e o palpite." },
    { nome: "Marcão", efeito: "anuncio", profissao: "Publicitário", frase: "Campanha cancelada. Ninguém esperou os 5 segundos." },
    { nome: "Pedro", efeito: "pizza", profissao: "Pizzaiolo", frase: "Fatiado e assado. Meia calabresa, meia eliminado." },
    { nome: "Abbud", efeito: "tocaDiscos", profissao: "DJ", frase: "Soltou o drop e caiu junto." },
    { nome: "Luigi", efeito: "bolsa", profissao: "Investimentos", frase: "Comprou na alta, saiu na baixa. Circuit breaker!" },
    { nome: "Guilherme", efeito: "monitor", profissao: "Médico", frase: "Plantão encerrado. Nem a receita explica essa." },
    { nome: "Natica", efeito: "flyer", profissao: "Publicitária de DJs", frase: "Evento cancelado. Nem com nome na lista entrou." },
    { nome: "Renata", efeito: "mae", profissao: "Mãe da tropa", frase: "Tchau, mãe. Pode deixar que a gente leva o casaco." },
    { nome: "Lari", efeito: "processo", profissao: "Advogada", frase: "Recurso indeferido. Processo arquivado com sucesso." },
    { nome: "Bruna", efeito: "martelo", profissao: "Advogada", frase: "Condenada a só assistir. Sem direito a recurso." },
  ],

  // Textos fixos da tela de suspeitos.
  drama: {
    titulo: "Os suspeitos",
    contador: "Ainda sob investigação",
    penultimaPausa: "Agora ficou sério...",
    ultimaPausa: "Só mais um vai cair. Prendam a respiração.",
    finalTitulo: "Sobraram duas",
    entre: "ou",
    finalTexto: "A verdade está atrás de uma porta.",
    pular: "Pular drama (P)",
    espera: "Palpites? Espaço para o próximo",
    verFinalistas: "Espaço para ver quem sobrou",
  },

  portas: {
    titulo: "Escolham uma porta",
    subtitulo: "A decisão é da galera. Sem volta… mentira, tem volta.",
    // Contagem regressiva antes de liberar a escolha (espaço ou clique pula).
    contagem: 5,
    valendo: "Escolham!",
    lista: [
      { rotulo: "Porta 1", video: "/videos/porta-1.mp4" },
      { rotulo: "Porta 2", video: "/videos/porta-2.mp4" },
    ],
  },

  final: {
    chamada: "Minha amiga secreta é…",
    nome: "Bia",
    mensagem: "Vem buscar seu presente (e finge que gostou)!",
    foto: "/fotos/presenteado.jpg",
  },

  // Bagunça de fundo (faíscas, confete, nomes voando, holofotes) e tremor nas batidas.
  // 0 desliga, 1 é o normal, 2 é o dobro.
  caos: { intensidade: 1, tremor: 1 },
};
