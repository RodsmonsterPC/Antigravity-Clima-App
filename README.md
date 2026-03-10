# 🌤️ MeteoPlus — Aplicación del Tiempo

Aplicación web para consultar el tiempo actual y el pronóstico de las próximas 24 horas de cualquier ciudad del mundo. Construida con HTML5, CSS3 nativo y JavaScript vanilla (módulos ES6).

---

## 🚀 Características

| Funcionalidad | Descripción |
|---|---|
| 🔍 **Búsqueda de ciudad** | Input con validación y mensaje de error en español |
| ✨ **Autocompletado** | Sugerencias en tiempo real con debounce (350 ms) y navegación por teclado |
| 🌡️ **Clima actual** | Temperatura, sensación térmica, humedad, viento e icono animado |
| 📅 **Pronóstico 24 h** | Tarjetas horarias con scroll horizontal, botones de flecha y scrollbar personalizado |
| 🔖 **Ciudades guardadas** | Guardar / eliminar ciudades en `localStorage`, sin duplicados |
| 🗂️ **Modal de gestión** | Ventana `<dialog>` nativa para gestionar todas las ciudades guardadas |
| 🗺️ **Mapa integrado** | Iframe de Google Maps centrado en la ciudad buscada |
| 🌙 **Modo oscuro** | Toggle pill con gradiente teal → azul; persiste en `localStorage` |
| 📱 **Responsive** | Diseño mobile-first, grid de 12 columnas en desktop |

---

## 🛠️ Tecnologías

- **HTML5** semántico (`<dialog>`, `<main>`, `<aside>`, roles ARIA)
- **CSS3** nativo — variables, grid layout, flexbox, animaciones, scrollbar personalizado
- **JavaScript vanilla** — módulos ES6, `fetch`, `localStorage`, `async/await`
- **API** — [Open-Meteo](https://open-meteo.com/) (gratuita, sin API key)
  - Geocodificación: `geocoding-api.open-meteo.com`
  - Tiempo: `api.open-meteo.com`

---

## 📁 Estructura de archivos

```
04-Tiempo/
├── index.html               # Punto de entrada
├── README.md
├── AGENTS.md                # Especificaciones del proyecto
├── design/                  # Prototipos de diseño
│   ├── Prototipo-diseño-mockup.png
│   └── Prototipo-diseño-formato-web.html
└── assets/
    ├── css/
    │   └── styles.css       # Todos los estilos (1rem = 10px)
    ├── js/
    │   ├── api.js           # Geocodificación + datos meteorológicos
    │   ├── storage.js       # CRUD de ciudades en localStorage
    │   ├── weather.js       # Renderizado DOM del clima (sin innerHTML)
    │   ├── autocomplete.js  # Dropdown de sugerencias con debounce
    │   ├── modal.js         # Lógica del modal <dialog>
    │   └── app.js           # Punto de entrada, wiring de eventos
    └── img/                 # (reservado para imágenes)
```

---

## ⚙️ Cómo ejecutar

> La app usa módulos ES6 (`type="module"`), por lo que **necesita un servidor HTTP local**. No funciona abriendo el archivo directamente con `file://`.

**Opción 1 — VS Code Live Server** *(recomendada)*
1. Instala la extensión [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
2. Clic derecho en `index.html` → **Open with Live Server**

**Opción 2 — Node.js**
```bash
npx serve "ruta/al/proyecto/04-Tiempo"
```

**Opción 3 — PHP**
```bash
php -S localhost:8080 -t "ruta/al/proyecto/04-Tiempo"
```

---

## 🎨 Diseño

- Paleta principal: `#137fec` (azul primary)
- Modo claro: fondo `#f6f7f8`, superficies blancas
- Modo oscuro: fondo `#101922`, superficies `#1a2636`
- Fuente: [Inter](https://fonts.google.com/specimen/Inter) (Google Fonts)
- Iconos: [Material Symbols Outlined](https://fonts.google.com/icons) (Google)
- Base tipográfica: `html { font-size: 62.5% }` → `1rem = 10px`

---

## 📡 API utilizada

### Open-Meteo (sin API key)

**Geocodificación**
```
GET https://geocoding-api.open-meteo.com/v1/search?name={ciudad}&count=8&language=es
```

**Tiempo actual + pronóstico horario**
```
GET https://api.open-meteo.com/v1/forecast
  ?latitude={lat}&longitude={lon}
  &current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day
  &hourly=temperature_2m,weather_code,is_day
  &wind_speed_unit=kmh&timezone=auto&forecast_days=2
```

---

## 📝 Convenciones de código

- Sin `innerHTML` — todo el DOM se construye con `createElement` / `appendChild`
- Sin `alert` / `confirm` — feedback siempre visual en el DOM
- Sin frameworks ni dependencias externas
- Módulos ES6 con `import` / `export` explícitos
- Eventos siempre con `e.preventDefault()` donde aplica

---

## 📄 Licencia

Proyecto educativo — Master Antigravity 2024.
