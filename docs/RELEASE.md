# FINAL AUDIT 1.0.0-rc.19 — candidata de estabilización

Revisión de recuperación, audio, entradas, caché y documentación. Consultar docs/FINAL-AUDIT.md para criterios actualizados. Se conserva el formato de incursión RC18 porque la simulación no cambia; debe versionarse al cambiar su semántica. No es GOLD. No se declaran resultados CI de esta candidata hasta completarse.

# DIRECTOR'S CUT 1.0.0-rc.18 — candidata de recuperación y rendimiento

Registro local de controles con límite de 36.000 pasos (5 minutos), intervalo de guardado de 5 s y guardado al pausar u ocultar. Reconstruye CHRONICLES y TRANSMISSION únicamente si coincide el progreso y el nivel está disponible. Si se alcanza el límite, se conserva la última captura de cinco minutos. No restaura mensajes de radio pendientes ni otros modos. No concede progreso durante la reconstrucción. FPS aproximados y calidad adaptativa voluntaria. No es GOLD; cifras de CI inferiores históricas.

# COMMAND CENTER 1.0.0-rc.17 — candidata de interfaz

Mapa de diez dimensiones, visor de nave proyectado en SVG, perfiles de armas, bestiario textual, temas y reasignación de mando. Preferencias independientes del progreso. Cruceta y A para navegación; se conservan teclado y controles existentes. Pendiente aceptación física. No es GOLD. Las cifras de CI inferiores son históricas.

# SPECTRAL AUDIO 1.0.0-rc.16 — candidata sonora

Cuatro mezclas: cinematográfica, atmosférica, táctica y clásica. Diez perfiles acústicos y sonidos de motor sintetizados; panorama estéreo si Web Audio lo permite, sin requerir recursos externos. Se mantiene la mezcla clásica y los controles originales. Verificar escucha, volumen y rendimiento en hardware físico. No es GOLD. Las cifras de CI inferiores son históricas.

# CINEMATIC EXPERIENCE 1.0.0-rc.15 — candidata narrativa

Prólogo accesible desde menú, retratos vectoriales, ocho epílogos asociados a finales existentes y voz española local opcional. Si no hay voz local, permanece texto y señal sonora. Comprobar lectura, pausa, silencio, móvil y voz física. No modifica desbloqueos ni copias. No es GOLD. Las cifras de CI inferiores son históricas.

# TITANS 1.0.0-rc.14 — candidata de guardianes

En DESCENT y modos derivados, los diez guardianes disponen de apéndices reactivos y ataques especiales en su última fase. Las franjas siguen siendo la referencia física; la geometría nueva no colisiona. Verificar los diez enfrentamientos y la destrucción de módulos en GPU física. No es GOLD. Las cifras de CI inferiores son históricas.

# THE UNSPEAKABLE 1.0.0-rc.13 — candidata de horror

Encuentros opcionales en dimensiones identificadas. R / R3 / ANA investiga una vez por encuentro si hay 30 energía; +8 cordura, nota de sesión. Sin penalización por ignorar. La opción de anomalías desactiva geometría y los ecos de audio tienen control separado; el aviso de análisis permanece legible. No es GOLD. Las cifras de CI inferiores son históricas.

# COMBAT EVOLUTION 1.0.0-rc.12 — candidata de combate

Controles opcionales: Mayús/LB impulso, Ctrl/LT freno, Q/X + dirección esquiva, E/Y barrera, F/RB misil. La energía y los enfriamientos se reinician en cada incursión. El impulso y el frenado se desactivan contra guardianes; la barrera absorbe un impacto, no concede invulnerabilidad permanente. Verificar controles reales y equilibrio. No es GOLD. Las cifras de CI inferiores son históricas.

# DARK UNIVERSE 1.0.0-rc.11 — candidata gráfica

RC11 añade diez familias de geometría procedural, con detalle limitado por calidad y movimiento reducido. Se conservan las colisiones y los formatos de guardado. Las cifras de CI de RC10 citadas a continuación son históricas, no resultados de RC11. Verificar CI, despliegue y rendimiento físico antes de promover a GOLD. La autorización de publicación registrada y el mecanismo de suspensión administrativa permanecen sin cambios.

# BEYOND THE VOID 1.0.0-rc.10 — aceptación final

Candidata de estabilización del motor especializado en raíles SPECTRAL ENGINE 404 y su juego de referencia ABYSSAL SIGNAL 404. No es una certificación GOLD ni una autorización de distribución. Conserva los modos, la arquitectura y los identificadores de guardado de POLISH. No se declara una API estable de motor generalista.

