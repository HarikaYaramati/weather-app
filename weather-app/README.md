# Weather Forecast App 🌦️

A responsive weather application built with React + Vite featuring OpenWeatherMap API, multi-language support (English / Hindi / Telugu), unit conversion (°C/°F), city search, dynamic backgrounds based on weather, and a 5-day forecast.

## Features
- 🔍 City search functionality
- 🌡️ Celsius / Fahrenheit toggle
- 🌐 Languages: English, हिन्दी, తెలుగు
- 🎨 Dynamic backgrounds based on weather conditions
- 📱 Fully responsive (mobile, tablet, desktop)
- 📊 Air Quality Index, Sunrise/Sunset, Humidity, Pressure, Visibility, Wind
- 📅 5-day forecast

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Get a free OpenWeatherMap API key**
   - Sign up at https://openweathermap.org/api
   - Copy your API key

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` and paste your API key:
   ```
   VITE_OPENWEATHER_API_KEY=your_actual_key_here
   ```

4. **Run the app**
   ```bash
   npm run dev
   ```
   Open http://localhost:5173

## Build
```bash
npm run build
npm run preview
```

## Open in VSCode
```bash
code .
```
