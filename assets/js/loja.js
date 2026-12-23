function renderizarProdutos() {
  const grade = document.getElementById("grade-produtos");
  if (!grade) {
    return;
  }
  grade.innerHTML = "";
  PRODUTOS.filter(function (produto) {
    return produto.ativo;
  }).forEach(function (produto) {
    const card = document.createElement("article");
    card.className = "card-produto";

    let indiceFoto = 0;

    const foto = document.createElement("div");
    foto.className = "produto-foto";

    const imagem = document.createElement("img");
    imagem.src = produto.fotos[0].src;
    imagem.alt = produto.nome + " - " + produto.fotos[0].visao;
    imagem.className = "produto-imagem";
    imagem.addEventListener("click", function () {
      abrirAmpliada(produto, indiceFoto);
    });

    const brilho = document.createElement("span");
    brilho.className = "produto-brilho";

    foto.appendChild(imagem);
    foto.appendChild(brilho);

    const miniaturas = document.createElement("div");
    miniaturas.className = "produto-miniaturas";

    produto.fotos.forEach(function (fotoProduto, indice) {
      const botaoMiniatura = document.createElement("button");
      botaoMiniatura.type = "button";
      botaoMiniatura.className = "produto-miniatura" + (indice === 0 ? " ativa" : "");
      botaoMiniatura.setAttribute("aria-label", "Ver foto " + fotoProduto.visao);

      const miniatura = document.createElement("img");
      miniatura.src = fotoProduto.src;
      miniatura.alt = "";
      botaoMiniatura.appendChild(miniatura);

      botaoMiniatura.addEventListener("click", function () {
        indiceFoto = indice;
        imagem.src = fotoProduto.src;
        imagem.alt = produto.nome + " - " + fotoProduto.visao;
        miniaturas.querySelectorAll(".produto-miniatura").forEach(function (botao) {
          botao.classList.remove("ativa");
        });
        botaoMiniatura.classList.add("ativa");
      });

      miniaturas.appendChild(botaoMiniatura);
    });

    const info = document.createElement("div");
    info.className = "produto-info";

    const titulo = document.createElement("h3");
    titulo.textContent = produto.nome;

    const descricao = document.createElement("p");
    descricao.className = "produto-descricao";
    descricao.textContent = produto.descricao;

    const preco = document.createElement("p");
    preco.className = "produto-preco";
    preco.textContent = formatarPreco(produto.preco);

    const acoes = document.createElement("div");
    acoes.className = "produto-acoes";

    const select = document.createElement("select");
    select.className = "produto-tamanho";
    select.setAttribute("aria-label", "Tamanho da " + produto.nome);
    produto.tamanhos.forEach(function (tamanho) {
      const opcao = document.createElement("option");
      opcao.value = tamanho;
      opcao.textContent = "Tam. " + tamanho;
      select.appendChild(opcao);
    });

    const botao = document.createElement("button");
    botao.className = "botao botao-primario";
    botao.textContent = "Adicionar";
    botao.addEventListener("click", function () {
      adicionarAoCarrinho(produto.id, select.value, 1);
      renderizarCarrinho();
      abrirCarrinho();
    });

    acoes.appendChild(select);
    acoes.appendChild(botao);
    info.appendChild(titulo);
    info.appendChild(descricao);
    info.appendChild(preco);
    info.appendChild(acoes);
    card.appendChild(foto);
    card.appendChild(miniaturas);
    card.appendChild(info);
    grade.appendChild(card);
  });
}

