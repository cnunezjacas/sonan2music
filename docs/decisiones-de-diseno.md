# sonan2music — Decisiones de diseño y plan de escalado

*Fase 1 · Plantilla visual de referencia (prototipo estático)*

---

## 1. Objetivo de esta fase

Entregar una **demo visual estática** para que el cliente valide tres cosas antes de invertir en el desarrollo completo:

1. La dirección estética y la identidad visual.
2. La estructura de las páginas clave.
3. La experiencia de usuario y el flujo de navegación.

No hay backend, base de datos, login ni panel administrativo. Los únicos scripts son de presentación (tema, idioma, filtros visuales, galería, agenda, aviso del formulario).

---

## 2. Decisiones de diseño

### 2.1 Identidad: «Noche habanera»

Se evitó la paleta turística (mar Caribe, flamboyán, arena) y la bandera. En su lugar se construyó una identidad nocturna y cálida:

| Rol | Color | Uso |
|---|---|---|
| Primario | Azul noche `#070F22`, `#0C1A36`, `#12264B` | Fondos, superficies, tarjetas |
| Acento principal | Coral farol `#E8663F` / Coral brasa `#B8401F` | Botones, enlaces, acentos, el «2» del logo |
| Acento secundario | Oro bronce `#D4A24C` / Oro viejo `#8A5E1E` | Antetítulos, filetes, versalitas del logo |
| Neutros | Crema `#FAF4E8`, Crema muro `#F1E5D0`, Tinta `#17233A` | Tema claro y texto sobre azul |

Las combinaciones de texto cumplen **WCAG AA** (la mayoría AAA). El coral texto nunca se usa sobre crema; en tema claro se sustituye por Coral brasa.

### 2.2 Logotipo

Logotipo **tipográfico**, sin símbolo figurativo: `sonan` (Cormorant Garamond) + `2` en coral itálica + `MUSIC` en versalitas espaciadas en oro. El juego de la marca es *Son* + *an2* (lee «sonando») + *music*. El «2» coral es el pulso de la marca. Hay cuatro variantes (azul noche, crema, coral, monocromo) y un favicon `s2`.

### 2.3 Tipografía

- **Cormorant Garamond** (títulos): elegante, editorial, cálida.
- **Work Sans** (cuerpo): limpia y muy legible en móvil.
- Ambas por HTTPS desde Google Fonts con `display=swap` y fuentes de respaldo del sistema.

### 2.4 Fotografía y placeholders

- Fotos gratuitas de Unsplash descargadas al proyecto (`assets/img/`), optimizadas a 900–1600 px de ancho.
- Todas llevan la etiqueta visible **«Imagen de referencia»**.
- Artistas, fechas, testimonios y textos son genéricos o *Lorem ipsum*; los bloques sensibles llevan marcas «ejemplo» / «placeholder».
- El dossier PDF es una maqueta real descargable para validar el flujo.

### 2.5 Experiencia de usuario

- **Mobile-first**: una columna en móvil, menú desplegable, artistas destacados con desplazamiento horizontal.
- Flujo principal: **Inicio → Artistas → Perfil → Contratar**, con la agenda como vía paralela y WhatsApp siempre disponible.
- Cabecera fija con CTA «Contratar» persistente.
- Botón flotante de WhatsApp en todas las páginas.
- **Tema oscuro por defecto** y tema claro con un clic; la preferencia se guarda en `localStorage`.
- **Selector ES / EN** con atributos `data-en`; el español vive en el HTML y el inglés en el atributo, sin archivos extra.

### 2.6 Accesibilidad (WCAG AA)

- HTML semántico: `header`, `nav`, `main`, `footer`, `section` con `aria-labelledby`, un solo `h1` por página.
- Enlace «saltar al contenido», foco visible en oro, `aria-pressed` en chips y conmutadores, `aria-live` en contadores y avisos.
- Texto alternativo descriptivo en todas las imágenes; decorativas con `alt=""`.
- Se respeta `prefers-reduced-motion`.

