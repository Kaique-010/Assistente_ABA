import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { 
  Card, 
  Title, 
  Paragraph, 
  Chip, 
  Divider,
  Text,
  Surface
} from 'react-native-paper';

export default function TranscriptView({ transcript, insights, isRecording }) {
  const renderInsight = (insight, index) => {
    const getInsightColor = (type) => {
      switch (type) {
        case 'comportamento': return '#4CAF50';
        case 'emocao': return '#FF9800';
        case 'contexto': return '#2196F3';
        case 'acao': return '#9C27B0';
        default: return '#757575';
      }
    };

    return (
      <Surface key={index} style={styles.insightCard}>
        <View style={styles.insightHeader}>
          <Chip 
            mode="outlined" 
            textStyle={{ color: getInsightColor(insight.type) }}
            style={[styles.insightChip, { borderColor: getInsightColor(insight.type) }]}
          >
            {insight.type?.toUpperCase() || 'ANÁLISE'}
          </Chip>
          <Text style={styles.insightTime}>
            {new Date(insight.timestamp).toLocaleTimeString()}
          </Text>
        </View>
        <Paragraph style={styles.insightText}>
          {insight.text || insight.description}
        </Paragraph>
        {insight.confidence && (
          <Text style={styles.confidenceText}>
            Confiança: {Math.round(insight.confidence * 100)}%
          </Text>
        )}
      </Surface>
    );
  };

  return (
    <View style={styles.container}>
      {/* Seção de Transcrição */}
      <Card style={styles.transcriptCard}>
        <Card.Content>
          <View style={styles.transcriptHeader}>
            <Title style={styles.sectionTitle}>Transcrição</Title>
            {isRecording && (
              <View style={styles.recordingIndicator}>
                <View style={styles.recordingDot} />
                <Text style={styles.recordingText}>Gravando...</Text>
              </View>
            )}
          </View>
          
          <ScrollView 
            style={styles.transcriptScroll}
            showsVerticalScrollIndicator={false}
          >
            {transcript ? (
              <Paragraph style={styles.transcriptText}>
                {transcript}
              </Paragraph>
            ) : (
              <Text style={styles.placeholderText}>
                {isRecording 
                  ? 'Aguardando transcrição...' 
                  : 'Pressione "Gravar" para iniciar'
                }
              </Text>
            )}
          </ScrollView>
        </Card.Content>
      </Card>

      {/* Seção de Insights */}
      <Card style={styles.insightsCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Análise ABA</Title>
          
          <ScrollView 
            style={styles.insightsScroll}
            showsVerticalScrollIndicator={false}
          >
            {insights && insights.length > 0 ? (
              insights.map((insight, index) => renderInsight(insight, index))
            ) : (
              <Text style={styles.placeholderText}>
                {isRecording 
                  ? 'Processando análise...' 
                  : 'Insights aparecerão aqui durante a gravação'
                }
              </Text>
            )}
          </ScrollView>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  transcriptCard: {
    flex: 1,
    marginBottom: 16,
    elevation: 4,
  },
  insightsCard: {
    flex: 1,
    elevation: 4,
  },
  transcriptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F44336',
    marginRight: 6,
  },
  recordingText: {
    fontSize: 12,
    color: '#F44336',
    fontWeight: 'bold',
  },
  transcriptScroll: {
    maxHeight: 200,
  },
  transcriptText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
  },
  placeholderText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 20,
  },
  insightsScroll: {
    maxHeight: 300,
  },
  insightCard: {
    padding: 12,
    marginVertical: 6,
    borderRadius: 8,
    elevation: 2,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightChip: {
    backgroundColor: 'transparent',
  },
  insightTime: {
    fontSize: 12,
    color: '#666',
  },
  insightText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333',
    marginBottom: 4,
  },
  confidenceText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
});