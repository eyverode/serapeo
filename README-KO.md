<div align="center">
  <img src="marca/logo/icono.svg" alt="Serapeo" width="96">
  <h1>Serapeo</h1>
  <p><strong>원본을 간직하세요.</strong></p>
  <p>지금 열어 둔 페이지 뒤에 있는 원본 사진, GIF, 동영상, 문서를 하나씩 또는 ZIP 하나로 한꺼번에 저장하는 Chrome 확장 프로그램입니다. 계정도, 자체 서버도, 사용 분석도 없습니다.</p>

  <p>
    <a href="https://github.com/eyverode/serapeo/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/serapeo?style=flat-square&color=1735e6" alt="최신 릴리스"></a>
    <img src="https://img.shields.io/badge/platform-Chrome%20%7C%20Edge%20%7C%20Brave-333?style=flat-square" alt="플랫폼">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/serapeo?style=flat-square&color=333" alt="라이선스: MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/serapeo/">웹사이트</a> ·
    <a href="https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip">다운로드</a> ·
    <a href="#기능">기능</a> ·
    <a href="#설치">설치</a> ·
    <a href="#사용법">사용법</a> ·
    <a href="#소스에서-빌드하기">소스에서 빌드하기</a> ·
    <a href="https://github.com/eyverode/serapeo/issues">이슈</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · 한국어 · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.png" alt="Serapeo" width="100%">
</p>

## Serapeo를 선택하는 이유

웹페이지는 보통 축소한 사진 사본을 보여 주고, 스트리밍 동영상에는 저장할 파일이 없습니다. Serapeo는 원본을 요청하고, 페이지에 있는 모든 것을 패널 하나에 모아 체크한 항목을 다운로드합니다.

| | Serapeo | 오른쪽 클릭 후 저장 | yt-dlp 단독 사용 |
| --- | --- | --- | --- |
| 페이지가 축소본을 보여 줄 때 원본 사진 | **가능** | 불가, 사본이 저장됨 | 동영상용 |
| 페이지의 모든 것을 ZIP 하나로 | **가능** | 한 번에 파일 하나 | 불가 |
| Scribd, Google Docs, Drive, SlideShare의 문서 | **가능** | 불가 | 불가 |
| 스트리밍 동영상(HLS 및 DASH) | **가능** | 불가 | 가능 |
| 프로필을 조회수나 좋아요순으로 정렬 | **가능** | 불가 | 필터만 |
| 사용 방식 | 페이지 옆의 패널 | 파일마다 뜨는 메뉴 | 터미널 명령 |

<sub>Serapeo는 yt-dlp를 대체하지 않습니다. 동영상에 yt-dlp를 엔진으로 사용합니다. 실제 실행에서는 Wikimedia Commons의 원본 10개, 122 MB를 ZIP 하나로 받았습니다.</sub>

## 목차

