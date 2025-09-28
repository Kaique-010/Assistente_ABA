from django.db import models

class Paciente(models.Model):
    nome = models.CharField(max_length=100)
    data_nascimento = models.DateField()
    endereco = models.CharField(max_length=200)
    telefone = models.CharField(max_length=20)
    email = models.EmailField(max_length=100)
    data_consulta1 = models.DateField()
    classe =models.CharField(max_length=100, choices=[('A', 'Criaças'), ('B', 'Adolescentes'), ('C','Adultos')])
    diagnostico = models.CharField(max_length=100, choices=[('1', 'Autismo'), ('2', 'TOD'), ('3', 'Superdotação'), ('4', 'TDAH')])


class RelatorioBruto(models.Model):
    paciente = models.ForeignKey(Paciente, on_delete=models.CASCADE)
    observador = models.CharField(max_length=100)
    data_relatorio = models.DateField()
    diagnostico = models.CharField(max_length=100, choices=[('1', 'Autismo'), ('2', 'TOD'), ('3', 'Superdotação'), ('4', 'TDAH')])
    audio = models.FileField(upload_to='relatos/')
    texto_trascrito = models.TextField()
    criado_em = models.DateTimeField(auto_now_add=True)
    processado = models.BooleanField(default=False)

class RegistroAba(models.Model):
    paciente = models.ForeignKey(Paciente, on_delete=models.CASCADE)
    observador = models.CharField(max_length=100)
    data_relatorio = models.DateField()
    diagnostico = models.CharField(max_length=100, choices=[('1', 'Autismo'), ('2', 'TOD'), ('3', 'Superdotação'), ('4', 'TDAH')])
    comportamento = models.TextField()
    consequencia = models.TextField()
    intensidade = models.CharField(max_length=20, choices=[("baixa","Baixa"),("moderada","Moderada"),("alta","Alta")])
    contexto = models.CharField(max_length=100, null=True, blank=True)
    data_evento = models.DateTimeField(auto_now_add=True)

class RegistroSecundario(models.Model):
    registro = models.ForeignKey(RegistroAba, on_delete=models.CASCADE, related_name="secundarios")
    tipo = models.CharField(max_length=50)  # emoção, reação social, ambiente...
    descricao = models.TextField()