from langchain.agents import AgentExecutor, create_react_agent
from graph.graph import criar_grafo

class AbaAgent:
    def __init__(self, nlp_tool, save_tool, intent_tool):
        self.nlp_tool = nlp_tool
        self.save_tool = save_tool
        self.intent_tool = intent_tool
        self.graph = criar_grafo(nlp_tool, save_tool, intent_tool)
    
    def run(self, input_text: str, paciente_id: int = 1):
        return self.graph.invoke({"texto": input_text, "paciente_id": paciente_id})
