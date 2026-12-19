# Ajazz Web Control 2.0

[Usar la herramienta](https://ajazz-ak820pro.vercel.app/) · Creado por [Ander](https://anderfdez.vercel.app).

Configurador no oficial del EPOMAKER Ajazz AK820 Pro. Interfaz en español, inglés y francés. Uso local sin instalación o mediante HTTPS en Chromium, Chrome y Edge de escritorio.

## Conexión

Conecta el teclado con un cable de datos y el selector en modo USB. Pulsa **Conectar teclado** y selecciona AK820. Este proyecto se limita a USB 0C45:800A con interfaz FF68 de 64 bytes, uso 0x61. Para subir animaciones también requiere FF67 de 4104 bytes. No se admiten las revisiones FF13, Bluetooth ni el receptor de 2,4 GHz. Conecta un solo AK820 durante la transferencia.

## Controles

- **Fecha y hora**. Envía la hora local del equipo o selecciona fecha y hora manuales. La sincronización automática necesita una página abierta y un único teclado autorizado. El modo manual la pausa. El reloj del dibujo es una vista previa.
- **Iluminación RGB**. Lee los ajustes actuales o configura el efecto, los colores, la dirección, el brillo y la velocidad. El modo personalizado (0x80) activa los colores por tecla ya guardados. La línea RX 0x13 muestra los 16 bytes recibidos. El modo 20 (0x14) es de solo lectura. Al intentar reaplicarlo, la unidad probada devolvió modo 2, brillo 4 y velocidad 1. Los efectos no admiten necesariamente todos los ajustes. La vista del teclado es orientativa. En la unidad 0C45:800A, Fn + → cambia el color sin modificar la respuesta 0x13. Si el bloque de color está a cero, elige un color principal o activa Arcoíris antes de aplicar. La segunda lectura confirma los datos USB, sin garantizar el efecto visible.
- **Teclas**. Elige Base o Fn y pulsa Leer teclado. Elige una tecla en el dibujo o en la lista, selecciona el destino y pulsa Preparar cambio. Puedes encadenar varios cambios. Guardar pide confirmación y verifica la tabla. Recuperar mapa anterior restaura el último mapa verificado de la capa durante la conexión actual. Para devolver una posición a su valor inicial usa Usar valor de fábrica y guarda. La asignación utiliza códigos USB, cuya interpretación depende de la distribución del sistema operativo. Las posiciones ambiguas y la tecla Fn física quedan protegidas.
- **Pantalla TFT**. Elige un GIF, WebP, PNG o JPEG de hasta 10 MB. Usa un navegador con ImageDecoder. Se adapta a 128 × 128 con recorte o bandas negras. Se aceptan hasta 255 fotogramas, sujetos a la capacidad que comunique el dispositivo y a límites de memoria. Elige Enviar a la pantalla, autoriza la interfaz adicional y confirma la sustitución. Mantén conectado el teclado y la pestaña abierta hasta terminar. Fn + Delete alterna la pantalla en firmware compatible. No se puede recuperar desde la web la animación sustituida.

## Estado y pruebas

El reloj se probó en hardware con el protocolo de la primera versión. Las escrituras RGB, de mapas y de pantalla son experimentales y se han probado en simulación. El registro diferencia la respuesta del dispositivo de un envío sin confirmación. Si una escritura falla, vuelve a leer la configuración antes de repetirla. No se incluye ninguna operación de actualización de firmware.

Ejecuta `node --test test.cjs` para comprobar los paquetes sin conectar un dispositivo. Para publicar, sirve index.html, style.css y todos los archivos .js juntos. No hay paso de compilación. Vercel Web Analytics y Speed Insights solo se activan en los dominios de Vercel. No se mandan datos HID ni imágenes a estos servicios.

[Protocolo de referencia](https://github.com/wsclx/ak820pro-modder/blob/main/docs/PROTOCOL.md) · [Configurador que inspiró la interfaz](https://github.com/igordev96/AJAZZ-AK820-Pro-Driver)
