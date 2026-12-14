# Página web pública (innovamascorp.com) dentro del aula

Desde esta versión, la web pública ya no es un proyecto aparte. La sirve la
misma aplicación del aula, en el mismo servidor Contabo, y los administradores
la editan desde **Aula › Página web**.

## En corto: qué hay que cambiar y dónde

| Dónde | Qué hacer | Qué NO tocar |
|---|---|---|
| **Namecheap** (donde se compró el dominio; la cuenta es del cliente) | **Renovar** el dominio si figura vencido (Namecheap lo da por vencido desde el 2 de diciembre de 2026) y, en «Nameservers», elegir «Custom DNS» con los dos *nameservers* que muestre Cloudflare. | Nada más. |
| **Cloudflare › DNS** (donde se maneja el dominio) | Cambiar el registro `A` de `innovamascorp.com` y crear el `A` de `www`, los dos a `185.197.194.3`. Borrar los `AAAA` del dominio raíz. Si Cloudflare borró la zona, volver a crearla (ver «Si Cloudflare borró el dominio»). | `MX` (correo de Google), TXT `google-site-verification` y el `A` de `aula`. |
| **Cloudflare › Workers** (donde vivía la web) | Quitarle el dominio al Worker `innovamascorp` el día del cambio (si la zona se borró, ya no lo tiene). Borrarlo unos días después, cuando todo esté estable. | — |
| **Contabo** (servidor) | Factura al día. Desplegar, variables, nginx y certificado (ver abajo). La base de datos ya está lista desde el 28 de noviembre. | El bloque de nginx del aula. |

La web actual **no está en Claude**: es un Worker de Cloudflare (hecho con Google
AI Studio) cuyo código está en el repo `Innovamas-web`. Firebase
(`innovamasprefirebase`) es un sobrante que no se usa.

## Interruptor

`SITE_EDITOR_ENABLED` en `src/lib/site/feature.ts` está **encendido** desde el
12 de diciembre de 2026 (estuvo apagado del 8 al 12 de diciembre, a pedido de
Frank, hasta que el cliente pagara). Para apagarlo: ponerlo en `false` y
desplegar. Apagado, el menú no muestra «Página web», su pantalla y sus acciones
no responden y la web da «no encontrado» en todos los dominios; no se borra
nada.

## Cómo funciona

- **Un solo servidor, dos dominios.** `src/proxy.ts` mira el dominio de cada
  visita. Si es uno de `PUBLIC_SITE_HOSTS` (por defecto `innovamascorp.com`,
  `www.innovamascorp.com` y `web.localhost`), muestra las páginas de
  `src/app/sitio/*`. Si es `aula.innovamascorp.com`, todo sigue igual que antes.
  Desde el dominio de la web no se puede llegar a ninguna página ni API del
  aula: todo se reescribe a `/sitio/...` y lo que no existe da 404. Solo pasan
  tal cual `/_next/*`, `/api/sitio/*`, `/brand/*` y los íconos.
- **Contenido editable.** Desde el 13 de diciembre de 2026 la web es la del
  zip `INNOVAMASCORP.zip` (la última versión de innovamascorp.com). Todo lo que
  se ve es un documento JSON (`schemaVersion: 2`) guardado en la tabla
  `SiteContent`: fotos o videos del carrusel, cinta de avisos, cuadritos de
  números, tarjeta «Tu ingreso asegurado», historias de éxito, el menú de
  ciclos en niveles (universidad › ciclo o grupo › ciclo, por ejemplo
  «Escolar San Marcos» › «Sabatino»), la página de cada ciclo (fechas,
  modalidad presencial y virtual, horarios, beneficios, precios), Nosotros,
  Sedes con mapa, Recursos (videos), Contacto, teléfono, WhatsApp, redes,
  botones flotantes, pie de página y textos para Google.
  `src/lib/site/schema.ts` lo valida y da mensajes en español. Si todavía nadie
  guardó, la web usa `src/lib/site/defaults.ts`, que es una copia del zip.
- **Contenido de la web anterior.** Un documento guardado con el formato
  anterior (sin `schemaVersion: 2`) ya no se abre: la web muestra el contenido
  inicial y el Historial marca esas versiones como «Es de la web anterior».
  `site:import-images -- --apply` publica la web nueva encima.
