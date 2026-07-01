import React from 'react';
import {
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';
import {useAntiGravity} from '../hooks/useAntiGravity';
import {colors} from '../theme';

export type NoteCardProps = {
  note: {
    id: number;
    imagePath: string;
    title: string;
    description: string;
  };
  onPress: () => void;
  isAntiGravityEnabled?: boolean;
};

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

const NoteCard = ({
  note,
  onPress,
  isAntiGravityEnabled = false,
}: NoteCardProps) => {
  const {animatedStyle} = useAntiGravity(isAntiGravityEnabled);

  const content = (
    <View style={styles.card}>
      <ImageBackground
        source={{
          uri:
            note.imagePath && note.imagePath.trim() !== ''
              ? note.imagePath
              : 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800',
        }}
        style={styles.imageBackground}
        resizeMode="cover"
      />
      <View style={styles.content}>
        <Text style={styles.title}>{note.title}</Text>
        <View style={styles.descriptionContainer}>
          <Text style={styles.description}>
            {note.description.length > 80
              ? note.description.slice(0, 80) + '...'
              : note.description}
          </Text>
        </View>
      </View>
    </View>
  );

  if (isAntiGravityEnabled) {
    return (
      <AnimatedTouchableOpacity
        key={note.id}
        onPress={onPress}
        activeOpacity={0.85}
        style={[styles.container, animatedStyle]}>
        {content}
      </AnimatedTouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      key={note.id}
      onPress={onPress}
      activeOpacity={0.85}
      style={styles.container}>
      {content}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  card: {
    flexDirection: 'column',
    borderRadius: 12,
    backgroundColor: colors.white,
    elevation: 4, // shadow-sm roughly
    overflow: 'hidden',
  },
  imageBackground: {
    width: '100%',
    aspectRatio: 16 / 9,
  },
  content: {
    width: '100%',
    flexGrow: 1,
    flexDirection: 'column',
    justifyContent: 'center',
    padding: 14,
  },
  title: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.015,
  },
  descriptionContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  description: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: '400',
  },
});

export default NoteCard;
