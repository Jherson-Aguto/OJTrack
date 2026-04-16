import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useTrackStore } from '@/store/useTrackStore';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { Calendar, Save, Trash2 } from 'lucide-react-native';

export default function SettingsScreen() {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  
  const { requiredHours, setRequiredHours, startDate, setStartDate, logs } = useTrackStore();
  
  const [hoursInput, setHoursInput] = useState(requiredHours.toString());
  const [dateInput, setDateInput] = useState(startDate || new Date().toISOString().split('T')[0]);

  const handleSave = () => {
    const hours = parseInt(hoursInput);
    if (isNaN(hours) || hours <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid number of hours.');
      return;
    }
    setRequiredHours(hours);
    setStartDate(dateInput);
    Alert.alert('Success', 'Settings updated successfully!');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Goal Configuration</Text>
        
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Total Required Hours</Text>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: '#333', backgroundColor: '#111' }]}
            value={hoursInput}
            onChangeText={setHoursInput}
            keyboardType="numeric"
            placeholder="e.g. 600"
            placeholderTextColor="#666"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Starting Date (YYYY-MM-DD)</Text>
          <View style={styles.dateRow}>
            <TextInput
              style={[styles.input, { flex: 1, color: colors.text, borderColor: '#333', backgroundColor: '#111' }]}
              value={dateInput}
              onChangeText={setDateInput}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#666"
            />
            <Calendar color={colors.text} size={24} style={{ marginLeft: 10 }} />
          </View>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Save color="#fff" size={20} />
          <Text style={styles.saveButtonText}>Save Settings</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.section, { backgroundColor: '#111' }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Data Management</Text>
        <Text style={[styles.description, { color: '#666' }]}>
          Current Logs: {logs.length} entries
        </Text>
        <TouchableOpacity 
          style={styles.dangerButton}
          onPress={() => Alert.alert('Information', 'To delete all logs, please uninstall the app or clear storage in settings.')}
        >
          <Trash2 color="#ff4444" size={20} />
          <Text style={styles.dangerButtonText}>Clear All Data</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 25,
    padding: 25,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#222',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    color: '#888',
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#000',
    borderWidth: 1,
    padding: 15,
    borderRadius: 12,
    fontSize: 16,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  saveButton: {
    backgroundColor: '#2f95dc',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 15,
    marginTop: 10,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  description: {
    fontSize: 14,
    marginBottom: 20,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 68, 68, 0.3)',
    backgroundColor: 'rgba(255, 68, 68, 0.05)',
  },
  dangerButtonText: {
    color: '#ff4444',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
