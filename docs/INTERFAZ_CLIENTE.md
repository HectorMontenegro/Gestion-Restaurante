# Portal público de clientes

## Alcance recuperado

La interfaz de `Restaurante_gestion_CLIENTE` se recuperó como una capa de
presentación aislada dentro de `apps/clientes`. Se conservaron la identidad
TICUY, los recursos gráficos y los recorridos de inicio, carta, carrito,
acceso, registro y reserva. Los HTML, estilos y scripts se reorganizaron bajo
el espacio de nombres `clientes/` para evitar colisiones con los módulos
operativos del repositorio principal.

No se copiaron modelos, migraciones, formularios Django, vistas de negocio,
servicios, señales ni procesos de la referencia. Tampoco se modificaron caja,
KDS, comandas, inventario o auditoría.

## Organización

```text
apps/clientes/
├── apps.py
├── urls.py                         # TemplateView; solo GET
├── templates/clientes/
│   ├── components/                 # Marca y aviso de integración
│   ├── base_publica.html
│   ├── inicio.html
│   ├── carta.html
│   ├── carrito.html
│   ├── acceso.html
│   ├── registro.html
│   ├── reserva.html
│   └── mis_reservas.html
└── static/clientes/
    ├── css/portal.css
    ├── js/{portal,carrito,carta,reservas}.js
    └── img/                         # Imágenes originales de TICUY
```

La raíz `/` muestra el portal de marca. El panel interno conserva el acceso
por `/dashboard/` y el login del personal continúa en `/login/`.

| Ruta pública | Nombre Django | Responsabilidad actual |
| --- | --- | --- |
| `/` | `index` | Marca e inicio |
| `/clientes/carta/` | `clientes:carta` | Catálogo público |
| `/clientes/carrito/` | `clientes:carrito` | Selección local de platos |
| `/clientes/acceso/` | `clientes:acceso` | UI de acceso de clientes |
| `/clientes/registro/` | `clientes:registro` | UI de alta de clientes |
| `/clientes/reservar/` | `clientes:reserva` | Preparación local de solicitud |
| `/clientes/mis-reservas/` | `clientes:mis_reservas` | Borradores del navegador |

## Integración disponible

La carta consulta mediante `GET /api/menu/catalogo/` el catálogo del módulo
`menu` del repositorio principal. Este es un consumo de solo lectura y no
duplica acceso a modelos. Si el endpoint no está disponible o no tiene datos,
la página muestra una carta de muestra con los recursos recuperados.

El carrito usa la clave local `ticuy_cart`. No crea comandas, no reserva
stock, no descuenta inventario y no escribe en el servidor.

## Dependencias pendientes

### Servicio de identidad de clientes

Las pantallas de acceso y registro son demostrativas. Debe definirse un
servicio independiente del login de trabajadores con, como mínimo:

- alta y autenticación segura de comensales;
- unicidad y validación de correo, DNI y teléfono;
- recuperación de credenciales, consentimiento y política de privacidad;
- sesión/perfil público sin asumir que existe `Usuario.rol == CLIENTE`.

Hasta entonces, los formularios interceptan el envío y eliminan de inmediato
los campos de contraseña. No crean usuarios.

### Service layer de reservas

El formulario de reserva no conoce modelos de mesas ni de reservas. Al
confirmar guarda en `ticuy_reservation_drafts` solo un comprobante no sensible:
fecha, hora, cantidad de personas, preferencia de zona y resumen de platos. No
guarda nombre, DNI, teléfono, correo u observaciones.

El servicio futuro debería aceptar un comando similar a:

```json
{
  "cliente": {
    "nombre": "string",
    "dni": "8 dígitos",
    "telefono": "9 dígitos",
    "email": "correo válido"
  },
  "visita": {
    "fecha": "YYYY-MM-DD",
    "hora": "HH:MM",
    "personas": 2,
    "zona_preferida": "string",
    "observaciones": "string"
  },
  "platos": [{ "plato_id": 1, "cantidad": 2 }]
}
```

La implementación pendiente debe vivir en su propio módulo y service layer,
validar disponibilidad de forma transaccional, asignar o proponer mesa,
calcular importes en servidor, ser idempotente y devolver un código de reserva
y un estado explícito. Solo después debería reemplazarse el almacenamiento
local por llamadas HTTP y autenticación real.

### Pedido y pago

La selección de platos es una intención asociable a una futura reserva. No
existe checkout, pago, señal a cocina ni creación de comanda en este alcance.
Esos pasos requieren contratos aprobados con reservas, comandas y caja; no
deben conectarse directamente desde JavaScript a modelos operativos.

## Criterios de seguridad y regresión

- Las rutas con datos sensibles aceptan solo lectura en el servidor; un `POST`
  responde `405` mientras no exista service layer.
- El DOM dinámico se construye con `textContent`, sin interpolar HTML recibido
  del catálogo o de `localStorage`.
- Los estáticos están aislados bajo `clientes/`.
- Las pruebas verifican acceso público, rutas, catálogo, archivos estáticos,
  rechazo de escrituras y ausencia de capas de dominio dentro del módulo.
