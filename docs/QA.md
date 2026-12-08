# QA local — 1.0.0-rc.2 ARSENAL
- 252/252 pruebas Node, 240 heredadas y 12 nuevas. Cubren desbloqueos, normalización, economía, los 20 rangos, copia de progreso, atributos de naves, efectos reales de cada arma y geometría finita.
- Chromium en software: arranque, doce armas, seis naves, importación de guardado de prueba, compra de un rango, equipamiento, inicio y disparo, pausa y bloqueo de cambios durante pausa, arranque del editor. No se afirma que la partida de prueba sea una victoria real.
- Pendiente escucha humana de nuevos efectos, WebGL físico, mando y móvil, rendimiento, despliegue y licencia de redistribución. Se conserva el bloqueo de Pages.

# QA local — 1.0.0-rc.1 COMPLETE EDITION
- Baseline 0.9: 234/234, repetidas en este entorno. RC1: 240/240, 0 fallos; seis pruebas adicionales (versionado, iconos y precaché, condición de distribución, saneamiento de campos, y simulación de 30 rutas en Exploración y Pesadilla). Incursión ya cubierta por pruebas heredadas. No se han medido FPS ni duración humana.
- Correcciones: se rechaza restaurar progreso si el estado cambia a partida activa durante lectura asíncrona; Start de mando respeta botón deshabilitado; pausa con P mayúscula; indicador de backend actualizado al recuperar contexto; editor detiene prueba si se oculta la página. Los cambios de guardado no alteran su esquema.
- Iconos PNG 192 y 512 generados a partir del SVG existente, incorporados a manifiesto, precaché y empaquetado web. Caché versionada. Workflow Pages condicionado a REDISTRIBUTION_APPROVED=true. No equivale a PWA validada ni permiso jurídico.
- Chromium headless: navegación HTTP local bloqueada (ERR_BLOCKED_BY_ADMINISTRATOR). Con HTML autónomo incrustado se comprobó arranque, movimiento, disparo, pausa mediante P mayúscula y reanudación; editor inició y detuvo prueba. Renderizador software, cero errores JS registrados en estas dos pruebas. No se validaron WebGL, servicio worker, persistencia real ni mando físico. Las comprobaciones anteriores de importación/exportación pertenecen a 0.9 y no se repitieron íntegramente en navegador RC1.
- No se ha publicado. Falta autorización de redistribución del código de origen. Se conserva la denominación RC1 hasta superar docs/RELEASE.md.

## Historial
# QA local — 0.9.0 POLISH
- `npm test`: 234 pruebas, 234 aprobadas, 0 fallos (222 heredadas y 12 nuevas). Incluye los cinco objetivos reales de entrenamiento, validación de diez rutas, estado de supervivencia, récords separados, simulaciones completas encadenadas en las tres dificultades, exportación/importación y normalización de guardados, y rutas de precaché.
- `npm run build`: regenerados los HTML autónomos de juego y editor; añadido polish.js al precaché. Se conserva el pipeline de GitHub Pages.
- Chromium headless con HTML incrustado y WebGL desactivado: arranque, acciones de tutorial (movimiento izquierda/derecha, fuego y salto), pausa/reanudación, inicio de supervivencia, alternancia de campañas, descarga de copia JSON de 446 bytes y restauración con confirmación. Sin errores JS en esa prueba. La puerta y la finalización del tutorial se comprobaron por simulación Node. La navegación a localhost fue bloqueada (ERR_BLOCKED_BY_ADMINISTRATOR), por lo que la persistencia real, HTTP, WebGL y servicio worker no se consideran validados.
- SUPERVIVENCIA reutiliza diez recorridos existentes y cuatro encuentros. Conserva integridad y cordura entre oleadas, desactiva recuperación automática y elimina suministros de reparación, escudo y guardia; el jefe conserva su bonificación de un escudo. Récord por dificultad, sin guardado de sesión a mitad de expedición. Se completaron las diez oleadas con un agente determinista en las tres dificultades; no demuestra equilibrio para humanos.
- El menú se ha renovado, pero no se ha reescrito el renderizador ni diseñado nuevos modelos. Los 25 temas y las campañas anteriores se conservan. Se mantienen pendientes la evaluación humana de audio/gráficos, la medición de rendimiento, móvil/mando físico, instalación PWA y autorización de redistribución del código heredado. No se ha publicado en GitHub.

