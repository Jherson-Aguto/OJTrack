import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Dimensions, Platform, Alert } from 'react-native';
import { useTrackStore } from '@/store/useTrackStore';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { Clock, Calendar as CalendarIcon, CheckCircle, ArrowRightCircle, Zap } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { format } from 'date-fns';

const { width } = Dimensions.get('window');

export default function Dashboard() {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const router = useRouter();
  
  const { requiredHours, getTotalRenderedHours, getHoursLeft, startDate, addLog } = useTrackStore();
  
  const rendered = getTotalRenderedHours();
  const left = getHoursLeft();
  const progress = requiredHours > 0 ? (rendered / requiredHours) * 100 : 0;

  const handleQuickLog = (hours: number) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    addLog({
      date: today,
      hours: hours,
      note: 'Daily OJT Activity'
    });
    Alert.alert('Quick Log Success', `Log for ${hours}h added for today!`);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Hero Section with Glassmorphism */}
      <View style={styles.heroOuter}>
        <LinearGradient
          colors={['#2f95dc', '#1a5f8d']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroBackground}
        />
        <BlurView intensity={Platform.OS === 'ios' ? 40 : 100} tint="dark" style={styles.heroCard}>
          <Text style={styles.heroLabel}>HOURS REMAINING</Text>
          <Text style={styles.heroValue}>{left.toFixed(1)}</Text>
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${Math.min(100, progress)}%`, backgroundColor: '#fff' }]} />
          </View>
          <Text style={styles.progressText}>{progress.toFixed(1)}% Completed</Text>
        </BlurView>
      </View>

      {/* Quick Action Section */}
      <View style={styles.sectionHeader}>
        <Zap color="#2f95dc" size={18} />
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Log Today</Text>
      </View>
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.quickButton} onPress={() => handleQuickLog(8)}>
          <Text style={styles.quickButtonEmoji}>💼</Text>
          <Text style={styles.quickButtonText}>Full Day (8h)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickButton} onPress={() => handleQuickLog(4)}>
          <Text style={styles.quickButtonEmoji}>⚡</Text>
          <Text style={styles.quickButtonText}>Half Day (4h)</Text>
        </TouchableOpacity>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statBox}>
          <CheckCircle color="#2f95dc" size={24} />
          <Text style={[styles.statValue, { color: colors.text }]}>{rendered.toFixed(1)}</Text>
          <Text style={styles.statLabel}>Rendered</Text>
        </View>
        <View style={styles.statBox}>
          <Clock color="#2f95dc" size={24} />
          <Text style={[styles.statValue, { color: colors.text }]}>{requiredHours}</Text>
          <Text style={styles.statLabel}>Target</Text>
        </View>
      </View>

      {/* Details Section */}
      <View style={[styles.infoCard, { backgroundColor: '#1a1a1a' }]}>
        <View style={styles.infoRow}>
          <CalendarIcon color="#888" size={20} />
          <Text style={[styles.infoText, { color: '#888' }]}>Start Date</Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>{startDate || 'Not set'}</Text>
        </View>
      </View>

      {/* Action Area */}
      <TouchableOpacity 
        style={styles.actionButton}
        onPress={() => router.push('/(tabs)/history')}
      >
        <Text style={styles.actionButtonText}>Log Today's Hours</Text>
        <ArrowRightCircle color="#fff" size={20} />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  heroOuter: {
    borderRadius: 30,
    overflow: 'hidden',
    marginBottom: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  heroBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  heroCard: {
    padding: 30,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  heroLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 5,
  },
  heroValue: {
    color: '#fff',
    fontSize: 72,
    fontWeight: '900',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  progressContainer: {
    height: 10,
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 5,
    marginTop: 20,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 5,
  },
  progressText: {
    color: 'rgba(255,255,255,0.6)',
    marginTop: 12,
    fontSize: 13,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 8,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  quickButton: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    padding: 20,
    width: (width - 55) / 2,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  quickButtonEmoji: {
    fontSize: 24,
    marginBottom: 10,
  },
  quickButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statBox: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    padding: 20,
    width: (width - 55) / 2,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#222',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },
  statLabel: {
    color: '#888',
    fontSize: 12,
    marginTop: 5,
  },
  infoCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    marginLeft: 10,
    flex: 1,
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  actionButton: {
    backgroundColor: '#111',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    borderWidth: 1,
    borderColor: '#2f95dc',
  },
  actionButtonText: {
    color: '#2f95dc',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 10,
  },
});
