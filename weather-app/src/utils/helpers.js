export const getWeatherBackground = (main) => {
  const m = (main || '').toLowerCase();
  if (m.includes('clear')) return 'linear-gradient(135deg, #2980b9, #6dd5fa, #ffd96b)';
  if (m.includes('cloud')) return 'linear-gradient(135deg, #485563, #29323c)';
  if (m.includes('rain') || m.includes('drizzle')) return 'linear-gradient(135deg, #283048, #4b6cb7)';
  if (m.includes('thunder')) return 'linear-gradient(135deg, #141e30, #243b55)';
  if (m.includes('snow')) return 'linear-gradient(135deg, #83a4d4, #b6fbff)';
  if (m.includes('mist') || m.includes('fog') || m.includes('haze')) return 'linear-gradient(135deg, #606c88, #3f4c6b)';
  return 'linear-gradient(135deg, #1e3c72, #2a5298)';
};

export const getAqiLabel = (aqi, t) => {
  const map = { 1: t.good, 2: t.fair, 3: t.moderate, 4: t.poor, 5: t.veryPoor };
  return map[aqi] || t.fair;
};
