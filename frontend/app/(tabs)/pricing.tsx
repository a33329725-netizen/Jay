import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { dataAPI } from '../../../utils/api';

const { width } = Dimensions.get('window');

export default function PricingScreen() {
  const [pricingTiers, setPricingTiers] = useState<any[]>([]);
  const [comparison, setComparison] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showComparison, setShowComparison] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [pricingData, comparisonData] = await Promise.all([
        dataAPI.getPricing(),
        dataAPI.getComparison()
      ]);
      setPricingTiers(pricingData);
      setComparison(comparisonData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#667eea" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.headerTitle}>Pricing Plans</Text>
          <Text style={styles.headerSubtitle}>Choose the perfect plan for you</Text>
        </LinearGradient>

        {/* Pricing Cards */}
        <View style={styles.section}>
          {pricingTiers.map((tier) => (
            <View
              key={tier.id}
              style={[
                styles.pricingCard,
                tier.highlighted && styles.pricingCardHighlighted
              ]}
            >
              {tier.highlighted && (
                <View style={styles.badge}>
                  <LinearGradient
                    colors={['#f093fb', '#f5576c']}
                    style={styles.badgeGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Text style={styles.badgeText}>MOST POPULAR</Text>
                  </LinearGradient>
                </View>
              )}
              
              <Text style={styles.tierName}>{tier.name}</Text>
              <View style={styles.priceContainer}>
                <Text style={styles.price}>{tier.price}</Text>
                <Text style={styles.period}>/{tier.period}</Text>
              </View>
              
              <View style={styles.featuresContainer}>
                {tier.features.map((feature: string, index: number) => (
                  <View key={index} style={styles.featureRow}>
                    <Ionicons name="checkmark-circle" size={20} color="#667eea" />
                    <Text style={styles.featureText}>{feature}</Text>
                  </View>
                ))}
              </View>
              
              <TouchableOpacity style={styles.selectButton}>
                <LinearGradient
                  colors={tier.highlighted ? ['#667eea', '#764ba2'] : ['#f8f9fa', '#f8f9fa']}
                  style={styles.selectButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={[
                    styles.selectButtonText,
                    !tier.highlighted && styles.selectButtonTextDark
                  ]}>
                    {tier.id === 'free' ? 'Get Started' : 'Choose Plan'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Comparison Toggle */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.comparisonToggle}
            onPress={() => setShowComparison(!showComparison)}
          >
            <Text style={styles.comparisonToggleText}>
              {showComparison ? 'Hide' : 'Show'} Competitor Comparison
            </Text>
            <Ionicons
              name={showComparison ? 'chevron-up' : 'chevron-down'}
              size={20}
              color="#667eea"
            />
          </TouchableOpacity>
        </View>

        {/* Comparison Table */}
        {showComparison && (
          <View style={styles.section}>
            <View style={styles.comparisonCard}>
              <Text style={styles.comparisonTitle}>Feature Comparison</Text>
              <Text style={styles.comparisonSubtitle}>See how we stack up against competitors</Text>
              
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.comparisonTable}>
                  <View style={styles.comparisonHeader}>
                    <View style={styles.comparisonHeaderCell}>
                      <Text style={styles.comparisonHeaderText}>Feature</Text>
                    </View>
                    <View style={styles.comparisonHeaderCell}>
                      <Text style={[styles.comparisonHeaderText, styles.comparisonUs]}>Us</Text>
                    </View>
                    <View style={styles.comparisonHeaderCell}>
                      <Text style={styles.comparisonHeaderText}>Competitor A</Text>
                    </View>
                    <View style={styles.comparisonHeaderCell}>
                      <Text style={styles.comparisonHeaderText}>Competitor B</Text>
                    </View>
                  </View>
                  
                  {comparison.map((item, index) => (
                    <View key={index} style={styles.comparisonRow}>
                      <View style={styles.comparisonCell}>
                        <Text style={styles.comparisonFeature}>{item.feature}</Text>
                      </View>
                      <View style={styles.comparisonCell}>
                        <Ionicons
                          name={item.us ? 'checkmark-circle' : 'close-circle'}
                          size={24}
                          color={item.us ? '#4ade80' : '#ef4444'}
                        />
                      </View>
                      <View style={styles.comparisonCell}>
                        <Ionicons
                          name={item.competitor1 ? 'checkmark-circle' : 'close-circle'}
                          size={24}
                          color={item.competitor1 ? '#4ade80' : '#ef4444'}
                        />
                      </View>
                      <View style={styles.comparisonCell}>
                        <Ionicons
                          name={item.competitor2 ? 'checkmark-circle' : 'close-circle'}
                          size={24}
                          color={item.competitor2 ? '#4ade80' : '#ef4444'}
                        />
                      </View>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>
          </View>
        )}

        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={styles.faqTitle}>Frequently Asked Questions</Text>
          
          <View style={styles.faqCard}>
            <Text style={styles.faqQuestion}>Can I switch plans anytime?</Text>
            <Text style={styles.faqAnswer}>
              Yes! You can upgrade or downgrade your plan at any time.
            </Text>
          </View>
          
          <View style={styles.faqCard}>
            <Text style={styles.faqQuestion}>Is there a free trial?</Text>
            <Text style={styles.faqAnswer}>
              Our Free plan lets you try the service with no credit card required.
            </Text>
          </View>
          
          <View style={styles.faqCard}>
            <Text style={styles.faqQuestion}>What payment methods do you accept?</Text>
            <Text style={styles.faqAnswer}>
              We accept all major credit cards, PayPal, and bank transfers.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa'
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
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
  pricingCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4
  },
  pricingCardHighlighted: {
    borderColor: '#667eea',
    transform: [{ scale: 1.02 }]
  },
  badge: {
    position: 'absolute',
    top: -12,
    left: 24,
    right: 24,
    borderRadius: 8,
    overflow: 'hidden'
  },
  badgeGradient: {
    paddingVertical: 6,
    alignItems: 'center'
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1
  },
  tierName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
    marginTop: 8
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 24
  },
  price: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#667eea'
  },
  period: {
    fontSize: 18,
    color: '#666',
    marginLeft: 4
  },
  featuresContainer: {
    marginBottom: 24
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12
  },
  featureText: {
    fontSize: 15,
    color: '#333',
    flex: 1
  },
  selectButton: {
    borderRadius: 12,
    overflow: 'hidden'
  },
  selectButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center'
  },
  selectButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff'
  },
  selectButtonTextDark: {
    color: '#667eea'
  },
  comparisonToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    gap: 8
  },
  comparisonToggleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#667eea'
  },
  comparisonCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4
  },
  comparisonTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8
  },
  comparisonSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20
  },
  comparisonTable: {
    minWidth: width - 40
  },
  comparisonHeader: {
    flexDirection: 'row',
    borderBottomWidth: 2,
    borderBottomColor: '#e5e5e5',
    paddingBottom: 12,
    marginBottom: 12
  },
  comparisonHeaderCell: {
    flex: 1,
    alignItems: 'center',
    minWidth: 100
  },
  comparisonHeaderText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1a1a1a'
  },
  comparisonUs: {
    color: '#667eea'
  },
  comparisonRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  comparisonCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100
  },
  comparisonFeature: {
    fontSize: 13,
    color: '#333',
    textAlign: 'left',
    paddingLeft: 8
  },
  faqTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 16
  },
  faqCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8
  },
  faqAnswer: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20
  }
});