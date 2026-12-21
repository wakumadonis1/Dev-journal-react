const form = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const weatherCard = document.querySelector(".weather-card");
const locationDisplay = document.querySelector("#location");
const observationTime = document.querySelector("#observation-time");
const temperatureDisplay = document.querySelector("#temperature");
const windSpeedDisplay = document.querySelector("#wind-speed");
const statusDisplay = document.querySelector("#status");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchWeather(cityInput.value.trim());
});

async function searchWeather(city) {
  if (!city) {
    showError("Enter a city name to search.");
    cityInput.focus();
    return;
  }

  setLoading(true, `Looking up ${city}...`);

  try {
    const searchUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
    searchUrl.search = new URLSearchParams({
      name: city,
      count: "1",
      language: "en",
      format: "json",
    });

    const locationResponse = await fetch(searchUrl);
    if (!locationResponse.ok) {
      throw new Error("City search is temporarily unavailable. Please try again.");
    }

    const locationData = await locationResponse.json();
    const place = locationData.results?.[0];
    if (!place) {
      throw new Error(`No results found for "${city}". Try another city.`);
    }

    const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
    weatherUrl.search = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      current: "temperature_2m,wind_speed_10m",
      timezone: "auto",
    });

    const weatherResponse = await fetch(weatherUrl);
    if (!weatherResponse.ok) {
      throw new Error("Weather data is temporarily unavailable. Please try again.");
    }

    const weatherData = await weatherResponse.json();
    if (typeof weatherData.current?.temperature_2m !== "number"
      || typeof weatherData.current?.wind_speed_10m !== "number") {
      throw new Error("The weather service returned incomplete data. Please try again.");
    }

    locationDisplay.textContent = [place.name, place.admin1, place.country]
      .filter((part, index, parts) => part && parts.indexOf(part) === index)
      .join(", ");
    temperatureDisplay.textContent = Math.round(weatherData.current.temperature_2m);
    windSpeedDisplay.textContent = Math.round(weatherData.current.wind_speed_10m);
    observationTime.textContent = formatObservationTime(weatherData.current.time);
    statusDisplay.textContent = "Current conditions";
    statusDisplay.classList.remove("error");
  } catch (error) {
    showError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
  } finally {
    setLoading(false);
  }
}

function formatObservationTime(value) {
  const parts = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value ?? "");
  if (!parts) {
    return "Current conditions";
  }

  const [, year, month, day, hour, minute] = parts;
  const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
  return `Updated ${date.toLocaleString([], {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  })}`;
}

function setLoading(isLoading, message) {
  weatherCard.setAttribute("aria-busy", String(isLoading));
  form.querySelector("button").disabled = isLoading;
  if (message) {
    statusDisplay.textContent = message;
    statusDisplay.classList.remove("error");
  }
}

function showError(message) {
  statusDisplay.textContent = message;
  statusDisplay.classList.add("error");
}

searchWeather(cityInput.value.trim());
