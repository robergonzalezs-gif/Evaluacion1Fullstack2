# Veterinaria San Marcos — Backend

API REST Spring Boot, Spring Security/JWT, JPA y MySQL. El frontend está separado;
esta carpeta no contiene React ni los archivos compilados de la página.

## Ejecutar con MySQL existente

Requisitos: Java 21 y Maven. Crear una base de datos y un usuario de MySQL con
permisos sobre esa base, o usar la base ya preparada del proyecto.

```powershell
Copy-Item .env.example .env
```

Editar `.env`: URL, usuario y contraseña reales de la base, `ADMIN_PASSWORD`
y `JWT_SECRET`. La API carga `.env` al ejecutarse desde esta carpeta. No subirlo
a GitHub. Si ya tienes la base del proyecto, usa su nombre y puerto en `DB_URL`;
no es necesario borrar sus tablas ni importar una base de demostración.

Para generar el valor de JWT_SECRET en PowerShell:

```powershell
$jwtBytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($jwtBytes)
[Convert]::ToBase64String($jwtBytes)
$rng.Dispose()
```

Copiar el resultado a `JWT_SECRET` en `.env`. No compartir ese valor.
La contraseña inicial del administrador debe tener entre 8 y 64 caracteres;
los usuarios nuevos del formulario siguen la regla de 4 a 10 del anexo académico.

```powershell
mvn test
mvn package
java -jar target/vet-api-3.0.0.jar
```

Swagger: http://localhost:8080/swagger-ui/index.html
Catálogo: http://localhost:8080/api/v1/products
Cuenta inicial: `admin@gmail.com`, con la contraseña elegida en ADMIN_PASSWORD.
La cuenta se crea solo si no existe; cambiar la variable no cambia una clave
guardada anteriormente. El vendedor se crea desde el panel de usuarios.

Las pruebas usan H2 en memoria y no escriben en MySQL. Las claves constantes
en `src/test` son datos aislados de pruebas, no credenciales de despliegue.

## Alternativa Docker: base nueva e independiente

Completar `.env`, incluido `MYSQL_ROOT_PASSWORD`, y ejecutar:

```powershell
docker compose up --build -d
docker compose logs -f backend
```

Esta alternativa crea otra base en el volumen `mysql-data`; no migra los datos
de tu MySQL habitual. El puerto 8080 debe estar libre. `docker compose down`
detiene los servicios conservando el volumen; no usar `down -v` si se quieren
conservar los datos. Esta configuración Docker aún requiere prueba de despliegue.

## Integración con React

El frontend local abre http://localhost:3000 y reenvía `/api` a esta API.
Mantener `CORS_ORIGINS` y `AUTH_ORIGINS` con los orígenes exactos de la tienda.
Para producción HTTPS: configurar los orígenes reales y AUTH_COOKIE_SECURE=true.
El perfil `deploy` requiere además PUBLIC_ORIGIN y las variables de base/seguridad.
No abrir la base de datos al navegador; React se comunica solo con la API.

El esquema actual usa `ddl-auto=update`. Las mejoras de EFT agregan datos de
entrega, precio anterior para ofertas y consultas de contacto sin borrar órdenes.
La actualización fue verificada sobre MySQL local el 7 de diciembre de 2026: 12 comprobaciones aprobadas; evidencias en la carpeta de entrega. No se ha desplegado esta versión en Railway ni en AWS.

## Subir a GitHub

Crear el repositorio público `sanmarcos-backend` y subir el CONTENIDO de esta
carpeta. `pom.xml` y `src` deben estar directamente en la raíz del repositorio.
Incluir `.gitignore` y `.env.example`; excluir `.env`, `target`, `data` y llaves.
No subir el ZIP como sustituto del código. Los documentos finales y datos del
equipo se completarán en las siguientes etapas del examen.
