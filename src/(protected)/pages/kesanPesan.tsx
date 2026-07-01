import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {colors} from '../../theme';

const KesanPesanScreen = () => {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={styles.text}>
            Aplikasi ini mungkin masih terhitung simple karena temanya aja
            intinya cuma note. tapi dari hal yang simple gini banyak banget yang
            bisa aku pelajari kaya misalnya fitur reminder, sensor-sensor yang
            bisa dipakai, image handling, dan lain-lain. Terima kasih kepada pak
            bagus untuk satu semesternya ini, semoga ilmu yang bapak berikan
            bisa menjadi amal jariyah.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    width: '100%',
  },
  text: {
    color: colors.accent,
    fontSize: 16,
    lineHeight: 24,
  },
});

export default KesanPesanScreen;
