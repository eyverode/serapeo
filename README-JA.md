<div align="center">
  <img src="marca/logo/icono.svg" alt="Serapeo" width="96">
  <h1>Serapeo</h1>
  <p><strong>原本を手元に。</strong></p>
  <p>開いているページの写真、GIF、動画、文書の原本を、1件ずつ、またはまとめて ZIP で保存する Chrome 拡張機能です。アカウントも独自のサーバーもアクセス解析もありません。</p>

  <p>
    <a href="https://github.com/eyverode/serapeo/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/serapeo?style=flat-square&color=1735e6" alt="最新リリース"></a>
    <img src="https://img.shields.io/badge/platform-Chrome%20%7C%20Edge%20%7C%20Brave-333?style=flat-square" alt="対応ブラウザ">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/serapeo?style=flat-square&color=333" alt="ライセンス：MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/serapeo/">ウェブサイト</a> ·
    <a href="https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip">ダウンロード</a> ·
    <a href="#機能">機能</a> ·
    <a href="#インストール">インストール</a> ·
    <a href="#使い方">使い方</a> ·
    <a href="#ソースからのビルド">ソースからのビルド</a> ·
    <a href="https://github.com/eyverode/serapeo/issues">Issues</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · 日本語 · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.png" alt="Serapeo" width="100%">
</p>

## Serapeo を選ぶ理由

Web ページに表示される写真はたいてい縮小されたコピーで、ストリーミング動画には保存できるファイルがありません。Serapeo は原本を取得し、ページ上のすべてを1つのパネルにまとめ、チェックしたものをダウンロードします。

| | Serapeo | 右クリックして保存 | yt-dlp 単体 |
| --- | --- | --- | --- |
| ページに縮小コピーが表示されている写真の原本 | **はい** | いいえ、コピーが保存される | 動画向け |
| ページ上のすべてを1つの ZIP に | **はい** | 1ファイルずつ | いいえ |
| Scribd、Google ドキュメント、ドライブ、SlideShare の文書 | **はい** | いいえ | いいえ |
| ストリーミング動画（HLS と DASH） | **はい** | いいえ | はい |
| プロフィールを再生数やいいね数で並べ替え | **はい** | いいえ | 絞り込みのみ |
| 使い方 | ページ横のパネル | ファイルごとのメニュー | 端末でコマンドを入力 |

<sub>Serapeo は yt-dlp の代わりではありません。動画のエンジンとして yt-dlp を使っています。実際の実行では、Wikimedia Commons の原本10点、122 MB が1つの ZIP にまとまりました。</sub>

## 目次

