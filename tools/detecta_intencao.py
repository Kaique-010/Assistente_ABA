from langchain.tools import BaseTool
from typing import Optional, Any, Dict

intent_map = {
     "registrar_evento": ["novo relato", "registrar comportamento", "anotar observação"],
    "gerar_relatorio": ["resumo semanal", "diagnóstico", "comportamentos mais comuns"],
    "consultar_dados": ["quando ocorreu", "quantos episódios", "quais antecedentes"]
}


class IntentTool(BaseTool):
    name: str = "deteccao_intencao"
    description: str = "Identifica a intenção do relato/texto e retorna o tipo de ação"
    intents_map: Optional[Dict] = None

    def __init__(self, intents_map: dict):
        super().__init__()
        self.intents_map = intents_map

    def _run(self, texto: str):
        texto_lower = texto.lower()
        for intent, palavras in self.intents_map.items():
            if any(p in texto_lower for p in palavras):
                return intent
        return "registrar_evento"  # padrão
