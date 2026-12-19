'use strict';
const languages=['es','en','fr'];
function resolveLanguage(choice,preferences){
 if(languages.includes(choice))return choice;
 return preferences.map(x=>x.toLowerCase().split(/[-_]/)[0]).find(x=>languages.includes(x))||'en';
}
const translations=new Map([
 ['Recuperar mapa anterior','Restore previous keymap','Restaurer la configuration précédente'],
 ['¿Recuperar el mapa anterior de esta capa?','Restore the previous keymap for this layer?','Restaurer la configuration précédente de cette couche ?'],
 ['Tiempo de envío agotado','USB transfer timed out','Délai de transfert USB dépassé'],
 ["Fecha y hora", "Date and time", "Date et heure"],
 ["Iluminación RGB", "RGB lighting", "Éclairage RVB"],
 ["Teclas", "Keys", "Touches"],
 ["Pantalla TFT", "TFT display", "Écran TFT"],
 ["Leer iluminación", "Read lighting", "Lire l’éclairage"],
 ["Efecto", "Effect", "Effet"],
 ["Brillo", "Brightness", "Luminosité"],
 ["Velocidad", "Speed", "Vitesse"],
 ["Dirección", "Direction", "Direction"],
 ["Principal", "Primary", "Principale"],
 ["Secundario", "Secondary", "Secondaire"],
 ["Arcoíris", "Rainbow", "Arc-en-ciel"],
 ["Vista previa orientativa. Cada efecto admite distintos ajustes.", "Approximate preview. Available settings vary by effect.", "Aperçu indicatif. Les réglages varient selon l’effet."],
 ["Aplicar iluminación", "Apply lighting", "Appliquer l’éclairage"],
 ["Reasignar teclas", "Remap keys", "Réaffecter les touches"],
 ["Leer teclado", "Read keyboard", "Lire le clavier"],
 ["Elige una tecla en el dibujo o en la lista. Lee el teclado antes de guardar.", "Choose a key on the keyboard or in the list. Read the keyboard before saving.", "Choisissez une touche sur le dessin ou dans la liste. Lisez le clavier avant d’enregistrer."],
 ["Capa", "Layer", "Couche"],
 ["Origen", "Source", "Source"],
 ["Asignar a", "Assign to", "Affecter à"],
 ["Asignación actual", "Current mapping", "Affectation actuelle"],
 ["Usar valor de fábrica", "Use default", "Valeur d’origine"],
 ["Preparar cambio", "Stage change", "Préparer"],
 ["Descartar", "Discard", "Annuler"],
 ["Guardar teclas", "Save keys", "Enregistrer"],
 ["Solo se editan posiciones identificadas de forma inequívoca. Las leyendas corresponden al teclado físico.", "Only uniquely identified keys can be edited. The labels match the physical keyboard.", "Seules les touches identifiées sans ambiguïté sont modifiables. Les libellés correspondent au clavier physique."],
 ["Animación de la pantalla", "Display animation", "Animation de l’écran"],
 ["GIF, PNG, JPEG o WebP · 128 × 128 píxeles · 10 MB máx.", "GIF, PNG, JPEG or WebP · 128 × 128 pixels · 10 MB max.", "GIF, PNG, JPEG ou WebP · 128 × 128 pixels · 10 Mo max."],
 ["Elegir archivo", "Choose file", "Choisir un fichier"],
 ["Pausa", "Pause", "Pause"],
 ["Reproducir", "Play", "Lecture"],
 ["Encuadre", "Framing", "Cadrage"],
 ["Recortar", "Crop", "Recadrer"],
 ["Ajustar", "Fit", "Adapter"],
 ["Intervalo", "Interval", "Intervalle"],
 ["Original", "Original", "Original"],
 ["El envío reemplaza la animación guardada. No desconectes el cable. Usa Fn + Delete para alternar con el reloj.", "Uploading replaces the saved animation. Keep the cable connected. Use Fn + Delete to toggle the clock.", "L’envoi remplace l’animation enregistrée. Laissez le câble branché. Fn + Delete permet de revenir à l’horloge."],
 ["Enviar a la pantalla", "Upload to display", "Envoyer à l’écran"],
 ["Fecha y hora manuales", "Set date and time manually", "Date et heure manuelles"],
 ["Fecha inválida", "Invalid date", "Date invalide"],
 ["El teclado no acepta el modo 20 por USB. Elige otro efecto para aplicar cambios.","The keyboard rejected mode 20 over USB. Choose another effect to apply changes.","Le clavier refuse le mode 20 par USB. Choisissez un autre effet pour appliquer les modifications."],
 ["Respuesta RGB vacía o incompleta","Empty or incomplete RGB response","Réponse RGB vide ou incomplète"],
 ["Personalizado por tecla","Custom per key","Personnalisé par touche"],
 ["Selecciona un efecto compatible","Select a supported effect","Sélectionnez un effet compatible"],
 ["Lectura parcial. Revisa brillo, velocidad y dirección antes de aplicar.","Partial reading. Check brightness, speed and direction before applying.","Lecture partielle. Vérifiez la luminosité, la vitesse et la direction avant application."],
 ["Modo no compatible", "Unsupported mode", "Mode incompatible"],
 ["Iluminación leída", "Lighting loaded", "Éclairage lu"],
 ["Datos inválidos", "Invalid data", "Données invalides"],
 ["El teclado no informa del color activo. Los colores de la vista previa son orientativos.","The keyboard does not report its active color. Preview colors are illustrative.","Le clavier ne précise pas la couleur active. Les couleurs affichées sont indicatives."],
 ["Elige un color principal o activa Arcoíris.","Pick a primary color or enable Rainbow.","Choisissez une couleur principale ou activez Arc-en-ciel."],
 ["Sin cambios de iluminación","No lighting changes","Aucune modification de l’éclairage"],
 ["Los datos USB coinciden. Comprueba las luces en el teclado.","USB data matches. Check the keyboard lights.","Les données USB correspondent. Vérifiez les lumières du clavier."],
 ["Sin identificar", "Unidentified", "Non identifié"],
 ["Mapa incompatible", "Incompatible keymap", "Configuration incompatible"],
 ["Mapa leído", "Keymap loaded", "Configuration lue"],
 ["¿Guardar estos cambios en el teclado?", "Save these changes to your keyboard?", "Enregistrer ces changements sur le clavier ?"],
 ["Teclas verificadas", "Keymap verified", "Touches vérifiées"],
 ["Archivo inválido o demasiado grande", "Invalid file or file too large", "Fichier non valide ou trop volumineux"],
 ["Usa Chromium para decodificar imágenes", "Use Chromium to decode images", "Utilisez Chromium pour décoder les images"],
 ["Se admiten de 1 a 255 fotogramas", "Select 1 to 255 frames", "Sélectionnez de 1 à 255 images"],
 ["Pantalla incompatible", "Select one compatible FF67 display", "Sélectionnez un seul écran FF67 compatible"],
 ["Capacidad desconocida", "Unknown display capacity", "Capacité de l’écran inconnue"],
 ["Límite de fotogramas", "Frame limit", "Limite d’images"],
 ["Se sustituirá la animación guardada. No desconectes el cable. ¿Continuar?", "This will replace the stored animation. Keep the cable connected. Continue?", "L’animation enregistrée sera remplacée. Laissez le câble branché. Continuer ?"],
 ["Bloques confirmados. Comprueba la pantalla.", "Blocks acknowledged. Check the display.", "Blocs confirmés. Vérifiez l’écran."],
 ["Envío sin confirmación. Comprueba la pantalla con Fn + Delete.", "Transfer unconfirmed. Check the display with Fn + Delete.", "Envoi non confirmé. Vérifiez l’écran avec Fn + Delete."],
 ["¿Descartar cambios pendientes?", "Discard pending changes?", "Annuler les modifications en attente ?"],
 ["Sin respuesta USB", "No USB response", "Aucune réponse USB"],
 ["Configuración modificada. Vuelve a leer.", "Settings changed. Read again.", "Réglages modifiés. Relancez la lecture."],
 ["La lectura no coincide. Comprueba el dispositivo.", "Readback mismatch. Check the device.", "La relecture ne correspond pas. Vérifiez l’appareil."],
 ["RGB, teclas y animaciones son funciones experimentales. Revisa cada cambio antes de aplicarlo.", "Lighting, remapping and animations are experimental. Review each change before applying it.", "L’éclairage, les touches et les animations sont expérimentaux. Vérifiez chaque modification avant de l’appliquer."],

 ['Idioma','Language','Langue'],
 ['Automático','Automatic','Automatique'],
 ['Ayuda','Help','Aide'],
 ['Cerrar','Close','Fermer'],
 ['Ilustración del teclado Ajazz AK820 Pro','Illustration of the Ajazz AK820 Pro keyboard','Illustration du clavier Ajazz AK820 Pro'],
 ['Desconectado','Disconnected','Déconnecté'],
 ['Conectado','Connected','Connecté'],
 ['Desconectar','Disconnect','Déconnecter'],
 ['Conectar teclado','Connect keyboard','Connecter le clavier'],
 ['Reloj del teclado','Keyboard clock','Horloge du clavier'],
 ['Hora del equipo ·','Computer time ·','Heure de l’ordinateur ·'],
 ['Sincronizar hora','Sync time','Synchroniser l’heure'],
 ['Sincronizar al conectar por USB','Sync on USB connection','Synchroniser à la connexion USB'],
 ['Diagnóstico USB','USB diagnostics','Diagnostic USB'],
 ['Disponible','Available','Disponible'],
 ['No disponible','Unavailable','Indisponible'],
 ['Dispositivo','Device','Appareil'],
 ['Sin conectar','Not connected','Non connecté'],
 ['VID / PID esperado','Expected VID / PID','VID / PID attendus'],
 ['Interfaz de control','Control interface','Interface de contrôle'],
 ['FF68 · 64 bytes','FF68 · 64 bytes','FF68 · 64 octets'],
 ['Última respuesta','Last response','Dernière réponse'],
 ['Ver registro USB','View USB log','Voir le journal USB'],
 ['Registro USB','USB log','Journal USB'],
 ['Copiar registro','Copy log','Copier le journal'],
 ['Copiado','Copied','Copié'],
 ['Usa ⌘C o Ctrl+C','Use ⌘C or Ctrl+C','Utilisez ⌘C ou Ctrl+C'],
 ['Ajazz Web Control · v2.0 · No oficial','Ajazz Web Control · v2.0 · Unofficial','Ajazz Web Control · v2.0 · Non officiel'],
 ['Creado por','Created by','Créé par'],
 ['Conectar el AK820 Pro','Connect your AK820 Pro','Connecter le AK820 Pro'],
 ['Usa un cable USB de datos y coloca el selector del teclado en modo cableado.','Use a USB data cable and switch the keyboard to wired mode.','Utilisez un câble USB de données et placez le sélecteur du clavier en mode filaire.'],
 ['Abre esta página en Chrome, Chromium o Edge de escritorio. Pulsa «Conectar teclado» y elige AK820.','Open this page in Chrome, Chromium or Edge on desktop. Click “Connect keyboard” and select AK820.','Ouvrez cette page dans Chrome, Chromium ou Edge sur ordinateur. Cliquez sur « Connecter le clavier » et choisissez AK820.'],
 ['Pulsa «Sincronizar hora» y comprueba la pantalla. La hora mostrada en la web procede de tu ordenador.','Click “Sync time” and check the keyboard display. The time shown here comes from your computer.','Cliquez sur « Synchroniser l’heure » et vérifiez l’écran du clavier. La page affiche l’heure de votre ordinateur.'],
 ['Solo es compatible la revisión USB 0C45:800A con interfaz FF68 de 64 bytes. Bluetooth y el receptor inalámbrico quedan fuera de esta versión.','Only the 0C45:800A USB revision with a 64-byte FF68 interface is supported. Bluetooth and wireless receivers are not supported.','Seule la version USB 0C45:800A avec interface FF68 de 64 octets est compatible. Le Bluetooth et le récepteur sans fil ne sont pas pris en charge.'],
 ['La sincronización automática funciona con esta página abierta y un único teclado autorizado. Al desconectar desde la web, se pausa hasta que vuelvas a conectar manualmente.','Auto-sync requires this page to stay open with one authorized keyboard. Disconnecting from this page pauses it until you reconnect manually.','La synchronisation automatique nécessite de garder cette page ouverte avec un seul clavier autorisé. Si vous déconnectez le clavier depuis cette page, reconnectez-le manuellement pour reprendre.'],
 ['El registro muestra los primeros 18 bytes de cada mensaje del reloj. Los mensajes USB se procesan solo en tu equipo. La web publicada usa Vercel Web Analytics y Speed Insights para medir visitas y rendimiento.','The log shows the first 18 bytes of each clock message. USB data stays on your computer. The hosted site uses Vercel Web Analytics and Speed Insights to measure traffic and performance.','Le journal affiche les 18 premiers octets de chaque message de l’horloge. Les données USB restent sur votre ordinateur. Le site utilise Vercel Web Analytics et Speed Insights pour mesurer la fréquentation et les performances.'],
 ['Acceso denegado. Revisa los permisos USB del navegador.','Access denied. Check your browser’s USB permissions.','Accès refusé. Vérifiez les autorisations USB du navigateur.'],
 ['El teclado respondió al envío. Comprueba la hora en su pantalla.','The keyboard responded. Check the time on its display.','Le clavier a répondu. Vérifiez l’heure sur son écran.'],
 ['Interfaz incompatible. Se necesita FF68 con salida de 64 bytes.','Incompatible interface. A 64-byte FF68 output is required.','Interface incompatible. Une sortie FF68 de 64 octets est nécessaire.'],
 ['AK820 conectado · 0C45:800A · FF68','AK820 connected · 0C45:800A · FF68','AK820 connecté · 0C45:800A · FF68'],
 ['Sesión cerrada.','Session closed.','Session fermée.'],
 ['Sin selección. Usa el modo USB con un cable de datos. Consulta Ayuda si el teclado no aparece.','No device selected. Use wired USB mode with a data cable. See Help if the keyboard is missing.','Aucun appareil sélectionné. Utilisez le mode filaire avec un câble USB de données. Consultez l’aide si le clavier est absent.'],
 ['Selecciona un único AK820 Pro con interfaz FF68.','Select one AK820 Pro with an FF68 interface.','Sélectionnez un seul AK820 Pro avec une interface FF68.'],
 ['Selecciona manualmente un teclado.','Select a keyboard manually.','Sélectionnez un clavier manuellement.'],
 ['Sincronización automática activada','Auto-sync enabled','Synchronisation automatique activée'],
 ['Sincronización automática desactivada','Auto-sync disabled','Synchronisation automatique désactivée'],
 ['WebHID disponible. Esperando conexión USB.','WebHID available. Waiting for USB connection.','WebHID disponible. En attente de connexion USB.'],
 ['Cable USB desconectado.','USB cable disconnected.','Câble USB débranché.'],
 ['Abre la web en Chrome, Chromium o Edge de escritorio con WebHID habilitado.','Open this site in desktop Chrome, Chromium or Edge with WebHID enabled.','Ouvrez ce site sur ordinateur avec Chrome, Chromium ou Edge et activez WebHID.'],
 ['Comprueba la conexión USB.','Check the USB connection.','Vérifiez la connexion USB.'],
 ['Teclado desconectado.','Keyboard disconnected.','Clavier déconnecté.'],
 ['Sin confirmación USB. Comprueba la pantalla del teclado.','No USB confirmation. Check the keyboard display.','Aucune confirmation USB. Vérifiez l’écran du clavier.']
].map(row=>[row[0],row]));
let language='es';
const t=key=>translations.get(key)?.[languages.indexOf(language)]??key;
function prepareLanguage(){
 const selector=document.getElementById('language');
 const fields=[];
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode, raw=node.data, key=raw.trim();
  if(translations.has(key))fields.push(()=>node.data=raw.replace(key,t(key)));
 }
 for(const element of document.querySelectorAll('[aria-label]')){
  const key=element.getAttribute('aria-label');
  fields.push(()=>element.setAttribute('aria-label',t(key)));
 }
 function apply(){
  const prefs=navigator.languages?.length?navigator.languages:[navigator.language];
  language=resolveLanguage(selector.value,prefs);
  document.documentElement.lang=language;
  fields.forEach(update=>update());
  selector.title=t('Idioma')+' · '+language.toUpperCase();
  selector.options[0].textContent=t('Automático')+' · '+resolveLanguage('auto',prefs).toUpperCase();
 }
 try{const saved=localStorage.getItem('ak820.language');if(languages.includes(saved))selector.value=saved}catch{}
 apply();
 function refresh(){apply();tick();refreshEditors();render();drawLog();$('notice').textContent=t(currentNotice)}
 selector.onchange=()=>{
  try{localStorage.setItem('ak820.language',selector.value)}catch{}
  refresh();
 };
 window.addEventListener('languagechange',()=>{if(selector.value==='auto')refresh()});
}
if(typeof module!=='undefined')module.exports={resolveLanguage,translations};
