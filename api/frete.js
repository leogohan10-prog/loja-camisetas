export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ erro: "Método não permitido." });
    return;
  }

  const token = process.env.MELHOR_ENVIO_TOKEN;
  const cepOrigem = String(process.env.CEP_ORIGEM || "").replace(/\D/g, "");

  if (!token || !cepOrigem) {
    res.status(500).json({ erro: "Serviço de frete não configurado." });
    return;
  }

  if (!/^\d{8}$/.test(cepOrigem)) {
    res.status(500).json({ erro: "CEP_ORIGEM inválido configurado no backend." });
    return;
  }

  const cepDestino = String((req.body && req.body.cepDestino) || "").replace(/\D/g, "");

  if (!/^\d{8}$/.test(cepDestino)) {
    res.status(400).json({ erro: "CEP de destino inválido." });
    return;
  }

  const volume = {
    weight: Number(process.env.PESO_PACOTE || 0.5),
    length: Number(process.env.COMPRIMENTO_PACOTE || 30),
    height: Number(process.env.ALTURA_PACOTE || 5),
    width: Number(process.env.LARGURA_PACOTE || 20),
    insurance: Number(process.env.INSURANCE_VALOR || 100)
  };

  const margem = Number(process.env.MARGEM_FRETE || 2);

  try {
    const resposta = await fetch("https://melhorenvio.com.br/api/v2/me/shipment/calculate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": "Bearer " + token,
        "User-Agent": process.env.APP_USER_AGENT || "AltoPadraoLoja (contato@exemplo.com)"
      },
      body: JSON.stringify({
        from: { postal_code: cepOrigem },
        to: { postal_code: cepDestino },
        volumes: [volume],
        options: { receipt: false, own_hand: false }
      })
    });

    if (!resposta.ok) {
      res.status(502).json({ erro: "Não foi possível calcular o frete no momento." });
      return;
    }

    const dados = await resposta.json();
    const opcoes = [];
    const erros = [];

    dados.forEach(function (item) {
      if (item.error) {
        erros.push(item.error);
        return;
      }
      const precoBase = parseFloat(item.custom_price || item.shipping_price);
      if (isNaN(precoBase)) {
        return;
      }
      const preco = Math.round((precoBase + margem) * 100) / 100;
      opcoes.push({
        empresa: item.company ? item.company.name : "",
        servico: item.name,
        prazo: item.custom_delivery_time || item.delivery_time,
        preco: preco
      });
    });

    opcoes.sort(function (a, b) {
      return a.preco - b.preco;
    });

    if (opcoes.length === 0) {
      res.status(200).json({
        opcoes: opcoes,
        mensagem: erros.length > 0 ? erros[0] : "Nenhum serviço disponível para esta rota."
      });
      return;
    }

    res.status(200).json({ opcoes: opcoes });
  } catch (e) {
    res.status(500).json({ erro: "Não foi possível calcular o frete." });
  }
}