function renderizarCarrinho() {
  const container = document.getElementById("carrinho-itens");
  if (!container) {
    return;
  }
  const itens = obterDetalheCarrinho();
  const vazio = document.getElementById("carrinho-vazio");
  const rodape = document.getElementById("carrinho-rodape");
  container.innerHTML = "";

  if (itens.length === 0) {
    vazio.hidden = false;
    rodape.hidden = true;
    return;
  }

  vazio.hidden = true;
  rodape.hidden = false;

  itens.forEach(function (item) {
    const linha = document.createElement("div");
    linha.className = "carrinho-item";

    const imagem = document.createElement("img");
    imagem.src = item.imagem;
    imagem.alt = item.nome;
    imagem.className = "carrinho-item-imagem";

    const dados = document.createElement("div");
    dados.className = "carrinho-item-dados";

    const nome = document.createElement("strong");
    nome.textContent = item.nome;

    const detalhes = document.createElement("span");
    detalhes.textContent = "Tam. " + item.tamanho + " | " + formatarPreco(item.preco) + " cada";

    dados.appendChild(nome);
    dados.appendChild(detalhes);

    const controles = document.createElement("div");
    controles.className = "carrinho-item-controles";

    const botaoMenos = document.createElement("button");
    botaoMenos.textContent = "−";
    botaoMenos.setAttribute("aria-label", "Diminuir quantidade");
    botaoMenos.addEventListener("click", function () {
      alterarQuantidade(item.produtoId, item.tamanho, item.quantidade - 1);
      renderizarCarrinho();
    });

    const quantidade = document.createElement("span");
    quantidade.textContent = item.quantidade;

    const botaoMais = document.createElement("button");
    botaoMais.textContent = "+";
    botaoMais.setAttribute("aria-label", "Aumentar quantidade");
    botaoMais.addEventListener("click", function () {
      alterarQuantidade(item.produtoId, item.tamanho, item.quantidade + 1);
      renderizarCarrinho();
    });

    const subtotal = document.createElement("strong");
    subtotal.className = "carrinho-item-subtotal";
    subtotal.textContent = formatarPreco(item.subtotal);

    const botaoRemover = document.createElement("button");
    botaoRemover.className = "botao-remover";
    botaoRemover.textContent = "Remover";
    botaoRemover.addEventListener("click", function () {
      removerDoCarrinho(item.produtoId, item.tamanho);
      renderizarCarrinho();
    });

    controles.appendChild(botaoMenos);
    controles.appendChild(quantidade);
    controles.appendChild(botaoMais);
    controles.appendChild(subtotal);
    controles.appendChild(botaoRemover);

    linha.appendChild(imagem);
    linha.appendChild(dados);
    linha.appendChild(controles);
    container.appendChild(linha);
  });

  document.getElementById("carrinho-total").textContent = formatarPreco(totalCarrinho());
}

function abrirCarrinho() {
  const modal = document.getElementById("modal-carrinho");
  if (!modal) {
    return;
  }
  modal.hidden = false;
  document.body.classList.add("sem-scroll");
}

function fecharCarrinho() {
  const modal = document.getElementById("modal-carrinho");
  if (!modal) {
    return;
  }
  modal.hidden = true;
  document.body.classList.remove("sem-scroll");
}

let ampliadaProduto = null;
let ampliadaIndice = 0;

function abrirAmpliada(produto, indice) {
  ampliadaProduto = produto;
  ampliadaIndice = indice;
  atualizarAmpliada();
  document.getElementById("modal-ampliada").hidden = false;
  document.body.classList.add("sem-scroll");
}

function atualizarAmpliada() {
  const foto = ampliadaProduto.fotos[ampliadaIndice];
  const imagem = document.getElementById("ampliada-imagem");
  imagem.src = foto.src;
  imagem.alt = ampliadaProduto.nome + " - " + foto.visao;
  document.getElementById("ampliada-legenda").textContent =
    ampliadaProduto.nome + " — " + foto.visao +
    " (" + (ampliadaIndice + 1) + " de " + ampliadaProduto.fotos.length + ")";
}

function navegarAmpliada(delta) {
  const total = ampliadaProduto.fotos.length;
  ampliadaIndice = (ampliadaIndice + delta + total) % total;
  atualizarAmpliada();
}

