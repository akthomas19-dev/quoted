import { useEffect, useState } from 'react';
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import {
  requestPermissions,
  getSavedNotificationTime,
  scheduleDaily,
  cancelDailyNotification,
  sendTestNotification,
} from '../lib/notifications';

export default function SettingsScreen() {
  const [enabled, setEnabled] = useState(false);
  const [time, setTime] = useState<Date>(() => {
    const d = new Date();
    d.setHours(8, 0, 0, 0);
    return d;
  });
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    getSavedNotificationTime().then((saved) => {
      if (saved) {
        setEnabled(true);
        setTime(saved);
      }
    });
  }, []);

  const toggleEnabled = async (value: boolean) => {
    if (value) {
      const granted = await requestPermissions();
      if (!granted) {
        Alert.alert(
          'Permission required',
          'Please enable notifications for this app in your device settings.'
        );
        return;
      }
    }
    setEnabled(value);
    if (!value) {
      await cancelDailyNotification();
    }
  };

  const onTimeChange = (_: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowPicker(false);
    if (selected) setTime(selected);
  };

  const save = async () => {
    setSaving(true);
    const granted = await requestPermissions();
    if (!granted) {
      Alert.alert('Permission required', 'Notifications are not allowed.');
      setSaving(false);
      return;
    }
    await scheduleDaily(time.getHours(), time.getMinutes());
    setSaving(false);
    Alert.alert('Saved', `Daily quote scheduled for ${formatTime(time)}.`);
  };

  const test = async () => {
    setTesting(true);
    const granted = await requestPermissions();
    if (!granted) {
      Alert.alert('Permission required', 'Notifications are not allowed.');
      setTesting(false);
      return;
    }
    await sendTestNotification();
    setTesting(false);
    Alert.alert('Sent!', 'Lock your phone — notification arrives in 10 seconds.');
  };

  const formatTime = (d: Date) =>
    d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.testBtn, testing && styles.saveBtnDisabled]}
        onPress={test}
        disabled={testing}
      >
        <Text style={styles.saveBtnText}>{testing ? 'Sending...' : 'Send test notification'}</Text>
      </TouchableOpacity>

      <View style={styles.row}>
        <View style={styles.rowText}>
          <Text style={styles.rowTitle}>Daily notification</Text>
          <Text style={styles.rowSubtitle}>Receive a random quote each day</Text>
        </View>
        <Switch value={enabled} onValueChange={toggleEnabled} />
      </View>

      {enabled && (
        <>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Notification time</Text>
            {Platform.OS === 'ios' ? (
              <DateTimePicker
                value={time}
                mode="time"
                display="spinner"
                onChange={onTimeChange}
                style={styles.iosPicker}
              />
            ) : (
              <>
                <TouchableOpacity style={styles.timeBtn} onPress={() => setShowPicker(true)}>
                  <Text style={styles.timeBtnText}>{formatTime(time)}</Text>
                </TouchableOpacity>
                {showPicker && (
                  <DateTimePicker
                    value={time}
                    mode="time"
                    display="default"
                    onChange={onTimeChange}
                  />
                )}
              </>
            )}
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={save}
            disabled={saving}
          >
            <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 24 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  rowText: { flex: 1, marginRight: 16 },
  rowTitle: { fontSize: 16, fontWeight: '500', color: '#000' },
  rowSubtitle: { fontSize: 13, color: '#888', marginTop: 2 },
  section: { marginTop: 24 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  iosPicker: { height: 160 },
  timeBtn: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    backgroundColor: '#fafafa',
  },
  timeBtnText: { fontSize: 24, fontWeight: '300', color: '#000' },
  testBtn: {
    backgroundColor: '#333',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  saveBtn: {
    backgroundColor: '#000',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 32,
  },
  saveBtnDisabled: { backgroundColor: '#888' },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
