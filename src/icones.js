// Ícones em SVG desenhados à mão (traço), usados no lugar de caracteres decorativos.
const svg = (miolo) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${miolo}</svg>`;

export const icones = {
  voltar: svg('<path d="M15 5l-7 7 7 7"/>'),
  avancar: svg('<path d="M9 5l7 7-7 7"/>'),
  som: svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a9 9 0 010 12"/>'),
  mudo: svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),
  tela: svg('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'),

  // para pistas do tipo "icone"
  camera: svg('<path d="M3 9a2 2 0 012-2h2.5L9 4.5h6L16.5 7H19a2 2 0 012 2v8.5a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><circle cx="12" cy="13" r="3.8"/><circle cx="12" cy="13" r="1"/><path d="M17.5 10h.01"/>'),
  "lua-na-praia": svg('<circle cx="12" cy="8.5" r="5.5"/><circle cx="10" cy="7" r="1.2"/><circle cx="13.8" cy="10" r=".8"/><path d="M2.5 17c1.6-1.5 3.2-1.5 4.8 0s3.1 1.5 4.7 0 3.2-1.5 4.7 0 3.2 1.5 4.8 0M5 21c1.2-1 2.4-1 3.500 0s2.300 1 3.500 0 2.400-1 3.500 0 2.300 1 3.500 0"/>'),
  "caixa-de-som": svg('<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><circle cx="12" cy="14.5" r="4"/><circle cx="12" cy="14.5" r="1"/><circle cx="12" cy="6.5" r="1.5"/>'),
  relogio: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M5 3.5L2.5 6M19 3.5L21.5 6"/>'),
  coroa: svg('<path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5z"/><path d="M5 21h14"/>'),
  chama: svg('<path d="M12 22a7 7 0 007-7c0-5-5-7-5-13-4 3-5 6-4 9-1.5 0-2.5-1-3-2.5C5.5 11 5 13 5 15a7 7 0 007 7z"/>'),
  estrela: svg('<path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2-5.600-3.200L6.400 20l1.3-6.200L3 9.500l6.300-.7z"/>'),
  controle: svg('<rect x="2" y="7" width="20" height="11" rx="5.5"/><path d="M7 10.5v4M5 12.500h4M15.5 11.500h.01M18 14h.01"/>'),
};
