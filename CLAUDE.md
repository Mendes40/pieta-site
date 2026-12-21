# Site da Pietà: instruções para o Claude

Site de vendas do ateliê **Pietà** (vestidos sob medida, consertos e ajustes), em Curvelo, MG.
O objetivo do site é fazer a visitante querer um vestido e chamar no WhatsApp.
Responda sempre em português do Brasil.

O README.md explica a estrutura, onde alterar cada coisa e os eventos de medição. Leia-o antes de mudar algo.

## Como o projeto funciona

- Site estático: HTML, CSS e JS puros, sem build. Arquivos principais: `index.html`, `css/style.css`, `js/main.js`, `js/cena.js` (abertura com a máquina de costura, GSAP), `js/dress.js` (desenho dos vestidos em SVG) e `js/analytics.js` (Analytics, Clarity e aviso de cookies).
- Rodar localmente: `python -m http.server 5188` na pasta do projeto, e abrir http://localhost:5188.
- Publicação: GitHub Pages do repositório público `Mendes40/pieta-site` (branch `main`, raiz). Um `git push` na `main` publica em 1 ou 2 minutos. **Push na main é deploy em produção.**
- Endereço: https://pietastyle.com.br. O arquivo `CNAME` na raiz liga o domínio: não apague.

## Regras ao alterar

1. Mostre a mudança rodando localmente e teste no tamanho de computador (1366×768) e de celular (375×812) antes de publicar. Publique só depois que o responsável aprovar.
2. Ao mudar CSS ou JS, aumente o `?v=` dos links no `index.html` (todos com o mesmo número).
3. O repositório é **público**. Nunca coloque nele nomes de pessoas, e-mails, telefones pessoais, CPF/CNPJ, senhas ou chaves. Os commits usam o e-mail privado do GitHub (`140448985+Mendes40@users.noreply.github.com`, configurado no git local do projeto). Configure o mesmo e-mail em outro computador antes do primeiro commit.
4. Privacidade (LGPD): Analytics e Clarity só carregam depois do "Aceitar" no aviso de cookies. Nada do Google pode carregar antes disso. As fontes ficam em `fonts/`, e o mapa só carrega no clique. Nome e mensagem do formulário nunca vão para a medição, e a localização do "Como chegar" também não. Se criar algo que colete dados, atualize o texto de privacidade (`<dialog id="privacidade">` no `index.html`).
5. Não invente depoimentos, números ou fotos. Use só material real enviado pela Pietà.
6. Os scripts do GSAP têm verificação de integridade (`integrity`). Se trocar a versão, recalcule os hashes.

## Dados do negócio

- WhatsApp: (38) 9989-9270, ou `553899899270` nos links (constante `WHATSAPP` em `js/main.js`).
- Endereço: R. James Loynds, 263, Maria Amália, Curvelo, MG, 35796-009.
- Instagram: @pieta_style. Preço: vestidos sob medida a partir de R$ 549.
- Google Analytics 4: `G-8J3DHF5T1Z`. Microsoft Clarity: `zwkpe117k7`.

## Pendências (dezembro de 2026)

- Domínio ligado ao GitHub Pages com HTTPS obrigatório desde 21/12/2026 (www e o endereço provisório redirecionam para https://pietastyle.com.br). Falta verificar o domínio no GitHub (configurações da conta > Pages > Verified domains, com um registro TXT no Registro.br).
- No Analytics, marcar como eventos-chave `whatsapp_click`, `croqui_enviado` e `formulario_enviado`.
- Cadastrar o site no Google Search Console e enviar o `sitemap.xml`.
- Galeria com fotos reais dos vestidos (pasta `fotos/`), com autorização das clientes que aparecem.
- Depoimentos reais de clientes.
- Avisar a Pietà para corrigir o link de WhatsApp da bio do Instagram (está `wa.me/+550153899899270`; o certo é `wa.me/553899899270`) e o horário no perfil do Google, que aparece como "Aberto 24 horas".
