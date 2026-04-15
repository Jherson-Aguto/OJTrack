import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useTrackStore } from '@/store/useTrackStore';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { Clock, Calendar as CalendarIcon, CheckCircle, ArrowRightCircle } from 'lucide-react-native';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

export default function Dashboard() {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const router = useRouter();
  
  const { requiredHours, getTotalRenderedHours, getHoursLeft, startDate } = useTrackStore();
  
  const rendered = getTotalRenderedHours();
  const left = getHoursLeft();
  const progress = requiredHours > 0 ? (rendered / requiredHours) * 100 : 0;

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Hero Section */}
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>HOURS REMAINING</Text>
        <Text style={styles.heroValue}>{left.toFixed(1)}</Text>
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { width: `${Math.min(100, progress)}%`, backgroundColor: '#2f95dc' }]} />
        </View>
        <Text style={styles.progressText}>{progress.toFixed(1)}% Completed</Text>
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
  heroCard: {
    backgroundColor: '#111',
    borderRadius: 25,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  heroLabel: {
    color: '#888',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  heroValue: {
    color: '#fff',
    fontSize: 64,
    fontWeight: '900',
  },
  progressContainer: {
    height: 8,
    width: '100%',
    backgroundColor: '#222',
    borderRadius: 4,
    marginTop: 20,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    color: '#888',
    marginTop: 10,
    fontSize: 12,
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
    width: (width - 60) / 2,
    alignItems: 'center',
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
    backgroundColor: '#2f95dc',
    borderRadius: 15,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 10,
  },
});
