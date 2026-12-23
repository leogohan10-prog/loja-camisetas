# loja-camisetas

Loja virtual de camisetas **Alto Padrão**. Site estático (HTML, CSS e JavaScript), sem dependências e sem backend — pode ser publicado grátis no GitHub Pages.

## Como funciona

- `index.html`: vitrine com o catálogo de camisetas e carrinho de compras em pop-up (botão no topo)
- `checkout.html`: resumo do pedido, dados do cliente e envio do pedido pelo WhatsApp
- As fotos dos produtos têm fundo removido (WebP com transparência) e podem ser **clicadas para visualizar ampliada**, com navegação entre os angulos
- O carrinho fica salvo no navegador do cliente (localStorage)
- Nenhum dado de cartão é coletado ou armazenado: o pagamento é combinado na confirmação do pedido

## Como editar os produtos

Abra `assets/js/produtos.js` e altere a lista `PRODUTOS`:

- `nome`, `descricao`, `preco` (em reais), `tamanhos` e `ativo`
- `fotos`: lista de imagens do card. A primeira é a foto de capa; as demais aparecem nas miniaturas para o cliente trocar de ângulo
- Para adicionar fotos, salve em `assets/img/produtos/` e inclua na lista `fotos` com `src` (caminho) e `visao` (nome do ângulo)
- Para ativar ou desativar um produto, mude `ativo` para `true` ou `false`

## Como receber os pedidos no seu WhatsApp

1. No mesmo arquivo, preencha `CONFIG_LOJA.whatsapp` com seu número no formato DDI+DDD+número, só dígitos. Exemplo: `5511999999999`
2. Quando o cliente enviar o pedido, o WhatsApp abre automaticamente com a mensagem pronta
3. Se deixar vazio, o site exibe a mensagem na tela para o cliente copiar e enviar até você

## Como publicar grátis (GitHub Pages)

1. Faça merge deste código para a branch `main`
2. No GitHub, abra **Settings > Pages**
3. Em **Build and deployment**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`
4. Salve. O site ficará no ar em alguns minutos em `https://<usuario>.github.io/loja-camisetas/`

## Segurança

- Site 100% estático: não há banco de dados nem backend exposto
- Carrinho fica apenas no navegador do cliente
- Nenhum dado de pagamento é trafegado ou armazenado
- Para receber pagamento online no futuro, o próximo passo é integrar o Mercado Pago (sem mensalidade), usando a página de pagamento hospedada pelo próprio Mercado Pago — nunca colocar chaves secretas no código do site
