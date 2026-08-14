from pathlib import Path

import pytest
from django.contrib.staticfiles import finders
from django.urls import reverse

from apps.menu.models import Categoria, Plato


@pytest.mark.django_db
@pytest.mark.parametrize(
    ("url_name", "expected_text"),
    [
        ("index", "El Perú"),
        ("clientes:carta", "Nuestra carta"),
        ("clientes:carrito", "Platos para compartir"),
        ("clientes:acceso", "Acceso de clientes"),
        ("clientes:registro", "Crea tu perfil"),
        ("clientes:reserva", "Reserva tu mesa"),
        ("clientes:mis_reservas", "Mis solicitudes"),
    ],
)
def test_portal_es_publico(client, url_name, expected_text):
    response = client.get(reverse(url_name))

    assert response.status_code == 200
    assert expected_text in response.content.decode("utf-8")


@pytest.mark.django_db
def test_dashboard_operativo_conserva_autenticacion(client):
    response = client.get(reverse("dashboard"))

    assert response.status_code == 302
    assert response.url.startswith("/login/")


@pytest.mark.django_db
def test_catalogo_mejorado_alimenta_la_carta_publica(client):
    categoria = Categoria.objects.create(nombre="Fondos", activo=True)
    plato = Plato.objects.create(
        categoria=categoria,
        nombre="Lomo saltado",
        descripcion="Al wok",
        precio_actual="42.00",
        disponible=True,
        activo=True,
    )

    response = client.get(reverse("api_menu_catalogo"))

    assert response.status_code == 200
    payload = response.json()
    assert payload["categorias"][0]["platos"][0]["id"] == plato.id
    assert payload["categorias"][0]["platos"][0]["precio"] == "42.00"


@pytest.mark.django_db
@pytest.mark.parametrize(
    "url_name",
    [
        "clientes:acceso",
        "clientes:registro",
        "clientes:reserva",
    ],
)
def test_flujos_desacoplados_no_aceptan_escrituras_backend(client, url_name):
    response = client.post(reverse(url_name), {"dato": "demostracion"})

    assert response.status_code == 405


def test_estaticos_del_portal_estan_aislados_por_modulo():
    expected = [
        "clientes/css/portal.css",
        "clientes/js/portal.js",
        "clientes/js/carrito.js",
        "clientes/js/carta.js",
        "clientes/js/reservas.js",
        "clientes/img/ticuy_logo_bg.png",
        "clientes/img/ceviche.png",
        "clientes/img/lomo_saltado.png",
    ]

    assert all(finders.find(asset) for asset in expected)


def test_modulo_publico_no_incorpora_capas_de_dominio():
    module_root = Path(__file__).resolve().parents[1] / "apps" / "clientes"

    forbidden = ["models.py", "views.py", "services.py", "signals.py", "migrations"]
    assert not [name for name in forbidden if (module_root / name).exists()]
