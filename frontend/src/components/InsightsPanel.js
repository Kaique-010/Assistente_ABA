import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { 
  Card, 
  Title, 
  Paragraph, 
  Button,
  Chip,
  Surface,
  Text,
  ProgressBar,
  List,
  Divider
} from 'react-native-paper';

export default function InsightsPanel({ sessionData, onGenerateReport }) {
  const [expandedSections, setExpandedSections] = useState({});

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const renderBehaviorSummary = () => {
    if (!sessionData?.behaviors) return null;

    return (
      <Card style={styles.summaryCard}>
        <Card.Content>
          <Title style={styles.cardTitle}>Resumo Comportamental</Title>
          
          {sessionData.behaviors.map((behavior, index) => (
            <Surface key={index} style={styles.behaviorItem}>
              <View style={styles.behaviorHeader}>
                <Text style={styles.behaviorName}>{behavior.name}</Text>
                <Chip 
                  mode="outlined" 
                  textStyle={{ fontSize: 12 }}
                  style={styles.frequencyChip}
                >
                  {behavior.frequency}x
                </Chip>
              </View>
              
              <ProgressBar 
                progress={behavior.intensity / 10} 
                color="#4CAF50"
                style={styles.intensityBar}
              />
              
              <Text style={styles.intensityLabel}>
                Intensidade: {behavior.intensity}/10
              </Text>
              
              {behavior.triggers && behavior.triggers.length > 0 && (
                <View style={styles.triggersContainer}>
                  <Text style={styles.triggersLabel}>Gatilhos:</Text>
                  {behavior.triggers.map((trigger, idx) => (
                    <Chip 
                      key={idx} 
                      mode="outlined" 
                      textStyle={{ fontSize: 10 }}
                      style={styles.triggerChip}
                    >
                      {trigger}
                    </Chip>
                  ))}
                </View>
              )}
            </Surface>
          ))}
        </Card.Content>
      </Card>
    );
  };

  const renderEmotionalAnalysis = () => {
    if (!sessionData?.emotions) return null;

    return (
      <Card style={styles.summaryCard}>
        <Card.Content>
          <Title style={styles.cardTitle}>Análise Emocional</Title>
          
          <View style={styles.emotionsGrid}>
            {sessionData.emotions.map((emotion, index) => (
              <Surface key={index} style={styles.emotionCard}>
                <Text style={styles.emotionName}>{emotion.name}</Text>
                <Text style={styles.emotionValue}>
                  {Math.round(emotion.value * 100)}%
                </Text>
                <ProgressBar 
                  progress={emotion.value} 
                  color={emotion.color || '#2196F3'}
                  style={styles.emotionBar}
                />
              </Surface>
            ))}
          </View>
        </Card.Content>
      </Card>
    );
  };

  const renderContextualFactors = () => {
    if (!sessionData?.context) return null;

    return (
      <Card style={styles.summaryCard}>
        <Card.Content>
          <Title style={styles.cardTitle}>Fatores Contextuais</Title>
          
          <List.Section>
            <List.Accordion
              title="Ambiente"
              expanded={expandedSections.environment}
              onPress={() => toggleSection('environment')}
            >
              {sessionData.context.environment?.map((item, index) => (
                <List.Item
                  key={index}
                  title={item.factor}
                  description={item.impact}
                  left={props => <List.Icon {...props} icon="home" />}
                />
              ))}
            </List.Accordion>

            <List.Accordion
              title="Pessoas Presentes"
              expanded={expandedSections.people}
              onPress={() => toggleSection('people')}
            >
              {sessionData.context.people?.map((person, index) => (
                <List.Item
                  key={index}
                  title={person.name}
                  description={person.relationship}
                  left={props => <List.Icon {...props} icon="account" />}
                />
              ))}
            </List.Accordion>

            <List.Accordion
              title="Atividades"
              expanded={expandedSections.activities}
              onPress={() => toggleSection('activities')}
            >
              {sessionData.context.activities?.map((activity, index) => (
                <List.Item
                  key={index}
                  title={activity.name}
                  description={activity.duration}
                  left={props => <List.Icon {...props} icon="play" />}
                />
              ))}
            </List.Accordion>
          </List.Section>
        </Card.Content>
      </Card>
    );
  };

  const renderRecommendations = () => {
    if (!sessionData?.recommendations) return null;

    return (
      <Card style={styles.summaryCard}>
        <Card.Content>
          <Title style={styles.cardTitle}>Recomendações</Title>
          
          {sessionData.recommendations.map((rec, index) => (
            <Surface key={index} style={styles.recommendationItem}>
              <View style={styles.recommendationHeader}>
                <Chip 
                  mode="contained" 
                  textStyle={{ color: 'white' }}
                  style={[styles.priorityChip, { 
                    backgroundColor: rec.priority === 'high' ? '#F44336' : 
                                   rec.priority === 'medium' ? '#FF9800' : '#4CAF50' 
                  }]}
                >
                  {rec.priority?.toUpperCase()}
                </Chip>
              </View>
              
              <Text style={styles.recommendationTitle}>{rec.title}</Text>
              <Paragraph style={styles.recommendationText}>
                {rec.description}
              </Paragraph>
              
              {rec.steps && (
                <View style={styles.stepsContainer}>
                  <Text style={styles.stepsLabel}>Passos sugeridos:</Text>
                  {rec.steps.map((step, idx) => (
                    <Text key={idx} style={styles.stepText}>
                      {idx + 1}. {step}
                    </Text>
                  ))}
                </View>
              )}
            </Surface>
          ))}
        </Card.Content>
      </Card>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Title style={styles.mainTitle}>Insights da Sessão</Title>
        <Button 
          mode="contained" 
          onPress={onGenerateReport}
          icon="file-document"
          style={styles.reportButton}
        >
          Gerar Relatório
        </Button>
      </View>

      {renderBehaviorSummary()}
      {renderEmotionalAnalysis()}
      {renderContextualFactors()}
      {renderRecommendations()}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Sessão iniciada em: {sessionData?.startTime ? 
            new Date(sessionData.startTime).toLocaleString() : 
            'N/A'
          }
        </Text>
        <Text style={styles.footerText}>
          Duração: {sessionData?.duration || '0 min'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  mainTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  reportButton: {
    backgroundColor: '#4CAF50',
  },
  summaryCard: {
    marginBottom: 16,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  behaviorItem: {
    padding: 12,
    marginVertical: 6,
    borderRadius: 8,
    elevation: 2,
  },
  behaviorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  behaviorName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  frequencyChip: {
    backgroundColor: '#E3F2FD',
  },
  intensityBar: {
    height: 6,
    borderRadius: 3,
    marginVertical: 4,
  },
  intensityLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  triggersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  triggersLabel: {
    fontSize: 12,
    color: '#666',
    marginRight: 8,
  },
  triggerChip: {
    marginRight: 4,
    marginVertical: 2,
  },
  emotionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emotionCard: {
    width: '48%',
    padding: 12,
    marginVertical: 4,
    borderRadius: 8,
    elevation: 2,
  },
  emotionName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  emotionValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
    textAlign: 'center',
    marginVertical: 4,
  },
  emotionBar: {
    height: 4,
    borderRadius: 2,
  },
  recommendationItem: {
    padding: 12,
    marginVertical: 6,
    borderRadius: 8,
    elevation: 2,
  },
  recommendationHeader: {
    marginBottom: 8,
  },
  priorityChip: {
    alignSelf: 'flex-start',
  },
  recommendationTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  recommendationText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  stepsContainer: {
    marginTop: 8,
  },
  stepsLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  stepText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
    marginVertical: 2,
  },
  footer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  footerText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginVertical: 2,
  },
});