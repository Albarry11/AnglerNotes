import Feather from 'react-native-vector-icons/Feather';
import React from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import {useAntiGravityContext} from '../../utils/antiGravityContext';
import {colors} from '../../theme';

const AlbarryProfile = () => {
  const {isAntiGravityEnabled, setAntiGravityEnabled} = useAntiGravityContext();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{padding: 0}}>
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.imageBorder}>
            <Image
              source={require('../../../assets/images/myPic.png')}
              style={styles.image}
            />
          </View>
          <Text style={styles.name}>Albarry Hirzi Iskandar</Text>
          <Text style={styles.role}>NIM: 123220209</Text>
          <View style={styles.locationContainer}>
            <Text style={styles.locationText}>Sleman, D.I. Yogyakarta</Text>
          </View>
        </View>

        {/* Profile Info Section */}
        <View style={styles.infoSection}>
          {/* Anti-Gravity Easter Egg */}
          <View style={[styles.card, styles.rowBetween, {marginBottom: 16}]}>
            <View>
              <Text style={styles.cardTitle}>Zero Gravity UI</Text>
              <Text style={styles.cardSubtitle}>
                Enable Anti-Gravity Easter Egg
              </Text>
            </View>
            <Switch
              value={isAntiGravityEnabled}
              onValueChange={setAntiGravityEnabled}
              trackColor={{false: '#767577', true: '#ff9800'}}
              thumbColor={isAntiGravityEnabled ? '#ffffff' : '#f4f3f4'}
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>About Me</Text>
            <Text style={styles.cardText}>
              Name: <Text style={styles.boldText}>Albarry Hirzi Iskandar</Text>
              {'\n'}
              Birthdate: <Text style={styles.boldText}>11 Juni 2004</Text>
              {'\n'}
              Birthplace:{' '}
              <Text style={styles.boldText}>Tembilahan Riau</Text>
            </Text>
          </View>



          <View style={[styles.card, styles.rowBetween]}>
            <Text style={[styles.cardTitle, {marginBottom: 0}]}>GitHub</Text>
            <Text style={styles.linkText} selectable>
              https://github.com/Albarry11/AnglerNotes
            </Text>
          </View>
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
  header: {
    backgroundColor: colors.surface,
    alignItems: 'center',
    paddingBottom: 32,
    paddingTop: 48,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 8, // shadow-lg
    marginBottom: 24,
    marginHorizontal: 24,
  },
  imageBorder: {
    borderWidth: 4,
    borderColor: colors.oceanLight,
    borderRadius: 9999,
    elevation: 8, // shadow-lg
    marginBottom: 16,
  },
  image: {
    width: 130,
    height: 130,
    borderRadius: 65,
  },
  name: {
    color: colors.primary,
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  role: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  locationText: {
    color: colors.accent,
    fontSize: 14,
  },
  infoSection: {
    paddingHorizontal: 32,
    marginBottom: 32,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    elevation: 4, // shadow-md
    padding: 24,
    marginBottom: 16,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardSubtitle: {
    color: colors.accent,
    fontSize: 14,
  },
  cardText: {
    color: colors.accent,
    fontSize: 16,
    lineHeight: 24,
  },
  boldText: {
    fontWeight: '600',
    color: colors.primary,
  },
  linkText: {
    color: colors.ocean,
    fontWeight: '700',
    fontSize: 16,
  },
});

export default AlbarryProfile;
