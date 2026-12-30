# Proxy de consulta NIF do PULSO

Serviço server-side experimental para consultar o Portal do Contribuinte através de um navegador Playwright. Recebe um BI, abre o formulário JSF do Portal, lê apenas o texto do painel de resultado e devolve `found`, `not_found` ou `unavailable`.

O processo não grava BI, nome, cookies, HTML ou respostas em ficheiros, base de dados ou logs da aplicação. Cada pedido usa um contexto de navegador isolado, fechado no `finally`. O serviço deve ser alojado apenas com HTTPS, limitar a origem a `https://pulsoao.online` e aplicar limites de rede/tempo no ambiente de produção.

## Execução local

```bash
npm install
npx playwright install chromium
npm start
```

Endpoint: `POST /consultar-nif`, com `{ "bi": "020538328BA054" }`.