### 2.7 SEO y técnica

- Meta tags, Open Graph, `lang`, `theme-color`, JSON-LD de organización en Inicio.
- Todo por HTTPS; sin librerías externas; sin recursos por HTTP mixto.
- Sin paso de compilación: HTML plano, un CSS y un JS.

---

## 3. Estructura de archivos

```
sonan2music/
├─ index.html                 Inicio
├─ artistas.html              Catálogo con filtros visuales
├─ artista.html               Perfil de artista (ejemplo)
├─ agenda.html                Agenda (lista + calendario)
├─ contratacion.html          Formulario de contratación (maqueta)
├─ contacto.html              Contacto, WhatsApp y redes
├─ guia-de-estilo.html        Guía visual (logo, paleta, tipografía, componentes)
├─ direccion-visual.html      Propuesta previa de dirección visual (aprobada)
├─ assets/
│  ├─ css/styles.css          Tokens + todos los componentes
│  ├─ js/main.js              Tema, idioma, menú, filtros, galería, agenda, formulario demo
│  ├─ img/                    Fotos de referencia + favicon.svg
│  └─ docs/                   Dossier PDF de ejemplo
└─ docs/decisiones-de-diseno.md
```

---

## 4. Cómo se escala al proyecto completo (Fase 2)

La plantilla se diseñó para migrar sin rehacer el diseño.

### 4.1 Contenido → CMS

- Los comentarios `BLOQUE n` del HTML marcan cada sección convertible en componente o *block* del CMS (WordPress + ACF, Strapi, Sanity o Astro + Markdown).
- Entidades previstas: **Artista** (nombre, género, región, bio, formación, galería, audios, vídeos, repertorio, rider, dossier PDF, agenda), **Evento** (fecha, ciudad, sede, artista, tipo, estado), **Solicitud de contratación**, **Género**, **Región**, **Configuración del sitio** (contacto, redes, WhatsApp).
- El perfil `artista.html` pasa a ruta dinámica `/artistas/{slug}/`.
- El catálogo y la agenda se generan en el servidor con paginación y filtros reales (mismos parámetros que los chips actuales: género y región).
- El selector ES/EN se resuelve con campos por idioma del CMS (Polylang/WPML o i18n nativo).

### 4.2 Formularios y notificaciones

- El formulario de contratación y el de contacto pasan a un endpoint con validación en servidor, protección antispam y almacenamiento.
- Cada solicitud guarda: datos de contacto, tipo de evento, fecha, ciudad, público, artista de interés, presupuesto y mensaje.
- Avisos por correo a la agencia (y opcionalmente al cliente) con plantilla de marca.

### 4.3 Panel administrativo (solo tras aprobación)

- Roles: administrador, editor y gestor de solicitudes.
- Módulos: artistas, eventos, solicitudes, medios, géneros/regiones, contacto y redes.
- Generación automática del **dossier PDF** por artista desde plantilla.
- Agenda con vista mensual editable; publicación de eventos directamente desde el panel.

### 4.4 Fases sugeridas

| Fase | Alcance |
|---|---|
| 1 (esta) | Demo visual estática y guía de estilo |
| 2 | CMS, contenidos reales, fotos y textos definitivos, dominio y hosting HTTPS |
| 3 | Formularios funcionales, correo, WhatsApp dinámico, analítica |
| 4 | Panel administrativo, usuarios y dossier PDF automático |

---

## 5. Pendientes que necesita el cliente

1. Textos definitivos, biografías y repertorio reales de cada artista.
2. Fotografías y vídeos propios con derechos de uso.
3. Datos de contacto reales (correo, teléfono, WhatsApp, dirección y redes).
4. Listado de artistas, géneros y regiones que se van a mostrar.
5. Dominio, hosting y correo profesional.
6. Decisión de CMS (se recomienda WordPress con bloques a medida o Strapi + frontend ligero).