## Instalación y aceptación manual
1. Extraer todo el ZIP. Abrir JUGAR.html o ejecutar start-windows.bat / bash start-linux.sh. Abrir STUDIO.html para el editor. No hace falta administrador.
2. En un navegador actualizado de Windows o Linux, confirmar que el menú indica WEBGL cuando está disponible. Jugar la Academia completa; comprobar teclado y mando físico, sonido, pausa y reanudación, cambio de pantalla y pérdida de foco. Probar también el modo software y los tres niveles gráficos.
3. Completar TRANSMISSION al menos una vez, comprobar decisiones, diario y finales; repetir para los tres finales. Completar DESCENT en una dificultad adecuada, comprobar armas y niveles; probar Supervivencia. Registrar duración, rendimiento y errores observados, no solo victorias.
4. Exportar progreso JSON, cerrar navegador, abrir de nuevo, verificar guardado y restaurar la copia con confirmación. Probar copia inválida. Nota histórica de RC10: desde RC18 existe recuperación acotada en CHRONICLES y TRANSMISSION.
5. En STUDIO crear un nivel, editar objetos y zonas, guardar borrador, exportar, importar y probar. Confirmar que no cambia la campaña. Repetir con móvil y controles táctiles; mando del editor no implementado.
6. Para la prueba HTTP local: `python3 -m http.server 8080 --bind 127.0.0.1` (Windows: `py -3 -m http.server 8080 --bind 127.0.0.1`). Visitar http://127.0.0.1:8080. Probar instalación PWA si el navegador la ofrece; precargar y comprobar offline tras completar la instalación. No se ha certificado PWA todavía.

## Publicación
El ZIP Hypersignal original no incluye LICENSE. Antes de subir incluso a un repositorio público, confirmar titularidad y permisos de redistribución, avisos y licencia aplicable. No se inventa una licencia. Mantener el repositorio local/privado hasta aclarar estos derechos. Si el usuario está autorizado, crear repositorio, subir el contenido extraído, ejecutar CI, configurar Pages como GitHub Actions. En esta edición la autorización ya está registrada; el despliegue se limita a main. Para suspenderlo, establecer `PAGES_DISABLED=true`. Comprobar resultado de Actions, URL publicada, PWA y partidas reales. El repositorio de destino es https://github.com/ivan7800/Abyssal-signal-404. La comprobación de despliegue sigue siendo independiente de la subida de código.

## Criterios de promoción a GOLD
- [x] Regresión Node de RC9: 328/328 (CI de main 48145540959).
- [x] RC10 en main (db073b2): Quality 333/333, ejecución 48147210107.
- [x] Simulación de los 30 recorridos en las tres dificultades.
- [x] HTML autónomo reproducible en RC9; comprobación Chromium software de las primeras candidatas.
- [x] RC10 en main: Browser acceptance, ejecución 48147210186; WebGL emulado y Canvas 2D.
- [ ] WebGL en hardware real y rendimiento.
- [ ] Aceptación humana de campañas, equilibrio, gráficos y mezcla musical.
- [x] Persistencia en navegador y restauración JSON automatizadas.
- [ ] Mando físico y táctil en dispositivo real.
- [x] HTTP local y recarga offline automatizados.
- [ ] Instalación PWA manual y despliegue público verificado.
- [x] Autorización de publicación: el propietario confirma disponer de los derechos de redistribución de Hypersignal y sus recursos (8 de diciembre de 2026).
- [ ] Licencia explícita elegida por el propietario y aceptación jugable final.

No se puede inferir la duración real de la campaña ni calidad comercial de las simulaciones.

## RC3 TACTICAL — aceptación adicional
Completar los doce contratos, comprobar rangos y objetivos secundarios, fallar voluntariamente infiltración, escolta y contrarreloj, verificar que los récords sobreviven a exportación/importación y que los fragmentos/desbloqueos de DESCENT no cambian. Confirmar legibilidad del HUD con teclado, mando y táctil. La autorización de redistribución sigue siendo requisito independiente.

## RC4 ABOMINATION — aceptación adicional
Derrotar los diez guardianes de DESCENT con distintos armamentos. Probar destrucción de cada módulo lateral por separado y victoria directa sobre núcleo, fases, efectos de ataques, legibilidad y sonido. Verificar regresión de TRANSMISSION, TACTICAL y supervivencia. No publicar Pages sin confirmación de los derechos.

## RC5 UNKNOWN — aceptación adicional
Recoger señales en las primeras rutas de cada dimensión, artefactos en las segundas, comprobar el umbral de cordura y los miméticos. Terminar con éxito para archivar; perder para comprobar que no se guardan. Desbloquear y completar las tres frecuencias, verificar que no avanzan DESCENT, exportar/importar el archivo y comprobar legibilidad y sonido. El despliegue conserva la protección de redistribución.

