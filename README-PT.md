<div align="center">
  <img src="marca/logo/icono.svg" alt="Serapeo" width="96">
  <h1>Serapeo</h1>
  <p><strong>Fique com o original.</strong></p>
  <p>Uma extensão do Chrome que salva a foto, o GIF, o vídeo ou o documento original por trás da página que você tem aberta, um a um ou todos juntos em um ZIP. Sem conta, sem servidor próprio e sem análise de uso.</p>

  <p>
    <a href="https://github.com/eyverode/serapeo/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/serapeo?style=flat-square&color=1735e6" alt="Versão mais recente"></a>
    <img src="https://img.shields.io/badge/platform-Chrome%20%7C%20Edge%20%7C%20Brave-333?style=flat-square" alt="Plataformas">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/serapeo?style=flat-square&color=333" alt="Licença: MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/serapeo/">Site</a> ·
    <a href="https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip">Baixar</a> ·
    <a href="#recursos">Recursos</a> ·
    <a href="#instalação">Instalação</a> ·
    <a href="#como-usar">Como usar</a> ·
    <a href="#compilar-a-partir-do-código-fonte">Compilar a partir do código-fonte</a> ·
    <a href="https://github.com/eyverode/serapeo/issues">Issues</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · Português · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.png" alt="Serapeo" width="100%">
</p>

## Por que o Serapeo

As páginas costumam mostrar uma cópia reduzida da foto, e os vídeos em streaming não têm um arquivo para salvar. O Serapeo pede o original, reúne tudo o que há na página em um só painel e baixa o que você marcar.

| | Serapeo | Botão direito e salvar | yt-dlp sozinho |
| --- | --- | --- | --- |
| Foto original quando a página mostra uma cópia reduzida | **Sim** | Não, salva a cópia | Feito para vídeo |
| Tudo o que há em uma página, em um único ZIP | **Sim** | Um arquivo por vez | Não |
| Documentos do Scribd, Google Docs, Drive ou SlideShare | **Sim** | Não | Não |
| Vídeo em streaming (HLS e DASH) | **Sim** | Não | Sim |
| Ordenar um perfil por visualizações ou curtidas | **Sim** | Não | Apenas filtros |
| Como se usa | Um painel ao lado da página | Um menu em cada arquivo | Comandos em um terminal |

<sub>O Serapeo não substitui o yt-dlp: ele é o motor usado para vídeo. Em um teste real, dez originais do Wikimedia Commons, 122 MB, chegaram em um único ZIP.</sub>

## Sumário

