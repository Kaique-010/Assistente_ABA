import asyncio
import websockets
import json
from dotenv import load_dotenv
import os
import tempfile
import openai
import base64
from langchain.tools import BaseTool
from langchain.tools import tool
from typing import Optional, Any

load_dotenv()

class AudioStreamTool(BaseTool):
    name: str = "Audio Stream"
    description: str = "Recebe áudio em tempo real, transcreve via Whisper e envia para o grafo."
    graph_callback: Optional[Any] = None
    openai_client: Optional[Any] = None

    def __init__(self, graph_callback=None):
        super().__init__()
        self.graph_callback = graph_callback
        # Configurar cliente OpenAI para Whisper
        self.openai_client = openai.OpenAI(api_key=os.getenv('OPENAI_API_KEY'))

    def _run(self, input_data: str):
        """Método obrigatório do BaseTool - não usado diretamente no WebSocket"""
        return "AudioStreamTool executado"
        
    async def stream_server(self, host='0.0.0.0', port=8765):
        print(f"=== INICIANDO SERVIDOR WEBSOCKET ===")
        print(f"Host: {host}, Port: {port}")
        
        try:
            async with websockets.serve(self.handler, host, port):
                print(f"✅ Server rodando em ws://{host}:{port}")
                print("✅ Whisper configurado para transcrição de áudio")
                print("🎤 Aguardando conexões...")
                await asyncio.Future()  # sempre rodando
        except Exception as e:
            print(f"❌ Erro ao iniciar servidor WebSocket: {e}")
            raise
    
    async def handler(self, websocket):
        print("Nova conexão WebSocket estabelecida")
        async for message in websocket:
            try:
                dados = json.loads(message)
                print(f"Mensagem recebida: {dados.get('type', 'unknown')}")
                
                if dados.get('type') == 'audio_chunk':
                    audio_data = dados.get("audio_data")
                    if audio_data:
                        # Processar chunk de áudio
                        transcricao = await self.transcribe_audio_chunk(audio_data)
                        
                        if transcricao and self.graph_callback:
                            # Enviar para o grafo ABA
                            resultado = self.graph_callback(transcricao, dados.get("paciente_id", 1))
                            
                            # Enviar transcrição de volta
                            await websocket.send(json.dumps({
                                "type": "transcript",
                                "text": transcricao,
                                "timestamp": dados.get("timestamp")
                            }))
                            
                            # Enviar análise se disponível
                            if resultado:
                                await websocket.send(json.dumps({
                                    "type": "analysis",
                                    "insight": {
                                        "type": "comportamento",
                                        "text": f"Análise ABA: {resultado}",
                                        "confidence": 0.85,
                                        "timestamp": dados.get("timestamp")
                                    }
                                }))
                        
            except Exception as e:
                print(f"Erro ao processar mensagem: {e}")
                await websocket.send(json.dumps({
                    "type": "error",
                    "message": f"Erro no processamento: {str(e)}"
                }))
    
    async def transcribe_audio_chunk(self, audio_data):
        """Transcreve chunk de áudio usando Whisper da OpenAI"""
        try:
            # Se audio_data tem base64, decodificar
            if isinstance(audio_data, dict) and 'base64' in audio_data:
                audio_bytes = base64.b64decode(audio_data['base64'])
            elif isinstance(audio_data, dict) and 'data' in audio_data:
                # Dados simulados do frontend
                return "Texto simulado para teste"
            else:
                print("Formato de áudio não reconhecido")
                return None
            
            # Salvar temporariamente para Whisper
            with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as temp_file:
                temp_file.write(audio_bytes)
                temp_file_path = temp_file.name
            
            # Transcrever com Whisper
            with open(temp_file_path, 'rb') as audio_file:
                transcript = self.openai_client.audio.transcriptions.create(
                    model="whisper-1",
                    file=audio_file,
                    language="pt"  # Português
                )
            
            # Limpar arquivo temporário
            os.unlink(temp_file_path)
            
            return transcript.text
            
        except Exception as e:
            print(f"Erro na transcrição Whisper: {e}")
            # Fallback para texto simulado em caso de erro
            return f"Transcrição simulada - erro: {str(e)}"
    
    def transcribe(self, audio_file):
        """Método legado - mantido para compatibilidade"""
        try:
            with open(audio_file, 'rb') as f:
                transcript = self.openai_client.audio.transcriptions.create(
                    model="whisper-1",
                    file=f,
                    language="pt"
                )
            return transcript.text
        except Exception as e:
            print(f"Erro na transcrição: {e}")
            return f"Erro na transcrição de {audio_file}"