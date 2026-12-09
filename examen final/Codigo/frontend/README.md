# Veterinaria San Marcos — Frontend

Proyecto React, Vite y Bootstrap para DSY1104. Incluye catálogo, detalle, ofertas,
blog, contacto, registro, autenticación, carrito, entrega, pedidos, administración
y seguimiento Dinobox. El backend se publica en otro repositorio.

## Ejecutar en desarrollo

Requisitos: Node.js 22.12 o superior y npm. Arrancar primero la API Spring Boot.

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

Abrir http://localhost:3000. La configuración local reenvía `/api` a
`http://127.0.0.1:8080`. Si la API usa otro puerto, cambiar `API_PROXY_TARGET` en `.env`
y reiniciar Vite. Usar siempre el mismo hostname al navegar para conservar cookies.

## Compilar y probar

```powershell
npm test
npm run build
npm run preview
```

`preview` usa el puerto 3000, por lo que primero hay que detener `dev`.
Las pruebas usan Jasmine/Karma. Los resultados de cobertura se generan en `coverage/`;
no representan automáticamente todo el sistema. En Windows, si TEMP contiene `!`,
configurar TEMP/TMP a una carpeta temporal sin ese carácter antes de ejecutar Karma.

## Separación y despliegue posterior

El código no necesita estar dentro del backend. Para producción se incluye un
Dockerfile y un proxy Nginx: definir `BACKEND_URL` con la URL interna de la API,
sin barra final. Configurar el origen público de esta web en `AUTH_ORIGINS` y
`CORS_ORIGINS` del backend. El proxy conserva la ruta `/api`.

La cookie de renovación usa SameSite=Strict y HttpOnly. Mantener las llamadas de
autenticación bajo el mismo origen mediante el proxy evita depender de cookies
de terceros. No basta con subir `dist` a GitHub Pages: también se necesita la API
y una configuración de proxy/alojamiento adecuada. Estos archivos no despliegan
ni contratan servicios automáticamente; Docker/Nginx no se han probado aún aquí.

## Subir a GitHub

Crear un repositorio público llamado `sanmarcos-frontend` y subir el CONTENIDO de
esta carpeta. En la raíz deben verse `package.json`, `src`, `test` y este README.
No subir el ZIP como sustituto del código. Incluir también `.gitignore` y
`.env.example`; nunca `.env`, `node_modules`, `dist` ni `coverage`.

Los nombres, sección y contribuciones reales del equipo se completan antes de
la entrega final. Separar archivos no reconstruye el historial anterior de Git.
