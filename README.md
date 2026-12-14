# Web pública de Innova Mas (innovamascorp.com)

**Este repositorio ya no es la web que está en línea.** Desde diciembre de 2026, innovamascorp.com la sirve el **aula virtual**, en el mismo servidor (Contabo), y se edita desde **Aula › Página web**.

| Qué | Dónde |
|---|---|
| Código real de la web (el que corre en el servidor) | Repositorio **gamexic/Innovamas** (el del aula), carpetas `src/app/sitio`, `src/components/sitio` y `src/lib/site` |
| Textos, fotos, ciclos, sedes y precios | Se cambian en **aula.innovamascorp.com › Página web**. Se guardan en la base de datos del aula, no en código |
| Cómo funciona, puesta en marcha y vuelta atrás | `codigo-de-la-web/docs/PAGINA-WEB.md` |

## Qué hay en esta carpeta

`codigo-de-la-web/` es una **copia de consulta** del código de la web tal como está en el servidor el **14 de diciembre de 2026** (versión `5f3bb0d` del aula). No se puede ejecutar sola: necesita el resto del aula (base de datos, inicio de sesión, almacenamiento). Para cambiar la web, cambia el repositorio del aula.

- `src/app/sitio/`: las páginas (inicio, ciclos, sedes, nosotros, recursos, contacto, robots y sitemap).
- `src/components/sitio/`: menú, pie, carrusel, testimonios, formulario de WhatsApp.
- `src/lib/site/`: contenido por defecto, validación, fotos y videos.
- `src/components/aula/site-editor/` y `src/app/(aula)/admin/pagina-web/`: el editor «Página web» del aula.
- `src/proxy.ts`: hace que innovamascorp.com muestre la web y aula.innovamascorp.com muestre el aula.
- `prisma-modelos-web.prisma`: las dos tablas donde se guarda el contenido y su historial.

## La web anterior

La versión anterior (Vite + React, hecha con Google AI Studio y publicada en un Worker de Cloudflare) sigue completa en el historial de este repositorio y en la etiqueta **`web-antigua-vite`**. Para verla: `git checkout web-antigua-vite`.
