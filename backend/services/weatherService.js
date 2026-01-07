// src/services/weatherService.js
import axios from "axios";

class WeatherService {
  constructor() {
    this.apiKey = process.env.OPENWEATHER_API_KEY;
    this.baseUrl = "https://api.openweathermap.org/data/2.5";
  }

  async getCurrentWeather(coordinates) {
    try {
      if (!this.apiKey) return this.getMockCurrentWeather();

      const response = await axios.get(`${this.baseUrl}/weather`, {
        params: {
          lat: coordinates[0],
          lon: coordinates[1],
          appid: this.apiKey,
          units: "metric",
        },
      });

      return {
        temp: Math.round(response.data.main.temp),
        condition: response.data.weather[0].main,
        description: response.data.weather[0].description,
        icon: response.data.weather[0].icon,
        humidity: response.data.main.humidity,
        windSpeed: Math.round((response.data.wind?.speed || 0) * 3.6),
        feelsLike: Math.round(response.data.main.feels_like),
        visibility: response.data.visibility
          ? Math.round(response.data.visibility / 1000)
          : null,
      };
    } catch (error) {
      console.error("Current Weather Error:", error.message);
      return this.getMockCurrentWeather();
    }
  }

  async getForecast(coordinates, days = 5) {
    try {
      if (!this.apiKey) return this.getMockForecast(days);

      const response = await axios.get(`${this.baseUrl}/forecast`, {
        params: {
          lat: coordinates[0],
          lon: coordinates[1],
          appid: this.apiKey,
          units: "metric",
          cnt: days * 8, // 8 forecasts per day
        },
      });

      const dailyForecasts = this.groupForecastsByDay(response.data.list);

      return Object.values(dailyForecasts)
        .slice(0, days)
        .map((day) => ({
          date: day.date,
          temp: {
            min: Math.round(Math.min(...day.temps)),
            max: Math.round(Math.max(...day.temps)),
            avg: Math.round(
              day.temps.reduce((a, b) => a + b) / day.temps.length
            ),
          },
          condition: this.getMostFrequent(day.conditions),
          description: this.getMostFrequent(day.descriptions),
          icon: this.getMostFrequent(day.icons),
          humidity: Math.round(
            day.humidity.reduce((a, b) => a + b) / day.humidity.length
          ),
          windSpeed: Math.round(
            (day.windSpeed.reduce((a, b) => a + b) / day.windSpeed.length) * 3.6
          ),
          precipitation:
            Math.round(day.precipitation.reduce((a, b) => a + b, 0) * 100) / 100,
          recommendation: this.getActivityRecommendation(
            this.getMostFrequent(day.conditions)
          ),
        }));
    } catch (error) {
      console.error("Weather Forecast Error:", error.message);
      return this.getMockForecast(days);
    }
  }

  // ⭐⭐⭐ THIS WAS MISSING — NOW CORRECTLY INSIDE THE CLASS
  async getWeatherForecast({ location, days }) {
    try {
      const geoRes = await axios.get(
        "https://geocoding-api.open-meteo.com/v1/search",
        { params: { name: location, count: 1 } }
      );

      const place = geoRes.data.results?.[0];
      if (!place) return { error: "Invalid location" };

      const { latitude, longitude } = place;

      const forecast = await this.getForecast([latitude, longitude], days);

      return {
        location,
        coordinates: [latitude, longitude],
        forecast,
      };
    } catch (err) {
      console.error("❌ getWeatherForecast Error:", err.message);
      return { error: "Weather lookup failed" };
    }
  }

  async getWeatherForItinerary(coordinates, dates) {
    try {
      const forecast = await this.getForecast(coordinates, 7);
      const weatherMap = {};
      forecast.forEach((day) => {
        weatherMap[day.date] = {
          temp: day.temp.avg,
          condition: day.condition,
          description: day.description,
          icon: day.icon,
          recommendation: day.recommendation,
          precipitation: day.precipitation,
        };
      });
      return dates.map((date) => ({
        date,
        weather: weatherMap[date] || this.getDefaultWeather(),
      }));
    } catch (error) {
      console.error("Itinerary Weather Error:", error.message);
      return dates.map((date) => ({
        date,
        weather: this.getDefaultWeather(),
      }));
    }
  }

  groupForecastsByDay(forecastList) {
    const dailyForecasts = {};

    forecastList.forEach((item) => {
      const date = new Date(item.dt * 1000).toISOString().split("T")[0];
      if (!dailyForecasts[date]) {
        dailyForecasts[date] = {
          date,
          temps: [],
          conditions: [],
          descriptions: [],
          icons: [],
          humidity: [],
          windSpeed: [],
          precipitation: [],
        };
      }
      dailyForecasts[date].temps.push(item.main.temp);
      dailyForecasts[date].conditions.push(item.weather[0].main);
      dailyForecasts[date].descriptions.push(item.weather[0].description);
      dailyForecasts[date].icons.push(item.weather[0].icon);
      dailyForecasts[date].humidity.push(item.main.humidity);
      dailyForecasts[date].windSpeed.push(item.wind?.speed || 0);
      dailyForecasts[date].precipitation.push(
        item.rain?.["3h"] || item.snow?.["3h"] || 0
      );
    });

    return dailyForecasts;
  }

  getMostFrequent(arr) {
    return arr
      .sort(
        (a, b) =>
          arr.filter((v) => v === a).length -
          arr.filter((v) => v === b).length
      )
      .pop();
  }

  getActivityRecommendation(condition) {
    const recommendations = {
      Clear: "☀️ Perfect weather for outdoor sightseeing!",
      Clouds: "⛅ Good weather for all activities.",
      Rain: "🌧️ Best for indoor sightseeing.",
    };
    return (
      recommendations[condition] ||
      "🌤️ Check local conditions for activity planning."
    );
  }

  getMockCurrentWeather() {
    return {
      temp: 22,
      condition: "Clear",
      description: "clear sky",
      icon: "01d",
      humidity: 45,
      windSpeed: 8,
      feelsLike: 24,
      visibility: 10,
    };
  }

  getMockForecast(days) {
    const mockDays = [];
    const conditions = ["Clear", "Clouds", "Rain"];

    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      const condition =
        conditions[Math.floor(Math.random() * conditions.length)];
      const baseTemp = 20 + Math.random() * 10;

      mockDays.push({
        date: date.toISOString().split("T")[0],
        temp: {
          min: Math.round(baseTemp - 3),
          max: Math.round(baseTemp + 5),
          avg: Math.round(baseTemp),
        },
        condition,
        description: condition.toLowerCase(),
        icon: "01d",
        humidity: 40 + Math.random() * 40,
        windSpeed: Math.round(5 + Math.random() * 10),
        precipitation: condition === "Rain" ? Math.random() * 5 : 0,
        recommendation: this.getActivityRecommendation(condition),
      });
    }

    return mockDays;
  }

  getDefaultWeather() {
    return {
      temp: 22,
      condition: "Clear",
      description: "pleasant weather",
      icon: "01d",
      recommendation: "🌤️ Great weather for exploring!",
      precipitation: 0,
    };
  }
}

const weatherService = new WeatherService();
export const getWeatherForecast =
  weatherService.getWeatherForecast.bind(weatherService);
export default weatherService;
