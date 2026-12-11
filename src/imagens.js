// Imagens de public/images/. Cada uma só é aplicada se o arquivo existir;
// enquanto faltar, vale o visual desenhado em CSS.
import { asset, existe } from "./util.js";

const IMAGENS = {
  "bg-abertura": "/images/bg-abertura.png",
  "bg-portas": "/images/bg-portas.png",
  "textura-pista": "/images/textura-pista.png",
  "porta-1": "/images/porta-1.png",
  "porta-2": "/images/porta-2.png",
};

export function carregarImagens() {
  const raiz = document.documentElement;
  for (const [nome, arquivo] of Object.entries(IMAGENS)) {
    const caminho = asset(arquivo);
    const img = new Image();
    img.onload = () => {
      raiz.style.setProperty(`--img-${nome}`, `url("${caminho}")`);
      raiz.style.setProperty(`--proporcao-${nome}`, `${img.naturalWidth} / ${img.naturalHeight}`);
      raiz.classList.add(`tem-${nome}`);
    };
    existe(caminho, "image").then((ok) => ok && (img.src = caminho));
  }
}
