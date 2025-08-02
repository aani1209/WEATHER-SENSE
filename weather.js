
const apiKey = '75d396eef5f2600174c6371adff9f87a';

document.getElementById('getWeatherBtn').addEventListener('click', getWeather);

function formatTime(timestamp, timezoneOffsetSeconds) {
  const date = new Date((timestamp + timezoneOffsetSeconds) * 1000);
  let hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';

  hours = hours % 12;
  hours = hours ? hours : 12; 

  const minutesStr = minutes < 10 ? '0' + minutes : minutes;

  return `${hours}:${minutesStr} ${ampm}`;
}

function formatDate(timestamp, timezoneOffsetSeconds) {
  const date = new Date((timestamp + timezoneOffsetSeconds) * 1000);
  const options = { weekday: 'short', month: 'short', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

function getWeather() {
  const city = document.getElementById('cityInput').value.trim();
  const weatherDiv = document.getElementById('weather');

  if (!city) {
    weatherDiv.innerHTML = '<p style="color:red;">Please enter a city name</p>';
    return;
  }

  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

  fetch(url)
    .then(response => {
      if (!response.ok) throw new Error('City not found');
      return response.json();
    })
    .then(data => {
      const timezoneOffset = data.city.timezone; 
      const cityName = data.city.name;

      const current = data.list[0];
      const temp = Math.round(current.main.temp);
      const description = current.weather[0].description;
      const icon = current.weather[0].icon;
      const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;

      
      let html = `
        <h2>${cityName}</h2>
        <div class="icon-box">
        <img src="${iconUrl}" alt="${description}" class="weather-icon">
        </div>
        <p><strong>${temp}°C</strong></p>
        <p>${description}</p>
      `;

      const hourlyForecast = data.list.slice(0, 12);

      html += '<div class="forecast-container">';

      hourlyForecast.forEach(hour => {
        const time = formatTime(hour.dt, timezoneOffset);
        const date = formatDate(hour.dt, timezoneOffset);
        const t = Math.round(hour.main.temp);
        const desc = hour.weather[0].description;
        const ic = hour.weather[0].icon;
        const icUrl = `https://openweathermap.org/img/wn/${ic}@2x.png`;

        html += `
          <div class="forecast-card">
            <div class="time">${time}</div>
            <div class="date">${date}</div>
            <img src="${icUrl}" alt="${desc}">
            <div class="temp">${t}°C</div>
            <div class="desc">${desc}</div>
          </div>
        `;
      });

      html += '</div>';

      weatherDiv.innerHTML = html;
    })
    .catch(error => {
      weatherDiv.innerHTML = `<p style="color:red;">${error.message}</p>`;
    });
}