- [Por que o Serapeo](#por-que-o-serapeo)
- [Recursos](#recursos)
- [Demonstração](#demonstração)
- [Capturas de tela](#capturas-de-tela)
- [Itens salvos](#itens-salvos)
- [Instalação](#instalação)
- [Como usar](#como-usar)
- [Compilar a partir do código-fonte](#compilar-a-partir-do-código-fonte)
- [Marca](#marca)
- [Observações](#observações)
- [Como contribuir](#como-contribuir)
- [Licença](#licença)
- [Agradecimentos](#agradecimentos)
- [Histórico de estrelas](#histórico-de-estrelas)

## Recursos

O Serapeo é uma extensão do Chrome com um **painel lateral**. Abra-o pelo ícone ou com `Alt+Shift+A` e ele lista as imagens, GIFs e vídeos da aba em que você está, **começando pelo que está aberto e visível agora**. Ele os baixa com um clique. Roda no seu navegador, sem servidor próprio, sem conta e sem análise de uso. A interface está em espanhol.

**Encontrar o que você quer**
- **Na tela (padrão)**: **Lo que estás viendo** («o que você está vendo») mostra o que cobre o centro da página: a prévia de um reel ou carrossel do Instagram, o visualizador de fotos da Wikipédia, o player do YouTube. Já vem marcado. **También en pantalla** («também na tela») lista o restante do que está visível.
- **Registros**: cada miniatura diz o que a página estava mostrando, riscado, e o original que está por trás, com o peso: ~~330×385~~ **2369×2762**. O botão de grade muda para miniaturas grandes.
- **A página inteira** (*Cargar más → Toda la página*): o Serapeo rola até o fim por você, ou memoriza o que passa enquanto você rola, mesmo quando o site o remove da página. **Descargar** então salva tudo.
- **Reels, Shorts e vídeos** (*Cargar más*): em um perfil, na aba de reels dele ou no feed de reels do próprio site, carregue os últimos 50, 100, 200 ou 500, ou a página inteira. Depois ordene por visualizações, curtidas, data ou duração, e fique só com uma faixa usando *Duración*. No Instagram, TikTok, YouTube, X, Facebook, Threads e Pinterest.
- **Filtros**: En pantalla · Todo (tudo) · Fotos · GIF · Vídeo · Documentos. **Filtrar** abre a ordem, a data, as visualizações, a duração e um botão por formato encontrado na página (JPG, PNG, WebP, SVG, MP4…). Escolha um ou vários. A mídia oculta só aparece em *Todo*. Cada aba diz quantos há.
- **Ordem** (*Orden*): mais visualizações, curtidas, comentários, compartilhamentos ou salvamentos, acima dos números habituais do autor, mais recentes, mais antigos ou maiores. **Fecha** mantém um período. Só é possível escolher as ordens para as quais a página tem dados. Com uma ordem ativa, os arquivos são numerados pela posição.
- **Prévia grande**: passe o mouse sobre uma miniatura, aqui ou em **Guardados**, para vê-la inteira e grande. Se ela leva a um vídeo, o próprio vídeo toca, sem som, em até 720p. O vídeo que você tem aberto toca direto no painel. Quando um site recusa, fica a miniatura. Páginas diferentes do arquivo em si precisam do motor.
- **Seleção**: marque o círculo nas miniaturas que quiser e clique em **Descargar (N)**; **↓** em uma miniatura baixa só aquela. **Elegir** marca com um clique o que está aberto, tudo, só vídeos, só imagens ou nada. **Shift + clique** em outro círculo faz o mesmo com tudo o que está no meio. **Elegir todo** (ou `Ctrl+A`) marca a aba inteira e, sem nada marcado, o botão vira **Descargar todo (N)**. Em *Fotos*, *GIF* e *Documentos* você escolhe se chegam em um ZIP ou soltos.
- **Sua seleção**: **Ver elegidos** mostra só o que está marcado para você remover alguns, **Quitar todos** limpa a seleção e **Guardar en** a guarda em uma pasta, existente ou nova, para baixar depois por tema. O que você já baixou ou salvou leva um pequeno ícone, também em visitas posteriores.
- **Localizar na página**: clique em uma miniatura e a página rola até aquele arquivo e o contorna, mesmo que o site já o tenha descarregado. O botão de seta leva de volta ao topo.
- **Atualização**: o painel relê sozinho quando você troca de aba, quando a URL muda e quando o ponteiro volta ao painel. **↻** força a releitura.
- **Atalho**: `Alt+Shift+A` (altere em `chrome://extensions/shortcuts`).

**Documentos**
- **Ele sabe qual está aberto.** Em um arquivo do Google Docs, Sheets ou Slides, um arquivo do Drive, um visualizador do Scribd ou do SlideShare, Dropbox, SharePoint, arXiv, um arquivo no GitHub ou um PDF, um botão **Descargar** aparece no canto inferior direito da página e no rodapé do painel. Ele sai da frente dos avisos de cookies, e o × o esconde para aquele documento.
- **Google Docs, Sheets e Slides** vêm no formato que você escolher: PDF, DOCX, ODT, EPUB, TXT, Markdown, RTF, XLSX, CSV, ODS ou PPTX, conforme o arquivo. A sua última escolha é lembrada.
- **Pastas do Drive**: a aba *Documentos* lista o que a pasta mostra, e você baixa os arquivos que marcar, juntos em um ZIP.
- **Scribd**: todas as páginas que o visualizador mostra, em um PDF com texto que dá para pesquisar e copiar, em um ZIP de imagens ou só o texto. Escolha páginas, como `1-5, 8`, ou leve todas. As que o site cobre ficam de fora, e ele diz quantas são.
- **SlideShare e Issuu**: cada slide ou página no maior tamanho que o site mostra, em PDF, PPTX ou um ZIP de imagens. No PPTX cada slide é uma imagem, então o texto não é editável.
- **Academia**: o PDF que o autor enviou. O site pede que sua sessão esteja aberta.
- **Qualquer página com links para arquivos**: PDF, Word, Excel, PowerPoint, OpenDocument, EPUB, CSV, ZIP e outros aparecem em *Documentos*. Se um link se revela uma página de login, ela não é salva como se fosse o documento: o painel diz qual deles falhou.
- **Limites que ele respeita**: se o dono desativou o download no Drive, ou se um site cobre uma página, o Serapeo não contorna isso. No SlideShare ele salva os slides que você já vê, não o arquivo do autor.

**Download**
- **Originais**: se a página mostra uma cópia reduzida, como `photo?format=webp&w=400`, o Serapeo pede o original (`photo`). Se o original não responde, ele baixa a cópia da página. A miniatura mostra o formato real.
- **Imagens, GIFs e vídeos diretos** são baixados para `Downloads/Serapeo/<site>/`. Vários arquivos de uma vez chegam em um único ZIP. Nas imagens é usada a maior candidata do `srcset`. Os GIFs incluem os arquivos mp4 que o X usa como GIF.
- **Uma lista de links** (*Pegar enlaces*, o ícone de corrente): cole quantos quiser, de qualquer site. Até oito vídeos são baixados ao mesmo tempo na qualidade escolhida e os demais esperam a vez. Links repetidos contam uma vez, e os que falham ficam na caixa para você tentar de novo. No Instagram, fotos e publicações privadas precisam da sua sessão aberta. Links de documentos também funcionam: Scribd, SlideShare, Issuu, Academia, Google Docs, Drive e arXiv.
- **Vídeos** de qualquer site, rede social ou não, vão para o motor incluído (yt-dlp + ffmpeg), que o navegador inicia e encerra sozinho: arquivos diretos, streams HLS e DASH, players incorporados de outro site e páginas do YouTube, Instagram, TikTok, X, Facebook, Vimeo, Twitch, Reddit, Pinterest, Threads, Dailymotion e do restante que o yt-dlp conhece. Cada vídeo é baixado em até 16 partes paralelas, repartidas quando vários vídeos são baixados ao mesmo tempo (oito no máximo), e unido no final. O motor lê de antemão o vídeo aberto e os que você marca, então **Descargar** começa na hora. O **Instagram** vai até 1080p sem login; o que o motor não consegue ler vem da sessão aberta no seu navegador.
- **Qualidade** (*Calidad*): *Máxima* por padrão, o melhor que o site tiver. Um limite, de 4K a 360p, pesa menos e baixa antes. A escolha é lembrada. Quando o site oferece AV1, um limite o utiliza: mesma resolução, com cerca da metade do tamanho ou menos. *Máxima* prefere H.264, que também toca em aparelhos mais antigos.
- **Somente áudio** (*Solo audio*): quando o vídeo aberto tem som, um segundo botão salva só o áudio, copiado como está (em geral M4A), sem baixar a imagem sempre que o site os serve separados. Escolha *Solo audio* no menu de qualidade para fazer o mesmo com vários vídeos ou links colados.
- **Download antecipado** (ativado por padrão; desativado na edição da Chrome Web Store): com o painel aberto, o motor já vai baixando o vídeo aberto, por poucas conexões para que a página continue tocando. Clicar em **Descargar** só espera o que falta. Ele é descartado se você abrir outro vídeo, baixar outra coisa ou fechar o painel, e para em 400 MB se ninguém pedir. Gasta dados mesmo que você acabe não salvando o vídeo; desative em *Ajustes → Velocidad*.

**Páginas e sites inteiros**
- **Captura** (*Capturar*): a página aberta de cima a baixo em PNG, JPG ou PDF, também quando ela rola dentro de uma caixa.
- **Um site inteiro** (*Sitio entero, con sus archivos*): informe um endereço e o Serapeo abre até 50 das páginas dele em uma janela, rola cada uma e salva um ZIP por página: captura completa, imagens e vídeos originais organizados por seção, fontes, código e um índice com a origem de cada arquivo. As cenas controladas pela rolagem são desmontadas: doze paradas, o que se move em cada uma, sequências completas de imagens e uma página que as reproduz.

**Pastas e nomes**
- **Uma pasta por autor** (ativado por padrão): o que vem de um perfil ou canal vai para uma subpasta própria, como `Downloads/Serapeo/instagram.com/ana/`. Um ZIP com vários autores tem dentro uma pasta para cada um. Desative em *Ajustes → Carpetas*.
- **Nomes de arquivo**: ZIPs e capturas recebem o nome do endereço da página ou do título da janela (*Ajustes*).
- **Bloquear sites 18+** (desativado por padrão): com *Ajustes → Contenido*, o Serapeo não mostra nem baixa nada em páginas adultas. Ele se guia pelo endereço e pela etiqueta que essas páginas levam para os filtros parentais.

## Demonstração

https://github.com/user-attachments/assets/07dac7c2-fdaa-4313-870c-8a2f9e2364b3

<sub>26 segundos, em inglês. Começa sem som: ative-o. Com legendas em nove idiomas, no [site](https://eyver.top/serapeo/#pelicula).</sub>

## Capturas de tela

<table>
  <tr>
    <td colspan="2" valign="top"><img src="docs/imagenes/pantallas-en.png" alt="Três casos reais: a foto aberta na Wikipédia com o original, um canal do YouTube ordenado por visualizações e um documento aberto no Scribd" width="100%"><br><sub>Três casos reais: a foto aberta na Wikipédia com o original, um canal do YouTube ordenado por visualizações e um documento aberto no Scribd</sub></td>
  </tr>
  <tr>
    <td width="30%" valign="top"><img src="docs/imagenes/demo.gif" alt="O painel do Serapeo em uma galeria do Wikimedia Commons: filtra por JPG, seleciona dez e os salva em um ZIP" width="100%"><br><sub>Gravação real: dez originais do Wikimedia Commons, 122 MB, em um único ZIP.</sub></td>
    <td width="70%" valign="top"><img src="docs/imagenes/portada-en.png" alt="Serapeo: fique com o original. O painel com um documento aberto no Scribd e uma foto com a cópia riscada" width="100%"><br><sub>Serapeo: fique com o original. O painel com um documento aberto no Scribd e uma foto com a cópia riscada</sub></td>
  </tr>
</table>

## Itens salvos

Passe o mouse sobre uma imagem, GIF, vídeo ou áudio para marcá-lo em uma pasta com nome, transcrever o áudio para um TXT com o nome da mídia ou baixá-lo. O download de vídeo oferece o original ou o áudio em MP3. No painel lateral, abra **Guardados** (salvos) para criar pastas, pesquisar os itens salvos e mostrar os arquivos deles. Clique com o botão direito em um texto selecionado e escolha **Guardar selección en Serapeo** para salvá-lo na pasta ativa.

O botão de configurações do painel controla os ícones sobre a página: **em todas as páginas**, **só nos perfis**, o padrão (a conta e suas abas de reels, vídeos ou fotos no Instagram, TikTok, YouTube, X, Facebook, Threads e Pinterest) ou **em lugar nenhum**. Você também pode desativar salvar, transcrever e baixar um a um. As abas abertas recebem a mudança sem recarregar.

Guardados mantém os marcadores e o texto selecionado. As transcrições e os downloads feitos ali ficam em `Downloads/Serapeo/Biblioteca`. O gerenciador de arquivos se abre quando os downloads terminam. O motor converte para MP3 e transcreve localmente. Cada modelo é baixado no primeiro uso. O processamento roda no seu computador.

Em **Guardados**, selecione uma pasta inteira, baixe-a, mova ou remova vários itens, ou exclua uma pasta e mova o conteúdo para outro lugar. Remover entradas mantém os arquivos baixados no disco.

Cada arquivo salvo guarda o autor, as visualizações, as curtidas, os comentários e a data de publicação quando a página os informa, e a página pode ser ordenada por qualquer um deles. Adicione etiquetas e uma nota em **Acciones**, ou etiquetas a uma seleção inteira, e filtre por etiqueta.

**Exportar a CSV** grava o que está na tela, ou a seleção, em uma tabela para o Excel ou o Google Planilhas. **Hacer copia** grava tudo o que foi salvo, com as prévias, em um ZIP em `Downloads/Serapeo`; **Restaurar copia** traz de volta e não mexe no que você já tem. Remover a extensão apaga o que está salvo, então faça uma cópia antes.

### Pesquisar um perfil

- **Vistas** mantém só o que passa de um número de visualizações, um da lista ou o seu próprio, ou o que se sai 2, 3 ou 10 vezes melhor que o normal naquela conta.
- **Seguir** memoriza um perfil. Quando você volta, **Solo nuevas** mostra só o que foi publicado desde a sua última visita. Os perfis que você segue são listados em Guardados.
- **Transcribir**, em Guardados, percorre os vídeos selecionados um a um e guarda o texto junto de cada um, para que a busca encontre o que é dito.
- **Comparar ganchos** lista o que esses vídeos dizem nos três primeiros segundos, ordenados por visualizações.

No YouTube, o botão de voz oferece as legendas do criador, as legendas automáticas e as traduções disponíveis. Exporte TXT ou SRT sem baixar o vídeo. A transcrição local oferece um modo rápido (Whisper Tiny) e um modo mais preciso (Whisper Base).

## Instalação

<details open>
<summary><b>Chrome, Edge, Brave e Chromium</b></summary>

1. Baixe o [**serapeo.zip**](https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip), sempre a versão mais recente, e descompacte-o em uma pasta que você vai manter (ou clone este repositório).
2. Abra `chrome://extensions` e ative o **modo de desenvolvedor**.
3. **Load unpacked** → escolha a pasta descompactada (`extension/` se você clonou).
4. Uma aba se abre sozinha com o instalador do motor já baixado. Execute-o uma vez: no Linux e no macOS, cole o comando que ela mostra; no Windows, dê um duplo clique. Leva cerca de um minuto e a extensão continua sozinha.
5. Clique no ícone do Serapeo ou pressione `Alt+Shift+A` para abrir o painel.

</details>

<details>
<summary><b>Vindo do Copal ou do Keepit</b></summary>

Vindo do Copal ou do Keepit, os nomes anteriores? Carregue a nova pasta. Ela mantém o mesmo ID, então o Chrome substitui a antiga e os seus itens salvos e configurações permanecem. Os novos downloads vão para `Downloads/Serapeo/`; as pastas antigas ficam onde estão. Recarregue as abas que você já tinha abertas.

</details>

<details>
<summary><b>Reinstalar o motor de vídeo</b></summary>

Para reinstalar o motor: *Ajustes → Motor de vídeo → Instalar o reparar*, ou `sh motor/instalar.sh` (no Windows, `motor\instalar.bat`).

</details>

Todas as versões, com as novidades de cada uma, estão em [Releases](https://github.com/eyverode/serapeo/releases). Para conferir um download, compare-o com `SHA256SUMS.txt`: `sha256sum --check --ignore-missing SHA256SUMS.txt`.

Para atualizar, substitua os arquivos da pasta pelos do novo ZIP e clique em recarregar em `chrome://extensions`. O que você salvou permanece.

## Como usar

| Para… | Faça isto |
| --- | --- |
| **Salvar o que está aberto** | Pressione `Alt+Shift+A`. A foto ou o vídeo aberto já vem marcado: clique em **Descargar**. |
| **Salvar o documento aberto** | Clique no botão **Descargar** no canto inferior direito da página. ▾ muda o formato. |
| **Salvar uma página inteira** | **Cargar más → Toda la página** e depois **Descargar**. |
| **Salvar todos os documentos de uma página** | **Documentos** e depois **Descargar todo**. |
| **Pegar os melhores reels de um perfil** | Abra a aba de reels dele, carregue os últimos 50 a 500 em **Cargar más** e ordene por visualizações em **Orden**. |
| **Baixar uma lista de links** | O ícone de corrente, **Pegar enlaces**, e cole todos. |
| **Salvar só o som** | **Solo audio**, ao lado do botão de download ou no menu de qualidade. |
| **Capturar uma página de cima a baixo** | **Capturar**, em PNG, JPG ou PDF. |
| **Copiar um site inteiro** | **Sitio entero, con sus archivos** e o endereço dele. |
| **Guardar algo para depois** | Passe o mouse sobre o item e marque-o em uma pasta. Ele fica esperando em **Guardados**. |
| **Transformar fala em texto** | O botão de voz sobre o vídeo, ou **Transcribir** em Guardados. |

A interface está em espanhol, então os nomes acima são os que você vai ver.

## Compilar a partir do código-fonte

O Serapeo não tem etapa de compilação: clone o repositório e carregue a pasta `extension` com **Load unpacked**.

```sh
git clone https://github.com/eyverode/serapeo.git
cd serapeo
node --test test/
```

Nenhuma chave ou conta fica neste repositório: a extensão não tem servidor próprio.

| Camada | Escolha |
| --- | --- |
| Extensão | Chrome Manifest V3, JavaScript puro, sem framework nem compilação |
| Interface | Painel lateral, CSS puro, claro e escuro; Archivo |
| Downloads | `chrome.downloads` e um motor em Python (yt-dlp, ffmpeg) via Native Messaging, para `Downloads/Serapeo/<site>/` |
| Testes unitários | `node --test test/`, sem dependências |
| Ponta a ponta | Playwright com a extensão real carregada no Chromium |

<details>
<summary><b>Testes</b></summary>

Testes das funções puras: `node --test test/`. Motor: `python test/test_motor.py`. Ponta a ponta, com a extensão real no Chromium e downloads reais: `PLAYWRIGHT_DIR=<folder with playwright> node test/e2e.mjs`, `node test/e2e-documentos.mjs`, `node test/e2e-elegir.mjs` e `node test/e2e-lote.mjs`. Contra dez sites reais: `PLAYWRIGHT_DIR=<folder with playwright> node test/sitios.mjs`. Capturas de tela: `PLAYWRIGHT_DIR=<folder with playwright> node test/capturas.mjs`. As imagens do README são geradas de novo com `node docs/fuente/generar.mjs`.

</details>

<details>
<summary><b>Como funciona</b></summary>

- **Leitura**: a cada leitura, `panel.js` injeta `medios.js` e `recolector.js` na aba ativa. O coletor reúne `<img>` (com `srcset` e `<picture>`), `<video>` e seu pôster, players incorporados, fundos em CSS, links para arquivos de mídia e as tags `og:image`/`og:video`. Ele descarta ícones e avatares menores que 64 px e URLs repetidas.
- **O que está aberto**: um diálogo visível que cobre o centro da tela (prévia do Instagram, lightbox) ou, na falta dele, o bloco com mídia no centro. Dentro dele, só conta como visível o que está na moldura, de modo que as outras fotos de um carrossel ficam de fora. Um aviso de cookies não conta como aberto.
- **Ordem padrão**: primeiro o aberto, depois o visível, depois o mais próximo do centro e o maior. Até 5.000 itens por página.
- **Números**: `cosecha.js` os lê no texto de cada cartão. No Instagram, Threads, TikTok, X, Facebook e Pinterest, `interceptor.js` também copia as respostas que o site já pediu, e não faz nenhuma requisição própria. Elas ficam na aba e são apagadas quando você a fecha.
- **Nomes de arquivo**: tirados da URL, limpos de caracteres especiais e de controle. Só é mantida uma extensão de mídia (`jpg`, `png`, `gif`, `webp`, `avif`, `bmp`, `mp4`, `webm`, `mov`, `m4v`, `ogv`); qualquer outra, como `.exe`, recebe a extensão do seu tipo.
- **Streaming**: `background.js` anota na memória as listas HLS/DASH que cada aba pede, e o motor as baixa quando o yt-dlp não conhece o site. O motor se comunica por Native Messaging: nenhuma porta aberta, e só esta extensão pode usá-lo.
- **Segurança**: o coletor descarta URLs que apontam para a rede interna (`localhost`, `127.*`, `10.*`, `192.168.*`, `172.16-31.*`, `169.254.*` e hosts sem ponto), a menos que sejam o mesmo host da página, e URLs grandes demais (mais de 8.192 caracteres, 2 MB para imagens `data:`). Uma página web não consegue fazer o Serapeo requisitar o seu roteador ou um serviço de metadados de nuvem. Só são aceitas URLs `http`, `https` e `data:image`.
- **Permissões**:
  - `sidePanel`: o painel.
  - `scripting`: injetar o coletor na aba ativa.
  - `downloads`: salvar arquivos em `Downloads/Serapeo/`.
  - `nativeMessaging`: conversar com o motor na sua máquina.
  - `webRequest`: ver quais listas de vídeo a página pede. Ele apenas observa; não altera nem bloqueia nada.
  - `storage`: manter essas listas na memória até a página mudar ou o navegador fechar.
  - `<all_urls>` (acesso aos hosts): necessário para reler a aba ativa quando ela muda, sem que você clique em nada. A contrapartida é que o Serapeo pode ler qualquer página que você visitar enquanto ele está instalado; ele só lista mídia e streams de vídeo, e não envia nada a lugar nenhum, exceto ao motor na sua própria máquina e, no caso de um vídeo do Instagram, o número dele ao próprio Instagram. Com o painel aberto, o motor lê de antemão a página do vídeo aberto, então ele contata aquele site antes de você clicar; nada é salvo até você apertar o botão.
  - A permissão `tabs` não é solicitada.

</details>

<details>
<summary><b>Arquivos</b></summary>

| Arquivo | O que faz |
| --- | --- |
| `extension/manifest.json` | Manifest V3: painel lateral, atalho `Alt+Shift+A` e permissões |
| `extension/background.js` | faz o ícone abrir o painel lateral e anota as listas de vídeo de cada aba |
| `extension/motor/` | o motor de vídeo (`motor.py`) e o instalador dele |
| `extension/instalar.html/css/js`, `extension/instalador.js`, `extension/motor-listo.js` | a página que habilita os vídeos, o instalador que ela gera e a verificação de que o motor responde |
| `extension/tokens.css` | cores, tipografia e sombras de todas as páginas |
| `extension/panel.html/css/js` | o painel: filtros, miniaturas, seleção, downloads e chamadas ao motor |
| `extension/medios.js` | funções puras: plataformas, melhor `srcset`, tipo, streaming, rede interna, ordem e nomes de arquivo |
| `extension/documentos.js` | reconhece documentos pelo endereço, conhece os formatos e confere se o que chega é o arquivo |
| `extension/cosecha.js` | vive em cada página: memoriza o que carrega na rolagem e lê os números de cada cartão |
| `extension/interceptor.js`, `extension/cifras.js` | em seis redes sociais, leem visualizações, curtidas, datas e arquivos originais nas respostas que o site já recebeu |
| `extension/zip.js` | junta vários downloads em um ZIP, sem bibliotecas |
| `extension/captura.js`, `extension/jpeg.js`, `extension/pptx.js` | capturam uma página ou as folhas de um visualizador, comprimem em várias threads e montam o PDF ou o PPTX |
| `extension/recolector.js` | injetado na página: encontra a mídia aberta e coleta cada item |
| `extension/fonts/` | Archivo, com a licença |
| `extension/iconos/` | `serapeo.svg` e os ícones PNG |
| `marca/` | logotipo, tokens, manual da marca e vídeo |
| `test/` | scripts unitários, de ponta a ponta, em sites reais e de capturas de tela |
| `docs/` | o [site](https://eyver.top/p/serapeo/), as imagens do README (`docs/imagenes/`) e o que as gera (`docs/fuente/`) |

</details>

## Marca

O Serapeu era o templo de Alexandria que abrigava uma das bibliotecas da cidade. Galeno conta que a cidade confiscava os livros de todos os navios: o original ficava e o dono levava a cópia. A extensão inverte isso. O símbolo é um **S** feito de duas metades, a cópia e o original.

<p align="center">
  <img src="docs/imagenes/paleta-en.png" alt="Paleta do Serapeo: azul-selo, tinta, céu, cinza, linha, névoa e branco" width="760">
</p>

- **Arquivos**: [logotipo e símbolo](./marca/logo) (SVG e PNG, claro, escuro e uma só tinta), [tokens](./marca/tokens) (CSS e DTCG), [manual da marca, PDF em inglês](./marca/manual/serapeo-guidelines.pdf) e [anúncios](./docs/imagenes/anuncios) em três tamanhos.
- **Cor**: **azul-selo** `#1735E6` para o botão principal, o que está selecionado e os números do original, sempre com branco por cima. Tinta `#0B1333`, céu `#A9BAFF`, cinza `#555D7A`, linha `#E2E5EE`, névoa `#F0F1F5` e branco.
- **Modo escuro**: o painel segue o navegador: fundo `#0A0F24`, superfícies `#121833` e `#1A2140`, texto `#EEF1FF`.
- **Tipografia**: Archivo. Títulos em 800, bem apertados. Incluída em [`fonts/`](extension/fonts/).

## Observações

- O motor de vídeo é instalado uma única vez, na sua pasta de usuário, no Linux, macOS ou Windows. O Chrome não permite que uma extensão execute programas, então essa etapa é sua: a extensão baixa o instalador e abre a página que explica. Até lá, imagens e GIFs são baixados normalmente e os vídeos que você pedir ficam esperando. Testado no Linux; ainda não no macOS nem no Windows.
- Vídeos protegidos por DRM (Netflix, Disney+…), transmissões ao vivo e vídeos que exigem login no site (exceto o Instagram) não podem ser baixados. O Vimeo agora pede uma conta em muitos vídeos.
- O PDF de um visualizador do Scribd é feito com a imagem de cada página mais o texto. Lê e pesquisa bem, mas não é o arquivo que o autor enviou. Páginas que um site cobre a menos que você pague nunca são descobertas.
- Google Docs, Drive, Scribd, SlideShare e arXiv foram verificados ao vivo, sem login, em dezembro de 2026. Dropbox, SharePoint e arquivos privados do Drive não foram. Issuu, Academia e os downloads mais rápidos do Scribd e do SlideShare só foram testados com páginas simuladas.
- O Chrome não permite ler algumas páginas: configurações, a Web Store, PDFs e a página de nova aba. O painel avisa.
- O Serapeo não consegue listar o que a página nunca carrega: um feed que para pedindo login termina ali. Contagens de curtidas ocultas continuam desconhecidas e vão para o fim.
- Os números no Instagram, TikTok, X, Facebook e Pinterest foram testados com páginas simuladas, não com uma conta conectada. YouTube, Cosmos, Dribbble, imagens do Pinterest e Wikimedia Commons foram verificados ao vivo em dezembro de 2026.
- O Instagram não informa a duração de um reel na aba de reels de um perfil: carregue antes a aba de publicações, ou ordene por visualizações ali. Páginas infinitas são capturadas até 200.000 px, e as muito altas saem em várias imagens. Quando o Chrome não consegue ler parte de uma página (vídeo pesado ou 3D), a captura segue e essa parte é rotulada como *Aquí va el scrollytelling*.
- Um site inteiro é o que qualquer visitante vê: sem código de servidor, sem páginas atrás de um formulário de login e sem vídeo com DRM. A janela precisa ficar visível enquanto ele trabalha, porque o Chrome permite duas capturas por segundo. O que você baixa continua sendo do dono.
- Um ZIP comporta até 4 GB. Escolha menos arquivos para lotes maiores.
- No Instagram, vídeos públicos são baixados sem login. Fotos e contas privadas precisam da sua sessão aberta: sem ela o site responde 401. O teste automatizado usa uma página simulada; o site real foi verificado com cinco reels públicos em 1080p e pode mudar sem aviso.
- Painel lateral: os testes de ponta a ponta e as capturas de tela rodaram com a extensão carregada no Chromium.

## Como contribuir

Encontrou uma página em que o Serapeo deixa algo passar? [Abra uma issue](https://github.com/eyverode/serapeo/issues) com o endereço dela. Pull requests são bem-vindos; execute antes os testes unitários. Como fazer isso está no [guia de contribuição](CONTRIBUTING.md). Para relatar uma vulnerabilidade, siga a [política de segurança](SECURITY.md): em particular, nunca em uma issue.

## Licença

O Serapeo é distribuído sob a licença [MIT](LICENSE).

## Agradecimentos

- [yt-dlp](https://github.com/yt-dlp/yt-dlp) e [ffmpeg](https://ffmpeg.org/) para vídeo. O instalador os baixa; eles não estão neste repositório.
- Archivo é uma fonte aberta ([SIL OFL](extension/fonts/OFL-archivo.txt)).
- Música do filme: “Neon Laser Horizon”, de [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), encurtada e mixada com voz e efeitos. Narração feita com ElevenLabs.
- A barra de vidro do site usa `svgGlass` do Liquid Glass ([MIT](docs/licenses/liquid-glass-MIT.txt)).
- As capturas de tela são capturas reais de páginas públicas: Wikipédia (foto de um pavão de Wilfredo Rodríguez, CC0), o canal do Blender no YouTube e fotos da Islândia de [commons.wikimedia.org](https://commons.wikimedia.org/wiki/Commons:Featured_pictures/Places/Natural/Iceland) por Chmee2 (CC BY 3.0), Ira Goldstein (CC BY-SA 3.0), Jakub Hałun (CC BY 4.0), Martin Falbisoner (CC BY-SA 4.0), Roger McLassus (CC BY-SA 3.0), ThibautRe (CC BY-SA 4.0), Bar Harel (CC BY-SA 4.0), Villy Fink Isaksen (CC BY-SA 4.0). As demais fotos do site e do vídeo são de domínio público ou CC0.

## Histórico de estrelas

<a href="https://www.star-history.com/?repos=eyverode%2Fserapeo&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
   <img alt="Histórico de estrelas" src="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
 </picture>
</a>
