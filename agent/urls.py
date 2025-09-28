from django.urls import path, include
from rest_framework import routers
from .views import PacienteViewSet, RelatoBrutoViewSet, RegistroABAViewSet, RegistroSecundarioViewSet

router = routers.DefaultRouter()
router.register(r'pacientes', PacienteViewSet)
router.register(r'relatos', RelatoBrutoViewSet)
router.register(r'registro-aba', RegistroABAViewSet)
router.register(r'registro-secundario', RegistroSecundarioViewSet)

urlpatterns = [
    path('', include(router.urls)),
]