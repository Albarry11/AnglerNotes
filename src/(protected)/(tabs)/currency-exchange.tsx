import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {fetchExchangeRates, CurrencyRates} from '../../services/currency';
import {colors} from '../../theme';

type CurrencyCode = 'USD' | 'JPY' | 'AUD' | 'IDR';

const CURRENCIES: {code: CurrencyCode; label: string; flag: string}[] = [
  {code: 'USD', label: 'US Dollar', flag: '🇺🇸'},
  {code: 'JPY', label: 'Yen Jepang', flag: '🇯🇵'},
  {code: 'AUD', label: 'Dollar Australia', flag: '🇦🇺'},
  {code: 'IDR', label: 'Rupiah', flag: '🇮🇩'},
];

const TIMEZONES: {label: string; zone: string; abbr: string}[] = [
  {label: 'WIB', zone: 'Asia/Jakarta', abbr: 'WIB'},
  {label: 'WITA', zone: 'Asia/Makassar', abbr: 'WITA'},
  {label: 'WIT', zone: 'Asia/Jayapura', abbr: 'WIT'},
  {label: 'London', zone: 'Europe/London', abbr: 'GMT/BST'},
];

const CurrencyExchangeScreen = () => {
  const [rates, setRates] = useState<CurrencyRates | null>(null);
  const [amount, setAmount] = useState<string>('1');
  const [fromCurrency, setFromCurrency] = useState<CurrencyCode>('USD');
  const [toCurrency, setToCurrency] = useState<CurrencyCode>('IDR');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTimes, setCurrentTimes] = useState<string[]>([]);

  useEffect(() => {
    let isMounted = true;
    const getRates = async () => {
      try {
        setLoading(true);
        const data = await fetchExchangeRates();
        if (isMounted) {
          setRates(data);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    getRates();
    return () => {
      isMounted = false;
    };
  }, []);

  // Update time every second
  useEffect(() => {
    const updateTimes = () => {
      const times = TIMEZONES.map(tz => {
        const now = new Date();
        return now.toLocaleTimeString('id-ID', {
          timeZone: tz.zone,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        });
      });
      setCurrentTimes(times);
    };
    updateTimes();
    const interval = setInterval(updateTimes, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleAmountChange = (text: string) => {
    const cleaned = text.replace(/[^0-9.]/g, '');
    setAmount(cleaned);
  };

  const calculateConverted = () => {
    if (!rates) return '0';
    const numAmount = parseFloat(amount) || 0;
    const converted = (numAmount / rates[fromCurrency]) * rates[toCurrency];
    return converted.toLocaleString('id-ID', {
      style: 'currency',
      currency: toCurrency,
      maximumFractionDigits: 2,
    });
  };

  const getRate = () => {
    if (!rates) return '-';
    const rateValue = (1 / rates[fromCurrency]) * rates[toCurrency];
    return rateValue.toLocaleString('id-ID', {maximumFractionDigits: 2});
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}>
        {/* Currency Section */}
        <Text style={styles.sectionTitle}>💰 Konversi Mata Uang</Text>
        <Text style={styles.sectionSubtitle}>
          Hitung nilai mata uang satu ke lainnya
        </Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#1b130d"
            style={styles.loader}
          />
        ) : error ? (
          <Text style={styles.errorText}>Error: {error}</Text>
        ) : (
          <View style={styles.card}>
            {/* From Currency Picker */}
            <Text style={[styles.label, {marginBottom: 8}]}>Dari Mata Uang:</Text>
            <View style={styles.currencyPicker}>
              {CURRENCIES.map(c => (
                <TouchableOpacity
                  key={`from-${c.code}`}
                  style={[
                    styles.currencyChip,
                    fromCurrency === c.code && styles.currencyChipActive,
                  ]}
                  onPress={() => setFromCurrency(c.code)}
                  activeOpacity={0.8}>
                  <Text style={styles.currencyFlag}>{c.flag}</Text>
                  <Text
                    style={[
                      styles.currencyChipText,
                      fromCurrency === c.code &&
                        styles.currencyChipTextActive,
                    ]}>
                    {c.code}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Amount Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Jumlah ({fromCurrency})</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={amount}
                onChangeText={handleAmountChange}
                placeholder={`Masukkan ${fromCurrency}`}
                placeholderTextColor="#a97c5a"
              />
            </View>

            {/* To Currency Picker */}
            <Text style={[styles.label, {marginBottom: 8, marginTop: 12}]}>Ke Mata Uang:</Text>
            <View style={styles.currencyPicker}>
              {CURRENCIES.map(c => (
                <TouchableOpacity
                  key={`to-${c.code}`}
                  style={[
                    styles.currencyChip,
                    toCurrency === c.code && styles.currencyChipActive,
                  ]}
                  onPress={() => setToCurrency(c.code)}
                  activeOpacity={0.8}>
                  <Text style={styles.currencyFlag}>{c.flag}</Text>
                  <Text
                    style={[
                      styles.currencyChipText,
                      toCurrency === c.code &&
                        styles.currencyChipTextActive,
                    ]}>
                    {c.code}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Result */}
            <View style={styles.resultContainer}>
              <Text style={styles.label}>Setara dalam {toCurrency}</Text>
              <Text style={styles.resultText}>{calculateConverted()}</Text>
            </View>

            <Text style={styles.rateText}>
              1 {fromCurrency} = {getRate()} {toCurrency}
            </Text>
          </View>
        )}

        {/* Timezone Section */}
        <Text style={[styles.sectionTitle, {marginTop: 32}]}>
          🕐 Zona Waktu
        </Text>
        <Text style={styles.sectionSubtitle}>
          Cek waktu di seluruh Indonesia & dunia
        </Text>

        <View style={styles.timezoneGrid}>
          {TIMEZONES.map((tz, index) => (
            <View key={tz.zone} style={styles.timezoneCard}>
              <Text style={styles.timezoneLabel}>{tz.label}</Text>
              <Text style={styles.timezoneTime}>
                {currentTimes[index] || '--:--:--'}
              </Text>
              <Text style={styles.timezoneAbbr}>{tz.abbr}</Text>
            </View>
          ))}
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
    padding: 24,
    paddingBottom: 48,
  },
  sectionTitle: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 4,
  },
  sectionSubtitle: {
    color: colors.accent,
    fontSize: 14,
    marginBottom: 16,
  },
  loader: {
    marginTop: 24,
  },
  errorText: {
    color: colors.red500,
    textAlign: 'center',
    marginTop: 16,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    elevation: 4,
  },
  currencyPicker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  currencyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    flex: 1,
    marginHorizontal: 4,
    justifyContent: 'center',
  },
  currencyChipActive: {
    borderColor: colors.ocean,
    backgroundColor: colors.oceanLight,
  },
  currencyFlag: {
    fontSize: 18,
    marginRight: 6,
  },
  currencyChipText: {
    color: colors.accent,
    fontWeight: '700',
    fontSize: 14,
  },
  currencyChipTextActive: {
    color: colors.white,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 14,
    fontSize: 22,
    fontWeight: '700',
    color: colors.oceanDark,
    textAlign: 'center',
    borderWidth: 2,
    borderColor: colors.oceanLight,
  },
  resultContainer: {
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: colors.oceanLight,
    borderRadius: 16,
    marginBottom: 12,
  },
  resultText: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.white,
  },
  rateText: {
    color: colors.accent,
    fontSize: 13,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  timezoneGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  timezoneCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    width: '48%',
    marginBottom: 12,
    alignItems: 'center',
    elevation: 3,
  },
  timezoneLabel: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  timezoneTime: {
    color: colors.ocean,
    fontSize: 24,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  timezoneAbbr: {
    color: colors.accent,
    fontSize: 12,
    marginTop: 4,
  },
});

export default CurrencyExchangeScreen;
