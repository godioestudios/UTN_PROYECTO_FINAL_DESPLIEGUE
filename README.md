# Slack — Clon Full-Stack

Aplicación web de mensajería y colaboración inspirada en Slack. Permite registrarse, iniciar sesión y organizar el trabajo en **espacios de trabajo** (workspaces) con **canales**, **miembros** y **mensajes**, con control de acceso por roles.

Proyecto integrador final: **React** en el frontend y **Node.js + Express** en el backend, con arquitectura en capas y despliegue en Vercel.

## Demo

| Servicio | URL |
|---|---|
| Frontend | https://utn-proyecto-final-despliegue-front.vercel.app |
| Backend (API) | https://utn-proyecto-final-despliegue-backe.vercel.app |
| Documentación Swagger | https://utn-proyecto-final-despliegue-backe.vercel.app/api/docs |
| Repositorio | https://github.com/godioestudios/UTN_PROYECTO_FINAL_DESPLIEGUE |

## Funcionalidades

- **Autenticación**: registro con contraseña hasheada (bcrypt), verificación de email por token, login con JWT (Bearer, expiración 7 días), reenvío de verificación y recuperación de contraseña.
- **Workspaces**: listado, creación, detalle, edición y eliminación (según rol). El creador queda como `owner`.
- **Miembros**: listado, invitación por email con token, alta directa y eliminación, con reglas de autorización.
- **Canales**: CRUD completo dentro de un workspace, con nombres únicos.
- **Mensajes**: lectura y envío dentro de cada canal.
- **Roles**: `owner`, `admin`, `user`; las rutas sensibles se protegen por JWT y por rol.
- **UI responsive**: adaptada de 320px a 2000px.

## Stack

| Capa | Tecnologías |
|---|---|
| Frontend | React 19, Vite 8, React Router, React Icons |
| Backend | Node.js (ES Modules), Express 5 |
| Base de datos | MongoDB + Mongoose |
| Seguridad | JWT (`jsonwebtoken`), `bcrypt` |
| Emails | `nodemailer` |
| Extras | Swagger UI, middleware de logs, CORS, `dotenv` |
| Deploy | Vercel (`vercel.json` en ambos proyectos) |

## Estructura del repositorio

```
proyecto-desplegado/
├── Backend/
│   ├── src/
│   │   ├── main.js            # Configura Express y monta los routers
│   │   ├── config/            # Entorno, MongoDB y mailer (mysql.config.js no se usa)
│   │   ├── routes/            # Definición de rutas
│   │   ├── controllers/       # Manejo de request/response
│   │   ├── services/          # Lógica de negocio
│   │   ├── repositories/      # Acceso a datos
│   │   ├── models/            # Esquemas de Mongoose
│   │   ├── middlewares/       # Auth, autorización, validación, errores, logger
│   │   ├── dto/               # Objetos de transferencia
│   │   └── utils/             # Helpers (bcrypt, errores, emails)
│   ├── docs/                  # Swagger, colección Postman, apuntes
│   └── scripts/               # Utilidades (descifrado de logs)
├── Frontend/
│   └── src/
│       ├── screens/           # Login, registro, home, workspace, etc.
│       ├── Components/        # Modales, formularios, listas
│       ├── Contexts/          # Workspace, Member y Channel
│       ├── services/          # Cliente API por dominio
│       ├── Middlewares/       # Protección de rutas
│       └── hooks/, utils/
└── consigna.md                # Enunciado del trabajo
```

> La base de datos es MongoDB. `mysql.config.js` queda como config de ejemplo sin uso.

## Puesta en marcha

### Requisitos

- Node.js 20 o superior.
- MongoDB accesible (local o Atlas).

### Backend

```bash
cd Backend
npm install
cp .env.example .env    # completar las variables
npm run dev             # http://localhost:8080
```

En Windows (PowerShell): `Copy-Item .env.example .env`.

La documentación interactiva queda disponible en `http://localhost:8080/api/docs`.

### Frontend

```bash
cd Frontend
npm install
cp .env.example .env    # VITE_APP_URL_BACKEND=http://localhost:8080
npm run dev             # http://localhost:5173
```

### Variables de entorno

**Backend** (`.env`):

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor (por defecto `8080`). |
| `MONGO_DB_URI` | Cadena de conexión a MongoDB. |
| `MONGO_DB_NAME` | Nombre de la base de datos. |
| `JWT_SECRET_KEY` | Secreto para firmar los JWT. |
| `GMAIL_USER` | Cuenta de Gmail para enviar mails. |
| `GMAIL_PASSWORD` | Clave de aplicación de Gmail. |
| `URL_BACKEND` | URL pública del backend. |
| `URL_FRONTEND` | URL pública del frontend (links de verificación). |
| `LOGGER_PRIVATE_KEY` | Clave para cifrar datos sensibles del logger. |

**Frontend** (`.env`):

| Variable | Descripción |
|---|---|
| `VITE_APP_URL_BACKEND` | URL base del backend, sin barra final. |

> Los archivos `.env` no se versionan. Usá `.env.example` como plantilla.

## API

Base: `/api`. Middlewares globales: CORS, JSON, conexión a MongoDB, logger y manejo centralizado de errores.

| Grupo | Prefijo | Descripción |
|---|---|---|
| Auth | `/api/auth` | Registro, login, verificación de email, reenvío y recuperación de contraseña (públicos). |
| Usuarios | `/api/users` | Listado y detalle de usuarios (protegido). |
| Workspaces | `/api/workspaces` | CRUD de espacios de trabajo (protegido). |
| Miembros | `/api/workspaces/:workspace_id/members` | Gestión e invitación de miembros. |
| Canales | `/api/workspaces/:workspace_id/channels` | CRUD de canales. |
| Mensajes | `/api/workspaces/:workspace_id/channels/:channel_id/messages` | Lectura y envío de mensajes. |

La documentación detallada de cada endpoint, middlewares y códigos de respuesta está en [`Backend/README.md`](Backend/README.md). También podés importar la colección [`Backend/docs/SLACK API.postman_collection.json`](Backend/docs/SLACK%20API.postman_collection.json) en Postman.

## Despliegue

Ambos proyectos incluyen `vercel.json`:

1. **Backend**: importá `Backend/` en Vercel y configurá todas las variables de entorno. `URL_FRONTEND` debe apuntar al frontend desplegado.
2. **Frontend**: importá `Frontend/` en Vercel y configurá `VITE_APP_URL_BACKEND` con la URL pública de la API. El `vercel.json` reescribe las rutas para servir la SPA.

## Documentación relacionada

- [`Backend/README.md`](Backend/README.md) — API, endpoints, middlewares y arquitectura.
- [`Frontend/README.md`](Frontend/README.md) — rutas y funcionamiento del cliente.
- [`consigna.md`](consigna.md) — enunciado del trabajo integrador.

## Licencia

Distribuido bajo la licencia **ISC**. Ver [`LICENSE`](LICENSE).