function fecharAmpliada() {
  document.getElementById("modal-ampliada").hidden = true;
  ampliadaProduto = null;
  if (document.getElementById("modal-carrinho").hidden) {
    document.body.classList.remove("sem-scroll");
  }
}

function configurarRedesSociais() {
  if (CONFIG_LOJA.whatsapp) {
    const botao = document.createElement("a");
    botao.className = "botao-whatsapp-flutuante";
    botao.href = "https://wa.me/" + CONFIG_LOJA.whatsapp.replace(/\D/g, "") +
      "?text=" + encodeURIComponent("Olá! Tenho uma dúvida sobre as camisetas.");
    botao.target = "_blank";
    botao.rel = "noopener";
    botao.setAttribute("aria-label", "Falar no WhatsApp");
    botao.textContent = "💬";
    document.body.appendChild(botao);
  }

  const linkInstagram = document.getElementById("link-instagram");
  if (linkInstagram && CONFIG_LOJA.instagram) {
    const usuario = CONFIG_LOJA.instagram.replace(/^@/, "");
    linkInstagram.href = "https://instagram.com/" + usuario;
    linkInstagram.textContent = "Instagram @" + usuario;
    linkInstagram.target = "_blank";
    linkInstagram.rel = "noopener";
    linkInstagram.hidden = false;
  }
}

function renderDepoimentos() {
  const secao = document.getElementById("depoimentos-secao");
  const lista = document.getElementById("depoimentos-lista");
  if (!secao || !lista || !CONFIG_LOJA.depoimentos || CONFIG_LOJA.depoimentos.length === 0) {
    return;
  }
  CONFIG_LOJA.depoimentos.forEach(function (depoimento) {
    const card = document.createElement("div");
    card.className = "depoimento-card";

    const texto = document.createElement("p");
    texto.textContent = "\"" + depoimento.texto + "\"";

    const autor = document.createElement("strong");
    autor.textContent = depoimento.autor;

    card.appendChild(texto);
    card.appendChild(autor);
    lista.appendChild(card);
  });
  secao.hidden = false;
}

document.addEventListener("DOMContentLoaded", function () {
  renderizarProdutos();
  renderizarCarrinho();
  configurarRedesSociais();
  renderDepoimentos();

  const botaoCarrinho = document.getElementById("botao-carrinho");
  if (botaoCarrinho) {
    botaoCarrinho.addEventListener("click", abrirCarrinho);
  }

  const botaoFechar = document.getElementById("fechar-carrinho");
  if (botaoFechar) {
    botaoFechar.addEventListener("click", fecharCarrinho);
  }

  document.querySelectorAll("[data-fechar-carrinho]").forEach(function (elemento) {
    elemento.addEventListener("click", fecharCarrinho);
  });

  const botaoFecharAmpliada = document.getElementById("fechar-ampliada");
  if (botaoFecharAmpliada) {
    botaoFecharAmpliada.addEventListener("click", fecharAmpliada);
  }

  document.querySelectorAll("[data-fechar-ampliada]").forEach(function (elemento) {
    elemento.addEventListener("click", fecharAmpliada);
  });

  const botaoAmpliadaAnterior = document.getElementById("ampliada-anterior");
  if (botaoAmpliadaAnterior) {
    botaoAmpliadaAnterior.addEventListener("click", function () {
      navegarAmpliada(-1);
    });
  }

  const botaoAmpliadaProxima = document.getElementById("ampliada-proxima");
  if (botaoAmpliadaProxima) {
    botaoAmpliadaProxima.addEventListener("click", function () {
      navegarAmpliada(1);
    });
  }

  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") {
      fecharCarrinho();
      if (ampliadaProduto) {
        fecharAmpliada();
      }
    }
    if (ampliadaProduto && evento.key === "ArrowLeft") {
      navegarAmpliada(-1);
    }
    if (ampliadaProduto && evento.key === "ArrowRight") {
      navegarAmpliada(1);
    }
  });
});
