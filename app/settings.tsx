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
  getSavedMode,
  scheduleDaily,
  scheduleRandom,
  cancelAllNotifications,
  sendTestNotification,
  type NotificationMode,
} from '../lib/notifications';

export default function SettingsScreen() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<NotificationMode>('fixed');
  const [time, setTime] = useState<Date>(() => {
    const d = new Date();
    d.setHours(8, 0, 0, 0);
    return d;
  });
  const [showPicker, setShowPicker] = useState(false);
  const [editingTime, setEditingTime] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    Promise.all([getSavedNotificationTime(), getSavedMode()]).then(([savedTime, savedMode]) => {
      if (savedMode) {
        setEnabled(true);
        setMode(savedMode);
        if (savedTime) setTime(savedTime);
      }
    });
  }, []);

  const toggleEnabled = async (value: boolean) => {
    if (value) {
      const granted = await requestPermissions();
      if (!granted) {
        Alert.alert('Permission required', 'Please enable notifications in your device settings.');
        return;
      }
    } else {
      await cancelAllNotifications();
    }
    setEnabled(value);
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

    if (mode === 'random') {
      await scheduleRandom();
      Alert.alert('Saved', "You'll receive a quote at a random time each day.");
    } else {
      await scheduleDaily(time.getHours(), time.getMinutes());
      setEditingTime(false);
      Alert.alert('Saved', `Daily quote scheduled for ${formatTime(time)}.`);
    }
    setSaving(false);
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
    Alert.alert('Sent!', 'Lock your phone — notification arrives in 3 seconds.');
  };

  const formatTime = (d: Date) =>
    d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.testBtn, testing && styles.btnDisabled]}
        onPress={test}
        disabled={testing}
      >
        <Text style={styles.testBtnText}>{testing ? 'Sending...' : 'Send test notification'}</Text>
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
          <Text style={styles.sectionLabel}>Schedule</Text>

          <TouchableOpacity
            style={[styles.modeOption, mode === 'random' && styles.modeOptionSelected]}
            onPress={async () => {
              setMode('random');
              setEditingTime(false);
              const granted = await requestPermissions();
              if (granted) await scheduleRandom();
            }}
          >
            <View style={styles.modeRadio}>
              {mode === 'random' && <View style={styles.modeRadioDot} />}
            </View>
            <View style={styles.modeText}>
              <Text style={styles.modeTitle}>Random time</Text>
              <Text style={styles.modeSubtitle}>Delivered at a random time throughout the day</Text>
            </View>
          </TouchableOpacity>

          <View style={[styles.modeOption, mode === 'fixed' && styles.modeOptionSelected, styles.modeOptionColumn]}>
            <TouchableOpacity
              style={styles.modeRow}
              onPress={() => setMode('fixed')}
            >
              <View style={styles.modeRadio}>
                {mode === 'fixed' && <View style={styles.modeRadioDot} />}
              </View>
              <View style={styles.modeText}>
                <Text style={styles.modeTitle}>Fixed time</Text>
                <Text style={styles.modeSubtitle}>Delivered every day at a time you choose</Text>
              </View>
            </TouchableOpacity>

            {mode === 'fixed' && (
              <View style={styles.pickerSection}>
                <TouchableOpacity
                  style={styles.timeDisplay}
                  onPress={() => setEditingTime((v) => !v)}
                >
                  <Text style={styles.timeDisplayValue}>{formatTime(time)}</Text>
                  <Text style={styles.timeDisplayEdit}>Edit</Text>
                </TouchableOpacity>

                {editingTime && (
                  Platform.OS === 'ios' ? (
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
                  )
                )}

                {editingTime && (
                  <TouchableOpacity
                    style={[styles.saveBtn, saving && styles.btnDisabled]}
                    onPress={save}
                    disabled={saving}
                  >
                    <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 24 },
  testBtn: {
    backgroundColor: '#333',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  testBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  btnDisabled: { backgroundColor: '#888' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginBottom: 24,
  },
  rowText: { flex: 1, marginRight: 16 },
  rowTitle: { fontSize: 16, fontWeight: '500', color: '#000' },
  rowSubtitle: { fontSize: 13, color: '#888', marginTop: 2 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  modeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    gap: 14,
  },
  modeOptionSelected: { borderColor: '#000', backgroundColor: '#fafafa' },
  modeRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeRadioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#000',
  },
  modeOptionColumn: { flexDirection: 'column', alignItems: 'stretch' },
  modeRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  modeText: { flex: 1 },
  modeTitle: { fontSize: 15, fontWeight: '500', color: '#000' },
  modeSubtitle: { fontSize: 13, color: '#888', marginTop: 2 },
  pickerSection: { marginTop: 8 },
  timeDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#fafafa',
    marginBottom: 8,
  },
  timeDisplayValue: { fontSize: 20, fontWeight: '300', color: '#000' },
  timeDisplayEdit: { fontSize: 14, color: '#888' },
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
  saveBtn: {
    backgroundColor: '#000',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
