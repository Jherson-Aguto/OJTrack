import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, TextInput, Alert, Modal, Platform, Dimensions } from 'react-native';
import { useTrackStore, LogEntry } from '@/store/useTrackStore';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { Plus, Trash2, Clock, ChevronLeft, ChevronRight, Calendar as CalIcon, Check } from 'lucide-react-native';
import { format, startOfWeek, addDays, isSameDay, addWeeks, subWeeks, isWithinInterval } from 'date-fns';
import { BlurView } from 'expo-blur';

export default function HistoryScreen() {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  
  const { logs, addLog, addLogs, deleteLog } = useTrackStore();
  const [modalVisible, setModalVisible] = useState(false);
  
  // Batch Mode State
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [selectedBatchDays, setSelectedBatchDays] = useState<string[]>([]);
  const [batchHours, setBatchHours] = useState('8');
  const [batchNote, setBatchNote] = useState('');

  // Single Log State
  const [newHours, setNewHours] = useState('');
  const [newDate, setNewDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [newNote, setNewNote] = useState('');

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const daysInWeek = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));

  const toggleDaySelection = (dateStr: string) => {
    setSelectedBatchDays((prev: string[]) => 
      prev.includes(dateStr) 
        ? prev.filter((d: string) => d !== dateStr) 
        : [...prev, dateStr]
    );
  };

  const handleBatchLog = () => {
    if (selectedBatchDays.length === 0) {
      Alert.alert('Error', 'Please select at least one day');
      return;
    }
    const hours = parseFloat(batchHours);
    if (isNaN(hours) || hours <= 0) {
      Alert.alert('Error', 'Please enter valid hours');
      return;
    }

    // Check for existing logs
    const existingLogs = logs.filter(l => selectedBatchDays.includes(l.date));
    
    const saveLogs = () => {
      const newEntries = selectedBatchDays.map((date: string) => ({
        date,
        hours,
        note: batchNote || 'OJT Duty'
      }));
      addLogs(newEntries);
      setSelectedBatchDays([]);
      setBatchNote('');
      Alert.alert('Success', `Logs added for ${selectedBatchDays.length} days`);
    };

    if (existingLogs.length > 0) {
      Alert.alert(
        'Existing Logs Detected',
        `You already have logs for ${existingLogs.length} of the selected days. Do you want to overwrite them?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Overwrite', style: 'destructive', onPress: saveLogs }
        ]
      );
    } else {
      saveLogs();
    }
  };

  const handleAddLog = () => {
    const hours = parseFloat(newHours);
    if (isNaN(hours) || hours <= 0) {
      Alert.alert('Error', 'Please enter valid hours');
      return;
    }
    addLog({
      date: newDate,
      hours: hours,
      note: newNote || 'OJT Duty'
    });
    setModalVisible(false);
    setNewHours('');
    setNewNote('');
  };

  const ListHeader = () => (
    <View style={styles.headerContainer}>
      <View style={[styles.batchCard, { backgroundColor: '#161616' }]}>
        <View style={styles.weekNav}>
          <TouchableOpacity onPress={() => setCurrentWeek(subWeeks(currentWeek, 1))}>
            <ChevronLeft color="#2f95dc" size={24} />
          </TouchableOpacity>
          <View style={styles.weekInfo}>
            <CalIcon color="#888" size={16} />
            <Text style={[styles.weekText, { color: colors.text }]}>
              {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}
            </Text>
          </View>
          <TouchableOpacity onPress={() => setCurrentWeek(addWeeks(currentWeek, 1))}>
            <ChevronRight color="#2f95dc" size={24} />
          </TouchableOpacity>
        </View>

        <View style={styles.dayGrid}>
          {daysInWeek.map((day, idx) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const isSelected = selectedBatchDays.includes(dateStr);
            const isToday = isSameDay(day, new Date());
            return (
              <TouchableOpacity 
                key={idx} 
                onPress={() => toggleDaySelection(dateStr)}
                style={[
                  styles.dayBubble,
                  isSelected && styles.dayBubbleSelected,
                  isToday && styles.dayBubbleToday
                ]}
              >
                <Text style={[styles.dayName, { color: isSelected ? '#fff' : '#666' }]}>
                  {format(day, 'EEE').charAt(0)}
                </Text>
                <Text style={[styles.dayDate, { color: isSelected ? '#fff' : '#888' }]}>
                  {format(day, 'd')}
                </Text>
                {isToday && <View style={styles.todayDot} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {selectedBatchDays.length > 0 && (
          <View style={styles.batchForm}>
            <View style={styles.batchInputRow}>
              <View style={styles.batchInputGroup}>
                <Text style={styles.batchLabel}>Hours</Text>
                <TextInput
                  style={[styles.batchInput, { color: colors.text }]}
                  keyboardType="numeric"
                  value={batchHours}
                  onChangeText={setBatchHours}
                />
              </View>
              <View style={[styles.batchInputGroup, { flex: 3 }]}>
                <Text style={styles.batchLabel}>Task Note</Text>
                <TextInput
                  style={[styles.batchInput, { color: colors.text }]}
                  placeholder="What did you do?"
                  placeholderTextColor="#444"
                  value={batchNote}
                  onChangeText={setBatchNote}
                />
              </View>
            </View>
            <TouchableOpacity style={styles.batchButton} onPress={handleBatchLog}>
              <Check color="#fff" size={18} />
              <Text style={styles.batchButtonText}>Log {selectedBatchDays.length} Days</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent History</Text>
      </View>
    </View>
  );

  const renderItem = ({ item }: { item: LogEntry }) => (
    <View style={styles.logWrapper}>
      <BlurView intensity={20} tint="dark" style={styles.logItem}>
        <View style={styles.logMain}>
          <View style={styles.dateBadge}>
            <Text style={styles.dateText}>{format(new Date(item.date), 'EEE, MMM d, yyyy')}</Text>
          </View>
          <Text style={[styles.logNote, { color: colors.text }]}>{item.note}</Text>
        </View>
        <View style={styles.logStats}>
          <View style={styles.hourBadge}>
            <Clock color="#2f95dc" size={14} />
            <Text style={styles.hourText}>{item.hours}h</Text>
          </View>
          <TouchableOpacity onPress={() => deleteLog(item.id)} style={styles.deleteBtn}>
            <Trash2 color="#ff4444" size={18} />
          </TouchableOpacity>
        </View>
      </BlurView>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={[...logs].sort((a, b) => b.date.localeCompare(a.date))}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <CalIcon color="#333" size={48} />
            <Text style={{ color: '#555', marginTop: 10 }}>No logs yet. Try the batch tool!</Text>
          </View>
        }
      />

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Plus color="#fff" size={30} />
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: '#1a1a1a' }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add Daily Log</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Hours Spent</Text>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Number of hours"
                placeholderTextColor="#666"
                keyboardType="numeric"
                value={newHours}
                onChangeText={setNewHours}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#666"
                value={newDate}
                onChangeText={setNewDate}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Note / Task</Text>
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="What did you do today?"
                placeholderTextColor="#666"
                value={newNote}
                onChangeText={setNewNote}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.button, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.button, styles.saveButton]}
                onPress={handleAddLog}
              >
                <Text style={styles.buttonText}>Save Log</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 20,
    paddingBottom: 100,
  },
  headerContainer: {
    marginBottom: 20,
  },
  batchCard: {
    padding: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#222',
  },
  weekNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  weekInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  weekText: {
    fontSize: 14,
    fontWeight: '700',
  },
  dayGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  dayBubble: {
    width: (Dimensions.get('window').width - 100) / 7,
    aspectRatio: 0.7,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 15,
    backgroundColor: '#111',
    borderWidth: 1,
    borderColor: '#222',
  },
  dayBubbleSelected: {
    backgroundColor: '#2f95dc',
    borderColor: '#2f95dc',
  },
  dayBubbleToday: {
    borderColor: '#2f95dc',
    borderWidth: 2,
  },
  dayName: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  dayDate: {
    fontSize: 14,
    fontWeight: '800',
  },
  todayDot: {
    position: 'absolute',
    bottom: 5,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2f95dc',
  },
  batchForm: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#222',
  },
  batchInputRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  batchInputGroup: {
    flex: 1,
  },
  batchLabel: {
    color: '#666',
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 5,
    textTransform: 'uppercase',
  },
  batchInput: {
    backgroundColor: '#000',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#222',
    fontSize: 14,
  },
  batchButton: {
    backgroundColor: '#2f95dc',
    padding: 15,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  batchButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  sectionHeader: {
    marginTop: 25,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  logWrapper: {
    marginBottom: 12,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  logItem: {
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  logMain: {
    flex: 1,
  },
  dateBadge: {
    backgroundColor: 'rgba(47, 149, 220, 0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 6,
  },
  dateText: {
    color: '#2f95dc',
    fontSize: 10,
    fontWeight: 'bold',
  },
  logNote: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  logStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
  },
  hourBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#111',
  },
  hourText: {
    color: '#2f95dc',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  deleteBtn: {
    padding: 8,
  },
  fab: {
    position: 'absolute',
    right: 25,
    bottom: 25,
    backgroundColor: '#2f95dc',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#2f95dc',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  emptyContainer: {
    marginTop: 60,
    alignItems: 'center',
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 25,
    padding: 25,
    borderWidth: 1,
    borderColor: '#333',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 18,
  },
  label: {
    color: '#888',
    marginBottom: 8,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#111',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#222',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
    gap: 12,
  },
  button: {
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 12,
  },
  cancelButton: {
    backgroundColor: '#222',
  },
  saveButton: {
    backgroundColor: '#2f95dc',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
