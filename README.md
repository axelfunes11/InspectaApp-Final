# Backend InspectaApp

Adaptación del backend anterior del estudiante: Node.js, Express, TypeScript, Sequelize, PostgreSQL y autenticación JWT. Conserva las capas domain, infrastructure e interfaces, el modelo User y el formato StandardResponse. Se retiraron de esta copia las rutas de censos, geolocalización, administración y Face Liveness, además del Android anterior. El proyecto original no se modifica.

## Preparación (base de datos nueva)
1. Crear una base PostgreSQL vacía llamada `inspecta_db` (no usar la base de proyectos anteriores).
2. `npm ci` (usa el lockfile original). Si falla por versiones de Node/dependencias, revisar el error antes de cambiar versiones.
3. Copiar `.env.example` a `.env`. Configurar credenciales PostgreSQL, los últimos cuatro dígitos del carné (incluidos ceros iniciales), JWT_SECRET aleatorio de mínimo 32 caracteres, y usuario de prueba. No subir `.env` a Git.
4. `npm run seed:user` (crea tablas, catálogo inicial y usuario). Para otro usuario, cambiar los tres valores SEED_USER_* y repetir.
5. `npm run dev`. `npm run build` para compilar y `npm start` para ejecutar dist.
6. Probar `GET http://localhost:3001/health`.

Se usa `sequelize.sync()` únicamente sobre la base nueva; no se usa `force` ni `alter` ni se eliminan tablas existentes. No ejecutar contra la BD anterior. El catálogo inicial contiene Extintores, Instalaciones eléctricas, Bodegas y Maquinaria.

## API
Prefijo `/api/v1`. Salvo login, todas las rutas API requieren `Authorization: Bearer TOKEN`. `/health` es una comprobación de servicio pública sin datos de usuarios.

| Método | Ruta | Descripción |
|---|---|---|
| POST | /auth/login | `{ "email": "...", "password": "..." }`; token en `body.token` |
| GET | /perfil | Perfil actual y carnet |
| PUT | /perfil | `nombreCompleto`, `telefono`, `cargo`, `zonaAsignada` |
| GET | /tipos-inspeccion | Catálogo desde PostgreSQL |
| POST | /inspecciones | Datos de inspección y JPEG base64 |
| GET | /inspecciones | Listado; filtro opcional `?estado=Conforme` o `?estado=No%20conforme` |
| GET | /inspecciones/:id | Detalle |
| DELETE | /inspecciones/:id | Eliminar, incluyendo fotos |
| GET | /fotografias/:id | JPEG protegido, solo propietario |

Respuestas JSON: `{ "standardResponse": { "httpCode": 200, "message": "OK" }, "body": ... }`.

Ejemplo de creación (reemplazar foto por JPEG real base64; fecha local válida):
```json
{"sitio":"Bodega central","tipoId":1,"fecha":"2026-12-01","estado":"Conforme","observaciones":"Sin novedades","requiereSeguimiento":false,"fotografias":["BASE64_JPEG_REAL"]}
```
Para `No conforme`, enviar `severidad` y observaciones de mínimo 20 caracteres. Si es `Crítica`, 2 a 3 fotos. Si hay seguimiento, enviar `fechaSeguimiento` posterior. Los datos se validan también en servidor. Cada foto debe ser JPEG (2 MiB máximo) y se almacenará como BYTEA en PostgreSQL. Se usa base64 para aprovechar Express JSON y la salida Base64 de Capacitor Camera sin dependencia de multipart; incrementa tamaño aproximadamente 33%, por lo que la app debe reducir calidad y dimensiones. La URL de cada imagen es relativa a la raíz del backend; usar HttpClient con token y `responseType: 'blob'` para renderizar (no un `<img>` que omita Authorization). No se publican fotos de inspectores sin autenticar. El contador de usuario está bloqueado por transacción, no se reutiliza al eliminar una inspección y se detiene al alcanzar 999.

## Comprobaciones
`npm test` valida funciones puras de entrada (sin PostgreSQL). Se requieren pruebas de integración con Postman, dos usuarios y Android físico. Para dispositivo físico usar URL HTTPS del servidor o IP LAN de PC (no localhost); configurar firewall y permisos/red según el entorno. En producción usar HTTPS. No publicar secretos, APK o información personal real.
