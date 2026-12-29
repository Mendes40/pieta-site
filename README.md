# Pietà · site

Site estático (HTML, CSS e JS puros, sem build) do ateliê Pietà, Curvelo (MG).

A cena de abertura (máquina de costura que costura o vestido conforme a rolagem) usa o GSAP 3.15.1 (ScrollTrigger e DrawSVG), carregado pela CDN jsDelivr. O código fica em `js/cena.js`. Sem internet para a CDN, ou com "reduzir movimento" ligado no aparelho, a cena aparece pronta, sem animação.

## Abrir localmente

```powershell
python -m http.server 5188
```

Depois acesse http://localhost:5188.

## Onde alterar

| O quê | Arquivo |
|---|---|
| Número do WhatsApp | `js/main.js`, constante `WHATSAPP` (e o texto visível em `index.html`) |
| Textos, endereço, FAQ | `index.html` |
| Cores e fontes | `css/style.css`, bloco `:root` |
| Cores dos vestidos e modelos do ateliê virtual | `js/dress.js` |
| Sugestões por ocasião | `js/main.js`, lista `OCASIOES` |
| Máquina, vestido da abertura e tempo de cada etapa | `js/cena.js` |

Ao publicar uma mudança em CSS ou JS, aumente o `?v=` nos links de `index.html` para o navegador não usar a versão antiga.

## Dados usados (perfil do Google, dez/2026)

- Endereço: R. James Loynds, 263, Maria Amália, Curvelo, MG, 35796-009
- WhatsApp: (38) 9989-9270 (informado pela cliente)
- Instagram: @pieta_style
- Produto: vestidos sob medida a partir de R$ 300

## Medição de visitas (Google Analytics 4 + Microsoft Clarity)

Configurado em `js/analytics.js` (bloco `CONFIG`, no topo do arquivo):

| Ferramenta | Conta / projeto | Código |
|---|---|---|
| Google Analytics 4 | conta "Pietà", propriedade e fluxo "Site Pietà" (https://pietastyle.com.br) | `G-8J3DHF5T1Z` |
| Microsoft Clarity | projeto "Pietà" (https://pietastyle.com.br) | `zwkpe117k7` |

As duas contas ficam na conta Google do responsável pelo site (Analytics: analytics.google.com; Clarity: clarity.microsoft.com, entrando com o Google).

**Como funciona**
- Enquanto os dois códigos estiverem vazios, nada é carregado, o aviso de cookies não aparece e o link "Privacidade e cookies" do rodapé fica oculto.
- Com os códigos, aparece o aviso. As ferramentas só carregam depois de "Aceitar". A escolha vale por 12 meses e pode ser mudada pelo link do rodapé.
- O formulário de contato fica oculto nas gravações do Clarity. Nome, telefone e textos digitados nunca são enviados para a medição.
- O texto da janela de privacidade fica em `index.html` (`<dialog id="privacidade">`). Revise-o antes de publicar.

**Testar sem os códigos:** abra o site com `?debug_analytics=1` no fim do endereço (ex.: `http://localhost:5188/?debug_analytics=1`). O aviso aparece e cada evento é mostrado no console do navegador (F12 > Console). Use `?debug_analytics=0` para sair do modo de teste.

**Eventos registrados**

| Evento | Quando | Detalhes enviados |
|---|---|---|
| `whatsapp_click` | Clique em qualquer botão de WhatsApp | `origem`: menu, botao_flutuante, inicio, jornada, ajustes, visite, rodape |
| `croqui_enviado` | Envio do croqui do ateliê virtual pelo WhatsApp | silhueta, decote, comprimento, cor, acabamento, ocasião |
| `formulario_enviado` | Envio do formulário de contato | ocasião e se informou a data (sem nome nem mensagem) |
| `atelie_escolha` | Cada escolha no ateliê virtual | opção e valor |
| `ocasiao_escolhida` | Clique num cartão de ocasião | ocasião |
| `cena_progresso` | Rolagem da máquina de costura | 25, 50, 75 e 100% |
| `secao_vista` | Cada seção que aparece na tela | nome da seção |
| `faq_aberta` | Pergunta aberta no FAQ | texto da pergunta |
| `instagram_click`, `mapa_click`, `menu_click`, `cta_criar_vestido` | Cliques nesses links | origem ou destino |
| `consentimento` | Aceite do aviso | — |

**No Google Analytics**, marque como *eventos-chave* (Administrador > Eventos): `whatsapp_click`, `croqui_enviado` e `formulario_enviado`. Eles são os contatos gerados pelo site. Para ver os detalhes (origem, cor, silhueta) nos relatórios, crie dimensões personalizadas com esses nomes em Administrador > Definições personalizadas.

**No Clarity**, os mesmos eventos aparecem como filtros ("Custom events"). Por exemplo: assistir só às visitas de quem clicou no WhatsApp.

## Publicação (GitHub Pages)

- Repositório público: https://github.com/Mendes40/pieta-site (branch `main`, pasta raiz).
- Endereço provisório: https://mendes40.github.io/pieta-site/
- Para atualizar o site: `git add -A`, `git commit -m "..."` e `git push`. O GitHub publica sozinho em 1 ou 2 minutos.
- Lembre de trocar o `?v=` dos arquivos CSS/JS no `index.html` quando alterar esses arquivos, para os navegadores não usarem a versão antiga.
- O `.gitignore` deixa a pasta `.claude` (configuração local) fora do repositório público. Não coloque dados pessoais, senhas ou chaves em nenhum arquivo: o repositório é público.
- Os commits usam o e-mail privado do GitHub (`...@users.noreply.github.com`), para não expor o e-mail pessoal.

## Domínio (pietastyle.com.br)

- Registrado no Registro.br (vence em 21/12/2027), usando os servidores DNS do próprio Registro.br, em modo avançado.
- Zona DNS: quatro registros `A` no nome raiz (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) e `CNAME www` → `mendes40.github.io`.
- No GitHub (Settings > Pages), o domínio personalizado é `pietastyle.com.br`, com "Enforce HTTPS" ligado. Isso cria o arquivo `CNAME` na raiz do repositório: não apague.
- O arquivo `googlefcead9eee92f9b0f.html` na raiz prova ao Google Search Console que o site é nosso: não apague.

## Fontes, mapa e "Como chegar"

- As fontes (Cormorant Garamond e Jost) ficam em `fonts/`, com as licenças SIL OFL. Nada é carregado do Google Fonts.
- O mapa do Google só carrega quando a pessoa clica em "Ver mapa" ou "Como chegar" (código em `js/main.js`, bloco "Mapa e Como chegar").
- "Como chegar" pede a localização ao navegador e desenha a rota no mapa. A localização não é guardada nem enviada para a medição. Se a pessoa recusar, o mapa mostra o ateliê e oferece o link do Google Maps.
- A rota usa um endereço de mapa do Google que não precisa de chave paga. Se um dia ele parar de funcionar, o botão "Seguir no Google Maps" continua levando à rota.
- Eventos novos: `como_chegar` (resultado: rota, negado, erro, sem_suporte) e `mapa_aberto`.
