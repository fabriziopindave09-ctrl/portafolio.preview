# Portafolios virtuales profesionales · Preview

**Versión v12.26.3**

Sitio estático que muestra, en una sola página, cómo se vería un **portafolio virtual profesional**: un currículum moderno, compartible con un link y adaptable al color, el fondo y la tipografía de cada persona. Sirve a la vez de **demo para clientes** (la preview) y de **vitrina del servicio** (beneficios, preguntas frecuentes, planes y formulario de pedido).

Está hecho con HTML, CSS y JavaScript puros, sin frameworks ni proceso de compilación. Se publica tal cual en **GitHub Pages**.

---

## ¿Qué puede hacer una persona en la preview?

- **Probar su identidad visual:** elegir entre 16 colores, modo claro u oscuro, 16 fondos y 16 tipografías, y ver el resultado en vivo.
- **Escribir sus datos:** nombre, profesión y ciudad se reflejan en toda la página.
- **Cargar un ejemplo por rubro:** gastronomía, salud, tecnología, peluquería, construcción, educación, fotografía y diseño textil.
- **Probar con su propia foto:** se procesa en el navegador, no se sube a ningún servidor y desaparece al recargar.
- **Descargar un CV en PDF de muestra**, con los colores, el modo, el rubro y la foto elegidos.
- **Descargar una hoja A4 de tarjetas de presentación** (10 tarjetas de 9 × 5 cm) con el QR ilustrativo, líneas punteadas y marcas de recorte, para comprobar que se puede imprimir y cortar.
- **Ver la portada como en un celular** (vista de celular) y mirar un video de demo, que se puede ampliar.
- **Compartir su combinación** con un link o copiarla como texto, y **pedir su portafolio** por WhatsApp o por formulario.
- **Cambiar el idioma** (español / inglés) y la moneda de los precios (ARS / USD).

---

## Estructura del proyecto

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Toda la página: portada, secciones del portafolio de ejemplo, panel de preview y ventanas (beneficios, formulario, política de privacidad). |
| `styles.css` | Estilos, temas de color (claro y oscuro), fondos, tipografías y adaptación a celular. |
| `script.js` | Lógica de la preview: temas, ejemplos por rubro (`EJ` / `EJEN`), traducción ES/EN, foto de prueba, compartir, precios y estadísticas. |
| `cvpdf.js` | Generador de los PDF (CV y hoja de tarjetas). Se carga solo cuando alguien descarga. |
| `pdf-lib.min.js` | Librería para armar PDF en el navegador (`pdf-lib`, licencia MIT). Se incluye en el repo para no depender de una CDN. |
| `demo-portafolio.mp4`, `poster.jpg` | Video de demo del panel de preview y su imagen de portada. |
| `og-image.png` | Imagen que se ve al compartir el link en redes y mensajes. |

---

## Cómo probarlo y publicarlo

**Probar en local:** abrí `index.html` en un navegador. Algunas funciones (estadísticas, formulario) solo actúan cuando el sitio está publicado.

**Publicar en GitHub Pages:**
1. Subí el contenido de la carpeta a un repositorio.
2. En *Settings → Pages*, elegí la rama principal y la carpeta raíz.
3. Cuando cambies `script.js` o `styles.css`, subí el número `?v=` de sus enlaces en `index.html` para evitar que el navegador use una versión vieja guardada.

---

## Cómo está armado (para quien quiera entenderlo)

- **Temas:** cada color es un conjunto de variables CSS (`--bg`, `--st`, `--hd`, etc.) definido por `data-theme` y `data-mode` en el elemento `<html>`. Cambiar el color es cambiar esos atributos.
- **Ejemplos por rubro:** en `script.js`, los objetos `EJ` (español) y `EJEN` (inglés) tienen el contenido de cada perfil. Para sumar un rubro, se agrega una entrada en ambos y un botón en el panel.
- **Traducción:** el texto fijo se traduce con un diccionario (`EN`) y con atributos `data-en` en el HTML.
- **PDF:** `cvpdf.js` lee lo que se ve en pantalla y los colores del tema, y dibuja el documento con `pdf-lib`. La barra lateral oscura y el color de acento se ajustan para que siempre haya buen contraste al imprimir.
- **Privacidad:** lo que la persona escribe en la preview y la foto de prueba se quedan en su navegador. Solo viajan si ella comparte su combinación o envía un pedido. Las estadísticas usan un contador simple, sin cookies.

---

## Servicios y recursos de terceros

Este proyecto usa, cada uno con su propia licencia y condiciones:

- **pdf-lib** (MIT) para generar los PDF.
- **Font Awesome** (íconos) y **Google Fonts** (tipografías).
- **GoatCounter** para estadísticas sin cookies.
- **Web3Forms** para recibir los mensajes del formulario.
- Imágenes de ejemplo de **Pexels** y **Unsplash** (uso libre) en la galería de los rubros de muestra.

---

## Derechos

© 2026 **Fabrizio Pindave**, alias **@rebelkidfbrii**. **Todos los derechos reservados.**

El diseño, el código, los textos, los contenidos de ejemplo y el concepto del servicio «Portafolios virtuales» pertenecen a Fabrizio Pindave. No se permite copiar, redistribuir, modificar, revender ni usar este proyecto, total o parcialmente, sin su autorización previa y por escrito. Las librerías y recursos de terceros mencionados arriba mantienen sus propias licencias.

**Contacto:** fabriziopindave09@gmail.com
