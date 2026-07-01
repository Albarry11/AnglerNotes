import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {colors} from '../theme';

interface ReminderListProps {
  reminders: Date[];
  onRemove?: (idx: number) => void;
  removable?: boolean;
}

const ReminderList: React.FC<ReminderListProps> = ({
  reminders,
  onRemove,
  removable = true,
}) => {
  if (!reminders.length) {
    return null;
  }
  return (
    <View style={styles.container}>
      {reminders.map((rem, idx) => (
        <View key={idx} style={styles.reminderItem}>
          <Text style={styles.reminderText}>{rem.toLocaleString()}</Text>
          {removable && onRemove && (
            <TouchableOpacity onPress={() => onRemove(idx)}>
              <Text style={styles.removeText}>Remove</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 7,
  },
  reminderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceLight,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginBottom: 7,
  },
  reminderText: {
    color: colors.accentLight,
    fontSize: 16,
  },
  removeText: {
    color: colors.accent,
    fontWeight: '700',
  },
});

export default ReminderList;
