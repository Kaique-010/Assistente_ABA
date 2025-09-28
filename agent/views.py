from rest_framework import viewsets
from .models import Paciente, RelatorioBruto, RegistroAba, RegistroSecundario
from .serializers import PacienteSerializer, RelatoBrutoSerializer, RegistroABASerializer, RegistroSecundarioSerializer

class PacienteViewSet(viewsets.ModelViewSet):
    queryset = Paciente.objects.all()
    serializer_class = PacienteSerializer

class RelatoBrutoViewSet(viewsets.ModelViewSet):
    queryset = RelatorioBruto.objects.all()
    serializer_class = RelatoBrutoSerializer

class RegistroABAViewSet(viewsets.ModelViewSet):
    queryset = RegistroAba.objects.all()
    serializer_class = RegistroABASerializer

class RegistroSecundarioViewSet(viewsets.ModelViewSet):
    queryset = RegistroSecundario.objects.all()
    serializer_class = RegistroSecundarioSerializer
