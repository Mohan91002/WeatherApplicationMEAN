import {
  aqiColor,
  iconForWeatherCode,
  skyCover,
  temperatureColor,
  timeZoneLabel,
} from './weather-visuals';

describe('weatherVisuals', () => {
  it('maps WMO codes to weather glyphs', () => {
    expect(iconForWeatherCode(0)).toBe('☀️');
    expect(iconForWeatherCode(3)).toBe('⛅');
    expect(iconForWeatherCode(95)).toBe('⛈️');
  });

  it('scales the temperature accent cold → hot', () => {
    expect(temperatureColor(-5)).toBe('#7cc9f0');
    expect(temperatureColor(40)).toBe('#e8623b');
  });

  it('derives the sky-cover fraction from the WMO code', () => {
    expect(skyCover(0)).toBe(0);
    expect(skyCover(3)).toBe(1);
    expect(skyCover(-1)).toBe(0);
  });

  it('colours AQI on the EPA scale, keyed on the value', () => {
    expect(aqiColor(-1)).toBe('#9ca3af');
    expect(aqiColor(30)).toBe('#22c55e');
    expect(aqiColor(500)).toBe('#7f1d1d');
  });

  it('labels a well-known time zone with its abbreviation', () => {
    expect(timeZoneLabel('Asia/Kolkata', new Date())).toContain('IST');
  });
});
