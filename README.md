# Ajazz Web Control

[Usar la herramienta](https://ajazz-ak820pro.vercel.app/)

Configurador local para el reloj del AK820 Pro USB 0C45:800A, interfaz FF68, uso 61 hexadecimal, salida de 64 bytes. Sin dependencias ni instalación.

1. Abre index.html en Chromium, Chrome o Edge de escritorio. Mantén juntos los archivos HTML, CSS y JS.
2. Conecta el teclado en modo cableado. Pulsa Conectar teclado y selecciona AK820.
3. Pulsa Sincronizar hora y comprueba la pantalla física. El reloj de la web representa la hora del ordenador.
4. Si activas la sincronización automática, la web intentará sincronizar al abrirse y al reconectar el único dispositivo compatible autorizado. El navegador puede solicitar de nuevo el permiso. Mantén la pestaña abierta.

Solo se envía el comando de reloj 0x34. La respuesta debe empezar por 55 34 e incluir la misma fecha y hora. La ilustración es una referencia visual. No hay controles de RGB, macros o reasignación. Los datos del teclado permanecen en el navegador. En Vercel se miden visitas y rendimiento con Web Analytics y Speed Insights. No se incluyen eventos personalizados ni datos USB.

Para ejecutar las pruebas usa `node --test test.cjs`. Para publicar en un alojamiento estático con HTTPS copia index.html, style.css, app.js, keyboard.js, i18n.js e hid.js en la misma carpeta.

[Protocolo de referencia](https://github.com/wsclx/ak820pro-modder/blob/main/docs/PROTOCOL.md)

Creado por [Ander](https://anderfdez.vercel.app).

La interfaz detecta español, inglés y francés en el orden de preferencias del navegador. La elección manual se guarda localmente. El modo automático usa inglés si no hay coincidencias.
