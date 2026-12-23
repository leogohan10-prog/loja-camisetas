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

  document.getElementById("resumo-total").textContent = formatarPreco(totalCarrinho());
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

  return [
    "Novo pedido - " + CONFIG_LOJA.nome,
    "",
    "*Itens:*",
    linhas.join("\n"),
    "",
    "*Total: " + formatarPreco(totalCarrinho()) + "*",
    "",
    "*Cliente:* " + dados.nome,
    "*WhatsApp:* " + dados.whatsapp,
    "*Entrega:* " + entrega,
    "*Pagamento:* " + CONFIG_LOJA.mensagemPagamento
  ].join("\n");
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
  }

  form.querySelectorAll('input[name="metodoEntrega"]').forEach(function (radio) {
    radio.addEventListener("change", atualizarObrigatoriedadeEndereco);
  });
  atualizarObrigatoriedadeEndereco();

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