- **Publicar.** «Guardar y publicar» guarda y la web cambia al instante (la
  caché en memoria se actualiza al guardar y dura 30 s como máximo). Si dos
  administradores editan a la vez, el segundo recibe un aviso y no pisa el
  trabajo del primero (campo `version`).
- **Historial.** Cada publicación guarda una copia en `SiteContentRevision` (se
  conservan las últimas 30). La primera publicación guarda también el contenido
  original. Desde «Historial» se carga una versión en el editor y se vuelve a
  publicar.
- **Videos.** Cada foto grande (carrusel, cabecera de páginas y de ciclos)
  acepta también un video corto MP4 o WebM de hasta 24 MB (nginx acepta 25),
  revisado por el antivirus y guardado tal cual en `UPLOAD_DIR/sitio/`. Se
  reproduce solo y sin sonido (no se mueve si la persona pidió menos animación).
- **Imágenes.** Se suben desde el editor (JPG, PNG, WebP o AVIF de hasta
  20 MB; las fotos HEIC del iPhone se convierten solas si se suben desde el
  iPhone). Una foto JPG, PNG o WebP de hasta 3840 px por lado y 8 MB, sin
  datos ocultos (EXIF, XMP o IPTC, donde va la ubicación), se guarda tal cual:
  el mismo archivo, sin perder calidad. Si no, se guarda en su mismo formato
  con calidad 90 (AVIF pasa a WebP), como máximo 3840 px y sin esos datos. Van
  a `UPLOAD_DIR/sitio/<uuid>.<jpg|png|webp>`. Se sirven públicamente
  en `/api/sitio/media/<archivo>` con caché larga. Entran en el respaldo diario
  de uploads. La auditoría de archivos las ignora como huérfanas, porque las
  referencia el contenido de la web y no las tablas del aula. Las imágenes de la
  web anterior están en dos cuentas de Cloudinary (`dqgcraerm` y `df1nikb5s`);
  `npm run site:import-images -- --apply` las copia al servidor y publica una
  versión que ya no depende de Cloudinary.
- **Espacio en disco.** Cada imagen pesa entre 100 KB y 1 MB (hasta 8 MB si
  se sube una foto grande que se guarda tal cual). El timer
  `file-cleanup` (cada 5 min) borra las imágenes de la web que no usa la versión
  publicada ni ninguna del historial y que tienen más de 2 días; las copias
  nocturnas las conservan. `npm run audit:files` muestra cuántas hay, cuánto
  pesan y avisa si falta alguna que la web usa (`siteMissingImages`).
- **Vista previa.** En el aula, `https://aula.innovamascorp.com/sitio` muestra la
  web con un aviso amarillo y `noindex`, para que Google no la indexe dos veces.
- **SEO.** Títulos y descripciones por página, `robots.txt`, `sitemap.xml`,
  datos estructurados (organización y cursos) y enlaces viejos con `#/` que
  redirigen a las páginas nuevas (por ejemplo `#/ciclos` → `/ciclos`).
- **Formulario de contacto.** El de Contacto y el del pie de página abren
  WhatsApp con el mensaje ya escrito, incluido el «Ciclo de interés» (la web
  anterior no enviaba nada). El botón de matrícula de cada ciclo también abre
  WhatsApp con el ciclo y la modalidad.

## Probar en local

```bash
npm run dev -- -p 3210
# Aula:  http://localhost:3210/admin/pagina-web  (admin)
# Web:   http://web.localhost:3210
```

## Puesta en producción (lista de pasos)

> Nada de esto se hace sin la aprobación de Frank. El orden importa.

### Antes

- [ ] **Dominio en Namecheap:** renovado y con «Custom DNS» apuntando a los
  *nameservers* de Cloudflare. Desde el 3 de diciembre de 2026 estaba en
  «Namecheap BasicDNS» con una página de aparcamiento: sin esto no funcionan
  el aula, la web ni el correo `@innovamascorp.com`.
