export default class WebSocketService {
  constructor() {
    this.ws = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectInterval = 3000;
    
    // Callbacks
    this.onConnect = null;
    this.onDisconnect = null;
    this.onMessage = null;
    this.onError = null;
  }

  async connect(url = 'ws://192.168.0.130:8765') {
    try {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        return; // Já conectado
      }

      this.ws = new WebSocket(url);
      
      this.ws.onopen = () => {
        console.log('WebSocket conectado');
        this.isConnected = true;
        this.reconnectAttempts = 0;
        
        if (this.onConnect) {
          this.onConnect();
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('Mensagem recebida:', data);
          
          if (this.onMessage) {
            this.onMessage(data);
          }
        } catch (error) {
          console.error('Erro ao processar mensagem:', error);
        }
      };

      this.ws.onclose = (event) => {
        console.log('WebSocket desconectado:', event.code, event.reason);
        this.isConnected = false;
        
        if (this.onDisconnect) {
          this.onDisconnect();
        }

        // Tentar reconectar se não foi fechamento intencional
        if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect();
        }
      };

      this.ws.onerror = (error) => {
        console.error('Erro no WebSocket:', error);
        
        if (this.onError) {
          this.onError(error);
        }
      };

    } catch (error) {
      console.error('Erro ao conectar WebSocket:', error);
      throw error;
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close(1000, 'Desconexão intencional');
      this.ws = null;
      this.isConnected = false;
    }
  }

  scheduleReconnect() {
    this.reconnectAttempts++;
    console.log(`Tentativa de reconexão ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
    
    setTimeout(() => {
      this.connect();
    }, this.reconnectInterval);
  }

  sendMessage(message) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
      return true;
    } else {
      console.warn('WebSocket não está conectado');
      return false;
    }
  }

  sendAudioChunk(audioData) {
    const message = {
      type: 'audio_chunk',
      timestamp: Date.now(),
      paciente_id: 1, // Em produção, seria dinâmico
      audio_data: audioData
    };
    
    return this.sendMessage(message);
  }

  sendStartRecording(pacienteId = 1) {
    const message = {
      type: 'start_recording',
      paciente_id: pacienteId,
      timestamp: Date.now()
    };
    
    return this.sendMessage(message);
  }

  sendStopRecording() {
    const message = {
      type: 'stop_recording',
      timestamp: Date.now()
    };
    
    return this.sendMessage(message);
  }

  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      readyState: this.ws ? this.ws.readyState : WebSocket.CLOSED,
      reconnectAttempts: this.reconnectAttempts
    };
  }
}