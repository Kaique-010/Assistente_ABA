import asyncio
import sys
import os
import django

# Adiciona o diretório raiz do projeto ao sys.path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Configura o Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from tools.npl_parser_tool import NlpParserTool
from tools.salvar_banco_tool import SalvarBancoTool
from tools.detecta_intencao import IntentTool
from tools.audio_stream_tool import AudioStreamTool
from graph.graph import criar_grafo
from agent.agent import AbaAgent

nlp_tool = NlpParserTool()
save_tool = SalvarBancoTool()
intent_tool = IntentTool({"registrar_evento": ["novo relato", "registrar comportamento"], "gerar_relatorio": ["resumo", "diagnóstico"], "consultar_dados": ["quando ocorreu", "quantos episódios"]})
audio_tool = AudioStreamTool()
agent = AbaAgent(nlp_tool, save_tool, intent_tool)

def graph_call(texto, paciente_id):
    graph = criar_grafo()
    return graph.invoke({"texto": texto, "paciente_id": paciente_id})

audio_stream_tool = AudioStreamTool(graph_call)


if __name__ == "__main__":
    asyncio.run(audio_stream_tool.stream_server())