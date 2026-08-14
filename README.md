<h1 align="center">RestaurantOS</h1>

<p align="center">
  Sistema web para coordinar la operación de un restaurante desde la atención
  en mesa hasta cocina, caja, inventario y control administrativo.
</p>

<p align="center">
  <img alt="Python" src="https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white">
  <img alt="Django" src="https://img.shields.io/badge/Django-4.2-092E20?logo=django&logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql&logoColor=white">
  <img alt="Redis" src="https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white">
  <img alt="Docker" src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white">
  <img alt="Estado" src="https://img.shields.io/badge/estado-en%20evolución-F59E0B">
</p>

## ¿Qué problema resuelve?

En un restaurante, mesas, pedidos, cocina, caja e inventario forman un mismo
proceso. Cuando cada área trabaja por separado aparecen pedidos duplicados,
demoras, diferencias de stock y poca visibilidad sobre la operación.

RestaurantOS conecta esos puntos en una sola aplicación: el personal consulta
el salón, registra una comanda, cocina actualiza la preparación en tiempo real,
caja procesa el pago y el sistema mantiene trazabilidad sobre las acciones
críticas.

## Recorrido principal

```mermaid
flowchart LR
    A[Portal y salón] --> B[Mesas]
    B --> C[Comandas]
    C --> D[Cocina KDS]
    D --> E[Caja y pagos]
    C --> F[Inventario]
    E --> F
    C --> G[Auditoría]
    D --> G
    E --> G
    F --> H[Reportes]
```

1. El mesero consulta el plano y selecciona una mesa disponible.
2. Registra los platos y envía la comanda a cocina.
3. El KDS organiza los pedidos y actualiza sus estados mediante WebSockets.
4. Caja procesa el pago y genera el comprobante correspondiente.
5. Inventario controla los movimientos y auditoría conserva la trazabilidad.

## Módulos

| Módulo | Alcance actual |
| --- | --- |
| **Usuarios** | Autenticación del personal, roles y permisos por función. |
| **Clientes** | Portal público, carta conectada al catálogo y recorridos demostrativos de carrito, acceso y reserva. |
| **Mesas** | Plano por zonas, estados operativos y unión controlada de mesas. |
| **Comandas** | Creación de pedidos, líneas de detalle y seguimiento del flujo. |
| **Cocina (KDS)** | Priorización y cambio de estados con actualizaciones en tiempo real. |
| **Menú** | Gestión de categorías, platos, precios e imágenes. |
| **Inventario** | Insumos, recetas, validación de existencias y movimientos de stock. |
| **Caja** | Turnos, métodos de pago, cobro de comandas y comprobantes PDF. |
| **Auditoría** | Registro y consulta de acciones relevantes del sistema. |
| **Reportes** | Consultas operativas y panel administrativo en evolución. |

> El portal de clientes ya consume el catálogo real en modo lectura. El acceso,
> registro, carrito y reservas funcionan como interfaz demostrativa: todavía no
> crean usuarios, reservas, comandas, pagos ni movimientos de inventario.

## Tecnologías

**Backend y APIs**

