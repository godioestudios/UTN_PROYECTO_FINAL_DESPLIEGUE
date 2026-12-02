# Slack — Frontend

Cliente web de una aplicación de colaboración inspirada en Slack. Está construido con React y Vite, consume la API del directorio `../Backend` y mantiene la sesión mediante un JWT.

## Funcionalidades

- Registro, inicio de sesión, verificación de email, reenvío de verificación y restablecimiento de contraseña.
- Listado, detalle, creación, edición y eliminación de espacios de trabajo (según el rol).
- Listado, detalle, creación, edición y eliminación de canales (según el rol).
- Invitación y eliminación de miembros.
- Lectura y envío de mensajes de canal.
- Diseño responsive para desktop y dispositivos móviles.

## Tecnologías

- React 19
- Vite 8
- React Router
- React Icons

## Requisitos

- Node.js 20 o superior.
- El backend en ejecución y configurado con MongoDB.

## Configuración

Instalá las dependencias:

```bash
npm install
```

Copiá `.env.example` como `.env` y ajustá la URL:

```env
VITE_APP_URL_BACKEND=http://localhost:8080
```

`VITE_APP_URL_BACKEND` debe ser la URL base del backend, sin una barra final.

## Scripts

```bash
npm run dev      # desarrollo local
npm run build    # genera el build de producción
npm run preview  # previsualiza el build generado
```

## Rutas principales

| Ruta | Descripción |
|---|---|
| `/login` | Inicio de sesión |
| `/register` | Registro de cuenta |
| `/` o `/home` | Lista de espacios de trabajo |
| `/workspaces/new` | Creación de un espacio de trabajo |
| `/workspace/:workspace_id` | Detalle del espacio de trabajo |
| `/workspace/:workspace_id/:channel_id` | Detalle de un canal y sus mensajes |

## Despliegue

El repositorio incluye `vercel.json` para servir la SPA en Vercel. En el proyecto desplegado configurá `VITE_APP_URL_BACKEND` con la URL pública de la API y realizá un nuevo deploy.

**URL pública del frontend:** https://utn-proyecto-final-despliegue-front.vercel.app

**URL pública del backend:** https://utn-proyecto-final-despliegue-backe.vercel.app

**Repositorio (backend + frontend):** https://github.com/godioestudios/UTN_PROYECTO_FINAL_DESPLIEGUE

## Licencia

Distribuido bajo la licencia **ISC**. Ver [`../LICENSE`](../LICENSE).

## Backend y documentación de la API

El backend y su colección de Postman están en el directorio [`../Backend`](../Backend). La documentación detallada de endpoints está en [`../Backend/README.md`](../Backend/README.md).
