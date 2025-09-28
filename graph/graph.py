from langgraph.graph import StateGraph, END
from tools.npl_parser_tool import NlpParserTool
from tools.salvar_banco_tool import SalvarBancoTool
from tools.detecta_intencao import IntentTool
from typing import TypedDict

class GraphState(TypedDict):
    texto: str
    paciente_id: int
    analise_primaria: dict
    analise_secundaria: dict
    intencao: str

def criar_grafo(nlp_tool, save_tool, intent_tool):
    graph = StateGraph(GraphState)
    graph.add_node("parsing", nlp_tool._run)
    graph.add_node("persistencia", save_tool._run)
    graph.add_node("intencao", intent_tool._run)
    graph.add_edge("parsing", "intencao")
    graph.add_edge("intencao", "persistencia")
    graph.add_edge("persistencia", END)
    graph.set_entry_point("parsing")
    return graph.compile()