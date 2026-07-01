import { getFishingAdvice, WeatherData } from '../src/services/weather';

describe('Weather Service - getFishingAdvice (BDD Style)', () => {
  // BDD Scenario 1
  it('GIVEN weather code is 95 (Thunderstorm), WHEN getFishingAdvice is called, THEN it should return a danger warning', () => {
    // Arrange (Given)
    const mockWeather: WeatherData = {
      weatherCode: 95,
      temperature: 28,
      windSpeed: 10,
      description: 'Badai Petir'
    };

    // Act (When)
    const advice = getFishingAdvice(mockWeather);

    // Assert (Then)
    expect(advice).toContain('⚠️ Cuaca buruk!');
  });

  // BDD Scenario 2
  it('GIVEN wind speed is above 20km/h, WHEN getFishingAdvice is called, THEN it should advise using extra weight', () => {
    // Arrange (Given)
    const mockWeather: WeatherData = {
      weatherCode: 1, // Cerah Berawan
      temperature: 30,
      windSpeed: 25,  // Angin kencang
      description: 'Cerah Berawan'
    };

    // Act (When)
    const advice = getFishingAdvice(mockWeather);

    // Assert (Then)
    expect(advice).toContain('💨 Angin kencang');
    expect(advice).toContain('pemberat ekstra');
  });

  // BDD Scenario 3
  it('GIVEN weather is sunny (code 0), WHEN getFishingAdvice is called, THEN it should advise morning/evening fishing', () => {
    // Arrange (Given)
    const mockWeather: WeatherData = {
      weatherCode: 0,
      temperature: 32,
      windSpeed: 5,
      description: 'Cerah'
    };

    // Act (When)
    const advice = getFishingAdvice(mockWeather);

    // Assert (Then)
    expect(advice).toContain('☀️ Cerah');
    expect(advice).toContain('mancing pagi/sore');
  });
});
