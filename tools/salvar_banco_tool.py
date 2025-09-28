from langchain.tools import BaseTool
from agent.models import Paciente, RegistroAba, RegistroSecundario
from typing import Optional, Any

class SalvarBancoTool(BaseTool):
    name: str = "Salvar Banco"
    description: str = "Salva os registros de Aba e Secundário no banco de dados."
    graph_callback: Optional[Any] = None
    
    def __init__(self, graph_callback=None):
        super().__init__()
        self.graph_callback = graph_callback
    
    def _run(self, data: dict, paciente_id: int):
        registro = RegistroABA.objects.create(
            paciente_id=paciente_id,
            antecedente=data["analise_primaria"]["antecedente"],
            comportamento=data["analise_primaria"]["comportamento"],
            consequencia=data["analise_primaria"]["consequencia"],
            intensidade=data["analise_primaria"]["intensidade"],
            contexto=data["analise_primaria"]["contexto"]
        )
        for tipo, desc in data["analise_secundaria"].items():
            RegistroSecundario.objects.create(registro=registro, tipo=tipo, descricao=desc)
        return {"status":"ok","registro_id":registro.id}