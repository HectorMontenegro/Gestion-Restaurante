# Arranque de contenedores y tiempo real

## Incidente corregido

El contenedor `GestionRestaurante` conservaba un bind mount creado desde una
ruta anterior del repositorio:

```text
.../Taller de programacion/Sistemas1/pa1/Proyecto-Restaurante -> /app
```

Al mover el proyecto, Docker siguió montando esa ubicación inexistente. El
montaje ocultó el código incluido por el `Dockerfile` y dejó `/app` sin
`manage.py`, provocando el ciclo de reinicios con:

```text
python: can't open file '/app/manage.py'
```

El servicio `web` ya no monta `.:/app`. El código se incorpora a la imagen y
solo `staticfiles` y `media` utilizan volúmenes persistentes. Los datos de
PostgreSQL permanecen en `postgres_data`.

## Arranque unificado

`deploy.sh` cambia primero al directorio donde se encuentra el propio script y
ejecuta, en orden:

1. migraciones;
2. recolección de estáticos;
3. carga idempotente de datos base;
4. Daphne sobre ASGI para HTTP y WebSockets.

Docker, Procfile y Railway utilizan el mismo script. Esto evita diferencias
entre un servidor WSGI sin WebSockets y el contenedor local.

## Capa de canales

La instalación actual usa una única instancia Daphne. Por defecto se configura
`InMemoryChannelLayer`, suficiente para conservar las notificaciones de mozos y
las actualizaciones KDS dentro de ese proceso, sin convertir Redis en una
dependencia de arranque.

Para escalar a varias instancias:

```env
USE_IN_MEMORY_CHANNELS=False
REDIS_URL=redis://redis:6379/0
```

En ese modo Redis vuelve a ser el broker compartido. No se debe usar la capa en
memoria con más de un proceso, porque los grupos no se comparten entre ellos.
El servicio `web` solo declara a PostgreSQL como dependencia obligatoria; al
activar este modo hay que iniciar también el servicio `redis` o proporcionar un
`REDIS_URL` externo.

## Comandos de operación

Después de mover o renombrar el repositorio hay que recrear el contenedor, no
solo reiniciarlo:

```bash
docker compose up -d --build --force-recreate web
docker compose ps
docker compose logs -f web
```

No es necesario ejecutar `docker compose down -v`; hacerlo eliminaría los
volúmenes persistentes y no forma parte de esta corrección.

La salud del servicio se verifica contra `/`, que corresponde al portal
público y no requiere autenticación. El panel de trabajadores continúa en
`/dashboard/` y el acceso en `/login/`.
