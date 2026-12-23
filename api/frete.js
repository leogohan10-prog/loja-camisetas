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
  const cepOrigem = process.env.CEP_ORIGEM;

  if (!token || !cepOrigem) {
    res.status(500).json({ erro: "Serviço de frete não configurado." });
    return;
  }

  const cepDestino = String((req.body && req.body.cepDestino) || "").replace(/\D/g, "");

  if (!/^\d{8}$/.test(cepDestino)) {
    res.status(400).json({ erro: "CEP de destino inválido." });
    return;
  }

  if (!/^\d{8}$/.test(String(cepOrigem).replace(/\D/g, ""))) {
    res.status(500).json({ erro: "CEP_ORIGEM inválido configurado no backend." });
    return;
  }

  const formatarCep = function (cep) {
    return String(cep).replace(/\D/g, "").replace(/(\d{5})(\d{3})/, "$1-$2");
  };

  const volume = [{
    weight: Number(process.env.PESO_PACOTE || 0.5),
    length: Number(process.env.COMPRIMENTO_PACOTE || 30),
    height: Number(process.env.ALTURA_PACOTE || 5),
    width: Number(process.env.LARGURA_PACOTE || 20)
  }];

  try {
    const resposta = await fetch("https://melhorenvio.com.br/api/v2/me/shipment/calculate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": "Bearer " + token
      },
      body: JSON.stringify({
        from: { postal_code: formatarCep(cepOrigem) },
        to: { postal_code: formatarCep(cepDestino) },
        volume: volume
      })
    });

    if (!resposta.ok) {
      res.status(502).json({ erro: "Não foi possível calcular o frete no momento." });
      return;
    }

    const dados = await resposta.json();
    const opcoes = [];

    dados.forEach(function (empresa) {
      (empresa.services || []).forEach(function (servico) {
        opcoes.push({
          empresa: empresa.name,
          servico: servico.name,
          prazo: servico.delivery_time,
          preco: parseFloat(servico.shipping_price)
        });
      });
    });

    opcoes.sort(function (a, b) {
      return a.preco - b.preco;
    });

    if (opcoes.length === 0) {
      res.status(200).json({ opcoes: opcoes, debug: { status: resposta.status, dados: dados } });
      return;
    }

    res.status(200).json({ opcoes: opcoes });
  } catch (e) {
    res.status(500).json({ erro: "Não foi possível calcular o frete." });
  }
}
