let freteSelecionado = null;
let cupomAplicado = null;

function calcularDesconto() {
  if (!cupomAplicado) {
    return 0;
  }
  const subtotal = totalCarrinho();
  if (cupomAplicado.percentual) {
    return Math.round(subtotal * cupomAplicado.percentual) / 100;
  }
  if (cupomAplicado.valor) {
    return Math.min(cupomAplicado.valor, subtotal);
  }
  return 0;
}

function aplicarCupom() {
  const campo = document.getElementById("cupom-codigo");
  const status = document.getElementById("cupom-status");
  const codigo = campo.value.trim().toUpperCase();
  const cupons = CONFIG_LOJA.cupons || {};

  if (!codigo) {
    status.textContent = "Digite um cupom.";
    return;
  }

  if (!cupons[codigo]) {
    cupomAplicado = null;
    status.textContent = "Cupom inválido.";
    atualizarTotalCheckout();
    return;
  }

  cupomAplicado = {
    codigo: codigo,
    percentual: cupons[codigo].percentual,
    valor: cupons[codigo].valor
  };
  status.textContent = "Cupom " + codigo + " aplicado!";
  atualizarTotalCheckout();
}

function atualizarTotalCheckout() {
  const totalElement = document.getElementById("resumo-total");
  if (!totalElement) {
    return;
  }
  const desconto = calcularDesconto();
  const total = Math.max(0, totalCarrinho() - desconto) + (freteSelecionado ? freteSelecionado.preco : 0);
  totalElement.textContent = formatarPreco(total);
  const linhaDesconto = document.getElementById("resumo-desconto");
  if (desconto > 0) {
    linhaDesconto.hidden = false;
    document.getElementById("resumo-desconto-valor").textContent = "- " + formatarPreco(desconto);
  } else {
    linhaDesconto.hidden = true;
  }
  const linhaFrete = document.getElementById("resumo-frete");
  if (freteSelecionado) {
    linhaFrete.hidden = false;
    document.getElementById("resumo-frete-valor").textContent = formatarPreco(freteSelecionado.preco);
  } else {
    linhaFrete.hidden = true;
  }
}

function renderizarResumoCheckout() {
  const container = document.getElementById("resumo-itens");
  if (!container) {
    return;
  }
  const itens = obterDetalheCarrinho();
  container.innerHTML = "";

  if (itens.length === 0) {
    document.getElementById("checkout-vazio").hidden = false;
    document.getElementById("checkout-conteudo").hidden = true;
    return;
  }

  itens.forEach(function (item) {
    const linha = document.createElement("div");
    linha.className = "resumo-linha";

    const nome = document.createElement("span");
    nome.textContent = item.nome + " (Tam. " + item.tamanho + ") x" + item.quantidade;

    const subtotal = document.createElement("strong");
    subtotal.textContent = formatarPreco(item.subtotal);

    linha.appendChild(nome);
    linha.appendChild(subtotal);
    container.appendChild(linha);
  });

  atualizarTotalCheckout();
}

function montarMensagemPedido(dados) {
  const itens = obterDetalheCarrinho();
  const linhas = itens.map(function (item, indice) {
    return (
      indice + 1 + ". " + item.nome +
      " | Tam. " + item.tamanho +
      " | Qtd: " + item.quantidade +
      " | Subtotal: " + formatarPreco(item.subtotal)
    );
  });

  const entrega = dados.metodoEntrega === "retirada"
    ? "Retirada na loja"
    : "Entrega em " + dados.endereco + ", " + dados.numero +
      " - " + dados.cidade + " - CEP " + dados.cep;

  const desconto = calcularDesconto();
  const total = Math.max(0, totalCarrinho() - desconto) + (freteSelecionado ? freteSelecionado.preco : 0);
  const linhasDesconto = desconto > 0
    ? ["", "*Cupom " + cupomAplicado.codigo + ":* -" + formatarPreco(desconto)]
    : [];
  const linhasFrete = freteSelecionado
    ? [
        "",
        "*Frete:* " + freteSelecionado.empresa + " " + freteSelecionado.servico +
          " (" + freteSelecionado.prazo + " dias) — " + formatarPreco(freteSelecionado.preco)
      ]
    : [];

  return [
    "Novo pedido - " + CONFIG_LOJA.nome,
    "",
    "*Itens:*",
    linhas.join("\n"),
    ...linhasFrete,
    ...linhasDesconto,
    "",
    "*Total: " + formatarPreco(total) + "*",
    "",
    "*Cliente:* " + dados.nome,
    "*WhatsApp:* " + dados.whatsapp,
    "*Entrega:* " + entrega,
    "*Pagamento:* " + CONFIG_LOJA.mensagemPagamento
  ].join("\n");
}

