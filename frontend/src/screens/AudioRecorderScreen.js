import React, { useState, useRef } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { 
  Button, 
  Card, 
  Title, 
  Paragraph, 
  ActivityIndicator,
  Surface,
  Text
} from 'react-native-paper';
import { Audio } from 'expo-av';
import AudioRecorder from '../components/AudioRecorder';
import TranscriptView from '../components/TranscriptView';
import WebSocketService from '../services/WebSocketService';

export default function AudioRecorderScreen() {
  const [isRecording, setIsRecording] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [insights, setInsights] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const wsService = useRef(new WebSocketService()).current;
  const audioRecorder = useRef(new AudioRecorder()).current;

  React.useEffect(() => {
    // Configurar WebSocket
    wsService.onConnect = () => setIsConnected(true);
    wsService.onDisconnect = () => setIsConnected(false);
    wsService.onMessage = handleWebSocketMessage;
    
    // Configurar Audio Recorder
    audioRecorder.onAudioChunk = handleAudioChunk;
    
    return () => {
      wsService.disconnect();
      audioRecorder.cleanup();
    };
  }, []);

  const handleWebSocketMessage = (data) => {
    if (data.type === 'transcript') {
      setTranscript(prev => prev + ' ' + data.text);
    } else if (data.type === 'analysis') {
      setInsights(prev => [...prev, data.insight]);
    } else if (data.type === 'processing_complete') {
      setIsProcessing(false);
    }
  };

  const handleAudioChunk = (audioData) => {
    if (isConnected && audioData) {
      wsService.sendAudioChunk(audioData);
    }
  };

  const startRecording = async () => {
    try {
      // Solicitar permissões
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Erro', 'Permissão de áudio necessária');
        return;
      }

      // Conectar WebSocket se não estiver conectado
      if (!isConnected) {
        await wsService.connect();
      }

      // Iniciar gravação
      await audioRecorder.startRecording();
      setIsRecording(true);
      setIsProcessing(true);
      setTranscript('');
      setInsights([]);
      
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível iniciar a gravação');
      console.error(error);
    }
  };

  const stopRecording = async () => {
    try {
      await audioRecorder.stopRecording();
      setIsRecording(false);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível parar a gravação');
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      <Surface style={styles.header}>
        <Title style={styles.title}>Assistente ABA</Title>
        <View style={styles.statusContainer}>
          <View style={[
            styles.statusIndicator, 
            { backgroundColor: isConnected ? '#4CAF50' : '#F44336' }
          ]} />
          <Text style={styles.statusText}>
            {isConnected ? 'Conectado' : 'Desconectado'}
          </Text>
        </View>
      </Surface>

      <Card style={styles.recordingCard}>
        <Card.Content>
          <View style={styles.recordingContainer}>
            <Button
              mode={isRecording ? "contained" : "outlined"}
              onPress={isRecording ? stopRecording : startRecording}
              disabled={!isConnected}
              icon={isRecording ? "stop" : "microphone"}
              buttonColor={isRecording ? "#F44336" : "#2196F3"}
              style={styles.recordButton}
              contentStyle={styles.recordButtonContent}
            >
              {isRecording ? 'Parar Gravação' : 'Gravar'}
            </Button>
            
            {isProcessing && (
              <View style={styles.processingContainer}>
                <ActivityIndicator animating={true} color="#2196F3" />
                <Text style={styles.processingText}>Processando áudio...</Text>
              </View>
            )}
          </View>
        </Card.Content>
      </Card>

      <TranscriptView 
        transcript={transcript}
        insights={insights}
        isRecording={isRecording}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 50,
  },
  header: {
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    elevation: 2,
  },
  title: {
    textAlign: 'center',
    color: '#2196F3',
    fontWeight: 'bold',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#666',
  },
  recordingCard: {
    marginBottom: 16,
    elevation: 4,
  },
  recordingContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  recordButton: {
    minWidth: 200,
    marginBottom: 16,
  },
  recordButtonContent: {
    paddingVertical: 8,
  },
  processingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  processingText: {
    marginLeft: 8,
    color: '#666',
  },
});