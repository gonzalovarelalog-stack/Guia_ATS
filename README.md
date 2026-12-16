# Guía ATS – Mantención

App web instalable (PWA) que orienta el llenado del **Paso a Paso (Etapa 3) del PTS** a partir de las matrices MIPER.
Funciona en Android, iPhone/iPad y Windows, y sigue funcionando sin internet una vez instalada.

> Las MIPER van dentro de la app en el archivo **datos.json**. El teléfono lo descarga solo la primera vez que se abre la app con internet; después funciona sin conexión. **Nota:** si el repositorio es público, cualquiera con el enlace puede ver ese archivo.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La app (Hoja 1, Hoja 2, validación e impresión) |
| `biblioteca.js` | **Biblioteca de pasos**: plantillas por actividad y módulos por energía y control crítico. Es el archivo que se edita para mejorar los pasos. |
| `datos.json` | MIPER de todas las áreas (se genera desde *Soy supervisor*) |
| `datos.js` | Arma el paquete de datos de las MIPER |
| `miper.js` | Lector de las MIPER (formato corporativo, hoja "Inventario") |
| `xlsx.full.min.js` | Librería SheetJS para leer Excel (licencia Apache 2.0, ver `LICENSE-sheetjs.txt`) |
| `manifest.webmanifest`, `sw.js`, `icon-*.png` | Archivos para instalar la app y usarla sin internet |

## Publicar en GitHub Pages

1. En GitHub, crea un repositorio nuevo (por ejemplo `guia-ats`).
2. Sube todos los archivos de esta carpeta a la raíz del repositorio (*Add file → Upload files*).
3. Ve a **Settings → Pages**, elige *Deploy from a branch*, rama `main`, carpeta `/ (root)` y guarda.
4. En uno o dos minutos la app queda en `https://TU-USUARIO.github.io/guia-ats/`.

## Instalar

- **Android / Windows:** abre el enlace en Chrome o Edge → menú ⋮ → *Instalar app*.
- **iPhone / iPad:** abre el enlace en Safari → *Compartir* → *Agregar a pantalla de inicio*.

## Uso por los trabajadores

1. Abrir el enlace e instalar la app.
2. Abrirla una vez con internet para que descargue las MIPER.
3. Tocar **Hacer un ATS nuevo** y seguir los 5 pasos: área y cargo → trabajo → energías y riesgos → revisar el paso a paso → imprimir o guardar PDF. Los datos del PTS (equipo, fecha, nombres, firmas) se completan a mano en la hoja impresa.

## Actualizar las MIPER (supervisor)

1. En la app, pantalla de inicio → **Soy supervisor**.
2. Cargar los Excel de las MIPER y revisar el área de cada una.
3. Tocar **Generar archivo datos.json**.
4. Subir ese `datos.json` a GitHub reemplazando el anterior. Los teléfonos se actualizan solos al abrir la app con internet.

## Actualizar la app

1. Edita el archivo (normalmente `biblioteca.js`) y súbelo al repositorio.
2. En `sw.js`, sube la versión (`guia-ats-v1` → `guia-ats-v2`) para que los equipos instalados descarguen el cambio.

## Importante

La app es una **guía de apoyo**. El PTS oficial, la autorización de la Etapa 2 y las firmas en terreno siguen siendo obligatorios. La biblioteca de pasos es un borrador que debe validar Prevención de Riesgos.
