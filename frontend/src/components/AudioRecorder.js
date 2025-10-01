import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';

export default class AudioRecorder {
  constructor() {
    this.recording = null;
    this.isRecording = false;
    this.onAudioChunk = null;
    this.chunkInterval = null;
    this.recordingUri = null;
  }

  async startRecording() {
    try {
      // Configurar modo de áudio
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // Configurações de gravação
      const recordingOptions = {
        android: {
          extension: '.wav',
          outputFormat: Audio.AndroidOutputFormat.DEFAULT,
          audioEncoder: Audio.AndroidAudioEncoder.DEFAULT,
          sampleRate: 16000,
          numberOfChannels: 1,
          bitRate: 128000,
        },
        ios: {
          extension: '.wav',
          outputFormat: Audio.IOSOutputFormat.LINEARPCM,
          audioQuality: Audio.IOSAudioQuality.MAX,
          sampleRate: 16000,
          numberOfChannels: 1,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {
          mimeType: 'audio/webm;codecs=opus',
          bitsPerSecond: 128000,
        },
      };

      // Iniciar gravação
      const { recording } = await Audio.Recording.createAsync(recordingOptions);
      this.recording = recording;
      this.isRecording = true;

      // Iniciar captura de chunks a cada 2 segundos
      this.startChunkCapture();

    } catch (error) {
      console.error('Erro ao iniciar gravação:', error);
      throw error;
    }
  }

  async stopRecording() {
    try {
      if (!this.recording) return;

      // Parar captura de chunks
      this.stopChunkCapture();

      // Parar gravação
      await this.recording.stopAndUnloadAsync();
      this.recordingUri = this.recording.getURI();
      this.recording = null;
      this.isRecording = false;

      // Enviar último chunk se houver
      if (this.recordingUri && this.onAudioChunk) {
        const audioData = await this.getAudioData(this.recordingUri);
        this.onAudioChunk(audioData);
      }

    } catch (error) {
      console.error('Erro ao parar gravação:', error);
      throw error;
    }
  }

  startChunkCapture() {
    // Capturar chunks a cada 2 segundos
    this.chunkInterval = setInterval(async () => {
      if (this.isRecording && this.recording && this.onAudioChunk) {
        try {
          // Obter status da gravação
          const status = await this.recording.getStatusAsync();
          if (status.isRecording && status.durationMillis > 1000) {
            // Simular chunk de áudio (em produção, seria necessário uma biblioteca específica)
            const chunkData = await this.createAudioChunk();
            this.onAudioChunk(chunkData);
          }
        } catch (error) {
          console.error('Erro ao capturar chunk:', error);
        }
      }
    }, 2000);
  }

  stopChunkCapture() {
    if (this.chunkInterval) {
      clearInterval(this.chunkInterval);
      this.chunkInterval = null;
    }
  }

  async createAudioChunk() {
    // Em uma implementação real, seria necessário usar uma biblioteca
    // que permita capturar chunks em tempo real
    // Por enquanto, retornamos dados simulados
    return {
      timestamp: Date.now(),
      duration: 2000,
      sampleRate: 16000,
      channels: 1,
      // Em produção, aqui teria os dados de áudio reais
      data: new ArrayBuffer(32000), // 2 segundos de áudio a 16kHz
    };
  }

  async getAudioData(uri) {
    try {
      // Para web, usar fetch para obter os dados do blob
      if (typeof window !== 'undefined') {
        const response = await fetch(uri);
        const blob = await response.blob();
        
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64 = reader.result.split(',')[1]; // Remove o prefixo data:audio/...;base64,
            resolve({
              uri: uri,
              base64: base64,
              timestamp: Date.now(),
            });
          };
          reader.readAsDataURL(blob);
        });
      } else {
        // Para mobile, usar FileSystem
        const info = await FileSystem.getInfoAsync(uri);
        if (info.exists) {
          const audioData = await FileSystem.readAsStringAsync(uri, {
            encoding: FileSystem.EncodingType.Base64,
          });
          return {
            uri: uri,
            base64: audioData,
            timestamp: Date.now(),
          };
        }
      }
    } catch (error) {
      console.error('Erro ao ler dados de áudio:', error);
    }
    return null;
  }

  cleanup() {
    this.stopChunkCapture();
    if (this.recording) {
      this.recording.stopAndUnloadAsync();
    }
  }
}