## Historial de QA
# QA local — 0.8.0 COSMIC SYMPHONY
- `npm test`: 222 pruebas, 222 aprobadas, 0 fallos (212 heredadas y 10 nuevas). Se comprueba acceso a las 25 partituras, unicidad de motivos, asignación a dimensiones y guardianes, límites de notas, capas adaptativas, ganancias independientes, transición a jefe y fase final, pausa/silencio/reanudación, radio limitada, exclusión de anomalías y rugido de proximidad. Se mantienen las simulaciones de las campañas anteriores.
- `npm run build`: regenerados JUGAR.html y STUDIO.html; nuevo módulo symphony.js incluido en ambos y en la caché PWA versionada.
- Chromium headless, HTML incrustado, WebGL desactivado: Web Audio real en estado running, voces de música y ambiente, cambio a música de guardián (aparición inyectada para la comprobación), pausa y reanudación, silencio global, cambios de controles y escritura de preferencias en almacenamiento simulado, arranque y parada del audio en STUDIO. Cero errores JS registrados. La navegación a localhost se encuentra bloqueada por la política del navegador; no se ha validado persistencia real ni despliegue. No se ha realizado escucha humana ni captura de salida acústica. No se afirma que la mezcla esté masterizada.
- 25 partituras procedurales nuevas, sin recursos sonoros externos. Son bucles sintetizados, no grabaciones completas. Los cambios de partitura usan salida breve y reinicio, no crossfade continuo. Las diez dimensiones comparten infraestructura de ambiente y varían los parámetros. Sonidos de criaturas sintetizados, no grabaciones ni voz hablada.
- Pendientes: evaluación auditiva humana, WebGL/GPU física, partidas humanas, equilibrio en Pesadilla, móvil/mando físico, persistencia real, instalación PWA, publicación GitHub y autorización de redistribución del código heredado. Se conserva el original y las versiones anteriores.

## Historial de QA de la versión anterior
# QA local — 0.7.0 DESCENT
- `npm test`: 212 pruebas, 212 aprobadas, 0 fallos (178 previas y 34 nuevas). Pruebas nuevas: validación de 30 recorridos y diez guardianes, normalización del progreso y armas, rechazo de saltos, puntuaciones máximas, perfiles de disparo y cadencia, 30 simulaciones completas en Incursión con arma básica sin mejoras, y geometría finita de todas las rutas y los diez jefes en software. No equivale a partidas humanas ni a rendimiento medido.
- `npm run build`: JUGAR.html y STUDIO.html regenerados; caché PWA versionada. La prueba de navegador ejecutó el HTML autónomo incrustado, con Chromium headless y WebGL desactivado; arranque, disparo, pausa/reanudación, selector de 30 rutas, desbloqueo, cambio de armas, separación entre campañas y conservación de una decisión pendiente. Cero errores JS. Las victorias en la prueba de interfaz fueron inyectadas; las victorias completas reales se ejecutaron por simulación Node. Persistencia verificada con almacenamiento simulado transferido entre instancias, no con recarga real en origen físico.
- DESCENT: 30 rutas deterministas, diez dimensiones, 20 travesías sin jefe y diez encuentros de dos fases. Las entidades comparten tres familias de geometría, con variantes de ornamentación, paleta y ataques. Se reutilizan 30 enemigos existentes, tres pistas musicales, y el motor de niveles sobre raíles. Cuatro perfiles de arma y tres niveles de cadencia; cinco logros. No se afirma que haya 24 armas, 40 enemigos ni 25 temas.
- TRANSMISSION y STUDIO conservados. El progreso de DESCENT se guarda como propiedad independiente del mismo guardado; los documentos y decisiones originales no se alteran. No hay guardado en mitad de ruta. La ampliación no incluye todavía un modo supervivencia específico, nuevos modelos independientes para cada guardián, finales ramificados propios ni nuevos editores de anatomía. Las rutas pueden repetirse por puntuación. No se ha medido la duración humana.
- Pendientes: WebGL/GPU física, partidas humanas, equilibrio en Pesadilla, móvil/mando físico, persistencia real file/HTTP, instalación PWA, publicación GitHub y autorización de redistribución del código heredado. Hypersignal original y versiones anteriores intactos.

