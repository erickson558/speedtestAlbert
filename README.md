# Speedtest Albert

Aplicacion web en PHP para medir velocidad de red en ciclos continuos (infinito) con controles de inicio, pausa/reanudar y detencion.

Version actual: `V1.0.0`
Licencia: Apache License 2.0

## Caracteristicas
- Ejecucion continua por ciclos: ping, descarga y subida.
- Botones de control: `Iniciar infinito`, `Pausar/Reanudar`, `Detener`.
- Historial de resultados por ciclo.
- Frontend y backend separados para mejor mantenibilidad.
- Version centralizada en archivo `VERSION`.
- Release automatica en GitHub por cada push a `main`.

## Estructura del proyecto
```text
speedtestAlbert/
  api/
    common.php
    ping.php
    download.php
    upload.php
  assets/
    css/styles.css
    js/app.js
    icons/speedtest.ico
  config/
    app.php
  .github/workflows/release.yml
  VERSION
  CHANGELOG.md
  LICENSE
  README.md
  index.php
```

## Requisitos
- PHP 5.4+ (compatible con EasyPHP antiguo).
- Navegador moderno con `fetch` y `AbortController`.

## Ejecucion local
1. Copia la carpeta dentro de tu servidor web local.
2. Abre en navegador: `http://localhost:888/monitoreos/speedtestAlbert/`
3. Pulsa `Iniciar infinito`.

## Dependencias
- No requiere Composer ni npm.
- Frontend en JavaScript nativo.
- Backend en PHP puro.

## Versionado (SemVer con prefijo V)
Se usa formato `Vx.x.x`:
- `VMAJOR.MINOR.PATCH`
- `PATCH`: correcciones internas sin romper compatibilidad.
- `MINOR`: mejoras compatibles.
- `MAJOR`: cambios incompatibles.

Regla del proyecto:
- Cada commit en `main` debe llevar una nueva version.
- Actualizar siempre estos puntos al cambiar version:
  - archivo `VERSION`
  - `README.md`
  - `CHANGELOG.md`
  - interfaz de la app (se lee de `VERSION` automaticamente)
  - tag/release en GitHub (workflow automatico)

## Seguridad y buenas practicas
- Encabezados de no-cache en endpoints de medicion.
- Separacion de responsabilidades (UI vs API).
- Compatibilidad hacia atras para entorno EasyPHP.

## Nota tecnica
Los resultados son orientativos para monitoreo interno. No sustituyen pruebas certificadas de proveedores ISP.
