(function () {
  const canvas = document.getElementById("hero-ondas");
  if (!canvas) {
    return;
  }
  const ctx = canvas.getContext("2d");
  const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PASSO = 8;
  let largura = 0;
  let altura = 0;
  let cols = 0;
  let linhas = 0;
  let campo = new Float32Array(0);

  function redimensionar() {
    const hero = canvas.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    largura = hero.clientWidth;
    altura = hero.clientHeight;
    canvas.width = largura * dpr;
    canvas.height = altura * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(largura / PASSO) + 1;
    linhas = Math.ceil(altura / PASSO) + 1;
    campo = new Float32Array(cols * linhas);
  }

  function campoNoise(x, y, t) {
    return Math.sin(x * 0.011 + t * 0.5)
      + Math.sin(y * 0.017 - t * 0.4) * 0.8
      + Math.sin((x + y) * 0.009 + t * 0.3) * 0.9
      + Math.sin((x - y) * 0.021 + t * 0.6) * 0.5
      + Math.sin(x * 0.031 + y * 0.027 - t * 0.8) * 0.35
      + Math.sin(x * 0.043 - y * 0.037 + t * 1.1) * 0.22;
  }

  function calcularCampo(t) {
    for (let j = 0; j < linhas; j++) {
      for (let i = 0; i < cols; i++) {
        campo[j * cols + i] = campoNoise(i * PASSO, j * PASSO, t);
      }
    }
  }

  function contour(nivel) {
    ctx.beginPath();
    for (let j = 0; j < linhas - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const v0 = campo[j * cols + i];
        const v1 = campo[j * cols + i + 1];
        const v2 = campo[(j + 1) * cols + i + 1];
        const v3 = campo[(j + 1) * cols + i];
        let idx = 0;
        if (v0 > nivel) idx |= 1;
        if (v1 > nivel) idx |= 2;
        if (v2 > nivel) idx |= 4;
        if (v3 > nivel) idx |= 8;
        if (idx === 0 || idx === 15) {
          continue;
        }
        const x0 = i * PASSO;
        const y0 = j * PASSO;
        const x1 = x0 + PASSO;
        const y1 = y0 + PASSO;
        const topo = function () {
          return [x0 + PASSO * (nivel - v0) / (v1 - v0), y0];
        };
        const direita = function () {
          return [x1, y0 + PASSO * (nivel - v1) / (v2 - v1)];
        };
        const abaixo = function () {
          return [x0 + PASSO * (nivel - v3) / (v2 - v3), y1];
        };
        const esquerda = function () {
          return [x0, y0 + PASSO * (nivel - v0) / (v3 - v0)];
        };
        const segmento = function (a, b) {
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
        };
        switch (idx) {
          case 1:
          case 14:
            segmento(esquerda(), topo());
            break;
          case 2:
          case 13:
            segmento(topo(), direita());
            break;
          case 3:
          case 12:
            segmento(esquerda(), direita());
            break;
          case 4:
          case 11:
            segmento(direita(), abaixo());
            break;
          case 6:
          case 9:
            segmento(topo(), abaixo());
            break;
          case 7:
          case 8:
            segmento(esquerda(), abaixo());
            break;
          case 5:
            segmento(esquerda(), topo());
            segmento(direita(), abaixo());
            break;
          case 10:
            segmento(topo(), direita());
            segmento(esquerda(), abaixo());
            break;
        }
      }
    }
    ctx.stroke();
  }

  function desenhar(tempo) {
    const t = tempo * 0.001;
    calcularCampo(t);
    ctx.clearRect(0, 0, largura, altura);
    const amplitudeTotal = 3.77;
    const totalNiveis = 24;
    for (let n = 0; n < totalNiveis; n++) {
      const nivel = -amplitudeTotal + (2 * amplitudeTotal) * (n + 0.5) / totalNiveis;
      const alfa = 0.16 + 0.24 * (0.5 + 0.5 * Math.sin(n * 1.7));
      ctx.strokeStyle = n % 3 === 0
        ? "rgba(255, 215, 80, " + alfa + ")"
        : "rgba(212, 175, 55, " + alfa + ")";
      ctx.lineWidth = 1;
      contour(nivel);
    }
  }

  let ultimoDesenho = 0;
  function loop(tempo) {
    if (tempo - ultimoDesenho > 33) {
      desenhar(tempo);
      ultimoDesenho = tempo;
    }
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