![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-092E20?logo=django&logoColor=white)
![Django REST Framework](https://img.shields.io/badge/Django%20REST%20Framework-A30000?logo=django&logoColor=white)
![Daphne](https://img.shields.io/badge/Daphne-ASGI-4B5563)

**Datos y tiempo real**

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?logo=redis&logoColor=white)
![WebSockets](https://img.shields.io/badge/WebSockets-tiempo%20real-2563EB)

**Frontend**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Alpine.js](https://img.shields.io/badge/Alpine.js-8BC0D0?logo=alpinedotjs&logoColor=black)

**DevOps y calidad**

![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?logo=git&logoColor=white)
![Pytest](https://img.shields.io/badge/Pytest-0A9EDC?logo=pytest&logoColor=white)
![Swagger](https://img.shields.io/badge/OpenAPI-Swagger-85EA2D?logo=swagger&logoColor=black)

## Diseño técnico

El sistema se organiza como un **monolito modular en Django**. Cada dominio
mantiene sus modelos, rutas y casos de uso, mientras una capa de servicios
concentra reglas de negocio, validaciones y transacciones.

- **Django MVT** para las interfaces web internas y públicas.
- **Django REST Framework** para contratos JSON de los módulos operativos.
- **Service Layer** en comandas, cocina, caja, inventario, mesas y menú.
- **PostgreSQL** como base de datos transaccional.
- **Django Channels y WebSockets** para KDS y notificaciones entre roles.
- **Redis** disponible como channel layer compartido para despliegues con más
  de una instancia; el entorno de una instancia puede trabajar en memoria.
- **Docker Compose** para reproducir aplicación, PostgreSQL y Redis.
- **Swagger y ReDoc** para explorar la API.

## Ejecución con Docker

### Requisitos

- Git.
- Docker Desktop o Docker Engine con Compose.

### Instalación

```bash
git clone --branch v1 --single-branch https://github.com/HectorMontenegro/Gestion-Restaurante.git
cd Gestion-Restaurante
cp .env.example .env
docker compose up -d --build
```

En Windows PowerShell, reemplaza `cp .env.example .env` por:

```powershell
Copy-Item .env.example .env
```

El script de despliegue aplica migraciones, recopila archivos estáticos, carga
datos base de forma idempotente e inicia Daphne para HTTP y WebSockets.

### Accesos principales

| Dirección | Uso |
| --- | --- |
| `http://localhost:8000/` | Portal público. |
| `http://localhost:8000/login/` | Acceso del personal. |
| `http://localhost:8000/dashboard/` | Redirección al panel según el rol. |
| `http://localhost:8000/api/docs/` | Documentación Swagger. |
| `http://localhost:8000/api/redoc/` | Documentación ReDoc. |

## Pruebas

```bash
docker compose exec web python -m pytest -q
docker compose exec web python manage.py check
docker compose exec web python manage.py makemigrations --check --dry-run
```

La suite cubre reglas de comandas, caja, inventario, menú, roles, unión de
mesas, auditoría, reportes, despliegue, portal de clientes y capa de servicios.

## Estructura principal

```text
Gestion-Restaurante/
├── apps/
│   ├── clientes/          # Portal público y catálogo de solo lectura
│   ├── usuarios/          # Identidad del personal y roles
│   ├── mesas/             # Salón, zonas y estados
│   ├── comandas/          # Pedidos, líneas y KDS
│   ├── menu/              # Categorías y platos
│   ├── inventario/        # Insumos, recetas y movimientos
│   ├── caja/              # Turnos, pagos y comprobantes
│   ├── auditoria/         # Trazabilidad operativa
│   └── reportes/          # Indicadores y panel administrativo
├── restaurant/            # Configuración Django, ASGI y rutas globales
├── templates/             # Interfaces compartidas
├── static/                # Recursos CSS y JavaScript
├── tests/                 # Pruebas automatizadas
├── docs/                  # Alcance del portal y despliegue
└── docker-compose.yml     # Aplicación, PostgreSQL y Redis
```

## Interfaz

<p align="center">
  <h3> Inicio </h3>
  <img src="imagenes/inicio.png" alt="Pantalla de acceso del personal de RestaurantOS" width="760">
</p>

<p align="center">
  <h3> Carta </h3>
  <img src="imagenes/carta.png" alt="Pantalla de acceso del personal de RestaurantOS" width="760">
</p>

<p align="center">
  <h3> Inicio de sesión para trabadores</h3>
  <img src="imagenes/imagendelogin.png" alt="Pantalla de acceso del personal de RestaurantOS" width="760">
</p>

<p align="center">
  <h3> Gestión de Mesas </h3>
  <img src="imagenes/Mesas.png" alt="Pantalla de acceso del personal de RestaurantOS" width="760">
</p>

<p align="center">
  <h3> Union de Mesas </h3>
  <img src="imagenes/Mesas2.png" alt="Pantalla de acceso del personal de RestaurantOS" width="760">
</p>

<p align="center">
  <h3> KDS </h3>
  <img src="imagenes/cocina.png" alt="Pantalla de acceso del personal de RestaurantOS" width="760">
</p>



## Estado del proyecto

**Disponible actualmente**

- Flujo interno de mesas, comandas, cocina, caja e inventario.
- Roles del personal y documentación de API.
- Actualizaciones en tiempo real para KDS y notificaciones.
- Capa de servicios, transacciones y excepciones de dominio.
- Auditoría de acciones críticas y pruebas automatizadas por módulo.
- Portal público integrado con catálogo en modo lectura.

**En evolución**

- Identidad y autenticación real para clientes.
- Persistencia transaccional de reservas y su integración con mesas.
- Conversión del carrito público en pedido o reserva confirmada.
- Finalización de indicadores del panel administrativo.
- Configuración distribuida de Channels para múltiples instancias.

## Documentación relacionada

- [Alcance del portal de clientes](docs/INTERFAZ_CLIENTE.md).
- [Despliegue y comunicación en tiempo real](docs/DESPLIEGUE_CONTENEDORES.md).
- [Contexto técnico del sistema](SYSTEM_RESTAURANT.md).

## Contexto del desarrollo

RestaurantOS es un desarrollo colaborativo en evolución. La rama `v1` reúne los
módulos operativos y la interfaz pública de clientes en una misma base de código,
manteniendo separados los procesos internos y las integraciones aún pendientes.

**Repositorio gestionado por Hector Samir Montenegro Villalobos**<br>
Estudiante de Ingeniería de Sistemas interesado en desarrollo backend,
arquitectura de software y automatización de procesos.