function calcularFrete() {
  const status = document.getElementById("frete-status");
  const container = document.getElementById("frete-opcoes");
  const cep = document.getElementById("endereco-cep").value.replace(/\D/g, "");
  container.innerHTML = "";
  freteSelecionado = null;
  atualizarTotalCheckout();

  if (!CONFIG_LOJA.urlBackend) {
    status.textContent = "Cálculo de frete ainda não configurado pela loja.";
    return;
  }

  if (cep.length !== 8) {
    status.textContent = "Digite um CEP válido com 8 números.";
    return;
  }

  status.textContent = "Calculando...";

  fetch(CONFIG_LOJA.urlBackend + "/api/frete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      cepDestino: cep,
      itens: obterCarrinho().map(function (item) {
        return { id: item.produtoId, quantidade: item.quantidade };
      })
    })
  })
    .then(function (resposta) {
      return resposta.json();
    })
    .then(function (dados) {
      if (dados.erro) {
        status.textContent = dados.erro;
        return;
      }
      if (dados.mensagem) {
        status.textContent = dados.mensagem;
        return;
      }
      if (!dados.opcoes || dados.opcoes.length === 0) {
        status.textContent = "Nenhuma opção de frete encontrada para este CEP.";
        return;
      }
      status.textContent = "Escolha a opção de entrega:";
      dados.opcoes.forEach(function (opcao) {
        const label = document.createElement("label");
        label.className = "frete-opcao";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "frete";

        const texto = document.createElement("span");
        texto.textContent = opcao.empresa + " " + opcao.servico +
          " — " + opcao.prazo + " dias — " + formatarPreco(opcao.preco);

        label.appendChild(radio);
        label.appendChild(texto);

        radio.addEventListener("change", function () {
          freteSelecionado = opcao;
          container.querySelectorAll(".frete-opcao").forEach(function (elemento) {
            elemento.classList.remove("selecionada");
          });
          label.classList.add("selecionada");
          atualizarTotalCheckout();
        });

        container.appendChild(label);
      });
    })
    .catch(function () {
      status.textContent = "Não foi possível calcular o frete. Tente novamente.";
    });
}

document.addEventListener("DOMContentLoaded", function () {
  renderizarResumoCheckout();

  const form = document.getElementById("form-checkout");
  if (!form) {
    return;
  }

  const campoEndereco = document.getElementById("campos-endereco");
  const camposEndereco = [
    document.getElementById("endereco-rua"),
    document.getElementById("endereco-numero"),
    document.getElementById("endereco-cidade"),
    document.getElementById("endereco-cep")
  ];

  function atualizarObrigatoriedadeEndereco() {
    const entrega = form.querySelector('input[name="metodoEntrega"]:checked').value === "entrega";
    campoEndereco.hidden = !entrega;
    camposEndereco.forEach(function (campo) {
      campo.required = entrega;
    });
    const secaoFrete = document.getElementById("frete-secao");
    if (secaoFrete) {
      secaoFrete.hidden = !entrega;
      if (!entrega) {
        freteSelecionado = null;
        document.getElementById("frete-opcoes").innerHTML = "";
        atualizarTotalCheckout();
      }
    }
  }

  form.querySelectorAll('input[name="metodoEntrega"]').forEach(function (radio) {
    radio.addEventListener("change", atualizarObrigatoriedadeEndereco);
  });
  atualizarObrigatoriedadeEndereco();

  const botaoCalcularFrete = document.getElementById("calcular-frete");
  if (botaoCalcularFrete) {
    botaoCalcularFrete.addEventListener("click", calcularFrete);
  }

  const botaoAplicarCupom = document.getElementById("aplicar-cupom");
  if (botaoAplicarCupom) {
    botaoAplicarCupom.addEventListener("click", aplicarCupom);
  }

  const campoCep = document.getElementById("endereco-cep");
  if (campoCep) {
    campoCep.addEventListener("input", function () {
      freteSelecionado = null;
      document.getElementById("frete-opcoes").innerHTML = "";
      atualizarTotalCheckout();
    });
  }

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const dados = {
      nome: document.getElementById("cliente-nome").value.trim(),
      whatsapp: document.getElementById("cliente-whatsapp").value.trim(),
      metodoEntrega: form.querySelector('input[name="metodoEntrega"]:checked').value,
      endereco: document.getElementById("endereco-rua").value.trim(),
      numero: document.getElementById("endereco-numero").value.trim(),
      cidade: document.getElementById("endereco-cidade").value.trim(),
      cep: document.getElementById("endereco-cep").value.trim()
    };

    const mensagem = montarMensagemPedido(dados);
    const areaResumo = document.getElementById("pedido-mensagem");
    areaResumo.value = mensagem;
    document.getElementById("pedido-resultado").hidden = false;

    if (CONFIG_LOJA.whatsapp) {
      const numero = CONFIG_LOJA.whatsapp.replace(/\D/g, "");
      const url = "https://wa.me/" + numero + "?text=" + encodeURIComponent(mensagem);
      window.open(url, "_blank");
      limparCarrinho();
      freteSelecionado = null;
      cupomAplicado = null;
      renderizarResumoCheckout();
      form.reset();
      document.getElementById("pedido-resultado").hidden = true;
    }
  });

  document.getElementById("copiar-pedido").addEventListener("click", function () {
    const area = document.getElementById("pedido-mensagem");
    const botao = this;
    function confirmarCopia() {
      botao.textContent = "Copiado!";
      setTimeout(function () {
        botao.textContent = "Copiar pedido";
      }, 2000);
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(area.value).then(confirmarCopia);
    } else {
      area.select();
      document.execCommand("copy");
      confirmarCopia();
    }
  });
});
