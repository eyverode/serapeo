<div align="center">
  <img src="marca/logo/icono.svg" alt="Serapeo" width="96">
  <h1>Serapeo</h1>
  <p><strong>留住原件。</strong></p>
  <p>一个 Chrome 扩展，保存你当前页面背后的原始照片、GIF、视频或文档，可逐个保存，也可一起打包为 ZIP。无需账号，没有自己的服务器，也没有统计。</p>

  <p>
    <a href="https://github.com/eyverode/serapeo/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/serapeo?style=flat-square&color=1735e6" alt="最新版本"></a>
    <img src="https://img.shields.io/badge/platform-Chrome%20%7C%20Edge%20%7C%20Brave-333?style=flat-square" alt="平台">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/serapeo?style=flat-square&color=333" alt="许可证: MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/serapeo/">网站</a> ·
    <a href="https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip">下载</a> ·
    <a href="#功能">功能</a> ·
    <a href="#安装">安装</a> ·
    <a href="#使用">使用</a> ·
    <a href="#从源码构建">从源码构建</a> ·
    <a href="https://github.com/eyverode/serapeo/issues">问题反馈</a>
  </p>

  <p><sub><a href="README.md">English</a> · 简体中文 · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.png" alt="Serapeo" width="100%">
</p>

## 为什么选择 Serapeo

网页通常只显示缩小后的照片，而流媒体视频没有可直接保存的文件。Serapeo 会请求原始文件，把页面上的全部内容集中到一个面板，并下载你勾选的项目。

| | Serapeo | 右键另存为 | 单独使用 yt-dlp |
| --- | --- | --- | --- |
| 页面显示缩小版时获取原图 | **可以** | 不行，只保存缩小版 | 专为视频设计 |
| 整页内容存成一个 ZIP | **可以** | 一次一个文件 | 不行 |
| Scribd、Google Docs、Drive 或 SlideShare 的文档 | **可以** | 不行 | 不行 |
| 流媒体视频（HLS 和 DASH） | **可以** | 不行 | 可以 |
| 按播放量或点赞为主页内容排序 | **可以** | 不行 | 只能筛选 |
| 使用方式 | 页面旁的面板 | 每个文件的右键菜单 | 终端命令 |

<sub>Serapeo 并不取代 yt-dlp：它正是 Serapeo 处理视频的引擎。在一次真实操作中，来自 Wikimedia Commons 的十个原始文件（122 MB）存成了一个 ZIP。</sub>

## 目录

