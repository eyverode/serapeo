// Una presentación de PowerPoint con una imagen a sangre por diapositiva. Lo justo del formato OOXML para PowerPoint, Keynote, Google Slides y LibreOffice.
var PPTX = (() => {
  const Z = typeof ZIP !== 'undefined' ? ZIP : require('./zip.js')
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', A = 'http://schemas.openxmlformats.org/drawingml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/presentationml/2006/main'
  const NS = `xmlns:a="${A}" xmlns:r="${R}" xmlns:p="${P}"`, TIPO = 'application/vnd.openxmlformats-officedocument.presentationml.'
  const esc = (t) => String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const rels = (xs) => `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${xs.map(([tipo, destino], i) => `<Relationship Id="rId${i + 1}" Type="${tipo.startsWith('http') ? tipo : `${R}/${tipo}`}" Target="${destino}"/>`).join('')}</Relationships>`
  const GRUPO = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'
  const relleno = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>', linea = `<a:ln w="9525">${relleno}</a:ln>`
  const color = (n, v) => `<a:${n}><a:srgbClr val="${v}"/></a:${n}>`, letra = (n) => `<a:${n}><a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/></a:${n}>`
  const TEMA = `${X}<a:theme xmlns:a="${A}" name="Serapeo"><a:themeElements><a:clrScheme name="Serapeo">${[['dk1', '000000'], ['lt1', 'FFFFFF'], ['dk2', '222222'], ['lt2', 'EEEEEE'], ['accent1', '3B6FD4'], ['accent2', 'D4703B'], ['accent3', '4FA36B'], ['accent4', 'B94A7C'], ['accent5', '7A5CC4'], ['accent6', '2F9AA8'], ['hlink', '1155CC'], ['folHlink', '6B3FA0']].map((c) => color(...c)).join('')}</a:clrScheme><a:fontScheme name="Serapeo">${letra('majorFont')}${letra('minorFont')}</a:fontScheme><a:fmtScheme name="Serapeo"><a:fillStyleLst>${relleno.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${linea.repeat(3)}</a:lnStyleLst><a:effectStyleLst>${'<a:effectStyle><a:effectLst/></a:effectStyle>'.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${relleno.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`
  const MAPA = 'bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"'

  /** hojas: [{ jpeg: Blob, ancho, alto, crc, num }] → Blob. La diapositiva toma la forma de la primera; las demás caben enteras y centradas. */
  function crear(hojas, titulo = '') {
    const enc = new TextEncoder(), W = 12192000, H = Math.max(914400, Math.min(51206400, Math.round(W * hojas[0].alto / hojas[0].ancho))), archivos = []
    const poner = (nombre, datos, crc) => { const b = typeof datos === 'string' ? enc.encode(datos) : datos; archivos.push({ nombre, datos: b, crc: crc ?? Z.crc32(0, b) }) }
    poner('[Content_Types].xml', `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/ppt/presentation.xml" ContentType="${TIPO}presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="${TIPO}slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="${TIPO}slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>${hojas.map((_, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="${TIPO}slide+xml"/>`).join('')}</Types>`)
    poner('_rels/.rels', rels([['officeDocument', 'ppt/presentation.xml'], ['http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties', 'docProps/core.xml']]))
    poner('docProps/core.xml', `${X}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${esc(titulo)}</dc:title></cp:coreProperties>`)
    poner('ppt/presentation.xml', `${X}<p:presentation ${NS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${hojas.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 3}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${W}" cy="${H}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`)
    poner('ppt/_rels/presentation.xml.rels', rels([['slideMaster', 'slideMasters/slideMaster1.xml'], ['theme', 'theme/theme1.xml'], ...hojas.map((_, i) => ['slide', `slides/slide${i + 1}.xml`])]))
    poner('ppt/theme/theme1.xml', TEMA)
    poner('ppt/slideMasters/slideMaster1.xml', `${X}<p:sldMaster ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${GRUPO}</p:spTree></p:cSld><p:clrMap ${MAPA}/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`)
    poner('ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([['slideLayout', '../slideLayouts/slideLayout1.xml'], ['theme', '../theme/theme1.xml']]))
    poner('ppt/slideLayouts/slideLayout1.xml', `${X}<p:sldLayout ${NS} type="blank" preserve="1"><p:cSld name="Blank"><p:spTree>${GRUPO}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`)
    poner('ppt/slideLayouts/_rels/slideLayout1.xml.rels', rels([['slideMaster', '../slideMasters/slideMaster1.xml']]))
    hojas.forEach((h, i) => {
      const k = Math.min(W / h.ancho, H / h.alto), w = Math.round(h.ancho * k), a = Math.round(h.alto * k), n = h.num ?? i + 1
      poner(`ppt/slides/slide${i + 1}.xml`, `${X}<p:sld ${NS}><p:cSld><p:spTree>${GRUPO}<p:pic><p:nvPicPr><p:cNvPr id="2" name="${n}" descr="${esc(`${titulo} ${n}`.trim())}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${Math.round((W - w) / 2)}" y="${Math.round((H - a) / 2)}"/><a:ext cx="${w}" cy="${a}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`)
      poner(`ppt/slides/_rels/slide${i + 1}.xml.rels`, rels([['slideLayout', '../slideLayouts/slideLayout1.xml'], ['image', `../media/image${i + 1}.jpg`]]))
      poner(`ppt/media/image${i + 1}.jpg`, h.jpeg, h.crc)
    })
    return new Blob([Z.crear(archivos)], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' })
  }
  return { crear }
})()
if (typeof module !== 'undefined') module.exports = PPTX
