export type WeatherData = {
  temperature: number;
  windSpeed: number;
  weatherCode: number;
  description: string;
};

const WEATHER_DESCRIPTIONS: Record<number, string> = {
  0: '☀️ Cerah',
  1: '🌤️ Cerah Berawan',
  2: '⛅ Berawan Sebagian',
  3: '☁️ Mendung',
  45: '🌫️ Berkabut',
  48: '🌫️ Berkabut Tebal',
  51: '🌦️ Gerimis Ringan',
  53: '🌦️ Gerimis',
  55: '🌧️ Gerimis Lebat',
  61: '🌧️ Hujan Ringan',
  63: '🌧️ Hujan Sedang',
  65: '🌧️ Hujan Lebat',
  80: '🌧️ Hujan Ringan',
  81: '🌧️ Hujan Sedang',
  82: '🌧️ Hujan Lebat',
  95: '⛈️ Badai Petir',
  96: '⛈️ Badai + Hujan Es',
  99: '⛈️ Badai + Hujan Es Lebat',
};

export const fetchWeather = async (
  latitude: number,
  longitude: number,
): Promise<WeatherData | null> => {
  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`,
    );
    if (!response.ok) {
      throw new Error('Weather API Error');
    }
    const data = await response.json();
    const cw = data.current_weather;
    return {
      temperature: cw.temperature,
      windSpeed: cw.windspeed,
      weatherCode: cw.weathercode,
      description:
        WEATHER_DESCRIPTIONS[cw.weathercode] || `Kode: ${cw.weathercode}`,
    };
  } catch (error) {
    console.error('Weather fetch error:', error);
    return null;
  }
};

export const getFishingAdvice = (weather: WeatherData): string => {
  if (weather.weatherCode >= 95) {
    return '⚠️ Cuaca buruk! Tidak disarankan untuk mancing.';
  }
  if (weather.weatherCode >= 61) {
    return '🌧️ Hujan — ikan cenderung aktif di permukaan, gunakan umpan topwater!';
  }
  if (weather.weatherCode >= 45) {
    return '🌫️ Berkabut — waktu yang bagus untuk mancing, ikan kurang waspada.';
  }
  if (weather.windSpeed > 20) {
    return '💨 Angin kencang — gunakan pemberat ekstra dan umpan berat.';
  }
  if (weather.weatherCode <= 2) {
    return '☀️ Cerah — mancing pagi/sore lebih baik, ikan berlindung di siang.';
  }
  return '👍 Cuaca ideal untuk mancing! Selamat memancing!';
};
