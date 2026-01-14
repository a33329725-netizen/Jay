import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { writeAPI } from '../../../utils/api';

const WRITING_MODES = [
  { id: 'blog', label: 'Blog Post', icon: 'newspaper-outline', color: '#667eea' },
  { id: 'email', label: 'Email', icon: 'mail-outline', color: '#764ba2' },
  { id: 'social', label: 'Social Media', icon: 'share-social-outline', color: '#f093fb' },
  { id: 'grammar', label: 'Grammar Fix', icon: 'checkmark-done-outline', color: '#4facfe' }
];

export default function DemoScreen() {
  const [selectedMode, setSelectedMode] = useState('blog');
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!inputText.trim()) {
      Alert.alert('Input Required', 'Please enter some text to transform');
      return;
    }

    setLoading(true);
    setOutputText('');

    try {
      const response = await writeAPI.generateContent(inputText, selectedMode);
      setOutputText(response.result);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to generate content');
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setInputText('');
    setOutputText('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <LinearGradient
            colors={['#667eea', '#764ba2']}
            style={styles.header}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.headerTitle}>Try It Live</Text>
            <Text style={styles.headerSubtitle}>Experience the power of AI writing</Text>
          </LinearGradient>

          {/* Mode Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Writing Mode</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.modesContainer}>
                {WRITING_MODES.map((mode) => (
                  <TouchableOpacity
                    key={mode.id}
                    style={[
                      styles.modeCard,
                      selectedMode === mode.id && styles.modeCardActive
                    ]}
                    onPress={() => setSelectedMode(mode.id)}
                  >
                    <View style={[styles.modeIcon, { backgroundColor: mode.color + '20' }]}>
                      <Ionicons name={mode.icon as any} size={24} color={mode.color} />
                    </View>
                    <Text style={[
                      styles.modeLabel,
                      selectedMode === mode.id && styles.modeLabelActive
                    ]}>
                      {mode.label}
                    </Text>
                    {selectedMode === mode.id && (
                      <View style={[styles.modeCheck, { backgroundColor: mode.color }]}>
                        <Ionicons name="checkmark" size={16} color="#fff" />
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Input Section */}
          <View style={styles.section}>
            <View style={styles.inputHeader}>
              <Text style={styles.sectionTitle}>Your Text</Text>
              <TouchableOpacity onPress={clearAll}>
                <Text style={styles.clearButton}>Clear All</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                placeholder="Enter your text here...\n\nExample: Write about the benefits of AI in content creation"
                placeholderTextColor="#999"
                multiline
                value={inputText}
                onChangeText={setInputText}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Generate Button */}
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.generateButton}
              onPress={handleGenerate}
              disabled={loading}
            >
              <LinearGradient
                colors={['#667eea', '#764ba2']}
                style={styles.generateButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="sparkles" size={20} color="#fff" />
                    <Text style={styles.generateButtonText}>Generate with AI</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Output Section */}
          {(outputText || loading) && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>AI Generated Result</Text>
              <View style={styles.outputContainer}>
                {loading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#667eea" />
                    <Text style={styles.loadingText}>Generating your content...</Text>
                  </View>
                ) : (
                  <ScrollView style={styles.outputScroll}>
                    <Text style={styles.outputText}>{outputText}</Text>
                  </ScrollView>
                )}
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa'
  },
  header: {
    padding: 32,
    paddingTop: 48,
    paddingBottom: 32,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)'
  },
  section: {
    padding: 20
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 12
  },
  modesContainer: {
    flexDirection: 'row',
    gap: 12
  },
  modeCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    width: 120,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  modeCardActive: {
    borderColor: '#667eea',
    backgroundColor: '#f0f4ff'
  },
  modeIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8
  },
  modeLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center'
  },
  modeLabelActive: {
    color: '#667eea'
  },
  modeCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  inputHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  clearButton: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '600'
  },
  inputContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    minHeight: 150,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  textInput: {
    fontSize: 16,
    color: '#1a1a1a',
    minHeight: 120
  },
  generateButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5
  },
  generateButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8
  },
  generateButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff'
  },
  outputContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    minHeight: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#667eea',
    fontWeight: '600'
  },
  outputScroll: {
    maxHeight: 400
  },
  outputText: {
    fontSize: 16,
    color: '#1a1a1a',
    lineHeight: 24
  }
});