import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import { useTrackStore, LogEntry } from '@/store/useTrackStore';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { Plus, Trash2, Clock } from 'lucide-react-native';

export default function HistoryScreen() {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  
  const { logs, addLog, deleteLog } = useTrackStore();
  const [modalVisible, setModalVisible] = useState(false);
  
  // New log state
  const [newHours, setNewHours] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newNote, setNewNote] = useState('');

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
    Alert.alert('Success', 'Log added successfully');
  };

  const renderItem = ({ item }: { item: LogEntry }) => (
    <View style={[styles.logItem, { backgroundColor: '#111' }]}>
      <View style={styles.logMain}>
        <View style={styles.dateBadge}>
          <Text style={styles.dateText}>{item.date}</Text>
        </View>
        <Text style={[styles.logNote, { color: colors.text }]}>{item.note}</Text>
      </View>
      <View style={styles.logStats}>
        <View style={styles.hourBadge}>
          <Clock color="#2f95dc" size={14} />
          <Text style={styles.hourText}>{item.hours}h</Text>
        </View>
        <TouchableOpacity onPress={() => deleteLog(item.id)}>
          <Trash2 color="#ff4444" size={20} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={[...logs].reverse()}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={{ color: '#888' }}>No logs yet. Start by adding one!</Text>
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
  logItem: {
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#333',
  },
  logMain: {
    flex: 1,
  },
  dateBadge: {
    backgroundColor: '#222',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 5,
    marginBottom: 5,
  },
  dateText: {
    color: '#888',
    fontSize: 10,
    fontWeight: 'bold',
  },
  logNote: {
    fontSize: 16,
    fontWeight: '500',
  },
  logStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hourBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    marginRight: 15,
  },
  hourText: {
    color: '#2f95dc',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  fab: {
    position: 'absolute',
    right: 30,
    bottom: 30,
    backgroundColor: '#2f95dc',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  emptyContainer: {
    marginTop: 100,
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 20,
    padding: 25,
    borderWidth: 1,
    borderColor: '#333',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    color: '#888',
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#111',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginLeft: 10,
  },
  cancelButton: {
    backgroundColor: '#333',
  },
  saveButton: {
    backgroundColor: '#2f95dc',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
