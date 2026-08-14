import os
import environ
from pathlib import Path

# Inicializar environ
env = environ.Env(
    DEBUG=(bool, False)
)

BASE_DIR = Path(__file__).resolve().parent.parent

# Leer archivo .env si existe. En contenedores las variables se inyectan desde
# Docker/Railway y el archivo se excluye deliberadamente de la imagen.
env_path = BASE_DIR / '.env'
if env_path.exists():
    environ.Env.read_env(env_path)

SECRET_KEY = env('SECRET_KEY', default='django-insecure-debug-key-xyz')

DEBUG = env('DEBUG')

ALLOWED_HOSTS = env.list('ALLOWED_HOSTS', default=['*'])

# ─── Aplicaciones instaladas ──────────────────────────────────────────────────
INSTALLED_APPS = [
    'daphne',
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    # Librerías externas
    'channels',
    'rest_framework',
    'rest_framework_simplejwt',
    'drf_spectacular',
    'django_filters',
    # Apps del restaurante
    'apps.auditoria',
    'apps.usuarios',
    'apps.mesas',
    'apps.menu',
    'apps.comandas',
    'apps.inventario',
    'apps.caja',
    'apps.reportes',
    'apps.notificaciones',
    # Portal público: solo templates, estáticos y rutas de presentación.
    'apps.clientes',
]

AUTH_USER_MODEL = 'usuarios.Usuario'

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'restaurant.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates'],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
                'apps.usuarios.context_processors.config_global',
            ],
        },
    },
]

WSGI_APPLICATION = 'restaurant.wsgi.application'
ASGI_APPLICATION = 'restaurant.asgi.application'

# ─── Configuración de Channels (Redis) ────────────────────────────────────────
# El despliegue actual ejecuta una sola instancia Daphne, por lo que la capa en
# memoria conserva KDS/notificaciones y permite que el servicio HTTP arranque
# aunque Redis no esté disponible. Para escalar a varias instancias se puede
# definir USE_IN_MEMORY_CHANNELS=False y configurar REDIS_URL/REDIS_HOST.
if env.bool('USE_IN_MEMORY_CHANNELS', default=True):
    CHANNEL_LAYERS = {
        'default': {
            'BACKEND': 'channels.layers.InMemoryChannelLayer',
        },
    }
else:
    redis_host = env('REDIS_HOST', default='redis')
    redis_port = int(env('REDIS_PORT', default='6379'))
    CHANNEL_LAYERS = {
        'default': {
            'BACKEND': 'channels_redis.core.RedisChannelLayer',
            'CONFIG': {
                'hosts': [env('REDIS_URL', default=f'redis://{redis_host}:{redis_port}/0')],
            },
        },
    }

# ─── Base de Datos (PostgreSQL) ───────────────────────────────────────────────
DATABASES = {
    'default': env.db('DATABASE_URL', default=f"postgres://{env('DB_USER', default='postgres')}:{env('DB_PASSWORD', default='postgres')}@{env('DB_HOST', default='db')}:{env('DB_PORT', default='5432')}/{env('DB_NAME', default='restaurant_db')}")
}

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

# ─── Internacionalización ─────────────────────────────────────────────────────
LANGUAGE_CODE = 'es-pe'
TIME_ZONE = 'America/Lima'
USE_I18N = True
USE_TZ = True

# ─── Archivos estáticos y media ───────────────────────────────────────────────
STATIC_URL = '/static/'
STATICFILES_DIRS = [
    BASE_DIR / 'static',
    BASE_DIR / 'imagenes',
]
STATIC_ROOT = BASE_DIR / 'staticfiles'

MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# ─── Configuración de Autenticación ───────────────────────────────────────────
LOGIN_URL = '/login/'
LOGIN_REDIRECT_URL = '/mesero/mesas/'

# ─── Django REST Framework ────────────────────────────────────────────────────
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
        'rest_framework.authentication.SessionAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_SCHEMA_CLASS': 'drf_spectacular.openapi.AutoSchema',
}

SPECTACULAR_SETTINGS = {
    'TITLE': 'RestaurantOS API',
    'DESCRIPTION': 'Documentación de la API para el Sistema de Gestión de Restaurantes',
    'VERSION': '1.0.0',
    'SERVE_INCLUDE_SCHEMA': False,
    'COMPONENT_SPLIT_PATCH': True,
    'SCHEMA_PATH_PREFIX': r'/api/v[0-9]',
    'SECURITY': [{'jwt': []}],
    'APPEND_COMPONENTS': {
        'securitySchemes': {
            'jwt': {
                'type': 'http',
                'scheme': 'bearer',
                'bearerFormat': 'JWT',
            }
        }
    }
}

# ─── Configuración de DECOLECTA (RENIEC) ──────────────────────────────────────
DECOLECTA_API_KEY = env('DECOLECTA_API_KEY', default='')
DECOLECTA_BASE_URL = 'https://api.decolecta.com/v1/reniec/dni'
