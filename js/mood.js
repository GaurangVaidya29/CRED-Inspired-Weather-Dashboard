export function getMood({ temp_c: temperature, humidity, wind_kph: wind }) {
  if (temperature >= 38) return { name: 'Scorching', icon: '🔥', description: 'High heat today. Keep cool and hydrated.', tone: 'hot' };
  if (temperature <= 5) return { name: 'Freezing', icon: '❄️', description: 'Bitterly cold conditions. Layer up before stepping out.', tone: 'cold' };
  if (humidity >= 80 && temperature >= 28) return { name: 'Muggy', icon: '💧', description: 'Warm air with heavy humidity. Take it slow outdoors.', tone: 'muggy' };
  if (wind >= 30) return { name: 'Windy', icon: '🌬️', description: 'A blustery day. Keep a light layer close.', tone: 'windy' };
  if (temperature >= 20 && temperature <= 30 && humidity <= 60 && wind <= 20) return { name: 'Pleasant', icon: '☻', description: 'Easy conditions for getting out and about.', tone: 'pleasant' };
  if (temperature >= 15 && temperature <= 30 && humidity <= 75 && wind <= 30) return { name: 'Comfortable', icon: '◌', description: 'A balanced day with comfortable conditions.', tone: 'comfortable' };
  return { name: 'Mixed', icon: '◐', description: 'Conditions are shifting, so plan with flexibility.', tone: 'mixed' };
}