## RC6 ROGUELITE — aceptación adicional
Superar varios sectores encadenados, elegir cada tipo de reliquia y confirmar cambios de atributos; comprobar abandono voluntario, derrota, desafío diario y los diez guardianes. Verificar los récords y las especializaciones en exportación/importación, la independencia de la economía de DESCENT y los controles en teclado, táctil y mando. Mantener el requisito de autorización de redistribución.

## RC7 CHRONICLES — aceptación adicional
Verificar el prólogo TRANSMISSION por separado. Completar los capítulos de DESCENT, recuperar expedientes, escoger las nueve decisiones y revisar las variantes del próximo umbral. Repetir un capítulo para completar documentos y comprobar los requisitos de cada final. Reiniciar solo CHRONICLES y verificar conservación de hangar, armas, récords y UNKNOWN. Revisar la lectura de radio y diario, pausa y accesibilidad. Mantener el requisito de autorización de redistribución.

## RC8 CINEMATIC — aceptación adicional
Comprobar las doce armas, las seis naves, los impactos, la derrota de los guardianes y las tarjetas de capítulo. Comparar las tres calidades y movimiento reducido en WebGL y Canvas 2D, observar legibilidad de HUD y menús en escritorio y móvil. Medir FPS en hardware físico. Revisar editor y guardados. Se conservan las condiciones de publicación y redistribución.

## RC9 ENDGAME — aceptación adicional
Elegir un final de CHRONICLES, completar los tres desafíos y NG+, comprobar estadísticas y logros tras victorias y derrotas, exportar/importar el progreso. Probar niveles JSON válidos e inválidos y confirmar que no alteran las estadísticas ni la economía; probar teclado, mando y táctil. Verificar los dos reconocimientos de texto y los finales registrados tras reiniciar historia. Mantener el requisito de autorización de redistribución.

## RC10 — criterios de cierre
No promover a GOLD hasta obtener evidencia de Quality y Browser acceptance, pruebas físicas y aceptación del propietario. El repositorio es público; la aprobación de Pages sigue siendo una condición separada. El propietario ha confirmado su autorización de redistribución el 8 de diciembre de 2026. No se ha recibido una licencia explícita del código de origen ni se ha elegido una licencia para esta edición. La aprobación está registrada en este documento. El workflow se limita a main y puede suspenderse mediante PAGES_DISABLED=true; no se añade una licencia por inferencia. Las estadísticas siguen contando desde RC9. Los guardados son editables por el propio jugador; los logros locales no son una medida antitrampas.

## Acta de aceptación del propietario (pendiente de completar)
Commit evaluado: __________. Fecha: __________. Equipo/GPU/controlador: __________. Sistema/navegador: __________. Resolución/calidad: __________. FPS observados y estabilidad: __________. Campaña y duración: __________. Mando físico/táctil: __________. Audio y legibilidad: __________. Incidencias bloqueantes: __________. Aceptación humana: sí/no. Permisos de redistribución: confirmados por el propietario el 8 de diciembre de 2026. Licencia decidida por el propietario: __________. URL de Pages y ejecución de despliegue: __________. No marcar campos sin evidencia. Las pruebas nuevas de arranque de modos, tacto emulado y file:// deben comprobarse en Browser acceptance; no equivalen a aceptación física.

## Publicación autorizada — 8 de diciembre de 2026
El propietario responde afirmativamente a la solicitud expresa de confirmación de los derechos de redistribución de Hypersignal y sus recursos, y autoriza publicar RC10. Esto registra su declaración; no constituye una verificación jurídica independiente ni una nueva licencia. El workflow `Deploy Abyssal Signal` exigía `vars.REDISTRIBUTION_APPROVED == 'true'`. Tras confirmar la autorización y la configuración de Pages, la ejecución manual 48152336690 omitió ambos trabajos. Para evitar depender de la variable que no estaba siendo reconocida, se sustituye esa condición por publicación exclusivamente desde main y suspensión administrativa opcional mediante PAGES_DISABLED=true. Ejecutar el workflow manualmente en main y verificar la URL. Último main verificado antes de este cambio documental: e811f0c, Quality 48150225908 y Browser acceptance 48150225961 correctos; Deploy 48150225972 omitido. La conexión utilizada no permite escribir esos ajustes de administración. La aprobación no implica que la versión sea GOLD.

La corrección del workflow no cambia el juego ni la versión. Comprobar el resultado real de Deploy Abyssal Signal; no dar por publicado hasta verificarlo.
