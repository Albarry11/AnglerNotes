import LinearGradient from 'react-native-linear-gradient';
import {Image as IconImage} from 'phosphor-react-native';
import React from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {colors} from '../theme';

interface ImagePickerFieldProps {
  image: string | null;
  onPick: () => void;
  editable?: boolean;
  aspect?: [number, number];
}

const ImagePickerField: React.FC<ImagePickerFieldProps> = ({
  image,
  onPick,
  editable = true,
  aspect = [16, 9],
}) => {
  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.8}
      onPress={onPick}
      disabled={!editable}>
      {image ? (
        <View style={styles.imageWrapper}>
          <Image
            source={{uri: image}}
            style={styles.image}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.35)', 'rgba(0,0,0,0.35)']}
            style={styles.overlay}>
            <View style={styles.overlayContent}>
              <Text style={styles.overlayText}>Press to edit</Text>
            </View>
          </LinearGradient>
        </View>
      ) : (
        <View style={styles.placeholder}>
          <IconImage size={48} color="#a97c5a" weight="regular" />
          <Text style={styles.placeholderText}>Press to add a picture</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 16 / 9,
    marginBottom: 14,
    borderRadius: 12,
    overflow: 'hidden',
  },
  imageWrapper: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    borderRadius: 12,
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    borderRadius: 16,
  },
  overlayContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  overlayText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  placeholder: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: colors.surfaceLight,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.accentLight,
  },
  placeholderText: {
    color: colors.accentLight,
    marginTop: 7,
    fontWeight: '500',
    fontSize: 14,
  },
});

export default ImagePickerField;
