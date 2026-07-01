import React, {useEffect, useRef, useState} from 'react';
import {StyleSheet, Text, TouchableOpacity, View, Animated} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  accelerometer,
  gyroscope,
  setUpdateIntervalForType,
  SensorTypes,
} from 'react-native-sensors';
import {colors} from '../../theme';

type GameState = 'idle' | 'ready' | 'casting' | 'result';

const TARGET_ZONES = [
  {label: '🐟 Ikan Kecil', minDist: 10, maxDist: 30, points: 10},
  {label: '🐠 Ikan Sedang', minDist: 30, maxDist: 60, points: 25},
  {label: '🦈 Ikan Besar!', minDist: 60, maxDist: 85, points: 50},
  {label: '🐋 LEGENDARIS!!', minDist: 85, maxDist: 100, points: 100},
];

const FishingCastGame = () => {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [castPower, setCastPower] = useState(0);
  const [score, setScore] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [caughtFish, setCaughtFish] = useState('');
  const [round, setRound] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const peakGyro = useRef(0);
  const castAnim = useRef(new Animated.Value(0)).current;

  // Setup sensors
  useEffect(() => {
    setUpdateIntervalForType(SensorTypes.gyroscope, 50);
    setUpdateIntervalForType(SensorTypes.accelerometer, 50);
  }, []);

  const startCasting = () => {
    setGameState('ready');
    setCastPower(0);
    setCaughtFish('');
    peakGyro.current = 0;
    castAnim.setValue(0);

    // Listen to gyroscope for swing detection
    const gyroSub = gyroscope.subscribe(({x, y, z}) => {
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      if (magnitude > peakGyro.current) {
        peakGyro.current = magnitude;
      }
    });

    const accelSub = accelerometer.subscribe(({x, y, z}) => {
      const mag = Math.sqrt(x * x + y * y + z * z);
      // Detect a forward swing (lowered threshold to prevent dev menu popup)
      if (mag > 13 && gameState === 'ready') {
        // Cast detected!
        gyroSub.unsubscribe();
        accelSub.unsubscribe();

        // Calculate power from gyroscope peak (0-100)
        const power = Math.min(100, Math.round((peakGyro.current / 12) * 100));
        setCastPower(power);
        setGameState('casting');

        // Animate the cast
        Animated.timing(castAnim, {
          toValue: power / 100,
          duration: 1000,
          useNativeDriver: false,
        }).start(() => {
          // Determine which fish zone
          const zone = TARGET_ZONES.find(
            z => power >= z.minDist && power < z.maxDist,
          );
          if (zone) {
            setCaughtFish(zone.label);
            setScore(zone.points);
            setTotalScore(prev => prev + zone.points);
          } else {
            setCaughtFish('💨 Terlalu lemah! Umpan jatuh dekat...');
            setScore(0);
          }
          setRound(prev => prev + 1);
          setGameState('result');
        });
      }
    });

    // Timeout if no cast detected in 5 seconds
    const timeout = setTimeout(() => {
      gyroSub.unsubscribe();
      accelSub.unsubscribe();
      if (peakGyro.current < 1) {
        setCaughtFish('⏰ Waktu habis! Ayunkan HP-mu lebih kuat!');
        setGameState('result');
      }
    }, 5000);

    return () => {
      clearTimeout(timeout);
      gyroSub.unsubscribe();
      accelSub.unsubscribe();
    };
  };

  const resetGame = () => {
    if (totalScore > highScore) {
      setHighScore(totalScore);
    }
    setTotalScore(0);
    setRound(0);
    setGameState('idle');
    setCastPower(0);
    setCaughtFish('');
    castAnim.setValue(0);
  };

  const castWidth = castAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        <Text style={styles.title}>🎣 Fishing Cast</Text>
        <Text style={styles.subtitle}>
          Ayunkan HP ke depan untuk melempar kail!
        </Text>

        {/* Score Bar */}
        <View style={styles.scoreBar}>
          <Text style={styles.scoreText}>Skor: {totalScore}</Text>
          <Text style={styles.scoreText}>Ronde: {round}/5</Text>
          <Text style={styles.scoreText}>🏆 {highScore}</Text>
        </View>

        {/* Cast Power Meter */}
        <View style={styles.meterContainer}>
          <Text style={styles.meterLabel}>Kekuatan Lemparan</Text>
          <View style={styles.meterTrack}>
            <Animated.View style={[styles.meterFill, {width: castWidth}]} />
          </View>
          <View style={styles.zoneLabels}>
            {TARGET_ZONES.map(z => (
              <Text key={z.label} style={styles.zoneText}>
                {z.label.split(' ')[0]}
              </Text>
            ))}
          </View>
        </View>

        {/* Game Area */}
        <View style={styles.gameArea}>
          {gameState === 'idle' && (
            <View style={styles.centerContent}>
              <Text style={styles.fishEmoji}>🎣</Text>
              <Text style={styles.instructionText}>
                Tekan tombol lalu ayunkan HP ke depan seperti melempar kail
                pancing!
              </Text>
            </View>
          )}

          {gameState === 'ready' && (
            <View style={styles.centerContent}>
              <Text style={styles.fishEmoji}>📱💨</Text>
              <Text style={styles.readyText}>AYUNKAN SEKARANG!</Text>
              <Text style={styles.readySubtext}>
                Gerakkan HP ke depan dengan cepat...
              </Text>
            </View>
          )}

          {gameState === 'casting' && (
            <View style={styles.centerContent}>
              <Text style={styles.fishEmoji}>🌊</Text>
              <Text style={styles.castingText}>Melempar kail...</Text>
            </View>
          )}

          {gameState === 'result' && (
            <View style={styles.centerContent}>
              <Text style={styles.resultFish}>{caughtFish}</Text>
              {score > 0 && (
                <Text style={styles.pointsText}>+{score} poin!</Text>
              )}
              <Text style={styles.powerText}>Kekuatan: {castPower}%</Text>
            </View>
          )}
        </View>

        {/* Action Button */}
        {gameState === 'idle' || gameState === 'result' ? (
          <View>
            {round < 5 ? (
              <TouchableOpacity
                style={styles.castButton}
                onPress={startCasting}
                activeOpacity={0.85}>
                <Text style={styles.castButtonText}>
                  {gameState === 'idle'
                    ? '🎣 Mulai Mancing!'
                    : '🎣 Lempar Lagi!'}
                </Text>
              </TouchableOpacity>
            ) : (
              <View>
                <Text style={styles.finalScoreText}>
                  Skor Akhir: {totalScore} poin
                </Text>
                <TouchableOpacity
                  style={[styles.castButton, styles.resetButton]}
                  onPress={resetGame}
                  activeOpacity={0.85}>
                  <Text style={styles.castButtonText}>🔄 Main Lagi</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  title: {
    color: colors.primary,
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: colors.accent,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  scoreBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  scoreText: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  meterContainer: {
    marginBottom: 16,
  },
  meterLabel: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  meterTrack: {
    height: 24,
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    backgroundColor: colors.ocean,
    borderRadius: 12,
  },
  zoneLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  zoneText: {
    fontSize: 16,
  },
  gameArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
  },
  centerContent: {
    alignItems: 'center',
  },
  fishEmoji: {
    fontSize: 64,
    lineHeight: 80,
    marginBottom: 16,
  },
  instructionText: {
    color: colors.accent,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  readyText: {
    color: colors.ocean,
    fontSize: 28,
    fontWeight: '800',
  },
  readySubtext: {
    color: colors.accent,
    fontSize: 14,
    marginTop: 8,
  },
  castingText: {
    color: colors.oceanDark,
    fontSize: 20,
    fontWeight: '700',
  },
  resultFish: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  pointsText: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.ocean,
  },
  powerText: {
    color: colors.accent,
    fontSize: 14,
    marginTop: 8,
  },
  castButton: {
    backgroundColor: colors.ocean,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 4,
  },
  resetButton: {
    backgroundColor: colors.accent,
  },
  castButtonText: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '800',
  },
  finalScoreText: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 16,
  },
});

export default FishingCastGame;