- [Serapeo を選ぶ理由](#serapeo-を選ぶ理由)
- [機能](#機能)
- [デモ](#デモ)
- [スクリーンショット](#スクリーンショット)
- [保存した項目](#保存した項目)
- [インストール](#インストール)
- [使い方](#使い方)
- [ソースからのビルド](#ソースからのビルド)
- [ブランド](#ブランド)
- [注意事項](#注意事項)
- [コントリビューション](#コントリビューション)
- [ライセンス](#ライセンス)
- [謝辞](#謝辞)
- [Star の推移](#star-の推移)

## 機能

Serapeo は<b>サイドパネル</b>を備えた Chrome 拡張機能です。アイコンか `Alt+Shift+A` で開くと、現在のタブの画像、GIF、動画が、<b>いま開いて見えているものから順に</b>一覧表示されます。ワンクリックでダウンロードできます。ブラウザ内で動作し、独自のサーバーもアカウントもアクセス解析もありません。画面の言語はスペイン語です。

**目的のものを探す**
- **画面内（初期設定）**：**Lo que estás viendo**（「いま見ているもの」）には、ページの中央を占めているもの（Instagram のリールやカルーセルのプレビュー、Wikipedia の写真ビューアー、YouTube のプレーヤーなど）が表示されます。最初からチェックが入っています。**También en pantalla**（「画面内のその他」）には、ほかに見えているものが並びます。
- **記録**：各タイルには、ページに表示されていた内容が取り消し線付きで、その奥にある原本がサイズ付きで示されます：~~330×385~~ **2369×2762**。グリッドのボタンで大きなサムネイル表示に切り替わります。
- **ページ全体**（*Cargar más → Toda la página*）：Serapeo が代わりに末尾までスクロールします。また、ご自身がスクロールする間に通過したものを、サイトがページから削除しても記憶しておきます。その後 **Descargar** ですべて保存します。
- **リール、ショート、動画**（*Cargar más*）：プロフィール、そのリールタブ、またはサイトのリールフィードで、最新の50、100、200、500件、またはページ全体を読み込みます。その後、再生数、いいね数、日付、長さで並べ替え、*Duración* で範囲を絞り込めます。Instagram、TikTok、YouTube、X、Facebook、Threads、Pinterest に対応します。
- **フィルター**：En pantalla · Todo（すべて） · Fotos · GIF · Vídeo · Documentos。**Filtrar** を開くと、並び順、日付、再生数、長さと、ページで見つかった形式ごとのボタン（JPG、PNG、WebP、SVG、MP4 など）が表示されます。複数選択もできます。非表示のメディアは *Todo* にだけ表示されます。各タブには件数が表示されます。
- **並び順**（*Orden*）：再生数、いいね、コメント、共有、保存の多い順、投稿者の通常の数値を上回る順、新しい順、古い順、大きい順。**Fecha** で期間を絞ります。選べるのは、ページにデータがある並び順だけです。並び順を指定すると、ファイルには順位の番号が付きます。
- **大きなプレビュー**：ここや **Guardados** でタイルにポインターを合わせると、全体を大きく表示します。動画につながる場合は、動画そのものが音声なしで最大 720p で再生されます。開いている動画は、パネル内でそのまま再生されます。サイトが拒否した場合はサムネイルのままです。ファイル本体ではないページには、エンジンが必要です。
- **選択**：必要なタイルの丸にチェックを入れて **Descargar (N)** を押します。タイルの **↓** は、その1件だけをダウンロードします。**Elegir** を使うと、開いているもの、すべて、動画のみ、画像のみ、または選択なしをワンクリックで指定できます。別の丸を **Shift + クリック**すると、間のすべてに同じ操作が適用されます。**Elegir todo**（または `Ctrl+A`）でタブ全体を選択します。何も選択していないときは、ボタンが **Descargar todo (N)** になります。*Fotos*、*GIF*、*Documentos* では、ZIP にまとめるか個別のファイルにするかを選べます。
- **選んだもの**：**Ver elegidos** はチェックしたものだけを表示して、不要なものを外せます。**Quitar todos** で選択を解除し、**Guardar en** で既存または新規のフォルダーに保存して、後でテーマごとにダウンロードできます。ダウンロードや保存が済んだものには、後で訪れたときも小さなアイコンが付きます。
- **ページ上で探す**：タイルをクリックすると、ページがそのファイルまでスクロールして枠で囲みます。サイトがすでに読み込みを解除していても同様です。矢印ボタンで先頭に戻ります。
- **更新**：タブを切り替えたとき、URL が変わったとき、ポインターがパネルに戻ったときに、パネルは自動で読み直します。**↻** で強制的に更新します。
- **ショートカット**：`Alt+Shift+A`（`chrome://extensions/shortcuts` で変更できます）。

**文書**
- **開いている文書を認識します。** Google ドキュメント、スプレッドシート、スライドのファイル、ドライブのファイル、Scribd や SlideShare のビューアー、Dropbox、SharePoint、arXiv、GitHub 上のファイル、PDF では、ページの右下とパネルの下部に **Descargar** ボタンが表示されます。Cookie の通知を避けて配置され、× でその文書では非表示にできます。
- **Google ドキュメント、スプレッドシート、スライド**は、選んだ形式で取得できます。ファイルに応じて PDF、DOCX、ODT、EPUB、TXT、Markdown、RTF、XLSX、CSV、ODS、PPTX です。前回の選択は記憶されます。
- **ドライブのフォルダー**：*Documentos* タブにフォルダーの内容が一覧表示され、チェックしたファイルをまとめて ZIP でダウンロードします。
- **Scribd**：ビューアーに表示される全ページを、検索やコピーのできる PDF、画像の ZIP、またはテキストのみで保存します。`1-5, 8` のようにページを選ぶことも、すべて保存することもできます。サイトが隠しているページは含めず、その数を知らせます。
- **SlideShare と Issuu**：各スライドやページを、サイトが表示する最大サイズで、PDF、PPTX、または画像の ZIP にします。PPTX の各スライドは画像なので、テキストは編集できません。
- **Academia**：著者がアップロードした PDF です。サイトへのサインインが必要です。
- **ファイルへのリンクがあるページ**：PDF、Word、Excel、PowerPoint、OpenDocument、EPUB、CSV、ZIP などが *Documentos* に表示されます。リンク先がサインインページだった場合、文書として保存することはせず、どれが失敗したかをパネルに表示します。
- **守る制限**：所有者がドライブでダウンロードを無効にしている場合や、サイトがページを隠している場合、Serapeo はそれを回避しません。SlideShare では、すでに見えているスライドを保存します。投稿者のファイルそのものではありません。

**ダウンロード**
- **原本**：ページに `photo?format=webp&w=400` のような縮小コピーが表示されている場合、Serapeo は原本（`photo`）を取得します。原本が応答しない場合は、ページ上のコピーをダウンロードします。タイルには実際の形式が表示されます。
- **画像、GIF、直接の動画ファイル**は `Downloads/Serapeo/<site>/` にダウンロードします。複数のファイルは1つの ZIP にまとまります。画像は `srcset` の中で最も大きい候補を使います。GIF には、X が GIF に使う mp4 ファイルも含まれます。
- **リンクの一覧**（*Pegar enlaces*、鎖のアイコン）：どのサイトのリンクでも、好きなだけ貼り付けられます。最大8本の動画を選んだ画質で同時にダウンロードし、残りは順番を待ちます。重複したリンクは1件と数え、失敗したものは欄に残るので再試行できます。Instagram の写真と非公開の投稿には、サインイン済みのセッションが必要です。文書のリンクも使えます：Scribd、SlideShare、Issuu、Academia、Google ドキュメント、ドライブ、arXiv。
- **動画**は、SNS かどうかを問わずどのサイトのものでも、同梱のエンジン（yt-dlp + ffmpeg）が処理します。ブラウザがエンジンを自動で起動し、停止します。直接のファイル、HLS と DASH のストリーム、別サイトから埋め込まれたプレーヤー、YouTube、Instagram、TikTok、X、Facebook、Vimeo、Twitch、Reddit、Pinterest、Threads、Dailymotion のページなど、yt-dlp が対応するものすべてです。各動画は最大16の並列パートでダウンロードし（複数の動画を同時に、最大8本ダウンロードする場合は分け合います）、最後に結合します。エンジンは開いている動画とチェックした動画を事前に読み取るため、**Descargar** はすぐに始まります。**Instagram** はサインインなしで最大 1080p です。エンジンが読み取れないものは、ブラウザで開いているセッションから取得します。
- **画質**（*Calidad*）：初期設定は *Máxima* で、サイトにある最高画質です。4K から 360p までの上限を選ぶと、サイズが小さくなり速くダウンロードできます。選択は記憶されます。サイトが AV1 を提供している場合、上限を指定すると AV1 を使います。解像度は同じで、サイズは約半分以下です。*Máxima* は、古い端末でも再生できる H.264 を優先します。
- **音声のみ**（*Solo audio*）：開いている動画に音声がある場合、2つ目のボタンで音声だけを保存します。サイトが映像と分けて配信していれば、映像をダウンロードせず、そのままコピーします（通常は M4A）。複数の動画や貼り付けたリンクに適用するには、画質メニューで *Solo audio* を選びます。
- **先行ダウンロード**（初期設定はオン。Chrome ウェブストア版ではオフ）：パネルを開いていると、エンジンは開いている動画を少ない接続数で先にダウンロードするため、ページの再生は続きます。**Descargar** を押したら、残りを待つだけです。別の動画を開く、別のものをダウンロードする、パネルを閉じるといった場合は破棄し、要求がなければ 400 MB で停止します。動画を保存しなくてもデータ通信が発生します。*Ajustes → Velocidad* でオフにできます。

**ページ全体とサイト全体**
- **キャプチャ**（*Capturar*）：開いているページを上から下まで PNG、JPG、PDF で保存します。枠の中でスクロールするページにも対応します。
- **サイト全体**（*Sitio entero, con sus archivos*）：アドレスを指定すると、Serapeo がそのサイトの最大50ページをウィンドウで開き、それぞれをスクロールして、ページごとに1つの ZIP を保存します。中身は、全体のキャプチャ、セクション別に整理した画像と動画の原本、フォント、コード、各ファイルの取得元を記した索引です。スクロール連動の演出は分解して保存します。12か所の停止位置、各位置で動くもの、完全な連番画像と、それを再生するページです。

**フォルダーと名前**
- **投稿者ごとのフォルダー**（初期設定はオン）：プロフィールやチャンネルから取得したものは、`Downloads/Serapeo/instagram.com/ana/` のような専用のサブフォルダーに入ります。複数の投稿者を含む ZIP には、中にそれぞれのフォルダーができます。*Ajustes → Carpetas* でオフにできます。
- **ファイル名**：ZIP とキャプチャには、ページのアドレス、またはウィンドウのタイトルから名前を付けます（*Ajustes*）。
- **18歳以上向けサイトのブロック**（初期設定はオフ）：*Ajustes → Contenido* でオンにすると、Serapeo は成人向けページで何も表示せず、ダウンロードもしません。アドレスと、そうしたページがペアレンタルフィルター向けに付けているラベルで判定します。

## デモ

https://github.com/user-attachments/assets/07dac7c2-fdaa-4313-870c-8a2f9e2364b3

<sub>26秒、英語音声。最初は消音なので、音を出してご覧ください。9言語の字幕付きは[ウェブサイト](https://eyver.top/serapeo/#pelicula)で見られます。</sub>

## スクリーンショット

<table>
  <tr>
    <td colspan="2" valign="top"><img src="docs/imagenes/pantallas-en.png" alt="3つの実例：Wikipedia で開いた写真とその原本、再生数順に並べた YouTube チャンネル、Scribd で開いた文書" width="100%"><br><sub>3つの実例：Wikipedia で開いた写真とその原本、再生数順に並べた YouTube チャンネル、Scribd で開いた文書</sub></td>
  </tr>
  <tr>
    <td width="30%" valign="top"><img src="docs/imagenes/demo.gif" alt="Wikimedia Commons のギャラリーで動く Serapeo のパネル：JPG で絞り込み、10点を選んで ZIP に保存する" width="100%"><br><sub>実際の録画：Wikimedia Commons の原本10点、122 MB を1つの ZIP に。</sub></td>
    <td width="70%" valign="top"><img src="docs/imagenes/portada-en.png" alt="Serapeo：原本を手元に。Scribd で開いた文書と、コピーに取り消し線が引かれた写真を表示するパネル" width="100%"><br><sub>Serapeo：原本を手元に。Scribd で開いた文書と、コピーに取り消し線が引かれた写真を表示するパネル</sub></td>
  </tr>
</table>

## 保存した項目

画像、GIF、動画、音声にポインターを合わせると、名前を付けたフォルダーにブックマークする、音声を文字起こしして同じ名前の TXT にする、ダウンロードする、といった操作ができます。動画のダウンロードでは、原本か MP3 音声を選べます。サイドパネルで **Guardados**（保存済み）を開くと、フォルダーの作成、保存項目の検索、ファイルの場所の表示ができます。選択したテキストを右クリックして **Guardar selección en Serapeo** を選ぶと、使用中のフォルダーに保存します。

パネルの設定ボタンで、ページ上に表示するアイコンを制御します。**すべてのページ**、**プロフィールのみ**（初期設定。Instagram、TikTok、YouTube、X、Facebook、Threads、Pinterest のアカウントと、そのリール、動画、写真のタブ）、**表示しない**から選びます。保存、文字起こし、ダウンロードは個別にオフにすることもできます。開いているタブには、再読み込みなしで反映されます。

Guardados には、ブックマークと選択したテキストが保存されます。そこから作成した文字起こしとダウンロードは、`Downloads/Serapeo/Biblioteca` に保存します。ダウンロードが終わるとファイルマネージャーが開きます。エンジンは MP3 への変換と文字起こしをローカルで行います。各モデルは初回使用時にダウンロードします。処理はお使いのコンピューター上で実行されます。

**Guardados** では、フォルダー全体を選択してダウンロードする、複数の項目を移動・削除する、フォルダーを削除して中身を別の場所に移す、といった操作ができます。項目を削除しても、ダウンロードしたファイルはディスクに残ります。

保存した各ファイルには、ページに情報があれば、投稿者、再生数、いいね数、コメント数、公開日が記録され、ページはそのどれでも並べ替えられます。**Acciones** からタグとメモを追加するか、選択したもの全体にタグを付けて、タグで絞り込めます。

**Exportar a CSV** は、画面上の内容または選択したものを、Excel や Google スプレッドシート向けの表に書き出します。**Hacer copia** は、保存したすべてをプレビューとともに `Downloads/Serapeo` の ZIP に書き出します。**Restaurar copia** はそれを復元し、すでにあるものには手を付けません。拡張機能を削除すると保存内容も消えるため、先にコピーを作成してください。

### プロフィールの調査

- **Vistas** は、一覧から選んだ、または自分で指定した再生数を超えるもの、あるいはそのアカウントの通常より2倍、3倍、10倍伸びたものだけを残します。
- **Seguir** はプロフィールを記憶します。再訪したとき、**Solo nuevas** は前回の訪問以降に公開されたものだけを表示します。フォロー中のプロフィールは Guardados に一覧表示されます。
- Guardados の **Transcribir** は、選択した動画を1本ずつ処理してテキストを各動画に保存するため、検索で発言内容が見つかります。
- **Comparar ganchos** は、それらの動画の最初の3秒で語られる内容を、再生数順に一覧表示します。

YouTube では、音声ボタンから投稿者の字幕、自動字幕、利用できる翻訳を選べます。動画をダウンロードせずに TXT や SRT を書き出せます。ローカルの文字起こしには、高速モード（Whisper Tiny）と、より正確なモード（Whisper Base）があります。

## インストール

<details open>
<summary><b>Chrome、Edge、Brave、Chromium</b></summary>

1. [**serapeo.zip**](https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip)（常に最新版）をダウンロードし、残しておくフォルダーに展開します（またはこのリポジトリをクローンします）。
2. `chrome://extensions` を開き、**デベロッパー モード**をオンにします。
3. **パッケージ化されていない拡張機能を読み込む** → 展開したフォルダーを選びます（クローンした場合は `extension/`）。
4. エンジンのインストーラーをダウンロード済みのタブが自動で開きます。一度だけ実行してください。Linux と macOS では表示されるコマンドを貼り付け、Windows ではダブルクリックします。約1分かかり、その後は拡張機能が自動で続行します。
5. Serapeo のアイコンをクリックするか `Alt+Shift+A` を押して、パネルを開きます。

</details>

<details>
<summary><b>Copal や Keepit からの移行</b></summary>

以前の名前である Copal や Keepit をお使いの場合は、新しいフォルダーを読み込んでください。ID が同じなので、Chrome は古いものを置き換え、保存した項目と設定は残ります。新しいダウンロードは `Downloads/Serapeo/` に入り、古いフォルダーはそのまま残ります。すでに開いていたタブは再読み込みしてください。

</details>

<details>
<summary><b>動画エンジンの再インストール</b></summary>

エンジンを再インストールするには、*Ajustes → Motor de vídeo → Instalar o reparar* を使うか、`sh motor/instalar.sh`（Windows では `motor\instalar.bat`）を実行します。

</details>

すべてのバージョンとそれぞれの変更点は [Releases](https://github.com/eyverode/serapeo/releases) にあります。ダウンロードしたファイルは、`SHA256SUMS.txt` と照合して確認できます：`sha256sum --check --ignore-missing SHA256SUMS.txt`。

更新するには、フォルダー内のファイルを新しい ZIP のファイルに置き換え、`chrome://extensions` で再読み込みを押します。保存した内容は残ります。

## 使い方

| やりたいこと | 操作 |
| --- | --- |
| **開いているものを保存する** | `Alt+Shift+A` を押します。開いている写真や動画にはチェックが入っています。**Descargar** を押します。 |
| **開いている文書を保存する** | ページ右下の **Descargar** ボタンを押します。▾ で形式を変更します。 |
| **ページ全体を保存する** | **Cargar más → Toda la página** の後、**Descargar**。 |
| **ページ内の文書をすべて保存する** | **Documentos** の後、**Descargar todo**。 |
| **プロフィールの人気リールを取得する** | リールタブを開き、**Cargar más** で最新の50～500件を読み込み、**Orden** で再生数順に並べ替えます。 |
| **リンクの一覧をダウンロードする** | 鎖のアイコン、**Pegar enlaces** で、まとめて貼り付けます。 |
| **音声だけを保存する** | ダウンロードボタンの横、または画質メニューの **Solo audio**。 |
| **ページを上から下までキャプチャする** | **Capturar** で、PNG、JPG、PDF。 |
| **サイト全体をコピーする** | **Sitio entero, con sus archivos** とそのアドレス。 |
| **後で使うものを取っておく** | ポインターを合わせてフォルダーにブックマークします。**Guardados** で保管されます。 |
| **発言をテキストにする** | 動画上の音声ボタン、または Guardados の **Transcribir**。 |

画面はスペイン語なので、上記の名称がそのまま表示されます。

## ソースからのビルド

Serapeo にはビルド工程がありません。リポジトリをクローンし、`extension` フォルダーを**パッケージ化されていない拡張機能を読み込む**で読み込みます。

```sh
git clone https://github.com/eyverode/serapeo.git
cd serapeo
node --test test/
```

このリポジトリにはキーもアカウントも置いていません。拡張機能には独自のサーバーがありません。

| レイヤー | 採用技術 |
| --- | --- |
| 拡張機能 | Chrome Manifest V3、素の JavaScript、フレームワークもビルドもなし |
| UI | サイドパネル、素の CSS、ライトとダーク、Archivo |
| ダウンロード | `chrome.downloads` と、Native Messaging 経由の Python エンジン（yt-dlp、ffmpeg）。保存先は `Downloads/Serapeo/<site>/` |
| 単体テスト | `node --test test/`、依存関係なし |
| エンドツーエンド | 実際の拡張機能を Chromium に読み込んだ Playwright |

<details>
<summary><b>テスト</b></summary>

純粋関数のテスト：`node --test test/`。エンジン：`python test/test_motor.py`。エンドツーエンド（Chromium の実際の拡張機能と実際のダウンロード）：`PLAYWRIGHT_DIR=<folder with playwright> node test/e2e.mjs`、`node test/e2e-documentos.mjs`、`node test/e2e-elegir.mjs`、`node test/e2e-lote.mjs`。実在の10サイトに対して：`PLAYWRIGHT_DIR=<folder with playwright> node test/sitios.mjs`。スクリーンショット：`PLAYWRIGHT_DIR=<folder with playwright> node test/capturas.mjs`。README の画像は `node docs/fuente/generar.mjs` で再生成します。

</details>

<details>
<summary><b>仕組み</b></summary>

- **読み取り**：読み取りのたびに、`panel.js` が `medios.js` と `recolector.js` を現在のタブに注入します。収集スクリプトは、`<img>`（`srcset` と `<picture>` を含む）、`<video>` とそのポスター、埋め込みプレーヤー、CSS の背景、メディアファイルへのリンク、`og:image`/`og:video` タグを集めます。64 px 未満のアイコンやアバターと、重複した URL は除外します。
- **開いているもの**：画面中央を覆う表示中のダイアログ（Instagram のプレビュー、ライトボックス）、なければ中央にメディアを持つブロックです。その中では枠内にあるものだけを表示中と数えるため、カルーセルのほかの写真は含まれません。Cookie のバナーは開いているものとみなしません。
- **初期の並び順**：開いているもの、次に表示中のもの、その次に中央に近くて大きいものの順です。1ページにつき最大5,000件です。
- **数値**：`cosecha.js` が各カードのテキストから読み取ります。Instagram、Threads、TikTok、X、Facebook、Pinterest では、`interceptor.js` がサイトがすでにリクエストした応答もコピーし、独自のリクエストは行いません。数値はタブ内にとどまり、タブを閉じると消去されます。
- **ファイル名**：URL から取り、特殊文字と制御文字を除去します。残す拡張子はメディアのもの（`jpg`、`png`、`gif`、`webp`、`avif`、`bmp`、`mp4`、`webm`、`mov`、`m4v`、`ogv`）だけで、`.exe` などそれ以外は、実際の種類の拡張子になります。
- **ストリーミング**：`background.js` は各タブがリクエストする HLS/DASH のリストをメモリに記録し、yt-dlp がそのサイトに対応していない場合は、エンジンがそれをダウンロードします。エンジンとの通信は Native Messaging で、ポートは開かず、使えるのはこの拡張機能だけです。
- **セキュリティ**：収集スクリプトは、内部ネットワークを指す URL（`localhost`、`127.*`、`10.*`、`192.168.*`、`172.16-31.*`、`169.254.*`、ドットのないホスト）はページと同じホストでない限り破棄し、大きすぎる URL（8,192文字超、`data:` 画像は 2 MB 超）も破棄します。Web ページが Serapeo にルーターやクラウドのメタデータサービスへリクエストさせることはできません。受け付ける URL は `http`、`https`、`data:image` だけです。
- **権限**：
  - `sidePanel`：パネル。
  - `scripting`：現在のタブに収集スクリプトを注入します。
  - `downloads`：ファイルを `Downloads/Serapeo/` に保存します。
  - `nativeMessaging`：お使いのコンピューター上のエンジンと通信します。
  - `webRequest`：ページがリクエストする動画リストを確認します。監視するだけで、変更もブロックもしません。
  - `storage`：ページが変わるかブラウザを閉じるまで、そのリストをメモリに保持します。
  - `<all_urls>`（ホストアクセス）：タブが変わったとき、クリックなしで現在のタブを読み直すために必要です。その代わり、Serapeo はインストールされている間、訪れたどのページも読み取れます。一覧にするのはメディアと動画ストリームだけで、送り先はお使いのコンピューター上のエンジンと、Instagram の動画の場合にその番号を送る Instagram 自体だけです。パネルを開いていると、エンジンは開いている動画のページを事前に読み取るため、クリックする前にそのサイトに接続します。ボタンを押すまで何も保存しません。
  - `tabs` 権限は要求しません。

</details>

<details>
<summary><b>ファイル</b></summary>

| ファイル | 役割 |
| --- | --- |
| `extension/manifest.json` | Manifest V3：サイドパネル、`Alt+Shift+A` のショートカット、権限 |
| `extension/background.js` | アイコンでサイドパネルを開き、各タブの動画リストを記録する |
| `extension/motor/` | 動画エンジン（`motor.py`）とそのインストーラー |
| `extension/instalar.html/css/js`, `extension/instalador.js`, `extension/motor-listo.js` | 動画を有効にするページ、そこで作成するインストーラー、エンジンの応答確認 |
| `extension/tokens.css` | 全ページ共通の色、書体、影 |
| `extension/panel.html/css/js` | パネル：フィルター、タイル、選択、ダウンロード、エンジンの呼び出し |
| `extension/medios.js` | 純粋関数：プラットフォーム、最適な `srcset`、種類、ストリーミング、内部ネットワーク、並び順、ファイル名 |
| `extension/documentos.js` | アドレスから文書を認識し、形式を把握して、届いたものがそのファイルかを確認する |
| `extension/cosecha.js` | 各ページ内で動作：スクロールで読み込まれるものを記憶し、各カードの数値を読み取る |
| `extension/interceptor.js`, `extension/cifras.js` | 6つの SNS で、サイトが受け取った応答から再生数、いいね数、日付、原本ファイルを読み取る |
| `extension/zip.js` | ライブラリなしで、複数のダウンロードを1つの ZIP にまとめる |
| `extension/captura.js`, `extension/jpeg.js`, `extension/pptx.js` | ページやビューアーの各ページを取り込み、複数スレッドで圧縮して PDF や PPTX を作成 |
| `extension/recolector.js` | ページに注入：開いているメディアを見つけ、全項目を収集する |
| `extension/fonts/` | Archivo とそのライセンス |
| `extension/iconos/` | `serapeo.svg` と PNG アイコン |
| `marca/` | ロゴ、トークン、ブランドガイドライン、動画 |
| `test/` | 単体、エンドツーエンド、実サイト、スクリーンショットのスクリプト |
| `docs/` | [ウェブサイト](https://eyver.top/p/serapeo/)、README の画像（`docs/imagenes/`）、その生成元（`docs/fuente/`） |

</details>

## ブランド

セラペウムは、アレクサンドリアの図書館の一つを収めていた神殿です。ガレノスによれば、市は入港するすべての船から書物を押収し、原本は市に残して、持ち主には写しを返しました。この拡張機能はそれを逆にします。シンボルは、写しと原本という2つの半分でできた **S** です。

<p align="center">
  <img src="docs/imagenes/paleta-en.png" alt="Serapeo のパレット：シールブルー、インク、スカイ、グレー、ライン、ミスト、ホワイト" width="760">
</p>

- **ファイル**：[ロゴとシンボル](./marca/logo)（SVG と PNG、ライト、ダーク、1色）、[トークン](./marca/tokens)（CSS と DTCG）、[ブランドガイドライン（英語の PDF）](./marca/manual/serapeo-guidelines.pdf)、3サイズの[広告](./docs/imagenes/anuncios)。
- **色**：主ボタン、選択中のもの、原本の数値には<b>シールブルー</b> `#1735E6` を使い、上の文字は常に白です。インク `#0B1333`、スカイ `#A9BAFF`、グレー `#555D7A`、ライン `#E2E5EE`、ミスト `#F0F1F5`、ホワイト。
- **ダークモード**：パネルはブラウザの設定に従います。背景 `#0A0F24`、面 `#121833` と `#1A2140`、文字 `#EEF1FF`。
- **書体**：Archivo。見出しは 800 で、字間を大きく詰めます。[`fonts/`](extension/fonts/) に同梱しています。

## 注意事項

- 動画エンジンは、Linux、macOS、Windows のユーザーフォルダーに一度だけインストールします。Chrome は拡張機能にプログラムの実行を許可しないため、この手順はご自身で行います。拡張機能がインストーラーをダウンロードし、説明ページを開きます。それまでは、画像と GIF は通常どおりダウンロードでき、指定した動画は待機します。Linux でテストしています。macOS と Windows ではまだテストしていません。
- DRM で保護された動画（Netflix、Disney+ など）、ライブ配信、サイトへのサインインが必要な動画（Instagram を除く）はダウンロードできません。Vimeo は現在、多くの動画でアカウントを要求します。
- Scribd のビューアーから作る PDF は、各ページの画像とテキストでできています。読みやすく検索もできますが、投稿者がアップロードしたファイルそのものではありません。有料でないと読めないようサイトが隠しているページを表示させることはありません。
- Google ドキュメント、ドライブ、Scribd、SlideShare、arXiv は、2026年12月にサインインなしで実サイトを確認しました。Dropbox、SharePoint、ドライブの非公開ファイルは確認していません。Issuu、Academia、および高速化した Scribd と SlideShare のダウンロードは、模擬ページでのみテストしました。
- Chrome は、設定、ウェブストア、PDF、新しいタブなど、一部のページの読み取りを許可していません。その場合はパネルに表示します。
- Serapeo は、ページが読み込まないものは一覧にできません。サインインを求めて読み込みを止めるフィードは、そこで終わります。非表示のいいね数は不明のまま、最後に並びます。
- Instagram、TikTok、X、Facebook、Pinterest の数値は、サインインしたアカウントではなく、模擬ページでテストしました。YouTube、Cosmos、Dribbble、Pinterest の画像、Wikimedia Commons は、2026年12月に実サイトで確認しました。
- Instagram は、プロフィールのリールタブではリールの長さを示しません。先に投稿タブを読み込むか、リールタブで再生数順に並べ替えてください。無限スクロールのページは 200,000 px までキャプチャし、非常に長いページは複数の画像に分かれます。Chrome がページの一部（重い動画や 3D）を読み取れない場合もキャプチャは続行し、その部分には *Aquí va el scrollytelling* と表示します。
- サイト全体とは、訪問者が誰でも見られる範囲のことです。サーバーのコード、サインインフォームの先のページ、DRM 付きの動画は含まれません。Chrome が許可するキャプチャは毎秒2回なので、処理中はウィンドウを表示したままにしてください。ダウンロードしたものの権利は、引き続き所有者にあります。
- 1つの ZIP に入るのは最大 4 GB です。大量の場合は、ファイルを少なめに選んでください。
- Instagram の公開動画は、サインインなしでダウンロードできます。写真と非公開アカウントには、サインイン済みのセッションが必要です。ない場合、サイトは 401 を返します。自動テストは模擬ページを使います。実サイトは公開リール5本を 1080p で確認しましたが、予告なく変わる可能性があります。
- サイドパネル：エンドツーエンドテストとスクリーンショットは、拡張機能を Chromium に読み込んで実行しました。

## コントリビューション

Serapeo が取りこぼすページを見つけた場合は、そのアドレスを添えて [Issue を作成](https://github.com/eyverode/serapeo/issues)してください。プルリクエストを歓迎します。先に単体テストを実行してください。方法は [Contributing](CONTRIBUTING.md) をご覧ください。脆弱性を報告する場合は、[セキュリティポリシー](SECURITY.md)に従い、Issue ではなく非公開で行ってください。

## ライセンス

Serapeo は [MIT](LICENSE) ライセンスで提供しています。

## 謝辞

- 動画には [yt-dlp](https://github.com/yt-dlp/yt-dlp) と [ffmpeg](https://ffmpeg.org/) を使います。インストーラーがダウンロードするもので、このリポジトリには含まれません。
- Archivo はオープンフォントです（[SIL OFL](extension/fonts/OFL-archivo.txt)）。
- 映像の音楽: [Kevin MacLeod](https://incompetech.com/music/royalty-free/) の「Neon Laser Horizon」、[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。短く編集し、声と効果音を重ねました。ナレーションは ElevenLabs で作成しました。
- ウェブサイトのガラス風バーは、Liquid Glass の `svgGlass` を使っています（[MIT](docs/licenses/liquid-glass-MIT.txt)）。
- スクリーンショットは公開ページの実際のキャプチャです。Wikipedia（Wilfredo Rodríguez によるクジャクの写真、CC0）、YouTube の Blender チャンネル、[commons.wikimedia.org](https://commons.wikimedia.org/wiki/Commons:Featured_pictures/Places/Natural/Iceland) のアイスランドの写真（撮影：Chmee2（CC BY 3.0）、Ira Goldstein（CC BY-SA 3.0）、Jakub Hałun（CC BY 4.0）、Martin Falbisoner（CC BY-SA 4.0）、Roger McLassus（CC BY-SA 3.0）、ThibautRe（CC BY-SA 4.0）、Bar Harel（CC BY-SA 4.0）、Villy Fink Isaksen（CC BY-SA 4.0））。ウェブサイトと動画のその他の写真は、パブリックドメインまたは CC0 です。

## Star の推移

<a href="https://www.star-history.com/?repos=eyverode%2Fserapeo&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
   <img alt="Star の推移" src="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
 </picture>
</a>