## RC3 TACTICAL
Pruebas añadidas para los contratos, condiciones de fallo, persistencia y simulación en Incursión. La primera CI integrada detectó una colisión en la trayectoria de infiltración; se corrigió la posición de los obstáculos fuera del corredor entre balizas. Consultar GitHub Actions para el resultado efectivo de CI. Pendientes: evaluación humana, pruebas de navegador y GPU física, mando y despliegue. No se certifica GOLD.

## RC4 ABOMINATION
Regresión de los diez perfiles, zonas seguras, impacto real contra módulos, umbrales, cadencia, geometría y audio. Consultar CI para resultado efectivo. Pendientes: evaluación humana y GPU física, mando y despliegue. Los módulos son dos blancos laterales, no hitboxes de todos los apéndices; el daño al núcleo no exige destruirlos.

## RC5 UNKNOWN
Pruebas de recogida real, bloqueo por cordura, miméticos, normalización, aislamiento de progresión, semilla reproducible, geometría y simulación de rutas secretas. Consultar Actions para el resultado efectivo. Pendiente evaluación visual, humana y hardware físico. Las apariciones no hostiles son decorativas; las rutas secretas reutilizan guardianes y recursos procedurales.

## RC6 ROGUELITE
Pruebas de semilla y geometría, elección de reliquias, acumulación de efectos, récords, especializaciones, migración JSON, desafío diario y Boss Rush. Consultar Actions para el resultado efectivo. Pendientes: pruebas humanas y hardware físico. Las reliquias son variantes de diez efectos, no treinta mecánicas independientes; no hay clasificación online ni persistencia de una expedición activa.

## RC7 CHRONICLES
Validación de los 30 capítulos y variantes de ruta, desbloqueo narrativo, recopilación por escaneos y victoria, decisiones, cinco desenlaces y migración de partidas. Consultar Actions para el resultado efectivo. El expediente narrativo empieza en el primer capítulo; no se inventan documentos para partidas antiguas. Quedan pendientes verificación de navegador, aceptación humana y hardware físico. Las escenas son textos de radio y menú, no cinemáticas ni voces grabadas.

## RC8 CINEMATIC
Pruebas de perfiles, geometría de proyectiles/naves, límites de partículas, iluminación acotada, niebla, tarjetas narrativas y código de integración. Consultar Actions para el resultado efectivo. El renderizado GPU y Canvas 2D requieren comprobación visual en navegador; la geometría finita no equivale a una captura ni garantiza compilación GLSL en una GPU física. No se modifica la simulación de combate.

## RC9 ENDGAME
Pruebas de logros y normalización, aislamiento de partidas personalizadas, registro de enemigos realmente derrotados, desbloqueo por final, simulación de 30 rutas NG+ y tres desafíos, importación STUDIO y copia de guardados. Consultar Actions para el resultado efectivo. Pendientes: pruebas reales de navegador, hardware, mando y autorización de redistribución. No se certifica GOLD.

## RC10 FINAL ACCEPTANCE
RC9 main: Quality 328/328, compilación reproducible; Pages omitido. RC10 incorpora regresiones de importación incompleta, perfiles inválidos, comprobación de módulos/HTML y navegación. Browser acceptance será una prueba independiente con Chromium automatizado, incluyendo PWA local; no equivale a hardware físico ni a una partida humana. Consultar el resultado real de cada workflow, no asumir éxito.

## Cierre de RC10 en main
Commit db073b2cba90785c361ae1fee74ddd7d349b1f61. [Quality: 333/333](https://github.com/ivan7800/Abyssal-signal-404/actions/runs/48147210107). [Browser acceptance: ambos renderizadores](https://github.com/ivan7800/Abyssal-signal-404/actions/runs/48147210186). [Pages: omitido](https://github.com/ivan7800/Abyssal-signal-404/actions/runs/48147210164). La ampliación de la prueba de navegador comprueba arranques de los modos oficiales, eventos táctiles emulados y apertura directa de los HTML; consultar el resultado de su ejecución. No sustituye mando o GPU físicos ni una partida humana.
