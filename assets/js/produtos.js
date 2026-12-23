const CONFIG_LOJA = {
  nome: "Alto Padrão",
  whatsapp: "5511940541272",
  instagram: "",
  urlBackend: "https://loja-camisetas-tawny.vercel.app",
  mensagemPagamento: "O pagamento é combinado na confirmação do pedido (Pix, cartão na entrega ou combinar no WhatsApp).",
  cupons: {
    PRIMEIRA10: { percentual: 10 }
  },
  depoimentos: []
};

const PRODUTOS = [
  {
    id: "camiseta-preta",
    nome: "Camiseta Preta Básica",
    descricao: "Modelagem clássica em algodão de qualidade.",
    preco: 49.9,
    tamanhos: ["P", "M", "G", "GG"],
    ativo: true,
    fotos: [
      { src: "assets/img/produtos/preta-capa.webp", visao: "Capa" },
      { src: "assets/img/produtos/preta-frente.webp", visao: "Frente" },
      { src: "assets/img/produtos/preta-costas.webp", visao: "Costas" },
      { src: "assets/img/produtos/preta-gola.webp", visao: "Gola" },
      { src: "assets/img/produtos/preta-ombro.webp", visao: "Ombro" }
    ]
  },
  {
    id: "camiseta-branca",
    nome: "Camiseta Branca Básica",
    descricao: "Modelagem clássica em algodão de qualidade.",
    preco: 49.9,
    tamanhos: ["P", "M", "G", "GG"],
    ativo: true,
    fotos: [
      { src: "assets/img/produtos/branca-capa.webp", visao: "Capa" },
      { src: "assets/img/produtos/branca-frente.webp", visao: "Frente" },
      { src: "assets/img/produtos/branca-costas.webp", visao: "Costas" },
      { src: "assets/img/produtos/branca-gola.webp", visao: "Gola" },
      { src: "assets/img/produtos/branca-ombro.webp", visao: "Ombro" }
    ]
  },
  {
    id: "camiseta-oversized-preta",
    nome: "Camiseta Oversized Preta",
    descricao: "Modelagem oversized, caimento amplo e moderno.",
    preco: 69.9,
    tamanhos: ["P", "M", "G", "GG"],
    ativo: true,
    fotos: [
      { src: "assets/img/produtos/oversized-preta-capa.webp", visao: "Capa" },
      { src: "assets/img/produtos/oversized-preta-frente.webp", visao: "Frente" },
      { src: "assets/img/produtos/oversized-preta-costas.webp", visao: "Costas" },
      { src: "assets/img/produtos/oversized-preta-gola.webp", visao: "Gola" },
      { src: "assets/img/produtos/oversized-preta-ombro.webp", visao: "Ombro" }
    ]
  },
  {
    id: "camiseta-oversized-branca",
    nome: "Camiseta Oversized Branca",
    descricao: "Modelagem oversized, caimento amplo e moderno.",
    preco: 69.9,
    tamanhos: ["P", "M", "G", "GG"],
    ativo: true,
    fotos: [
      { src: "assets/img/produtos/oversized-branca-capa.webp", visao: "Capa" },
      { src: "assets/img/produtos/oversized-branca-frente.webp", visao: "Frente" },
      { src: "assets/img/produtos/oversized-branca-costas.webp", visao: "Costas" },
      { src: "assets/img/produtos/oversized-branca-gola.webp", visao: "Gola" },
      { src: "assets/img/produtos/oversized-branca-ombro.webp", visao: "Ombro" }
    ]
  },
  {
    id: "camiseta-oversized-preta-estonada",
    nome: "Camiseta Oversized Preta Estonada",
    descricao: "Tom de preto levemente clareado, acabamento único.",
    preco: 79.9,
    tamanhos: ["P", "M", "G", "GG"],
    ativo: true,
    fotos: [
      { src: "assets/img/produtos/estonada-frente.webp", visao: "Frente" },
      { src: "assets/img/produtos/estonada-costas.webp", visao: "Costas" },
      { src: "assets/img/produtos/estonada-gola.webp", visao: "Gola" },
      { src: "assets/img/produtos/estonada-ombro.webp", visao: "Ombro" }
    ]
  }
];
