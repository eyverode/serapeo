// Comprime una imagen en su propio hilo. En la ventana, Chrome deja `convertToBlob` para cuando esté ociosa: hasta 2 s por página, contra unos 60 ms aquí.
onmessage = async ({ data: { id, imagen, calidad } }) => {
  try {
    const c = new OffscreenCanvas(imagen.width, imagen.height)
    c.getContext('2d', { willReadFrequently: true }).drawImage(imagen, 0, 0)
    imagen.close()
    postMessage({ id, blob: await c.convertToBlob({ type: 'image/jpeg', quality: calidad }) })
  } catch (e) { postMessage({ id, error: e.message }) }
}