- [Serapeo를 선택하는 이유](#serapeo를-선택하는-이유)
- [기능](#기능)
- [데모](#데모)
- [스크린샷](#스크린샷)
- [저장한 항목](#저장한-항목)
- [설치](#설치)
- [사용법](#사용법)
- [소스에서 빌드하기](#소스에서-빌드하기)
- [브랜드](#브랜드)
- [참고 사항](#참고-사항)
- [기여하기](#기여하기)
- [라이선스](#라이선스)
- [감사의 말](#감사의-말)
- [스타 기록](#스타-기록)

## 기능

Serapeo는 **사이드 패널**이 있는 Chrome 확장 프로그램입니다. 아이콘이나 `Alt+Shift+A`로 열면 현재 탭의 이미지, GIF, 동영상이 **지금 열려서 보이는 것부터** 나열됩니다. 클릭 한 번으로 다운로드합니다. 자체 서버, 계정, 사용 분석 없이 브라우저 안에서 실행됩니다. 인터페이스는 스페인어입니다.

**원하는 것 찾기**
- **화면에 보이는 것(기본)**: **Lo que estás viendo**(«지금 보고 있는 것»)는 페이지 중앙을 덮고 있는 것을 보여 줍니다. Instagram의 릴스나 캐러셀 미리보기, Wikipedia의 사진 뷰어, YouTube 플레이어 등이며, 이미 체크된 상태로 나옵니다. **También en pantalla**(«화면의 다른 항목»)에는 그 밖에 보이는 것이 나열됩니다.
- **기록**: 각 타일에는 페이지가 보여 주던 것이 취소선으로, 그 뒤의 원본이 용량과 함께 표시됩니다: ~~330×385~~ **2369×2762**. 격자 버튼을 누르면 큰 섬네일로 바뀝니다.
- **페이지 전체**(*Cargar más → Toda la página*): Serapeo가 대신 끝까지 스크롤하거나, 사용자가 스크롤하는 동안 지나가는 것을, 사이트가 페이지에서 지워도 기억합니다. 그런 다음 **Descargar**로 전부 저장합니다.
- **릴스, Shorts, 동영상**(*Cargar más*): 프로필, 프로필의 릴스 탭, 사이트 자체의 릴스 피드에서 최신 50, 100, 200, 500개 또는 페이지 전체를 불러옵니다. 그런 다음 조회수, 좋아요, 날짜, 길이로 정렬하고 *Duración*으로 원하는 범위만 남깁니다. Instagram, TikTok, YouTube, X, Facebook, Threads, Pinterest에서 사용할 수 있습니다.
- **필터**: En pantalla · Todo(전체) · Fotos · GIF · Vídeo · Documentos. **Filtrar**를 누르면 정렬, 날짜, 조회수, 길이와 함께, 페이지에서 찾은 형식(JPG, PNG, WebP, SVG, MP4…)마다 버튼이 하나씩 나옵니다. 하나 또는 여러 개를 선택하세요. 숨겨진 미디어는 *Todo*에서만 표시됩니다. 탭마다 몇 개인지 표시됩니다.
- **정렬**(*Orden*): 조회수, 좋아요, 댓글, 공유, 저장이 많은 순, 작성자의 평소 수치를 웃도는 순, 최신순, 오래된 순, 큰 순. **Fecha**는 특정 기간만 남깁니다. 페이지에 데이터가 있는 정렬만 선택할 수 있습니다. 정렬을 켜면 파일에 순위대로 번호가 붙습니다.
- **크게 미리보기**: 여기나 **Guardados**에서 타일에 포인터를 올리면 전체를 크게 볼 수 있습니다. 동영상으로 이어지는 항목이면 최대 720p로 소리 없이 동영상이 재생됩니다. 열어 둔 동영상은 패널 안에서 바로 재생됩니다. 사이트가 거부하면 섬네일이 그대로 남습니다. 파일 자체가 아닌 페이지는 엔진이 필요합니다.
- **선택**: 원하는 타일의 동그라미에 체크하고 <b>Descargar (N)</b>을 누르세요. 타일의 <b>↓</b>는 그 항목만 다운로드합니다. **Elegir**는 열려 있는 것, 전부, 동영상만, 이미지만, 선택 해제를 클릭 한 번으로 처리합니다. 다른 동그라미를 **Shift + 클릭**하면 그 사이의 모든 항목에 똑같이 적용됩니다. **Elegir todo**(또는 `Ctrl+A`)는 탭 전체를 선택하고, 선택한 것이 없으면 버튼이 **Descargar todo (N)** 로 바뀝니다. *Fotos*, *GIF*, *Documentos*에서는 ZIP 하나로 받을지 낱개로 받을지 고릅니다.
- **내 선택 항목**: **Ver elegidos**는 체크한 것만 보여 주어 일부를 뺄 수 있고, **Quitar todos**는 모두 해제하며, **Guardar en**은 기존 폴더나 새 폴더에 보관해 나중에 주제별로 다운로드할 수 있게 합니다. 이미 다운로드했거나 저장한 항목에는 작은 아이콘이 붙으며, 나중에 다시 방문해도 표시됩니다.
- **페이지에서 찾기**: 타일을 클릭하면 페이지가 해당 파일까지 스크롤해 테두리를 표시합니다. 사이트가 이미 내려 버린 파일이어도 됩니다. 화살표 버튼을 누르면 맨 위로 돌아갑니다.
- **새로 고침**: 탭을 바꾸거나, URL이 바뀌거나, 포인터가 패널로 돌아오면 패널이 알아서 다시 읽습니다. <b>↻</b>는 강제로 다시 읽습니다.
- **단축키**: `Alt+Shift+A`(`chrome://extensions/shortcuts`에서 변경).

**문서**
- **어떤 문서를 열었는지 알아냅니다.** Google Docs, Sheets, Slides 파일, Drive 파일, Scribd나 SlideShare 뷰어, Dropbox, SharePoint, arXiv, GitHub의 파일, PDF에서는 페이지 오른쪽 아래와 패널 하단에 **Descargar** 버튼이 나타납니다. 쿠키 알림은 알아서 피하며, ×를 누르면 그 문서에서는 숨겨집니다.
- **Google Docs, Sheets, Slides**는 원하는 형식으로 받습니다. 파일에 따라 PDF, DOCX, ODT, EPUB, TXT, Markdown, RTF, XLSX, CSV, ODS, PPTX를 지원합니다. 마지막 선택을 기억합니다.
- **Drive 폴더**: *Documentos* 탭에 폴더에 보이는 항목이 나열되며, 체크한 파일을 ZIP 하나로 다운로드합니다.
- **Scribd**: 뷰어가 보여 주는 모든 페이지를 검색과 복사가 되는 PDF, 이미지 ZIP 또는 텍스트로 저장합니다. `1-5, 8`처럼 페이지를 고르거나 전부 받을 수 있습니다. 사이트가 가린 페이지는 빠지고, 몇 페이지인지 알려 줍니다.
- **SlideShare와 Issuu**: 모든 슬라이드나 페이지를 사이트가 보여 주는 가장 큰 크기로 PDF, PPTX 또는 이미지 ZIP에 담습니다. PPTX의 각 슬라이드는 이미지라서 텍스트를 편집할 수 없습니다.
- **Academia**: 저자가 올린 PDF입니다. 사이트에 로그인되어 있어야 합니다.
- **파일 링크가 있는 모든 페이지**: PDF, Word, Excel, PowerPoint, OpenDocument, EPUB, CSV, ZIP 등이 *Documentos*에 표시됩니다. 링크가 로그인 페이지로 밝혀지면 문서인 것처럼 저장하지 않고, 패널이 어느 것이 실패했는지 알려 줍니다.
- **지키는 선**: 소유자가 Drive에서 다운로드를 꺼 두었거나 사이트가 페이지를 가렸다면 Serapeo는 우회하지 않습니다. SlideShare에서는 이미 보이는 슬라이드를 저장하며, 작성자의 원본 파일은 아닙니다.

**다운로드**
- **원본**: 페이지가 `photo?format=webp&w=400` 같은 축소본을 보여 주면 Serapeo는 원본(`photo`)을 요청합니다. 원본이 응답하지 않으면 페이지의 사본을 다운로드합니다. 타일에는 실제 형식이 표시됩니다.
- **이미지, GIF, 직접 링크 동영상**은 `Downloads/Serapeo/<site>/`에 다운로드됩니다. 여러 파일을 한꺼번에 받으면 ZIP 하나로 옵니다. 이미지는 `srcset`에서 가장 큰 후보를 사용합니다. GIF에는 X가 GIF로 쓰는 mp4 파일이 포함됩니다.
- **링크 목록**(*Pegar enlaces*, 체인 아이콘): 어떤 사이트의 링크든 원하는 만큼 붙여넣으세요. 선택한 화질로 동영상을 최대 8개까지 동시에 다운로드하고 나머지는 차례를 기다립니다. 중복 링크는 한 번만 세며, 실패한 링크는 상자에 남아 다시 시도할 수 있습니다. Instagram의 사진과 비공개 게시물은 로그인한 상태여야 합니다. 문서 링크도 됩니다: Scribd, SlideShare, Issuu, Academia, Google Docs, Drive, arXiv.
- **동영상**은 소셜 미디어든 아니든 모든 사이트의 것을 내장 엔진(yt-dlp + ffmpeg)이 처리하며, 브라우저가 알아서 엔진을 시작하고 종료합니다. 직접 링크 파일, HLS와 DASH 스트림, 다른 사이트에서 삽입한 플레이어, YouTube, Instagram, TikTok, X, Facebook, Vimeo, Twitch, Reddit, Pinterest, Threads, Dailymotion을 비롯해 yt-dlp가 아는 사이트의 페이지를 지원합니다. 동영상마다 최대 16개 조각으로 나눠 병렬로 다운로드하고(여러 동영상을 동시에 받을 때는 나눠 쓰며, 동시에 최대 8개) 끝에 합칩니다. 엔진이 열린 동영상과 체크한 동영상을 미리 읽어 두므로 **Descargar**를 누르면 바로 시작합니다. **Instagram**은 로그인 없이 1080p까지 받을 수 있으며, 엔진이 읽지 못하는 것은 브라우저에 로그인된 세션에서 가져옵니다.
- **화질**(*Calidad*): 기본값은 사이트가 가진 최고 화질인 *Máxima*입니다. 4K부터 360p까지 상한을 고르면 용량이 작고 더 빨리 받습니다. 선택은 기억됩니다. 사이트가 AV1을 제공하면 상한을 지정했을 때 AV1을 사용합니다. 해상도는 같고 크기는 절반 정도 이하입니다. *Máxima*는 구형 기기에서도 재생되는 H.264를 우선합니다.
- **오디오만**(*Solo audio*): 열린 동영상에 소리가 있으면 두 번째 버튼으로 오디오만 저장합니다. 사이트가 따로 제공하는 경우에는 영상을 받지 않고 원본 그대로(보통 M4A) 복사합니다. 여러 동영상이나 붙여넣은 링크에도 똑같이 하려면 화질 메뉴에서 *Solo audio*를 선택하세요.
- **미리 다운로드**(기본 켜짐, Chrome 웹 스토어 버전에서는 꺼짐): 패널이 열려 있으면 엔진이 열린 동영상을 미리 받기 시작하며, 페이지 재생이 끊기지 않도록 적은 연결만 씁니다. **Descargar**를 누르면 남은 부분만 기다리면 됩니다. 다른 동영상을 열거나, 다른 것을 다운로드하거나, 패널을 닫으면 폐기하며, 아무도 요청하지 않으면 400 MB에서 멈춥니다. 동영상을 저장하지 않아도 데이터를 사용하므로, 원치 않으면 *Ajustes → Velocidad*에서 끄세요.

**페이지와 사이트 전체**
- **캡처**(*Capturar*): 열린 페이지를 위에서 아래까지 PNG, JPG, PDF로 저장하며, 상자 안에서 스크롤되는 페이지도 됩니다.
- **사이트 전체**(*Sitio entero, con sus archivos*): 주소를 주면 Serapeo가 창에서 최대 50개 페이지를 열고 하나씩 스크롤해 페이지마다 ZIP 하나를 저장합니다. 전체 캡처, 섹션별로 정리한 원본 이미지와 동영상, 글꼴, 코드, 각 파일의 출처를 적은 색인이 들어 있습니다. 스크롤로 움직이는 장면은 분해됩니다. 12개의 정지 지점, 각 지점에서 움직이는 것, 전체 이미지 시퀀스, 그리고 이를 재생하는 페이지입니다.

**폴더와 파일 이름**
- **작성자별 폴더**(기본 켜짐): 프로필이나 채널에서 받은 것은 `Downloads/Serapeo/instagram.com/ana/`처럼 별도의 하위 폴더에 저장됩니다. 작성자가 여러 명인 ZIP에는 작성자마다 폴더가 하나씩 있습니다. *Ajustes → Carpetas*에서 끌 수 있습니다.
- **파일 이름**: ZIP과 캡처의 이름은 페이지 주소 또는 창 제목(*Ajustes*)을 따릅니다.
- **18세 이상 사이트 차단**(기본 꺼짐): *Ajustes → Contenido*를 켜면 Serapeo는 성인 페이지에서 아무것도 표시하거나 다운로드하지 않습니다. 주소와, 그런 페이지가 자녀 보호 필터용으로 달아 두는 표시를 기준으로 판단합니다.

## 데모

https://github.com/user-attachments/assets/07dac7c2-fdaa-4313-870c-8a2f9e2364b3

<sub>26초, 영어 음성. 처음에는 음소거 상태이니 소리를 켜세요. 9개 언어 자막은 [웹사이트](https://eyver.top/serapeo/#pelicula)에서 볼 수 있습니다.</sub>

## 스크린샷

<table>
  <tr>
    <td colspan="2" valign="top"><img src="docs/imagenes/pantallas-en.png" alt="실제 사례 세 가지: 원본이 함께 표시된 Wikipedia의 열린 사진, 조회수순으로 정렬한 YouTube 채널, Scribd에서 연 문서" width="100%"><br><sub>실제 사례 세 가지: 원본이 함께 표시된 Wikipedia의 열린 사진, 조회수순으로 정렬한 YouTube 채널, Scribd에서 연 문서</sub></td>
  </tr>
  <tr>
    <td width="30%" valign="top"><img src="docs/imagenes/demo.gif" alt="Wikimedia Commons 갤러리에서 Serapeo 패널: JPG로 거르고 10개를 골라 ZIP으로 저장" width="100%"><br><sub>실제 녹화 화면: Wikimedia Commons의 원본 10개, 122 MB를 ZIP 하나로.</sub></td>
    <td width="70%" valign="top"><img src="docs/imagenes/portada-en.png" alt="Serapeo: 원본을 간직하세요. Scribd에서 문서를 연 패널과 사본에 취소선이 그어진 사진" width="100%"><br><sub>Serapeo: 원본을 간직하세요. Scribd에서 문서를 연 패널과 사본에 취소선이 그어진 사진</sub></td>
  </tr>
</table>

## 저장한 항목

이미지, GIF, 동영상, 오디오에 포인터를 올리면 이름 붙인 폴더에 북마크하거나, 오디오를 받아써 미디어 이름의 TXT로 만들거나, 다운로드할 수 있습니다. 동영상은 원본 또는 MP3 오디오로 다운로드합니다. 사이드 패널의 **Guardados**(저장됨)에서 폴더를 만들고, 저장한 항목을 검색하고, 파일 위치를 열 수 있습니다. 선택한 텍스트를 오른쪽 클릭하고 **Guardar selección en Serapeo**를 고르면 활성 폴더에 저장됩니다.

패널의 설정 버튼은 페이지 위에 뜨는 아이콘의 표시 범위를 정합니다. **모든 페이지**, **프로필에서만**(기본값이며, Instagram, TikTok, YouTube, X, Facebook, Threads, Pinterest의 계정 및 그 릴스, 동영상, 사진 탭), **표시 안 함** 중에서 고릅니다. 저장, 받아쓰기, 다운로드를 하나씩 끌 수도 있습니다. 열려 있는 탭에도 새로고침 없이 바로 적용됩니다.

Guardados에는 북마크와 선택한 텍스트가 보관됩니다. 여기서 만든 받아쓰기와 다운로드는 `Downloads/Serapeo/Biblioteca`에 저장됩니다. 다운로드가 끝나면 파일 관리자가 열립니다. 엔진은 MP3 변환과 받아쓰기를 로컬에서 처리합니다. 각 모델은 처음 사용할 때 다운로드됩니다. 처리는 사용자의 컴퓨터에서 이루어집니다.

**Guardados**에서는 폴더 전체를 선택해 다운로드하고, 여러 항목을 옮기거나 제거하고, 폴더를 삭제하면서 내용을 다른 곳으로 옮길 수 있습니다. 항목을 제거해도 다운로드한 파일은 디스크에 남습니다.

저장한 파일은 페이지가 제공하는 경우 작성자, 조회수, 좋아요, 댓글, 게시 날짜를 함께 보관하며, 이 중 어느 것으로든 정렬할 수 있습니다. **Acciones**에서 태그와 메모를 추가하거나 선택한 항목 전체에 태그를 달고, 태그로 거를 수 있습니다.

**Exportar a CSV**는 화면에 보이는 것이나 선택한 항목을 Excel 또는 Google Sheets용 표로 내보냅니다. **Hacer copia**는 저장한 모든 것을 미리보기와 함께 `Downloads/Serapeo`의 ZIP에 기록하고, **Restaurar copia**는 이를 되살리되 이미 있는 것은 건드리지 않습니다. 확장 프로그램을 제거하면 저장한 내용이 삭제되므로 먼저 사본을 만드세요.

### 프로필 분석하기

- **Vistas**는 목록에서 고르거나 직접 입력한 조회수를 넘는 것, 또는 해당 계정의 평소보다 2배, 3배, 10배 잘 나온 것만 남깁니다.
- **Seguir**는 프로필을 기억합니다. 다시 방문하면 **Solo nuevas**가 지난 방문 이후에 게시된 것만 보여 줍니다. 팔로우한 프로필은 Guardados에 나열됩니다.
- Guardados의 **Transcribir**는 선택한 동영상을 하나씩 처리해 각 동영상에 텍스트를 함께 보관하므로, 검색으로 영상 속 말을 찾을 수 있습니다.
- **Comparar ganchos**는 그 동영상들이 첫 3초에 하는 말을 조회수순으로 나열합니다.

YouTube에서는 음성 버튼으로 크리에이터 자막, 자동 자막, 제공되는 번역을 선택할 수 있습니다. 동영상을 다운로드하지 않고 TXT나 SRT로 내보냅니다. 로컬 받아쓰기는 빠른 모드(Whisper Tiny)와 더 정확한 모드(Whisper Base)를 제공합니다.

## 설치

<details open>
<summary><b>Chrome, Edge, Brave, Chromium</b></summary>

1. 항상 최신 버전인 [**serapeo.zip**](https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip)을 다운로드해 계속 보관할 폴더에 압축을 풉니다(또는 이 저장소를 복제합니다).
2. `chrome://extensions`를 열고 **개발자 모드**를 켭니다.
3. **압축해제된 확장 프로그램을 로드합니다** → 압축을 푼 폴더를 선택합니다(복제했다면 `extension/`).
4. 엔진 설치 프로그램이 이미 다운로드된 상태로 탭이 저절로 열립니다. 한 번만 실행하세요. Linux와 macOS에서는 표시된 명령을 붙여넣고, Windows에서는 더블클릭합니다. 1분 정도 걸리며, 그다음은 확장 프로그램이 알아서 진행합니다.
5. Serapeo 아이콘을 클릭하거나 `Alt+Shift+A`를 눌러 패널을 엽니다.

</details>

<details>
<summary><b>Copal이나 Keepit에서 옮겨 오는 경우</b></summary>

이전 이름인 Copal이나 Keepit을 쓰고 있었나요? 새 폴더를 로드하세요. ID가 같으므로 Chrome이 기존 것을 교체하며, 저장한 항목과 설정은 유지됩니다. 새 다운로드는 `Downloads/Serapeo/`에 저장되고 기존 폴더는 그 자리에 남습니다. 이미 열어 둔 탭은 새로고침하세요.

</details>

<details>
<summary><b>동영상 엔진 다시 설치</b></summary>

엔진을 다시 설치하려면 *Ajustes → Motor de vídeo → Instalar o reparar*를 사용하거나 `sh motor/instalar.sh`를 실행하세요(Windows에서는 `motor\instalar.bat`).

</details>

모든 버전과 버전별 새 기능은 [Releases](https://github.com/eyverode/serapeo/releases)에 있습니다. 다운로드한 파일을 확인하려면 `SHA256SUMS.txt`와 비교하세요: `sha256sum --check --ignore-missing SHA256SUMS.txt`.

업데이트하려면 폴더의 파일을 새 ZIP의 파일로 교체하고 `chrome://extensions`에서 새로고침을 누르세요. 저장한 내용은 그대로 남습니다.

## 사용법

| 하려는 일 | 방법 |
| --- | --- |
| **열려 있는 것 저장** | `Alt+Shift+A`를 누릅니다. 열린 사진이나 동영상은 이미 체크되어 있으므로 **Descargar**를 누릅니다. |
| **열어 둔 문서 저장** | 페이지 오른쪽 아래의 **Descargar** 버튼을 누릅니다. ▾로 형식을 바꿉니다. |
| **페이지 전체 저장** | **Cargar más → Toda la página** 다음에 **Descargar**. |
| **페이지의 문서 모두 저장** | **Documentos** 다음에 **Descargar todo**. |
| **프로필의 인기 릴스 받기** | 릴스 탭을 열고 **Cargar más**에서 최신 50~500개를 불러온 뒤 **Orden**에서 조회수순으로 정렬합니다. |
| **링크 목록 다운로드** | 체인 아이콘, **Pegar enlaces**를 누르고 모두 붙여넣습니다. |
| **소리만 저장** | 다운로드 버튼 옆이나 화질 메뉴의 **Solo audio**. |
| **페이지를 위에서 아래까지 캡처** | **Capturar**, PNG, JPG, PDF 중 선택. |
| **사이트 전체 복사** | **Sitio entero, con sus archivos**와 주소 입력. |
| **나중을 위해 보관** | 포인터를 올리고 폴더에 북마크합니다. **Guardados**에 보관됩니다. |
| **음성을 텍스트로 바꾸기** | 동영상 위의 음성 버튼, 또는 Guardados의 **Transcribir**. |

인터페이스는 스페인어이므로 위의 이름은 화면에 보이는 그대로입니다.

## 소스에서 빌드하기

Serapeo에는 빌드 단계가 없습니다. 저장소를 복제하고 **압축해제된 확장 프로그램을 로드합니다**로 `extension` 폴더를 로드하세요.

```sh
git clone https://github.com/eyverode/serapeo.git
cd serapeo
node --test test/
```

이 저장소에는 키나 계정이 없습니다. 확장 프로그램에는 자체 서버가 없습니다.

| 계층 | 선택한 기술 |
| --- | --- |
| 확장 프로그램 | Chrome Manifest V3, 순수 JavaScript, 프레임워크와 빌드 없음 |
| UI | 사이드 패널, 순수 CSS, 밝은 모드와 어두운 모드, Archivo |
| 다운로드 | `chrome.downloads`, 그리고 Native Messaging으로 연결하는 Python 엔진(yt-dlp, ffmpeg), 저장 위치는 `Downloads/Serapeo/<site>/` |
| 단위 테스트 | `node --test test/`, 의존성 없음 |
| 종단 간 테스트 | Chromium에 실제 확장 프로그램을 로드한 Playwright |

<details>
<summary><b>테스트</b></summary>

순수 함수 테스트: `node --test test/`. 엔진: `python test/test_motor.py`. Chromium의 실제 확장 프로그램과 실제 다운로드를 쓰는 종단 간 테스트: `PLAYWRIGHT_DIR=<folder with playwright> node test/e2e.mjs`, `node test/e2e-documentos.mjs`, `node test/e2e-elegir.mjs`, `node test/e2e-lote.mjs`. 실제 사이트 10곳 대상: `PLAYWRIGHT_DIR=<folder with playwright> node test/sitios.mjs`. 스크린샷: `PLAYWRIGHT_DIR=<folder with playwright> node test/capturas.mjs`. README 이미지는 `node docs/fuente/generar.mjs`로 다시 생성합니다.

</details>

<details>
<summary><b>작동 원리</b></summary>

- **읽기**: 읽을 때마다 `panel.js`가 `medios.js`와 `recolector.js`를 활성 탭에 주입합니다. 수집기는 `<img>`(`srcset`과 `<picture>` 포함), `<video>`와 그 포스터, 삽입된 플레이어, CSS 배경, 미디어 파일 링크, `og:image`/`og:video` 태그를 모읍니다. 64 px보다 작은 아이콘과 아바타, 중복 URL은 버립니다.
- **열려 있는 것**: 화면 중앙을 덮고 있는 보이는 대화상자(Instagram 미리보기, 라이트박스), 그것이 없으면 중앙에 있는 미디어 블록입니다. 그 안에서는 프레임 안에 있는 것만 보이는 것으로 치므로, 캐러셀의 다른 사진은 빠집니다. 쿠키 배너는 열린 것으로 치지 않습니다.
- **기본 정렬**: 열린 것 먼저, 그다음 보이는 것, 그다음 중앙에 가깝고 큰 순서입니다. 페이지당 최대 5,000개 항목입니다.
- **수치**: `cosecha.js`가 각 카드의 텍스트에서 읽습니다. Instagram, Threads, TikTok, X, Facebook, Pinterest에서는 `interceptor.js`가 사이트가 이미 요청한 응답을 복사할 뿐, 자체 요청은 하지 않습니다. 이 수치는 탭 안에만 있으며 탭을 닫으면 지워집니다.
- **파일 이름**: URL에서 가져와 특수 문자와 제어 문자를 정리합니다. 미디어 확장자(`jpg`, `png`, `gif`, `webp`, `avif`, `bmp`, `mp4`, `webm`, `mov`, `m4v`, `ogv`)만 유지하며, `.exe` 같은 그 밖의 것에는 해당 유형의 확장자를 붙입니다.
- **스트리밍**: `background.js`가 각 탭이 요청하는 HLS/DASH 목록을 메모리에 기록해 두고, yt-dlp가 모르는 사이트에서는 엔진이 이 목록으로 다운로드합니다. 엔진은 Native Messaging으로 통신하므로 열린 포트가 없으며, 이 확장 프로그램만 사용할 수 있습니다.
- **보안**: 수집기는 내부 네트워크를 가리키는 URL(`localhost`, `127.*`, `10.*`, `192.168.*`, `172.16-31.*`, `169.254.*`, 점이 없는 호스트)은 페이지와 같은 호스트가 아닌 한 버리며, 너무 큰 URL(8,192자 초과, `data:` 이미지는 2 MB 초과)도 버립니다. 웹페이지는 Serapeo를 이용해 공유기나 클라우드 메타데이터 서비스에 요청을 보낼 수 없습니다. `http`, `https`, `data:image` URL만 받아들입니다.
- **권한**:
  - `sidePanel`: 패널.
  - `scripting`: 활성 탭에 수집기를 주입합니다.
  - `downloads`: `Downloads/Serapeo/`에 파일을 저장합니다.
  - `nativeMessaging`: 사용자 컴퓨터의 엔진과 통신합니다.
  - `webRequest`: 페이지가 요청하는 동영상 목록을 확인합니다. 관찰만 하며, 아무것도 바꾸거나 차단하지 않습니다.
  - `storage`: 페이지가 바뀌거나 브라우저를 닫을 때까지 그 목록을 메모리에 보관합니다.
  - `<all_urls>`(호스트 접근): 사용자가 아무것도 클릭하지 않아도 활성 탭이 바뀔 때 다시 읽는 데 필요합니다. 그 대가로 Serapeo는 설치되어 있는 동안 방문하는 모든 페이지를 읽을 수 있습니다. 미디어와 동영상 스트림만 나열하며, 사용자 컴퓨터의 엔진과, Instagram 동영상의 경우 그 번호를 Instagram에 보내는 것 말고는 어디에도 아무것도 보내지 않습니다. 패널이 열려 있으면 엔진이 열린 동영상의 페이지를 미리 읽으므로 클릭하기 전에 해당 사이트에 접속합니다. 버튼을 누르기 전까지는 아무것도 저장하지 않습니다.
  - `tabs` 권한은 요청하지 않습니다.

</details>

<details>
<summary><b>파일 구성</b></summary>

| 파일 | 하는 일 |
| --- | --- |
| `extension/manifest.json` | Manifest V3: 사이드 패널, `Alt+Shift+A` 단축키, 권한 |
| `extension/background.js` | 아이콘으로 사이드 패널을 열고 각 탭의 동영상 목록을 기록 |
| `extension/motor/` | 동영상 엔진(`motor.py`)과 설치 프로그램 |
| `extension/instalar.html/css/js`, `extension/instalador.js`, `extension/motor-listo.js` | 동영상 기능을 켜는 페이지, 그 페이지가 만드는 설치 프로그램, 엔진 응답 확인 |
| `extension/tokens.css` | 모든 페이지의 색상, 글꼴, 그림자 |
| `extension/panel.html/css/js` | 패널: 필터, 타일, 선택, 다운로드, 엔진 호출 |
| `extension/medios.js` | 순수 함수: 플랫폼, 최적 `srcset`, 유형, 스트리밍, 내부 네트워크, 정렬, 파일 이름 |
| `extension/documentos.js` | 주소로 문서를 인식하고, 형식을 파악하며, 받은 것이 그 파일인지 확인 |
| `extension/cosecha.js` | 각 페이지에 상주: 스크롤하며 로드되는 것을 기억하고 각 카드의 수치를 읽음 |
| `extension/interceptor.js`, `extension/cifras.js` | 소셜 네트워크 6곳에서, 사이트가 이미 받은 응답으로부터 조회수, 좋아요, 날짜, 원본 파일을 읽음 |
| `extension/zip.js` | 라이브러리 없이 여러 다운로드를 ZIP 하나로 묶음 |
| `extension/captura.js`, `extension/jpeg.js`, `extension/pptx.js` | 페이지나 뷰어의 각 장을 캡처해 여러 스레드로 압축하고 PDF나 PPTX를 만듦 |
| `extension/recolector.js` | 페이지에 주입: 열린 미디어를 찾고 모든 항목을 수집 |
| `extension/fonts/` | Archivo와 그 라이선스 |
| `extension/iconos/` | `serapeo.svg`와 PNG 아이콘 |
| `marca/` | 로고, 토큰, 브랜드 가이드라인, 영상 |
| `test/` | 단위, 종단 간, 실제 사이트, 스크린샷 스크립트 |
| `docs/` | [웹사이트](https://eyver.top/p/serapeo/), README 이미지(`docs/imagenes/`)와 이를 생성하는 코드(`docs/fuente/`) |

</details>

## 브랜드

Serapeum은 알렉산드리아의 도서관 중 하나가 있던 신전이었습니다. 갈레노스에 따르면 이 도시는 모든 배에 실린 책을 압수해, 원본은 남기고 주인에게는 사본을 돌려주었습니다. 이 확장 프로그램은 그 반대를 합니다. 심벌은 사본과 원본이라는 두 반쪽으로 이루어진 **S**입니다.

<p align="center">
  <img src="docs/imagenes/paleta-en.png" alt="Serapeo 색상 팔레트: 인장 파랑, 잉크, 하늘, 회색, 선, 안개, 흰색" width="760">
</p>

- **파일**: [로고와 심벌](./marca/logo)(SVG와 PNG, 밝은 버전, 어두운 버전, 단색), [토큰](./marca/tokens)(CSS와 DTCG), [브랜드 가이드라인 PDF(영어)](./marca/manual/serapeo-guidelines.pdf), 세 가지 크기의 [광고](./docs/imagenes/anuncios).
- **색상**: 주요 버튼, 선택한 항목, 원본 수치에는 **인장 파랑** `#1735E6`을 쓰고 그 위에는 항상 흰색을 씁니다. 잉크 `#0B1333`, 하늘 `#A9BAFF`, 회색 `#555D7A`, 선 `#E2E5EE`, 안개 `#F0F1F5`, 흰색.
- **다크 모드**: 패널은 브라우저 설정을 따릅니다. 배경 `#0A0F24`, 표면 `#121833`과 `#1A2140`, 텍스트 `#EEF1FF`.
- **서체**: Archivo. 제목은 800 굵기에 자간을 아주 좁게 설정합니다. [`fonts/`](extension/fonts/)에 포함되어 있습니다.

## 참고 사항

- 동영상 엔진은 Linux, macOS, Windows의 사용자 폴더에 한 번만 설치합니다. Chrome은 확장 프로그램이 프로그램을 실행하는 것을 허용하지 않으므로 이 단계는 사용자가 해야 합니다. 확장 프로그램이 설치 프로그램을 다운로드하고 설명 페이지를 엽니다. 그전까지 이미지와 GIF는 평소처럼 다운로드되고, 요청한 동영상은 대기합니다. Linux에서는 테스트했으며, macOS와 Windows에서는 아직 테스트하지 않았습니다.
- DRM으로 보호된 동영상(Netflix, Disney+…), 실시간 방송, 사이트 로그인이 필요한 동영상(Instagram 제외)은 다운로드할 수 없습니다. Vimeo는 이제 많은 동영상에 계정을 요구합니다.
- Scribd 뷰어에서 만든 PDF는 각 페이지의 이미지와 텍스트로 구성됩니다. 읽기와 검색은 잘 되지만 작성자가 업로드한 파일은 아닙니다. 사이트가 결제해야만 보여 주는 페이지는 절대 드러내지 않습니다.
- Google Docs, Drive, Scribd, SlideShare, arXiv는 2026년 12월에 로그인하지 않은 상태로 실제 사이트에서 확인했습니다. Dropbox, SharePoint, 비공개 Drive 파일은 확인하지 않았습니다. Issuu, Academia와 더 빨라진 Scribd·SlideShare 다운로드는 모의 페이지로만 시험했습니다.
- Chrome은 설정, 웹 스토어, PDF, 새 탭 페이지 같은 일부 페이지의 읽기를 허용하지 않습니다. 패널이 이를 알려 줍니다.
- Serapeo는 페이지가 로드하지 않는 것은 나열할 수 없습니다. 로그인을 요구하며 멈추는 피드는 거기서 끝납니다. 숨겨진 좋아요 수는 알 수 없는 값으로 남아 맨 뒤에 놓입니다.
- Instagram, TikTok, X, Facebook, Pinterest의 수치는 로그인한 계정이 아닌 모의 페이지로 테스트했습니다. YouTube, Cosmos, Dribbble, Pinterest 이미지, Wikimedia Commons는 2026년 12월에 실제 사이트에서 확인했습니다.
- Instagram은 프로필의 릴스 탭에서 릴스 길이를 알려 주지 않습니다. 게시물 탭을 먼저 불러오거나 그곳에서 조회수순으로 정렬하세요. 무한 스크롤 페이지는 200,000 px까지 캡처하며, 아주 긴 페이지는 여러 이미지로 나뉩니다. Chrome이 페이지의 일부(무거운 동영상이나 3D)를 읽지 못하면 캡처는 계속되고 그 부분에는 *Aquí va el scrollytelling*이라는 표시가 붙습니다.
- 사이트 전체란 방문자 누구나 보는 것을 말합니다. 서버 코드, 로그인 양식 뒤의 페이지, DRM 동영상은 포함되지 않습니다. Chrome은 초당 두 번만 캡처를 허용하므로, 작업하는 동안 창이 화면에 보여야 합니다. 다운로드한 것의 권리는 여전히 원 소유자에게 있습니다.
- ZIP 하나에는 최대 4 GB를 담습니다. 양이 많으면 파일을 적게 선택해 나눠 받으세요.
- Instagram의 공개 동영상은 로그인 없이 다운로드됩니다. 사진과 비공개 계정은 로그인한 세션이 필요하며, 없으면 사이트가 401로 응답합니다. 자동 테스트는 모의 페이지를 사용합니다. 실제 사이트는 공개 릴스 5개를 1080p로 확인했으며, 예고 없이 바뀔 수 있습니다.
- 사이드 패널: 종단 간 테스트와 스크린샷은 Chromium에 확장 프로그램을 로드한 상태로 실행했습니다.

## 기여하기

Serapeo가 무언가를 놓치는 페이지를 발견했나요? 그 주소를 적어 [이슈를 열어 주세요](https://github.com/eyverode/serapeo/issues). 풀 리퀘스트를 환영합니다. 먼저 단위 테스트를 실행해 주세요. 방법은 [기여 안내](CONTRIBUTING.md)에 있습니다. 취약점은 [보안 정책](SECURITY.md)에 따라 이슈가 아닌 비공개 경로로 제보해 주세요.

## 라이선스

Serapeo는 [MIT](LICENSE) 라이선스를 따릅니다.

## 감사의 말

- 동영상 처리에는 [yt-dlp](https://github.com/yt-dlp/yt-dlp)와 [ffmpeg](https://ffmpeg.org/)를 씁니다. 설치 프로그램이 다운로드하며, 이 저장소에는 포함되어 있지 않습니다.
- Archivo는 오픈 글꼴입니다([SIL OFL](extension/fonts/OFL-archivo.txt)).
- 영상 음악: [Kevin MacLeod](https://incompetech.com/music/royalty-free/)의 “Neon Laser Horizon”, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). 길이를 줄이고 음성 및 효과음과 섞었습니다. 내레이션은 ElevenLabs로 만들었습니다.
- 웹사이트의 유리 막대는 Liquid Glass의 `svgGlass`를 사용합니다([MIT](docs/licenses/liquid-glass-MIT.txt)).
- 스크린샷은 공개 페이지를 실제로 캡처한 것입니다. Wikipedia(Wilfredo Rodríguez의 공작 사진, CC0), YouTube의 Blender 채널, 그리고 [commons.wikimedia.org](https://commons.wikimedia.org/wiki/Commons:Featured_pictures/Places/Natural/Iceland)의 아이슬란드 사진으로, 저작자는 Chmee2(CC BY 3.0), Ira Goldstein(CC BY-SA 3.0), Jakub Hałun(CC BY 4.0), Martin Falbisoner(CC BY-SA 4.0), Roger McLassus(CC BY-SA 3.0), ThibautRe(CC BY-SA 4.0), Bar Harel(CC BY-SA 4.0), Villy Fink Isaksen(CC BY-SA 4.0)입니다. 웹사이트와 영상의 그 밖의 사진은 퍼블릭 도메인 또는 CC0입니다.

## 스타 기록

<a href="https://www.star-history.com/?repos=eyverode%2Fserapeo&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
   <img alt="스타 기록" src="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
 </picture>
</a>
