import confetti from "canvas-confetti";

const CORES = ["#ffc53d", "#ff3d68", "#35e0d0", "#fff4e0", "#b583ff"];

export function estouro(x = 0.5, y = 0.6, quantidade = 120) {
  confetti({ particleCount: quantidade, spread: 90, startVelocity: 55, origin: { x, y }, colors: CORES, scalar: 1.2, zIndex: 60, disableForReducedMotion: true });
}

let chuva;
export function chuvaDeConfete(ms = 5000) {
  pararConfete();
  const fim = Date.now() + ms;
  chuva = setInterval(() => {
    if (Date.now() > fim) return clearInterval(chuva);
    estouro(0.02, 0.75, 35);
    estouro(0.98, 0.75, 35);
  }, 380);
}

export function pararConfete() {
  clearInterval(chuva);
  confetti.reset();
}

// Poeira dourada flutuando no facho de luz.
export function poeira(canvas) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = canvas.getContext("2d");
  let w, h;
  const redimensionar = () => {
    w = canvas.width = innerWidth;
    h = canvas.height = innerHeight;
  };
  addEventListener("resize", redimensionar);
  redimensionar();

  const graos = Array.from({ length: 90 }, () => ({
    x: Math.random(), y: Math.random(), r: Math.random() * 2.2 + 0.4,
    v: Math.random() * 0.00035 + 0.00008, fase: Math.random() * Math.PI * 2,
  }));

  (function quadro(t = 0) {
    c.clearRect(0, 0, w, h);
    c.fillStyle = "#ffd98a";
    for (const g of graos) {
      g.y -= g.v;
      if (g.y < -0.02) g.y = 1.02;
      c.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t / 900 + g.fase));
      c.beginPath();
      c.arc(g.x * w + Math.sin(t / 2000 + g.fase) * 18, g.y * h, g.r, 0, Math.PI * 2);
      c.fill();
    }
    requestAnimationFrame(quadro);
  })();
}
