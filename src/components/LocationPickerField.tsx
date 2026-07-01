import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {colors} from '../theme';

interface LocationPickerFieldProps {
  address: string;
  loading?: boolean;
  onPick: () => void;
  disabled?: boolean;
}

const LocationPickerField: React.FC<LocationPickerFieldProps> = ({
  address,
  loading,
  onPick,
  disabled,
}) => (
  <View style={styles.container}>
    <Text style={styles.label}>Location</Text>
    <TouchableOpacity
      onPress={onPick}
      style={styles.pickerButton}
      disabled={disabled}>
      <View>
        <Text style={styles.pickerText}>
          {loading
            ? 'Getting location...'
            : address
            ? address
            : 'Pick location'}
        </Text>
      </View>
      {loading ? (
        <ActivityIndicator size="small" color="#a97c5a" style={styles.loader} />
      ) : null}
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  container: {
    paddingBottom: 7,
  },
  label: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '700',
    marginBottom: 4,
  },
  pickerButton: {
    borderRadius: 12,
    backgroundColor: colors.surfaceLight,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickerText: {
    color: colors.accentLight,
    fontSize: 16,
  },
  loader: {
    marginLeft: 7,
  },
});

export default LocationPickerField;
