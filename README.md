
# sonan2music
# sonan2music · Plantilla web de referencia (Fase 1)

Demo visual estática para validar diseño, estructura y navegación del futuro sitio de **sonan2music**, agencia de producción de música tradicional cubana en La Habana.

> **Importante:** esta fase es solo visual. No hay backend, base de datos, login ni panel administrativo. Todos los artistas, fechas, testimonios, textos e imágenes son *placeholders* de ejemplo.

## Cómo verla

- Abre `index.html` en el navegador (doble clic), o
- Sirve la carpeta con cualquier servidor estático, por ejemplo: `npx serve .`

No hace falta instalar dependencias ni compilar.

## Páginas

| Archivo | Contenido |
|---|---|
| `index.html` | Inicio: portada, artistas destacados, próximas presentaciones, CTA «Contratar», pasos, testimonio de ejemplo |
| `artistas.html` | Catálogo con 6 artistas de ejemplo y filtros visuales por género y región |
| `artista.html` | Perfil de artista: ficha, biografía, galería con lightbox, audio/vídeo de demostración, repertorio, agenda y descarga de dossier PDF |
| `agenda.html` | Agenda en vista de lista y de calendario (mes de ejemplo) |
| `contratacion.html` | Formulario de contratación (maqueta, sin envío real) |
| `contacto.html` | Datos de contacto de ejemplo, formulario breve, redes y mapa de referencia |
| `guia-de-estilo.html` | Guía visual: logo, paleta, tipografías, componentes y accesibilidad |
| `direccion-visual.html` | Propuesta de dirección visual presentada y aprobada en la primera revisión |
| `docs/decisiones-de-diseno.md` | Decisiones de diseño y cómo se escala al proyecto completo |

## Funciones incluidas (solo presentación)

- Tema oscuro por defecto y tema claro con un clic (preferencia guardada en el navegador).
- Selector de idioma ES / EN en todas las páginas.
- Menú móvil accesible, enlace «saltar al contenido» y foco visible.
- Filtros del catálogo por género y región (solo en el navegador).
- Galería con lightbox en el perfil de artista.
- Agenda: cambio lista / calendario y detalle del día de ejemplo.
- Reproductores de audio y vídeo visuales (sin audio real).
- Formularios que muestran un aviso de demostración y no envían datos.
- Botón flotante de WhatsApp con número de ejemplo.

## Estructura

```
index.html · artistas.html · artista.html · agenda.html · contratacion.html · contacto.html
guia-de-estilo.html · direccion-visual.html
assets/css/styles.css     Tokens de color y tipografía + componentes
assets/js/main.js         Interacciones de presentación
assets/img/               Fotos de referencia (Unsplash) y favicon.svg
assets/docs/              dossier-ejemplo-artista-1.pdf (maqueta)
docs/decisiones-de-diseno.md
```

## Datos que son placeholder

- Nombres de artistas: «Artista 1 — Son de Cuba», «Artista 2 — Bolero de la Habana», etc.
- Fechas y eventos: «15 feb», «Presentación de ejemplo 1 — Festival [placeholder]», etc.
- Contacto: `contacto@sonan2music.cu`, `+53 5 000 0000`, «Calle Ejemplo 00, La Habana».
- Testimonio: «Nombre Apellido · Organizador de eventos (ejemplo)».
- Fotos: imágenes gratuitas de Unsplash, marcadas con la etiqueta «Imagen de referencia».
- El PDF de dossier: maqueta con texto de demostración.

## Antes de publicar en producción

1. Quitar `<meta name="robots" content="noindex, nofollow">` de las páginas.
2. Sustituir fotos, textos, artistas, fechas y datos de contacto por contenido real.
3. Actualizar `og:url`, `og:image` y el JSON-LD de Inicio con el dominio real.
4. Activar HTTPS y formularios reales en la Fase 2 (ver `docs/decisiones-de-diseno.md`).

