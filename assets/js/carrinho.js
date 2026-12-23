const CHAVE_CARRINHO = "alto_padrao_carrinho";

function obterCarrinho() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_CARRINHO));
    return Array.isArray(dados) ? dados : [];
  } catch (e) {
    return [];
  }
}

function salvarCarrinho(itens) {
  localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(itens));
  atualizarContadorCarrinho();
}

function adicionarAoCarrinho(produtoId, tamanho, quantidade) {
  const itens = obterCarrinho();
  const existente = itens.find(function (item) {
    return item.produtoId === produtoId && item.tamanho === tamanho;
  });
  if (existente) {
    existente.quantidade += quantidade;
  } else {
    itens.push({ produtoId: produtoId, tamanho: tamanho, quantidade: quantidade });
  }
  salvarCarrinho(itens);
}

function alterarQuantidade(produtoId, tamanho, quantidade) {
  let itens = obterCarrinho();
  itens = itens
    .map(function (item) {
      if (item.produtoId === produtoId && item.tamanho === tamanho) {
        return { produtoId: produtoId, tamanho: tamanho, quantidade: quantidade };
      }
      return item;
    })
    .filter(function (item) {
      return item.quantidade > 0;
    });
  salvarCarrinho(itens);
}

function removerDoCarrinho(produtoId, tamanho) {
  const itens = obterCarrinho().filter(function (item) {
    return !(item.produtoId === produtoId && item.tamanho === tamanho);
  });
  salvarCarrinho(itens);
}

function limparCarrinho() {
  salvarCarrinho([]);
}

function obterDetalheCarrinho() {
  return obterCarrinho()
    .map(function (item) {
      const produto = PRODUTOS.find(function (p) {
        return p.id === item.produtoId;
      });
      if (!produto) {
        return null;
      }
      return {
        produtoId: produto.id,
        nome: produto.nome,
        imagem: produto.fotos[0].src,
        preco: produto.preco,
        tamanho: item.tamanho,
        quantidade: item.quantidade,
        subtotal: produto.preco * item.quantidade
      };
    })
    .filter(Boolean);
}

function totalCarrinho() {
  return obterDetalheCarrinho().reduce(function (total, item) {
    return total + item.subtotal;
  }, 0);
}

function quantidadeCarrinho() {
  return obterCarrinho().reduce(function (total, item) {
    return total + item.quantidade;
  }, 0);
}

function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function atualizarContadorCarrinho() {
  const contador = document.getElementById("carrinho-contador");
  if (contador) {
    contador.textContent = quantidadeCarrinho();
  }
}

document.addEventListener("DOMContentLoaded", atualizarContadorCarrinho);
