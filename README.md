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

## Cálculo automático de frete (Melhor Envio)

O checkout pode calcular o frete automaticamente pelo Melhor Envio, usando um backend seguro em `api/frete.js` (função serverless para Vercel). O token da API fica em variável de ambiente e **nunca é commitado no código**.

### Publicar o backend na Vercel

1. Crie uma conta grátis na [Vercel](https://vercel.com) e importe este repositório
2. Em **Settings > Environment Variables**, adicione:
   - `MELHOR_ENVIO_TOKEN`: seu token da Melhor Envio
   - `CEP_ORIGEM`: CEP da loja (somente números)
   - Opcionais: `MARGEM_FRETE` (acrésimo no valor do frete em reais, padrão: 2), `APP_USER_AGENT` (nome da aplicação e e-mail de contato)

> Se a API retornar "Serviço indisponível no momento" para todos os serviços, verifique no painel do Melhor Envio se os serviços de entrega estão **habilitados para integração** e se o `CEP_ORIGEM` está correto.
3. Faça o deploy. A URL será `https://<projeto>.vercel.app`

### Ligar o site ao backend

No `assets/js/produtos.js`, preencha `CONFIG_LOJA.urlBackend` com a URL do projeto na Vercel (ex.: `https://meu-projeto.vercel.app`).

Depois, no checkout, o cliente digita o CEP e clica em **Calcular frete** para ver as opções de entrega com valores e prazos. O frete escolhido entra no total do pedido e na mensagem do WhatsApp.

O peso, volume e preço unitário de cada produto ficam em `api/catalogo.js` — ajuste os valores lá se necessário. O backend calcula o peso e o volume total com base nos itens do carrinho e gera as caixas de envio (30x20x30 cm) automaticamente, para pedidos de qualquer quantidade. O valor segurado é o total do pedido.
