import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { dataAPI } from '../../../utils/api';

const { width } = Dimensions.get('window');

export default function MoreScreen() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTestimonials();
  }, []);

  const loadTestimonials = async () => {
    try {
      const data = await dataAPI.getTestimonials();
      setTestimonials(data);
    } catch (error) {
      console.error('Error loading testimonials:', error);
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
          <Text style={styles.headerTitle}>Testimonials</Text>
          <Text style={styles.headerSubtitle}>See what our users are saying</Text>
        </LinearGradient>

        {/* Testimonials */}
        <View style={styles.section}>
          {testimonials.map((testimonial) => (
            <View key={testimonial.id} style={styles.testimonialCard}>
              <View style={styles.testimonialHeader}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{testimonial.avatar_text}</Text>
                </View>
                <View style={styles.testimonialInfo}>
                  <Text style={styles.testimonialName}>{testimonial.name}</Text>
                  <Text style={styles.testimonialRole}>{testimonial.role}</Text>
                </View>
              </View>
              
              <View style={styles.ratingContainer}>
                {[...Array(testimonial.rating)].map((_, index) => (
                  <Ionicons key={index} name="star" size={16} color="#fbbf24" />
                ))}
              </View>
              
              <Text style={styles.testimonialContent}>{testimonial.content}</Text>
            </View>
          ))}
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About AI Writer Pro</Text>
          
          <View style={styles.aboutCard}>
            <View style={styles.aboutIcon}>
              <Ionicons name="rocket" size={32} color="#667eea" />
            </View>
            <Text style={styles.aboutTitle}>Our Mission</Text>
            <Text style={styles.aboutText}>
              We're on a mission to empower writers worldwide with AI technology. Our goal is to make professional writing accessible to everyone.
            </Text>
          </View>
          
          <View style={styles.aboutCard}>
            <View style={styles.aboutIcon}>
              <Ionicons name="shield-checkmark" size={32} color="#667eea" />
            </View>
            <Text style={styles.aboutTitle}>Privacy & Security</Text>
            <Text style={styles.aboutText}>
              Your content is safe with us. We use enterprise-grade encryption and never share your data with third parties.
            </Text>
          </View>
          
          <View style={styles.aboutCard}>
            <View style={styles.aboutIcon}>
              <Ionicons name="people" size={32} color="#667eea" />
            </View>
            <Text style={styles.aboutTitle}>Join Our Community</Text>
            <Text style={styles.aboutText}>
              Connect with 50,000+ writers, share tips, and get inspiration from our vibrant community.
            </Text>
          </View>
        </View>

        {/* Contact Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Get in Touch</Text>
          
          <View style={styles.contactCard}>
            <View style={styles.contactRow}>
              <Ionicons name="mail" size={24} color="#667eea" />
              <Text style={styles.contactText}>support@aiwriterpro.com</Text>
            </View>
            <View style={styles.contactRow}>
              <Ionicons name="call" size={24} color="#667eea" />
              <Text style={styles.contactText}>+1 (555) 123-4567</Text>
            </View>
            <View style={styles.contactRow}>
              <Ionicons name="location" size={24} color="#667eea" />
              <Text style={styles.contactText}>San Francisco, CA</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>AI Writer Pro v1.0</Text>
          <Text style={styles.footerText}>© 2025 All rights reserved</Text>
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
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 16
  },
  testimonialCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3
  },
  testimonialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  avatarText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff'
  },
  testimonialInfo: {
    flex: 1
  },
  testimonialName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4
  },
  testimonialRole: {
    fontSize: 13,
    color: '#666'
  },
  ratingContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 4
  },
  testimonialContent: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
    fontStyle: 'italic'
  },
  aboutCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3
  },
  aboutIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#f0f4ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16
  },
  aboutTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
    textAlign: 'center'
  },
  aboutText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    textAlign: 'center'
  },
  contactCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 16
  },
  contactText: {
    fontSize: 16,
    color: '#333'
  },
  footer: {
    padding: 32,
    alignItems: 'center'
  },
  footerText: {
    fontSize: 13,
    color: '#999',
    marginBottom: 4
  }
});