from pathlib import Path
from types import SimpleNamespace

import pytest
import yaml
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from channels.testing import WebsocketCommunicator
from django.conf import settings

from apps.comandas.consumers import KDSConsumer
from restaurant.asgi import application


PROJECT_ROOT = Path(__file__).resolve().parents[1]


def test_compose_no_oculta_codigo_de_la_imagen_con_bind_mount():
    compose = (PROJECT_ROOT / "docker-compose.yml").read_text(encoding="utf-8")
    config = yaml.safe_load(compose)

    assert "- .:/app" not in compose
    assert 'working_dir: /app' in compose
    assert '["sh", "/app/deploy.sh"]' in compose
    assert set(config["services"]["web"]["depends_on"]) == {"db"}


def test_script_de_arranque_se_ubica_junto_a_manage_py_y_usa_asgi():
    script = (PROJECT_ROOT / "deploy.sh").read_text(encoding="utf-8")

    assert 'cd "$PROJECT_DIR"' in script
    assert "python manage.py migrate --noinput" in script
    assert "python manage.py collectstatic --noinput --clear" in script
    assert "daphne" in script
    assert "restaurant.asgi:application" in script


def test_capa_de_canales_independiente_de_redis_por_defecto():
    assert settings.CHANNEL_LAYERS["default"]["BACKEND"] == (
        "channels.layers.InMemoryChannelLayer"
    )


@pytest.mark.django_db(transaction=True)
def test_websocket_de_notificaciones_de_trabajadores():
    async def scenario():
        communicator = WebsocketCommunicator(application, "/ws/notificaciones/")
        connected, _ = await communicator.connect()
        assert connected

        await get_channel_layer().group_send(
            "notificaciones_mozos",
            {
                "type": "notify_ready",
                "mesa": 4,
                "cliente": "Prueba",
                "plato": "Ceviche",
            },
        )
        message = await communicator.receive_json_from(timeout=2)
        assert message == {
            "type": "comida_lista",
            "mesa": 4,
            "cliente": "Prueba",
            "plato": "Ceviche",
        }
        await communicator.disconnect()

    async_to_sync(scenario)()


@pytest.mark.django_db(transaction=True)
def test_websocket_kds_de_trabajadores():
    async def scenario():
        communicator = WebsocketCommunicator(KDSConsumer.as_asgi(), "/ws/cocina/kds/")
        communicator.scope["user"] = SimpleNamespace(is_authenticated=True)
        connected, _ = await communicator.connect()
        assert connected
        assert (await communicator.receive_json_from(timeout=2))["type"] == "connection_established"

        await get_channel_layer().group_send(
            "kds_updates",
            {"type": "kds_update", "action": "refresh", "detail": {"id": 7}},
        )
        message = await communicator.receive_json_from(timeout=2)
        assert message == {
            "type": "kds_update",
            "action": "refresh",
            "detail": {"id": 7},
        }
        await communicator.disconnect()

    async_to_sync(scenario)()
