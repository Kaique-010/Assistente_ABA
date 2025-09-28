from rest_framework import serializers
from .models import Paciente, RelatorioBruto, RegistroAba, RegistroSecundario


class PacienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Paciente
        fields = "__all__"

class RelatoBrutoSerializer(serializers.ModelSerializer):
    class Meta:
        model = RelatorioBruto
        fields = "__all__"

class RegistroABASerializer(serializers.ModelSerializer):
    class Meta:
        model = RegistroAba
        fields = "__all__"

class RegistroSecundarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = RegistroSecundario
        fields = "__all__"