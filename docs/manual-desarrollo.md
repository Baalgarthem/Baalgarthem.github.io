# Manual de Desarrollo - Portafolio Arturo Ramirez

Bienvenido al manual de desarrollo de este proyecto. Este documento está diseñado para ayudarte a entender las prácticas, herramientas y la estructura de Astro utilizadas para construir y mantener el portafolio.

---

## ⚡ Inicialización y Flujo de Trabajo en Terminal

### 1. Requisitos Previos
- **Node.js**: Versión `>= 22.12.0` recomendada (verifica tu versión con `node -v`).
- **NPM**: Incluido con Node.js (verifica con `npm -v`).
- **Git**: Para control de versiones.

---

### 2. Pasos para Inicializar desde Terminal

Si es la primera vez que abres el proyecto o acabas de clonarlo:

1. **Abrir la terminal en la raíz del proyecto**:
   ```bash
   cd D:\Development\web-development\web-pages\Baalgarthem.github.io
   ```
2. **Instalar dependencias**:
   ```bash
   npm install
   ```
   *Esto descargará todas las librerías necesarias (Astro, TypeScript, plugins) en la carpeta `node_modules/`.*

---

### 3. Cómo Probar y Visualizar en Tiempo Real (Live Preview)

Astro incluye un servidor de desarrollo ultrarrápido con **Hot Module Replacement (HMR)**. Esto significa que cualquier cambio que hagas en archivos `.astro`, `.json`, `.css` o imágenes se reflejará al instante en tu navegador sin necesidad de recargar la página.

#### Comando Principal:
```bash
npm run dev
```
o directamente con Astro:
```bash
npx astro dev
```

Una vez ejecutado:
- Verás un mensaje en la terminal indicando la URL local: `http://localhost:4321/`
- Puedes abrirlo manteniendo pulsada la tecla `Ctrl` y haciendo clic sobre el enlace en la terminal, o escribiendo `http://localhost:4321` en tu navegador favorito.

#### Opciones Útiles para Probar en Tiempo Real:
- **Probar en tu móvil o tablet (Misma red Wi-Fi)**:
  ```bash
  npx astro dev --host
  ```
  Esto expondrá una IP en tu red local (por ejemplo `http://192.168.1.X:4321`), permitiéndote ver y probar el portafolio en tu celular en tiempo real mientras editas en tu PC.
- **Cambiar de puerto si 4321 está ocupado**:
  ```bash
  npx astro dev --port 3000
  ```

---

### 4. Flujo para Probar la Versión Final de Producción

Antes de desplegar en GitHub Pages, es recomendable verificar que la compilación estática funcione a la perfección:

1. **Compilar el proyecto**:
   ```bash
   npm run build
   ```
   *Esto ejecutará las comprobaciones de tipos (`astro check`) y generará los archivos estáticos HTML/CSS/JS optimizados en la carpeta `dist/`.*

2. **Previsualizar la compilación de producción localmente**:
   ```bash
   npm run preview
   ```
   *Abre un servidor local que sirve los archivos reales de `dist/` para garantizar que todo se vea idéntico a producción.*

---

## 🖼️ Guía Completa: Uso de Imágenes en Astro

Manejar imágenes correctamente es fundamental para que tu portafolio cargue rápido y se vea profesional. Astro nos ofrece dos maneras principales de trabajar con imágenes, dependiendo de **dónde las guardes** y **cómo quieras que se procesen**.

### 1. La Carpeta `src/assets/` (Imágenes Optimizadas)

**¿Para qué sirve?**
Esta es la forma **recomendada** por Astro para cualquier imagen que pertenezca al diseño estructural de la página (tu foto de perfil, logotipos, fondos, etc.).

**¿Cuál es la magia?**
Cuando pones una imagen aquí y la importas en tu código, Astro automáticamente:
- Reduce el peso de la imagen sin perder calidad.
- La convierte a formatos modernos y ligeros (como `.webp`).
- Evita "saltos" en la pantalla mientras la página carga, calculando el ancho y alto automático.

#### Ejemplo de uso:

Supongamos que tienes una foto tuya llamada `mi-foto.jpg` dentro de `src/assets/`. Así es como la muestras en una página como `index.astro`:

```astro
---
// 1. Primero importas el componente especial de imágenes de Astro
import { Image } from 'astro:assets';

// 2. Importas tu archivo de imagen local
import miFoto from '../assets/mi-foto.jpg';
---

<!-- 3. Usas el componente <Image /> pasándole tu variable -->
<Image src={miFoto} alt="Retrato de Arturo Ramirez trabajando" width="300" />
```

*Nota: Astro se encargará de hacer que `mi-foto.jpg` cargue rapidísimo en internet.*

---

### 2. La Carpeta `public/` (Imágenes Estáticas)

**¿Para qué sirve?**
Los archivos en la carpeta `public/` se suben a internet **exactamente igual** a como los dejaste, sin ningún tipo de optimización ni cambio de nombre por parte de Astro.

**¿Cuándo usarla?**
- Para imágenes que vas a referenciar desde una base de datos o un archivo de texto (como tu `software.json`).
- Archivos como el icono de la pestaña del navegador (`favicon.svg`).
- GIFs o imágenes que ya están muy optimizadas y no quieres que Astro las toque.

#### Ejemplo de uso:

Imagina que creaste una carpeta dentro de `public/` llamada `public/images/` y pusiste ahí una captura de pantalla de un proyecto: `proyecto-legal.png`.

En tu código HTML o Astro, la llamas directamente usando una barra oblicua `/` (que representa la carpeta public):

```html
<!-- La llamas con HTML tradicional -->
<img src="/images/proyecto-legal.png" alt="Captura del proyecto LegalTech" />
```

#### Ejemplo usándola en tu generador de proyectos (`software.json`):

Si vas a usar el comando `npm run manage` para añadir un nuevo proyecto, cuando te pida la "URL de la imagen", simplemente puedes escribir la ruta pública:

```json
{
  "id": "app-legal",
  "title": "App LegalTech",
  "image": "/images/proyecto-legal.png"
}
```
Astro leerá esa ruta dinámica y encontrará la imagen sin problema.

---

### 💡 Resumen Pedagógico (Regla de Oro)

- Si la imagen es **fija, parte del diseño principal y quieres máxima velocidad**, guárdala en `src/assets/` y transpórtala con `import` usando el componente `<Image />`.
- Si la imagen es **dinámica, parte de un JSON, o un proyecto del portafolio** que cambias constantemente, guárdala en `public/` y escríbela como una URL de texto (`/mi-imagen.png`).
