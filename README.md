# Spybee — Gestión de Incidencias

Aplicación web para reportar y gestionar incidencias en proyectos de
construcción. Permite ubicar incidencias en un mapa interactivo, registrarlas
mediante un flujo guiado y analizarlas en un dashboard centralizado.

Prueba técnica para el puesto de **Desarrollador Frontend** en Spybee.

## ✨ Funcionalidades

- **Mapa de incidencias** — Vista Mapbox GL con marcadores por prioridad,
  panel lateral de detalle y leyenda.
- **Creación de incidencias** — Modal con campos obligatorios y validación
  (foco + alerta en el campo con error), selección de ubicación haciendo clic
  en el mapa, mini-mapa arrastrable, comboboxes de asignados/observadores/
  etiquetas y carga de archivos.
- **Dashboard** — KPIs, desglose por estado/prioridad, desempeño del equipo
  (quién reporta más, carga de trabajo, quién resuelve más, más rápidos),
  tendencias mensuales, matriz de riesgo por categoría, mapa de calor de
  densidad y filtros por fecha (hoy, 30 días, 3 meses, rango personalizado).
- **Autenticación** — Flujo de login simulado.
- **Responsive** — Adaptado a escritorio, tablet y móvil.

## 🧰 Stack

- [Next.js 16](https://nextjs.org/) (App Router) + [React 19](https://react.dev/)
- [Zustand](https://github.com/pmndrs/zustand) — manejo de estado
- [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js/) — mapas
- [SCSS](https://sass-lang.com/) — estilos
- [TypeScript](https://www.typescriptlang.org/)

## 🚀 Puesta en marcha

### Requisitos

- Node.js 18.18+
- Un token público de Mapbox (gratis en
  [mapbox.com](https://account.mapbox.com/access-tokens/))

### Instalación

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env.local
# Edita .env.local y coloca tu token de Mapbox

# 3. Levantar el servidor de desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Usa cualquier correo y una
contraseña de 3+ caracteres para entrar.

### Variables de entorno

| Variable | Descripción |
| --- | --- |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Token público de Mapbox para renderizar los mapas |

## 📜 Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Sirve el build de producción |
| `npm run lint` | Linter |

## 📁 Estructura

```
app/                 Rutas (App Router)
  page.tsx           Mapa de incidencias (home)
  dashboard/         Dashboard de incidencias
  incidents/new/     Crear incidencia (mapa + formulario)
  login/             Autenticación
components/
  auth/              Login
  dashboard/         KPIs, equipo, tendencias, riesgo, filtros
  incident/          Formulario, lista y detalle
  layout/            Shell, sidebar, header
  map/               MapView, marcadores, mini-mapas, heatmap
lib/                 Tipos, constantes y acceso a datos mock
store/               Stores de Zustand (auth, incidencias)
styles/              Sistema de diseño SCSS
incidents.mock.json  Dataset de 200 incidencias
```

Los datos se cargan una sola vez desde `incidents.mock.json` hacia el store de
Zustand al iniciar la app; las incidencias creadas se agregan al mismo store y
se reflejan en el mapa y el dashboard al instante.

## ☁️ Despliegue

Optimizado para [Vercel](https://vercel.com/): importa el repositorio, define
`NEXT_PUBLIC_MAPBOX_TOKEN` en las variables de entorno del proyecto y despliega.