- [为什么选择 Serapeo](#为什么选择-serapeo)
- [功能](#功能)
- [演示](#演示)
- [截图](#截图)
- [已保存](#已保存)
- [安装](#安装)
- [使用](#使用)
- [从源码构建](#从源码构建)
- [品牌](#品牌)
- [说明](#说明)
- [参与贡献](#参与贡献)
- [许可证](#许可证)
- [致谢](#致谢)
- [Star 历史](#star-历史)

## 功能

Serapeo 是一个带 **侧边栏** 的 Chrome 扩展。点击图标或按 `Alt+Shift+A` 打开后，它会列出当前标签页的图片、GIF 和视频，**先列出此刻已打开且可见的内容**，一键即可下载。它在你的浏览器中运行，没有自己的服务器，无需账号，也没有统计。界面为西班牙语。

**查找内容**
- **屏幕上（默认）**：**Lo que estás viendo**（你正在看的）显示遮住页面中心的内容：Instagram 短视频或轮播的预览、Wikipedia 的图片查看器、YouTube 播放器。它默认已勾选。**También en pantalla**（屏幕上的其他内容）列出其余可见内容。
- **档案卡**：每个文件都会划掉页面显示的尺寸，并给出背后的原件及其大小：~~330×385~~ **2369×2762**。网格按钮可切换为大缩略图。
- **整个页面**（*Cargar más → Toda la página*）：Serapeo 会替你滚动到底；你自己滚动时，它也会记住出现过的内容，即使网站已将其从页面移除。然后按 **Descargar** 保存整批文件。
- **Reels、Shorts 和视频**（*Cargar más*）：在个人主页、其 reels 标签页或平台的 reels 栏目中，加载最新的 50、100、200 或 500 条，或整个页面。然后按播放量、点赞、日期或时长排序，并用 *Duración* 只保留某个时长区间。支持 Instagram、TikTok、YouTube、X、Facebook、Threads 和 Pinterest。
- **筛选**：En pantalla（屏幕上）· Todo（全部）· Fotos（图片）· GIF · Vídeo（视频）· Documentos（文档）。**Filtrar** 打开排序、日期、播放量、时长，以及页面中每种格式的按钮（JPG、PNG、WebP、SVG、MP4…），可选一种或多种。隐藏的内容只在 *Todo* 中出现。每个标签页都会显示数量。
- **排序**（*Orden*）：播放量、点赞、评论、分享、收藏、高于作者平常水平、最新、最早或最大。**Fecha** 可限定时间段。只有页面提供了数据的排序才可选。启用排序后，文件按名次编号。
- **大图预览**：将鼠标移到缩略图上（面板或 **Guardados** 中），即可完整放大查看。如果它指向视频，会直接静音播放该视频，最高 720p。当前打开的视频会在面板中播放。网站拒绝时保留缩略图。链接是网页而不是文件时，需要安装视频引擎。
- **选择**：点选缩略图上的圆圈，按 **Descargar (N)**（下载）；缩略图上的 **↓** 只下载这一项。**Elegir**（选择）可一键勾选已打开的、全部、仅视频、仅图片或全不选。按住 **Shift** 点击另一个圆圈，可对中间的全部项目执行同样操作。**Elegir todo**（全选，或按 `Ctrl+A`）勾选整个标签页；未勾选任何内容时，按钮会变为 **Descargar todo (N)**（全部下载）。在 *Fotos*、*GIF* 和 *Documentos* 中，可选择打包为 ZIP 或分别保存。
- **已选内容**：**Ver elegidos** 只显示已勾选的项目，方便去掉不要的；**Quitar todos** 清空；**Guardar en** 存入现有或新建的文件夹，以后按主题下载。已下载或已保存的项目会显示小图标，下次访问时仍然保留。
- **在页面中定位**：点击缩略图，页面会滚动到该文件并高亮，即使网站已将其卸载。箭头按钮可返回顶部。
- **刷新**：切换标签页、URL 变化以及鼠标回到面板时，面板会自动重新读取。**↻**可强制刷新。
- **快捷键**：`Alt+Shift+A`（可在 `chrome://extensions/shortcuts` 修改）。

**文档**
- **能认出你打开的文档。** 打开 Google 文档、表格或幻灯片、Drive 文件、Scribd 或 SlideShare 阅读器、Dropbox、SharePoint、arXiv、GitHub 上的文件或 PDF 时，页面右下角和面板底部会出现 **Descargar**（下载）按钮。它会避开 Cookie 提示，点 × 可在该文档中隐藏。
- **Google 文档、表格和幻灯片** 可按你选的格式下载：PDF、DOCX、ODT、EPUB、TXT、Markdown、RTF、XLSX、CSV、ODS 或 PPTX，视文件而定，并记住上次的选择。
- **Drive 文件夹**：*Documentos* 标签页列出文件夹中显示的文件，勾选后一起打包为 ZIP 下载。
- **Scribd**：阅读器显示给你的每一页，可存为文字可搜索、可复制的 PDF、图片 ZIP 或纯文本。可以选择页码，例如 `1-5, 8`，也可以全部下载。被网站遮住的页面不会包含在内，并会告诉你有几页。
- **SlideShare 和 Issuu**：每张幻灯片或每一页都以网站显示的最大尺寸保存为 PDF、PPTX 或图片 ZIP。PPTX 中每张幻灯片都是图片，文字无法编辑。
- **Academia**：作者上传的 PDF。网站要求你已登录。
- **任何含文件链接的页面**：PDF、Word、Excel、PowerPoint、OpenDocument、EPUB、CSV、ZIP 等都会出现在 *Documentos* 中。如果链接其实是登录页，不会把它当成文档保存，面板会说明是哪一个失败了。
- **遵守的限制**：如果所有者在 Drive 关闭了下载，或网站遮住了页面，Serapeo 不会绕过。在 SlideShare 上，它保存的是你已经能看到的幻灯片，而不是作者的原文件。

**下载**
- **原始文件**：如果页面显示的是缩小版，例如 `photo?format=webp&w=400`，Serapeo 会请求原图（`photo`）；原图无响应时，下载页面上的版本。缩略图会标明真实格式。
- **图片、GIF 和直链视频** 保存到 `下载/Serapeo/<网站>/`。一次下载多个文件时会合并为一个 ZIP。图片取 `srcset` 中最大的候选。GIF 包括 X 用作 GIF 的 mp4 文件。
- **链接列表**（*Pegar enlaces*，链条图标）：可粘贴任意数量、任意网站的链接。最多八个视频同时以所选画质下载，其余排队。重复的链接只算一次，失败的会留在输入框中以便重试。在 Instagram 上，照片和私密账号需要已登录的会话。文档链接同样可用：Scribd、SlideShare、Issuu、Academia、Google Docs、Drive 和 arXiv。
- **视频**：任何网站的视频（不限社交网络）都交给自带的引擎（yt-dlp + ffmpeg），由浏览器自动启动和关闭。支持直链文件、HLS 和 DASH 流、嵌入的外站播放器，以及 YouTube、Instagram、TikTok、X、Facebook、Vimeo、Twitch、Reddit、Pinterest、Threads、Dailymotion 和 yt-dlp 支持的其他网站。每个视频最多分 16 段并行下载，多个视频同时下载时（最多八个）会分摊这些连接，最后合并。引擎会提前读取打开的视频和您勾选的视频，因此点击 **Descargar** 后立即开始。**Instagram** 无需登录即可达到 1080p；引擎无法读取的内容则使用浏览器中已登录的会话。
- **画质**（Calidad）：默认 *Máxima*，即网站提供的最高画质；也可限制为 4K 至 360p，体积更小、下载更快，并会记住选择。如果网站提供 AV1，限定画质时会使用它：分辨率相同，体积只有一半或更小。*Máxima* 优先使用 H.264，旧设备也能播放。
- **仅音频**（Solo audio）：打开的视频有声音时，第二个按钮只保存音频，原样复制（通常为 M4A）；网站将音视频分开提供时，不会下载画面。在画质菜单中选择 *Solo audio*，可对多个视频或粘贴的链接执行同样操作。
- **提前下载当前视频**（默认开启；Chrome 应用商店版默认关闭）：面板打开时，引擎会用少量连接提前下载正在观看的视频，不影响页面播放。点击 **Descargar** 时只需等待剩余部分。打开其他视频、下载其他内容或关闭面板时会丢弃；无人请求时最多下载 400 MB。即使最后不保存，也会消耗流量；可在 *Ajustes → Velocidad* 中关闭。

**整个页面和网站**
- **截图**（*Capturar*）：把打开的页面从头到尾保存为 PNG、JPG 或 PDF，页面在内部容器中滚动时也可以。
- **整个网站**（*Sitio entero, con sus archivos*）：给出一个网址，Serapeo 会在一个窗口中打开最多 50 个页面，逐页滚动到底，并为每页保存一个 ZIP：完整截图、按版块整理的原始图片和视频、字体、代码，以及记录每个文件来源的索引。滚动驱动的场景单独存放：十二个停靠点、每处的变化、完整的图像序列，以及可播放它们的页面。

**文件夹与文件名**
- **按作者分文件夹**（默认开启）：来自个人主页或频道的内容保存到各自的子文件夹，例如 `下载/Serapeo/instagram.com/ana/`。包含多位作者的 ZIP 内，每位作者各有一个文件夹。可在 *Ajustes → Carpetas* 中关闭。
- **文件名**：ZIP 和截图以页面网址命名，也可改用窗口标题（*Ajustes*）。
- **屏蔽 18+ 网站**（默认关闭）：在 *Ajustes → Contenido* 中开启后，Serapeo 在成人页面上不显示也不下载任何内容。判断依据是网址以及这些页面为家长过滤器提供的标签。

## 演示

https://github.com/user-attachments/assets/07dac7c2-fdaa-4313-870c-8a2f9e2364b3

<sub>时长 26 秒，英语配音。默认静音播放，请打开声音。[网站上](https://eyver.top/serapeo/#pelicula)有九种语言的字幕。</sub>

## 截图

<table>
  <tr>
    <td colspan="2" valign="top"><img src="docs/imagenes/pantallas-en.png" alt="三个真实场景：Wikipedia 上打开的照片及其原件、按播放量排序的 YouTube 频道、在 Scribd 打开的文档" width="100%"><br><sub>三个真实场景：Wikipedia 上打开的照片及其原件、按播放量排序的 YouTube 频道、在 Scribd 打开的文档</sub></td>
  </tr>
  <tr>
    <td width="30%" valign="top"><img src="docs/imagenes/demo.gif" alt="Serapeo 面板在 Wikimedia Commons 图库中：筛选 JPG、选中十张并存成 ZIP" width="100%"><br><sub>真实录制：来自 Wikimedia Commons 的十个原始文件，122 MB，存成一个 ZIP。</sub></td>
    <td width="70%" valign="top"><img src="docs/imagenes/portada-en.png" alt="Serapeo：留住原件。面板显示 Scribd 上打开的文档，以及划掉副本尺寸的照片" width="100%"><br><sub>Serapeo：留住原件。面板显示 Scribd 上打开的文档，以及划掉副本尺寸的照片</sub></td>
  </tr>
</table>

## 已保存

将鼠标悬停在图片、GIF、视频或音频上，即可添加到文件夹书签、将语音转写为与媒体同名的 TXT 或下载。视频支持下载原文件或仅保存 MP3。打开侧边栏中的 **Guardados**（已保存）可新建文件夹、搜索并定位文件。选中文本后，右键选择 **Guardar selección en Serapeo**，即可存入当前文件夹。

面板中的设置按钮用于控制页面上的图标：**所有页面**、**仅限个人主页**（默认；Instagram、TikTok、YouTube、X、Facebook、Threads 和 Pinterest 的账号主页及其 Reels、视频或照片标签页）或**不显示**。保存、转写和下载图标也可以分别关闭。已打开的标签页无需刷新即可生效。

“已保存”页面保存书签和选中的文本。转写文件以及从该页面下载的文件保存在 `下载/Serapeo/Biblioteca`。下载完成后会打开所在文件夹。MP3 转换和转写由引擎完成。各模型首次使用时下载，转写在本机运行。

在 **Guardados** 中可以全选文件夹、下载、批量移动或移除条目，也可以删除文件夹并将其内容转移到其他文件夹。移除条目会保留已下载的文件。

页面提供数据时，每个已保存的文件都会保留作者、播放量、点赞、评论和发布日期，并可按这些数据排序。在 **Acciones**（操作）中可添加标签和备注，也可以为所选的多个条目添加标签，并按标签筛选。

**Exportar a CSV** 将当前显示或选中的条目导出为 Excel 或 Google 表格可用的表格。**Hacer copia** 将全部内容及预览备份为 `下载/Serapeo` 中的 ZIP；**Restaurar copia** 可恢复备份，且不会改动已有条目。移除扩展会删除已保存的内容，请先备份。

### 研究账号

- **Vistas**（播放量）只保留超过指定播放量的内容，可从列表选择或自行输入，也可只看达到该账号平常水平 2、3 或 10 倍的内容。
- **Seguir**（关注）会记住该账号。再次访问时，**Solo nuevas** 只显示上次访问之后发布的内容。已关注的账号列在 Guardados 中。
- Guardados 中的 **Transcribir** 会逐个转写所选视频，并将文字保存在各条目中，因此可以搜索视频里说过的话。
- **Comparar ganchos** 按播放量列出这些视频前三秒所说的内容。

在 YouTube 上，语音按钮提供创作者字幕、自动字幕和可用的翻译字幕。无需下载视频即可导出 TXT 或 SRT。本地转写提供快速模式（Whisper Tiny）和高精度模式（Whisper Base）。

## 安装

<details open>
<summary><b>Chrome、Edge、Brave 和 Chromium</b></summary>

1. 下载 [**serapeo.zip**](https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip)（始终为最新版本） 并解压到一个会长期保留的文件夹（或克隆本仓库）。
2. 打开 `chrome://extensions` 并开启 **开发者模式**。
3. **加载已解压的扩展程序** → 选择解压后的文件夹（若为克隆，则选 `extension/`）。
4. 会自动打开一个标签页，引擎安装程序已下载好。运行一次即可：在 Linux 和 macOS 上粘贴页面显示的命令，在 Windows 上双击。大约需要一分钟，完成后扩展会自动继续。
5. 点击 Serapeo 图标或按 `Alt+Shift+A` 打开面板。

</details>

<details>
<summary><b>从 Copal 或 Keepit 升级</b></summary>

从旧名称 Copal 或 Keepit 升级：加载新文件夹即可。ID 不变，因此 Chrome 会替换旧版本，并保留已保存的内容和设置。新的下载保存到 `下载/Serapeo/`；旧文件夹保留在原处。已打开的标签页需要刷新。

</details>

<details>
<summary><b>重新安装视频引擎</b></summary>

重新安装引擎：*Ajustes → Motor de vídeo → Instalar o reparar*，或运行 `sh motor/instalar.sh`（Windows 上为 `motor\instalar.bat`）。

</details>

所有版本及各版本的更新内容见 [Releases](https://github.com/eyverode/serapeo/releases)。如要校验下载的文件，请与 `SHA256SUMS.txt` 对比：`sha256sum --check --ignore-missing SHA256SUMS.txt`。

更新时，用新 ZIP 中的文件替换文件夹里的文件，然后在 `chrome://extensions` 中点击重新加载。已保存的内容会保留。

## 使用

| 想要… | 这样做 |
| --- | --- |
| **保存当前打开的内容** | 按 `Alt+Shift+A`。打开的照片或视频已默认勾选，点击 **Descargar**。 |
| **保存当前打开的文档** | 点击页面右下角的 **Descargar** 按钮。▾ 可更换格式。 |
| **保存整个页面** | **Cargar más → Toda la página**，然后点击 **Descargar**。 |
| **保存页面中的所有文档** | **Documentos**，然后点击 **Descargar todo**。 |
| **找出某个主页最热门的短视频** | 打开其 reels 标签页，在 **Cargar más** 中加载最新的 50 至 500 条，再用 **Orden** 按播放量排序。 |
| **下载一组链接** | 点击链条图标 **Pegar enlaces**，一次全部粘贴。 |
| **只保存声音** | 下载按钮旁或画质菜单中的 **Solo audio**。 |
| **从头到尾截取网页** | **Capturar**，保存为 PNG、JPG 或 PDF。 |
| **复制整个网站** | **Sitio entero, con sus archivos**，然后输入网址。 |
| **留待以后处理** | 将鼠标悬停在内容上并收藏到文件夹，之后在 **Guardados** 中查看。 |
| **把语音转成文字** | 视频上的语音按钮，或 Guardados 中的 **Transcribir**。 |

界面为西班牙语，因此上面的名称就是你会看到的名称。

## 从源码构建

Serapeo 无需构建：克隆仓库，用**加载已解压的扩展程序**选择其 `extension` 文件夹即可。

```sh
git clone https://github.com/eyverode/serapeo.git
cd serapeo
node --test test/
```

本仓库中没有任何密钥或账号：扩展没有自己的服务器。

| 层 | 选择 |
| --- | --- |
| 扩展 | Chrome Manifest V3，原生 JavaScript，无框架、无构建 |
| 界面 | 侧边栏，无框架的 CSS，支持浅色与深色；Archivo |
| 下载 | `chrome.downloads` 和通过 Native Messaging 通信的 Python 引擎（yt-dlp、ffmpeg），保存到 `下载/Serapeo/<网站>/` |
| 单元测试 | `node --test test/`，无依赖 |
| 端到端 | Playwright，在 Chromium 中加载真实扩展 |

<details>
<summary><b>测试</b></summary>

纯函数测试：`node --test test/`。引擎：`python test/test_motor.py`。端到端（在 Chromium 中加载真实扩展并进行真实下载）：`PLAYWRIGHT_DIR=<含 playwright 的文件夹> node test/e2e.mjs`, `node test/e2e-documentos.mjs`、`node test/e2e-elegir.mjs` 和 `node test/e2e-lote.mjs`。在十个真实网站上测试：`PLAYWRIGHT_DIR=<含 playwright 的文件夹> node test/sitios.mjs`。截图：`PLAYWRIGHT_DIR=<含 playwright 的文件夹> node test/capturas.mjs`。README 图片用 `node docs/fuente/generar.mjs` 重新生成。

</details>

<details>
<summary><b>工作原理</b></summary>

- **读取**：每次读取时，`panel.js` 会把 `medios.js` 和 `recolector.js` 注入当前标签页。收集器会收集 `<img>`（含 `srcset` 和 `<picture>`）、`<video>` 及其封面、嵌入播放器、CSS 背景、指向媒体文件的链接以及 `og:image`/`og:video` 标签。小于 64 px 的图标和头像以及重复的 URL 会被丢弃。
- **已打开的内容**：遮住屏幕中心的可见对话框（Instagram 预览、灯箱），否则取位于中心、含有媒体的区块。其中只有落在其边框内的内容才算可见，因此轮播中的其他照片不会计入。Cookie 提示不算已打开。
- **默认顺序**：先已打开，再可见，然后是离中心更近、尺寸更大的。每个页面最多 5,000 项。
- **数据**：`cosecha.js` 从每张卡片的文字中读取。在 Instagram、Threads、TikTok、X、Facebook 和 Pinterest 上，`interceptor.js` 还会复制网站自己已请求到的响应，自身不发出任何请求。数据只留在标签页中，关闭后即清除。
- **文件名**：取自 URL，去掉特殊字符和控制字符。只保留媒体扩展名（`jpg`、`png`、`gif`、`webp`、`avif`、`bmp`、`mp4`、`webm`、`mov`、`m4v`、`ogv`）；其他扩展名（如 `.exe`）会被替换为其类型对应的扩展名。
- **流媒体**：`background.js` 在内存中记录每个标签页请求的 HLS/DASH 列表；当 yt-dlp 不认识该网站时，引擎会下载这些列表。引擎通过 Native Messaging 通信：不开放任何端口，只有本扩展能使用它。
- **安全**：收集器会丢弃指向内网的 URL（`localhost`、`127.*`、`10.*`、`192.168.*`、`172.16-31.*`、`169.254.*` 以及不含点的主机名），除非它与页面是同一主机；过大的 URL（超过 8,192 个字符，`data:` 图片为 2 MB）也会被丢弃。网页无法让 Serapeo 去请求你的路由器或云元数据服务。只接受 `http`、`https` 和 `data:image` 的 URL。
- **权限**：
  - `sidePanel`：侧边栏。
  - `scripting`：把收集器注入当前标签页。
  - `downloads`：把文件保存到 `下载/Serapeo/`。
  - `nativeMessaging`：与你电脑上的引擎通信。
  - `webRequest`：查看页面请求了哪些视频列表。只观察，不修改也不拦截。
  - `storage`：在内存中保存这些列表，直到页面变化或浏览器关闭。
  - `<all_urls>`（站点访问）：标签页变化时无需你点击即可重新读取当前标签页，因此需要它。代价是：安装期间 Serapeo 可以读取你访问的任何页面；它只列出媒体和视频流，除了你自己电脑上的引擎，以及在下载 Instagram 视频时把其编号发给 Instagram 本身之外，不会向任何地方发送任何内容。面板打开时，引擎会提前读取当前视频的页面，因此在你点击之前就会访问该网站；按下按钮之前不会保存任何内容。
  - 不请求 `tabs` 权限。

</details>

<details>
<summary><b>文件</b></summary>

| 文件 | 作用 |
| --- | --- |
| `extension/manifest.json` | Manifest V3：侧边栏、`Alt+Shift+A` 快捷键和权限 |
| `extension/background.js` | 让图标打开侧边栏，并记录每个标签页的视频列表 |
| `extension/motor/` | 视频引擎（`motor.py`）和安装程序 |
| `extension/instalar.html/css/js`、`extension/instalador.js`、`extension/motor-listo.js` | 启用视频的页面、它生成的安装程序，以及检查引擎是否响应 |
| `extension/tokens.css` | 所有页面的颜色、字体和阴影 |
| `extension/panel.html/css/js` | 面板：筛选、缩略图、选择、下载以及对引擎的调用 |
| `extension/medios.js` | 纯函数：平台、最佳 `srcset`、类型、流媒体、内网、排序和文件名 |
| `extension/documentos.js` | 根据地址识别文档，了解其格式，并检查收到的确实是文件 |
| `extension/cosecha.js` | 常驻每个页面：记住滚动时加载的内容，并读取每张卡片的数据 |
| `extension/interceptor.js`、`extension/cifras.js` | 在六个社交网络上，从网站已收到的响应中读取播放量、点赞、日期和原始文件 |
| `extension/zip.js` | 将多个下载合并为一个 ZIP，不依赖任何库 |
| `extension/captura.js`, `extension/jpeg.js`, `extension/pptx.js` | 截取页面或阅读器中的每一页，多线程压缩并生成 PDF 或 PPTX |
| `extension/recolector.js` | 注入页面：定位已打开的媒体并收集所有项目 |
| `extension/fonts/` | Archivo 及其许可 |
| `extension/iconos/` | `serapeo.svg` 和 PNG 图标 |
| `marca/` | 标志、设计变量、品牌指南和视频 |
| `test/` | 单元测试、端到端测试、真实网站测试和截图脚本 |
| `docs/` | [网站](https://eyver.top/p/serapeo/)、README 图片（`docs/imagenes/`）及其生成源（`docs/fuente/`） |

</details>

## 品牌

塞拉比尤姆（Serapeo）是亚历山大城的神庙，曾收藏该城图书馆的一部分藏书。盖伦记载，该城会征收每艘船上的书籍：原件留下，抄本还给主人。这个扩展把它反了过来。标志是由两半组成的 **S**：副本与原件。

<p align="center">
  <img src="docs/imagenes/paleta-en.png" alt="Serapeo 调色板：印章蓝、墨、天蓝、灰、线、雾和白" width="760">
</p>

- **文件**：[标志与图形](./marca/logo)（SVG 和 PNG，浅色、深色与单色）、[设计变量](./marca/tokens)（CSS 和 DTCG）、[品牌指南（PDF，英文）](./marca/manual/serapeo-guidelines.pdf)和三种尺寸的[广告图](./docs/imagenes/anuncios)。
- **颜色**：**印章蓝** `#1735E6` 用于主按钮、选中内容和原件尺寸，上面始终配白色。墨 `#0B1333`，天蓝 `#A9BAFF`，灰 `#555D7A`，线 `#E2E5EE`，雾 `#F0F1F5`，以及白色。
- **深色模式**：面板跟随浏览器：背景 `#0A0F24`，表面 `#121833` 和 `#1A2140`，文字 `#EEF1FF`。
- **字体**：Archivo。标题用 800 字重，字距很紧。随扩展附带，见 [`fonts/`](extension/fonts/)。

## 说明

- 视频引擎只需安装一次，装在你的用户文件夹中，支持 Linux、macOS 和 Windows。Chrome 不允许扩展运行程序，所以这一步由你完成：扩展会下载安装程序并打开说明页面。安装之前，图片和 GIF 照常下载，你请求的视频会等待引擎就绪。已在 Linux 上测试；macOS 和 Windows 尚未测试。
- 无法下载受 DRM 保护的视频（Netflix、Disney+ 等）、直播，以及需要登录网站才能观看的视频（Instagram 除外）。Vimeo 的许多视频现在也要求登录。
- Scribd 的 PDF 由每页图像加文字生成，阅读和搜索都没问题，但不是作者上传的原文件。需付费才显示的页面绝不会被揭开。
- Google Docs、Drive、Scribd、SlideShare 和 arXiv 于 2026 年 12 月在未登录状态下实测通过。Dropbox、SharePoint 和 Drive 私有文件尚未测试。Issuu、Academia 以及提速后的 Scribd 和 SlideShare 下载仅用模拟页面测试过。
- Chrome 不允许读取某些页面：设置页、应用商店、PDF 和新标签页。面板会给出提示。
- Serapeo 无法列出页面从未加载的内容：如果信息流中断并要求登录，就到此为止。隐藏的点赞数无法得知，排在最后。
- Instagram、TikTok、X、Facebook 和 Pinterest 的数据用模拟页面测试，未使用已登录的账号。YouTube、Cosmos、Dribbble、Pinterest 图片和 Wikimedia Commons 于 2026 年 12 月在真实网站上验证。
- Instagram 不会在主页的 reels 标签页中提供时长：请先加载帖子标签页，或在那里按播放量排序。无限滚动的页面最多截取 200,000 像素，过高的页面会分成多张图片。如果 Chrome 无法读取某一部分（较重的视频或 3D），截图会继续，并在该处标注 *Aquí va el scrollytelling*。
- “整个网站”是任何访客都能看到的内容：不含服务器代码、需要登录的页面和 DRM 视频。工作时窗口须保持可见，因为 Chrome 每秒只允许两次截图。下载的内容仍归其所有者所有。
- 一个 ZIP 最多 4 GB，更大的批次请少选一些文件。
- 在 Instagram 上，公开视频无需登录即可下载。照片和私密账号需要已登录的会话，否则返回 401。自动测试使用模拟页面；真实网站已用五个公开短视频以 1080p 验证，可能随时变动。
- 侧边栏：端到端测试和截图是在 Chromium 中加载扩展完成的。

## 参与贡献

发现 Serapeo 在某个网页上有遗漏？请[提交 issue](https://github.com/eyverode/serapeo/issues) 并附上网址。欢迎提交 pull request，提交前请先运行单元测试。具体方法见 [Contributing](CONTRIBUTING.md)（英文）。如要报告安全漏洞，请按照[安全政策](SECURITY.md)私下提交，切勿公开发 issue。

## 许可证

Serapeo 采用 [MIT](LICENSE) 许可证。

## 致谢

- [yt-dlp](https://github.com/yt-dlp/yt-dlp) 和 [ffmpeg](https://ffmpeg.org/) 用于视频，由安装程序下载，不包含在本仓库中。
- Archivo 是开源字体（[SIL OFL](extension/fonts/OFL-archivo.txt)）。
- 影片音乐：[Kevin MacLeod](https://incompetech.com/music/royalty-free/) 的 “Neon Laser Horizon”，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，经过剪短并与旁白和音效混合。旁白由 ElevenLabs 制作。
- 网站的玻璃导航栏使用 Liquid Glass 的 `svgGlass`（[MIT](docs/licenses/liquid-glass-MIT.txt)）。
- 截图均为公开页面的真实截图：Wikipedia（Wilfredo Rodríguez 拍摄的孔雀照片，CC0）、YouTube 上的 Blender 频道，以及 [commons.wikimedia.org](https://commons.wikimedia.org/wiki/Commons:Featured_pictures/Places/Natural/Iceland) 的冰岛照片，作者：Chmee2 (CC BY 3.0), Ira Goldstein (CC BY-SA 3.0), Jakub Hałun (CC BY 4.0), Martin Falbisoner (CC BY-SA 4.0), Roger McLassus (CC BY-SA 3.0), ThibautRe (CC BY-SA 4.0), Bar Harel (CC BY-SA 4.0), Villy Fink Isaksen (CC BY-SA 4.0)。网站和视频中的其他照片属于公有领域或采用 CC0。

## Star 历史

<a href="https://www.star-history.com/?repos=eyverode%2Fserapeo&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
   <img alt="Star 历史" src="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
 </picture>
</a>
