import React, { useState, useRef } from 'react'
import { View, StyleSheet, Alert, TouchableOpacity } from 'react-native'
import {
  Button,
  Card,
  Title,
  Paragraph,
  ActivityIndicator,
  Surface,
  Text,
} from 'react-native-paper'
import { Audio } from 'expo-av'
import AudioRecorder from '../components/AudioRecorder'
import TranscriptView from '../components/TranscriptView'
import WebSocketService from '../services/WebSocketService'

export default function AudioRecorderScreen() {
  const [isRecording, setIsRecording] = useState(false)
  const [isConnected, setIsConnected] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [insights, setInsights] = useState([])
  const [isProcessing, setIsProcessing] = useState(false)

  const wsService = useRef(new WebSocketService()).current
  const audioRecorder = useRef(new AudioRecorder()).current

  React.useEffect(() => {
    console.log('Inicializando componente AudioRecorderScreen')
    
    // Configurar WebSocket
    wsService.onConnect = () => {
      console.log('WebSocket conectado - callback')
      setIsConnected(true)
    }
    wsService.onDisconnect = () => {
      console.log('WebSocket desconectado - callback')
      setIsConnected(false)
    }
    wsService.onMessage = handleWebSocketMessage

    // Configurar Audio Recorder
    audioRecorder.onAudioChunk = handleAudioChunk

    // Tentar conectar automaticamente
    wsService.connect().catch(error => {
      console.error('Erro ao conectar WebSocket automaticamente:', error)
    })

    return () => {
      console.log('Limpando componente AudioRecorderScreen')
      wsService.disconnect()
      audioRecorder.cleanup()
    }
  }, [])

  const handleWebSocketMessage = (data) => {
    if (data.type === 'transcript') {
      setTranscript((prev) => prev + ' ' + data.text)
    } else if (data.type === 'analysis') {
      setInsights((prev) => [...prev, data.insight])
    } else if (data.type === 'processing_complete') {
      setIsProcessing(false)
    }
  }

  const handleAudioChunk = (audioData) => {
    if (isConnected && audioData) {
      wsService.sendAudioChunk(audioData)
    }
  }

  const startRecording = async () => {
    try {
      console.log('=== INICIANDO GRAVAÇÃO ===')
      console.log('Estado atual - isConnected:', isConnected, 'isRecording:', isRecording)
      
      // Solicitar permissões
      console.log('Solicitando permissões de áudio...')
      const { status } = await Audio.requestPermissionsAsync()
      console.log('Status da permissão:', status)
      
      if (status !== 'granted') {
        Alert.alert('Erro', 'Permissão de áudio necessária')
        return
      }

      // Conectar WebSocket se não estiver conectado
      if (!isConnected) {
        console.log('WebSocket não conectado, tentando conectar...')
        try {
          await wsService.connect()
          console.log('WebSocket conectado com sucesso')
        } catch (wsError) {
          console.error('Erro ao conectar WebSocket:', wsError)
          // Continuar mesmo sem WebSocket para testar o áudio
        }
      } else {
        console.log('WebSocket já conectado')
      }

      // Iniciar gravação
      console.log('Chamando audioRecorder.startRecording()...')
      await audioRecorder.startRecording()
      
      console.log('Atualizando estados...')
      setIsRecording(true)
      setIsProcessing(true)
      setTranscript('')
      setInsights([])
      
      console.log('=== GRAVAÇÃO INICIADA COM SUCESSO ===')
    } catch (error) {
      console.error('=== ERRO AO INICIAR GRAVAÇÃO ===')
      console.error('Tipo do erro:', error.constructor.name)
      console.error('Mensagem:', error.message)
      console.error('Stack:', error.stack)
      Alert.alert('Erro', `Não foi possível iniciar a gravação: ${error.message}`)
    }
  }

  const stopRecording = async () => {
    try {
      console.log('Parando gravação...')
      await audioRecorder.stopRecording()
      setIsRecording(false)
      console.log('Gravação parada com sucesso')
    } catch (error) {
      console.error('Erro ao parar gravação:', error)
      Alert.alert('Erro', `Não foi possível parar a gravação: ${error.message}`)
    }
  }

  return (
    <View style={styles.container}>
      <Surface style={styles.header}>
        <Title style={styles.title}>Assistente ABA</Title>
        <View style={styles.statusContainer}>
          <View
            style={[
              styles.statusIndicator,
              { backgroundColor: isConnected ? '#4CAF50' : '#F44336' },
            ]}
          />
          <Text style={styles.statusText}>
            {isConnected ? 'Conectado' : 'Desconectado'}
          </Text>
        </View>
      </Surface>

      <Card style={styles.recordingCard}>
        <Card.Content>
          <View style={styles.recordingContainer}>
            <TouchableOpacity
              style={styles.recordButton}
              onPress={isRecording ? stopRecording : startRecording}
              disabled={!isConnected}>
              <Text style={styles.recordButtonText}>
                {isRecording ? 'Parar Gravação' : 'Gravar'}
              </Text>
            </TouchableOpacity>

            {isProcessing && (
              <View style={styles.processingContainer}>
                <ActivityIndicator animating={true} color="#a0e3e7" />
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
  )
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
    color: '#a0e3e7',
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
    paddingVertical: 12,
    marginBottom: 25,
    borderRadius: 30,
    backgroundColor: '#a0e3e7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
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
})
