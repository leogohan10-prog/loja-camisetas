(function () {
  const canvas = document.getElementById("hero-ondas");
  if (!canvas) {
    return;
  }
  const ctx = canvas.getContext("2d");
  const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let largura = 0;
  let altura = 0;

  function redimensionar() {
    const hero = canvas.parentElement;
    const dpr = window.devicePixelRatio || 1;
    largura = hero.clientWidth;
    altura = hero.clientHeight;
    canvas.width = largura * dpr;
    canvas.height = altura * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function desenhar(tempo) {
    ctx.clearRect(0, 0, largura, altura);
    const totalLinhas = 16;
    for (let i = 0; i < totalLinhas; i++) {
      const baseY = (altura / (totalLinhas + 1)) * (i + 1);
      const amplitude = 18 + (i % 4) * 8;
      const fase = i * 0.55;
      const alfa = 0.22 + (i % 3) * 0.14;
      ctx.beginPath();
      for (let x = 0; x <= largura; x += 4) {
        const y = baseY
          + Math.sin(x * 0.006 + tempo * 0.0006 + fase) * amplitude
          + Math.sin(x * 0.013 - tempo * 0.0004 + fase * 1.7) * amplitude * 0.35;
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      const gradiente = ctx.createLinearGradient(0, 0, largura, 0);
      gradiente.addColorStop(0, "rgba(212, 175, 55, " + alfa * 0.35 + ")");
      gradiente.addColorStop(0.5, "rgba(255, 215, 80, " + alfa + ")");
      gradiente.addColorStop(1, "rgba(212, 175, 55, " + alfa * 0.35 + ")");
      ctx.strokeStyle = gradiente;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  function loop(tempo) {
    desenhar(tempo);
    window.requestAnimationFrame(loop);
  }

  redimensionar();
  window.addEventListener("resize", redimensionar);
  if (movimentoReduzido) {
    desenhar(0);
  } else {
    window.requestAnimationFrame(loop);
  }
})();
