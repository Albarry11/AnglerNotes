import {useEffect} from 'react';
import {accelerometer} from 'react-native-sensors';
import {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import {Dimensions} from 'react-native';

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

/**
 * Custom hook untuk efek Anti-Gravitasi (Zero Gravity UI).
 * Menggunakan sensor Accelerometer untuk mendeteksi orientasi perangkat.
 * Mengembalikan `animatedStyle` yang dapat dipasang pada `Animated.View`.
 */
export function useAntiGravity(enabled: boolean) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  useEffect(() => {
    let subscription: any;

    if (enabled) {
      subscription = accelerometer.subscribe(({x, y, z}) => {
        const speed = 15;

        let newX = translateX.value - x * speed;
        let newY = translateY.value + y * speed;

        // Batas maksimal elemen bisa melayang
        const MAX_X = SCREEN_WIDTH / 3;
        const MIN_X = -SCREEN_WIDTH / 3;
        const MAX_Y = SCREEN_HEIGHT / 4;
        const MIN_Y = -SCREEN_HEIGHT / 2;

        // Logika Bouncing/Tabrakan
        if (newX > MAX_X) {
          newX = MAX_X;
        }
        if (newX < MIN_X) {
          newX = MIN_X;
        }
        if (newY > MAX_Y) {
          newY = MAX_Y;
        }
        if (newY < MIN_Y) {
          newY = MIN_Y;
        }

        translateX.value = withSpring(newX, {
          damping: 20,
          stiffness: 90,
        });
        translateY.value = withSpring(newY, {
          damping: 20,
          stiffness: 90,
        });
      });
    } else {
      // Kembalikan ke posisi awal saat dimatikan
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
    }

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [enabled, translateX, translateY]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {translateX: translateX.value},
        {translateY: translateY.value},
      ],
    };
  });

  return {animatedStyle};
}
