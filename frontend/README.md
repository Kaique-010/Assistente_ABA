# Assistente ABA - Frontend React Native

## Descrição

Frontend em React Native para o sistema de análise comportamental ABA (Applied Behavior Analysis). O aplicativo permite gravação de áudio em tempo real, transcrição automática e análise comportamental através de WebSocket com o backend Django.

## Funcionalidades

### 🎙️ Gravação de Áudio
- Botão de gravação intuitivo
- Captura de áudio em chunks de 2 segundos
- Indicador visual de status de gravação
- Permissões de áudio automáticas

### 📡 Comunicação WebSocket
- Conexão em tempo real com servidor Django
- Envio de chunks de áudio automatizado
- Reconexão automática em caso de falha
- Status de conexão visível

### 📝 Transcrição em Tempo Real
- Exibição de texto transcrito durante a gravação
- Atualização incremental da transcrição
- Interface limpa e legível

### 🧠 Análise ABA
- Insights comportamentais em tempo real
- Categorização por tipo (comportamento, emoção, contexto, ação)
- Indicadores de confiança
- Timestamps para cada análise

### 📊 Painel de Insights
- Resumo comportamental da sessão
- Análise emocional com gráficos
- Fatores contextuais organizados
- Recomendações priorizadas
- Geração de relatórios

## Estrutura do Projeto

```
frontend/
├── App.js                          # Componente principal
├── package.json                    # Dependências e scripts
├── app.json                        # Configuração do Expo
├── babel.config.js                 # Configuração do Babel
└── src/
    ├── components/
    │   ├── AudioRecorder.js        # Classe para gravação de áudio
    │   ├── TranscriptView.js       # Componente de transcrição
    │   └── InsightsPanel.js        # Painel de insights detalhados
    ├── screens/
    │   └── AudioRecorderScreen.js  # Tela principal de gravação
    └── services/
        └── WebSocketService.js     # Serviço de comunicação WebSocket
```

## Instalação

1. **Instalar dependências:**
   ```bash
   cd frontend
   npm install
   ```

2. **Instalar Expo CLI (se não tiver):**
   ```bash
   npm install -g expo-cli
   ```

3. **Iniciar o projeto:**
   ```bash
   npm start
   ```

## Configuração

### WebSocket
Por padrão, o app conecta em `ws://localhost:8765`. Para alterar:

```javascript
// src/services/WebSocketService.js
async connect(url = 'ws://SEU_SERVIDOR:8765') {
  // ...
}
```

### Permissões
O app solicita automaticamente permissões de áudio. Certifique-se de que estão configuradas no `app.json`:

```json
{
  "android": {
    "permissions": [
      "android.permission.RECORD_AUDIO",
      "android.permission.INTERNET"
    ]
  }
}
```

## Uso

1. **Iniciar Gravação:**
   - Pressione o botão "Gravar"
   - Aguarde a conexão WebSocket
   - Fale normalmente

2. **Visualizar Transcrição:**
   - O texto aparece em tempo real na seção "Transcrição"
   - Insights ABA aparecem na seção "Análise ABA"

3. **Parar Gravação:**
   - Pressione "Parar Gravação"
   - Os dados finais são processados

4. **Ver Insights Detalhados:**
   - Use o componente `InsightsPanel` para análises completas
   - Gere relatórios quando necessário

## Componentes Principais

### AudioRecorder
Gerencia a gravação de áudio e captura de chunks:
- Configurações de áudio otimizadas (16kHz, mono)
- Captura a cada 2 segundos
- Cleanup automático de recursos

### WebSocketService
Gerencia comunicação com o backend:
- Reconexão automática (até 5 tentativas)
- Tratamento de erros robusto
- Callbacks configuráveis

### TranscriptView
Interface para transcrição e insights:
- Scroll automático
- Categorização visual de insights
- Indicadores de confiança

## Integração com Backend

O frontend se comunica com o backend Django através de WebSocket:

```javascript
// Mensagem de chunk de áudio
{
  type: 'audio_chunk',
  timestamp: Date.now(),
  paciente_id: 1,
  audio_data: audioData
}

// Resposta do backend
{
  type: 'transcript',
  text: 'texto transcrito...'
}

{
  type: 'analysis',
  insight: {
    type: 'comportamento',
    text: 'Comportamento identificado...',
    confidence: 0.85,
    timestamp: Date.now()
  }
}
```

## Dependências Principais

- **expo**: Framework de desenvolvimento
- **react-native-paper**: Componentes Material Design
- **expo-av**: Gravação e reprodução de áudio
- **expo-file-system**: Manipulação de arquivos
- **react-native-websocket**: Comunicação WebSocket

## Desenvolvimento

### Executar em Dispositivo
```bash
npm run android  # Android
npm run ios      # iOS
```

### Executar no Web
```bash
npm run web
```

### Build de Produção
```bash
expo build:android
expo build:ios
```

## Troubleshooting

### Problemas de Áudio
- Verifique permissões no dispositivo
- Teste em dispositivo físico (simulador pode ter limitações)

### Problemas de WebSocket
- Verifique se o backend está rodando
- Confirme o endereço IP/porta
- Teste conectividade de rede

### Performance
- Use dispositivos com pelo menos 2GB RAM
- Feche outros apps durante gravação
- Monitore uso de memória

## Próximos Passos

- [ ] Implementar cache offline
- [ ] Adicionar autenticação de usuário
- [ ] Melhorar UI/UX com animações
- [ ] Implementar notificações push
- [ ] Adicionar testes automatizados