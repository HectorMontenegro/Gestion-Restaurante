"""Rutas de presentación del portal público.

El módulo usa vistas genéricas de plantilla de forma intencional: todavía no
depende de modelos, formularios ni servicios de clientes o reservas.
"""

from django.urls import path
from django.views.generic import TemplateView


app_name = "clientes"

urlpatterns = [
    path("carta/", TemplateView.as_view(template_name="clientes/carta.html"), name="carta"),
    path("carrito/", TemplateView.as_view(template_name="clientes/carrito.html"), name="carrito"),
    path("acceso/", TemplateView.as_view(template_name="clientes/acceso.html"), name="acceso"),
    path("registro/", TemplateView.as_view(template_name="clientes/registro.html"), name="registro"),
    path("reservar/", TemplateView.as_view(template_name="clientes/reserva.html"), name="reserva"),
    path("mis-reservas/", TemplateView.as_view(template_name="clientes/mis_reservas.html"), name="mis_reservas"),
]
