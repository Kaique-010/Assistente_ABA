[React Native Frontend]
├─ 🎙️ Botão "Gravar"
├─ Captura áudio em chunks
└─ TranscriptView → exibe texto parcial / pontos principais
|
v
[WebSocket RN ↔ Django WS Server]
├─ Envia chunks de áudio em tempo real
└─ Recebe texto parcial transcrito do backend
|
v
[AudioStreamTool]
├─ Recebe chunks
├─ Salva temporariamente
├─ Transcreve via Whisper ou API
└─ Envia texto parcial para o Grafo
|
v
[IntentTool]
├─ Analisa intenção do relato
├─ Decide qual nó do grafo executar:
│ - registrar_evento
│ - gerar_relatorio
│ - consultar_dados
└─ Passa decisão adiante
|
v
[ParsingTool]
├─ Extrai análise primária (ABC)
└─ Extrai análise secundária (contexto, ações, emoções)
|
v
[SaveDBTool / Persistência]
├─ Salva RelatoBruto (texto completo)
├─ Salva RegistroABA (evento primário)
└─ Salva RegistroSecundario (notas adicionais)
|
v
[EmbeddingTool / Aprendizado]
├─ Gera embeddings para RAG e consultas semânticas
└─ Atualiza memória do agente
|
v
[Relatório / Diagnóstico]
├─ Atualiza resumo incremental da sessão
└─ Pronto para consultas do agente: - "Quais comportamentos mais frequentes?" - "Situações de ansiedade do paciente João em setembro?"
|
v
[React Native Frontend]
├─ Exibe texto resumido
└─ Exibe pontos principais / insights do agente