- [ ] Factura de Contabo al día (el 12 de diciembre el servidor no respondía).
- [ ] PR revisado y aprobado por Frank; pruebas, lint, tipos y build en verde.
- [ ] Copia de la base verificada (igual que en `docs/COPIA-RECUPERACION-VPS.md`).

### Base de datos (canal root del VPS, como la migración de áreas)

**Ya hecho el 28 de noviembre de 2026**, con copias antes y después: la
migración `20261128080000_pagina_web` está aplicada en producción. Queda como
referencia por si hubiera que repetirlo en otro servidor.

El despliegue no aplica migraciones: el gate `check-schema-release.mjs` se
detiene si hay una pendiente. Si la migración `20261119070000_calificacion_por_areas`
(PR #6) aún no está aplicada, aplícala primero con su procedimiento.

1. Obtener `prisma/migrations/20261128080000_pagina_web/migration.sql` desde
   `main` y verificar su SHA-256:
   `cb0d09a8599aead5caeec71f594a06109ea2fac9572d6256b4e397db476bb87a`.
2. Confirmar que no está en `_prisma_migrations` y que las tablas `SiteContent`
   y `SiteContentRevision` no existen.
3. Aplicarla con `psql -v ON_ERROR_STOP=1` como administrador (viene en
   `BEGIN/COMMIT`, solo crea dos tablas vacías y un índice).
4. Permisos, igual que `ops/database/prepare-snapshot-primary.sql`, para las dos
   tablas: RLS activado; `REVOKE ALL` de `PUBLIC`, `innovamas_app` e
   `innovamas_backup`; `GRANT SELECT` a `innovamas_backup`; `GRANT SELECT,
   INSERT, UPDATE, DELETE` a `innovamas_app`; política `innovamas_server_app`
   `FOR ALL TO innovamas_app USING (true) WITH CHECK (true)`.
5. Registrar la migración en `_prisma_migrations` con ese checksum.
6. Copia nueva verificada y gate en modo `--check`: debe decir OK.

### Variables de entorno (`/srv/innovamas/shared/.env`)

```env
PUBLIC_SITE_HOSTS="innovamascorp.com,www.innovamascorp.com"
PUBLIC_SITE_URL="https://innovamascorp.com"
```

### Desplegar el código

- [ ] Unir a `main`. Ojo: desde el 19 de noviembre de 2026 el despliegue
  automático de GitHub no corre (no tiene máquina), así que hay que lanzar
  `bash /usr/local/bin/innovamas-deploy.sh` por SSH, en segundo plano y con su
  registro (`docs/DESPLIEGUE-CONTABO.md`). Tarda unos 15 minutos y vuelve solo
  a la versión anterior si la salud falla.
- [ ] Antes de lanzarlo: nadie rindiendo un examen, ninguna clase en vivo y
  fuera de 2:40–3:50 a. m. de Lima (copias y mantenimiento).
- [ ] `https://aula.innovamascorp.com/api/health` OK con la versión nueva.
- [ ] `https://aula.innovamascorp.com/sitio` muestra la web con el aviso amarillo.
- [ ] `https://aula.innovamascorp.com/admin/pagina-web` abre el editor.
- [ ] Copiar las imágenes de Cloudinary al servidor, desde la versión activa y
  con el usuario de la app: `npm run site:import-images` (muestra la lista) y
  luego `npm run site:import-images -- --apply`. Si lo publicado era de la web
  anterior, el script parte de la web nueva y la publica. Revisar en `/sitio`
  que todo se ve bien. Para volver a la web anterior no sirve el Historial:
  hay que desplegar la versión anterior del aula (muestra su contenido inicial,
  que sigue usando Cloudinary).
- [ ] Si las imágenes se copiaron con una versión anterior al 13 dic de 2026
  (las pasaba a WebP), dejarlas en su calidad original y con los textos del
  zip: `npm run site:upgrade-zip` (muestra qué cambia) y luego
  `npm run site:upgrade-zip -- --apply`. Vuelve a bajar de Cloudinary cada foto
  original y la guarda tal cual; solo cambia los textos que siguen con el texto
  inicial anterior (lo que alguien editó en el aula no se toca) y publica una
  versión nueva. Correrlo otra vez no cambia nada.
- [ ] `df -h /srv/innovamas` con espacio de sobra (la web suma unos 10–30 MB).

### nginx y certificado (antes de mover el DNS)

Crear un archivo **aparte** (por ejemplo
`/etc/nginx/sites-available/innovamascorp-web`), para no tocar el bloque del
aula que revisa `ops/database/maintenance-nginx.mjs`:

```nginx
server {
  listen 80;
  server_name innovamascorp.com www.innovamascorp.com;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;               # imprescindible: así la app sabe que es la web
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

- [ ] `nginx -t` y recargar.
- [ ] Certificado: como el DNS sigue en Cloudflare, lo más simple es emitirlo
  con `certbot --nginx -d innovamascorp.com -d www.innovamascorp.com` **justo
  después** de cambiar el DNS (paso siguiente) con el proxy de Cloudflare
  apagado (nube gris), o usar un certificado de origen de Cloudflare.
  Redirigir `www` → `innovamascorp.com`.
- [ ] Probar sin tocar el DNS:
  `curl -sI --resolve innovamascorp.com:80:185.197.194.3 http://innovamascorp.com/`
  debe responder 200 con la web.

### Si Cloudflare borró el dominio

Cloudflare borra una zona unos días después de que los *nameservers* dejan de
apuntarle. Si `innovamascorp.com` ya no aparece en Cloudflare:

1. «Add a domain» → `innovamascorp.com` → plan Free.
2. Revisar los registros que Cloudflare importe y dejar estos, todos con la
   nube **gris** («DNS only»). Primero los que devuelven el aula y el correo:
   - `A` `aula` → `185.197.194.3`
   - `MX` `@` → `smtp.google.com`, prioridad 1 (correo de Google)
   - `TXT` `@` → `v=spf1 include:_spf.google.com ~all`
   - `TXT` `@` → `google-site-verification=…` (el valor está en la consola de
     Google Workspace, en Dominios)
3. Anotar los dos *nameservers* que muestre Cloudflare y ponerlos en Namecheap
   («Custom DNS»).
4. Los de la web, cuando nginx ya esté listo (sección anterior), así
   `innovamascorp.com` no muestra un aviso de seguridad mientras tanto:
   - `A` `innovamascorp.com` (`@`) → `185.197.194.3`
   - `A` `www` → `185.197.194.3`

   Luego emitir el certificado (sección siguiente).
5. En el VPS, revisar `certbot certificates`: si el certificado del aula no se
   pudo renovar durante la caída, `certbot renew` cuando el DNS ya responda.

### DNS en Cloudflare

- [ ] Registro `A` de `innovamascorp.com` → `185.197.194.3` (quita la ruta del
  Worker `innovamascorp` y los AAAA de Cloudflare Workers).
- [ ] Registro `A` de `www` → `185.197.194.3` (hoy `www` no existe).
- [ ] **No tocar** los registros `MX` (correo de Google), el TXT de
  `google-site-verification` ni el `A` de `aula`.
- [ ] Opcional: limpiar el TXT de SPF de Namecheap y el TXT sobrante de Firebase.
- [ ] Emitir el certificado (paso anterior) y probar `https://innovamascorp.com`,
  `https://www.innovamascorp.com` y `https://innovamascorp.com/#/ciclos`.

### Después

- [ ] Revisar `pm2 logs innovamas` (últimas 100 líneas) sin errores nuevos.
- [ ] Publicar un cambio pequeño desde «Página web» y verlo en la web.
- [ ] En Google Search Console, enviar `https://innovamascorp.com/sitemap.xml`.
- [ ] Cuando todo esté estable unos días, apagar el Worker `innovamascorp` de
  Cloudflare y archivar el repo `Innovamas-web`.

### Vuelta atrás

- **La web falla en el VPS:** en Cloudflare, volver a asociar el dominio al
  Worker `innovamascorp` (Workers › `innovamascorp` › dominios; sigue
  desplegado hasta que se apague). El aula no se ve afectada.
- **El despliegue falla:** el script deja la versión anterior atendiendo. Las
  dos tablas nuevas pueden quedarse: el código anterior las ignora. No borrar
  tablas ni filas.
- **Un administrador publica algo mal:** «Página web › Historial › Volver a esta
  versión» y «Guardar y publicar».
