# FINAL AUDIT — matriz de evidencia RC19

## Alcance y límites
Aplicación estática sin cuentas ni backend de pago. Sin dependencias npm declaradas; Playwright es dependencia de prueba fijada en el workflow. No se ha ejecutado un escáner de vulnerabilidades de terceros ni se garantiza ausencia de vulnerabilidades. Los archivos y registros locales son editables por el jugador; las puntuaciones no son antitrampas. Sin promesa de compatibilidad universal.

| Área | Evidencia previa | Criterio RC19 |
|---|---|---|
| Código y HTML autónomo | Quality de RC18 48165913938: éxito | Quality RC19 verde, sin diferencias tras build |
| Navegador | RC18 PR 48165913794: éxito | Canvas 2D y WebGL emulado, 12 modos, controles, pausa, recarga y recuperación, editor, offline y file:// |
| Entradas no confiables | Importación de progreso y niveles con límites, normalización; texto mediante textContent | Pruebas adversariales de diario, tipos, rangos, regresiones |
| Audio | Tres buses, límite de voces, pausa y mute probados | Cambio de mezcla/volumen durante ducking y recuperación del volumen al cambiar nivel |
| PWA | Caché versionada por scope, recarga offline automatizada | Archivos de precache existentes, publicación main únicamente, instalación física pendiente |
| Equilibrio | Simulación de rutas con piloto automatizado | Partida humana completa y tiempos de guardianes pendientes |
| Rendimiento | FPS estimados y adaptación opcional | Medición GPU física, latencia, memoria prolongada pendientes |
| Mando y accesibilidad | Teclado, táctil emulado, controles configurables | Mando y táctil físicos, contraste/lectura/flujo completo pendientes |
| Derechos | Propietario confirma redistribución 2026-12-08 | Licencia explícita no elegida; no inventar |

## Cambios correctivos
- No navegar por mando ni simular mientras la recuperación está suspendida o la pestaña oculta; no aceptar reconstrucciones incompletas.
- Mostrar límite de cinco minutos de simulación al alcanzarlo, y limpiar el aviso al descartar.
- Acotar calidad adaptativa incluso cuando se ignoran muestras FPS inválidas.
- Mantener atenuación de música coherente con cambios de mezcla y volumen, recuperar volumen al iniciar otra ruta.
- Mantener diario RC18 compatible (misma simulación); incrementar versión de diario si cambian reglas de simulación.
- No modificar condiciones de desbloqueo, puntuaciones ni balance en esta candidata.

## Puerta de salida GOLD
1. Registrar commit y enlaces a Quality, Browser acceptance y despliegue de main, con resultado real.
2. En Windows y Linux físicos: partida de TRANSMISSION y CHRONICLES, probar los 10 guardianes, 3 calidades, mando, pausa, recuperación y guardados. Registrar FPS, fallos y balance.
3. En móvil real: tacto, orientación, legibilidad; instalar PWA y probar offline.
4. Escuchar mezcla con auriculares y altavoces; revisar reducción de movimiento, subtítulos y navegación.
5. Confirmar licencia y aceptación del propietario. No etiquetar GOLD automáticamente.

Estado al preparar la rama: pendiente CI RC19 y aceptación física. No equivale a certificación de seguridad ni a valoración comercial.
