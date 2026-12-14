/**
 * Interruptor de la web pública editable desde el aula (Aula › Página web y
 * las páginas de /sitio).
 *
 * Encendido desde el 12 de diciembre de 2026: el menú de Dirección muestra
 * «Página web» y la web responde en los dominios de `PUBLIC_SITE_HOSTS`.
 *
 * Para apagarlo: cambiar a `false` y desplegar. El menú deja de mostrar
 * «Página web», su pantalla y sus acciones no responden y /sitio da «no
 * encontrado». Nada se borra: el contenido guardado y las imágenes siguen en la
 * base y en el servidor.
 */
export const SITE_EDITOR_ENABLED = true;

export const SITE_EDITOR_DISABLED_ERROR =
  "La edición de la página web no está activada.";
