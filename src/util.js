export const esc = (texto = "") =>
  String(texto).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function html(marcacao) {
  const t = document.createElement("template");
  t.innerHTML = marcacao.trim();
  return t.content.firstElementChild;
}

// Prefixa um caminho de public/ ("/fotos/x.jpg") com a base do site
// (no GitHub Pages ele fica em um subcaminho).
export const asset = (caminho) =>
  caminho?.startsWith("/") ? import.meta.env.BASE_URL + caminho.slice(1) : caminho;

// Confere se um arquivo de public/ existe, sem sujar o console com 404:
// o Vite responde com a própria página (text/html) quando o arquivo falta.
export async function existe(caminho, tipo) {
  if (!caminho) return false;
  try {
    const r = await fetch(caminho, { method: "HEAD", cache: "no-store" });
    return r.ok && (r.headers.get("content-type") || "").startsWith(tipo + "/");
  } catch {
    return false;
  }
}

// Insere a foto dentro de `alvo` somente se o arquivo existir.
export async function fotoOpcional(alvo, arquivo) {
  const caminho = asset(arquivo);
  if (!(await existe(caminho, "image"))) return;
  const img = new Image();
  img.src = caminho;
  img.alt = "";
  alvo.append(img);
  alvo.hidden = false;
}
