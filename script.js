var cityInput = document.getElementById("cityInput");
var recentList = document.getElementById("recentList");
var weatherCard = document.getElementById("weatherCard");
var errorMsg = document.getElementById("errorMsg");

showRecent();

cityInput.addEventListener("keypress", function(e) {
    if (e.key == "Enter") {
        getWeather();
    }
});

function getWeather(savedCity) {
    var city = savedCity || cityInput.value.trim();
    if (city == "") {
        return;
    }

    errorMsg.textContent = "";
    var url = "https://open-meteo.com" + city + "&count=1";

    fetch(url)
        .then(function(res) { return res.json(); })
        .then(function(data) {
            if (!data.results || data.results.length == 0) {
                weatherCard.style.display = "none";
                errorMsg.textContent = "لم يتم العثور على المدينة!";
                return;
            }

            var place = data.results[0];
            var weatherUrl = "https://open-meteo.com" + place.latitude + "&longitude=" + place.longitude + "&current=temperature_2m,relative_humidity_2m,wind_speed_10m";

            fetch(weatherUrl)
                .then(function(res) { return res.json(); })
                .then(function(wData) {
                    document.getElementById("cityName").textContent = place.name;
                    document.getElementById("temp").textContent = wData.current.temperature_2m + "°C";
                    document.getElementById("desc").textContent = place.country || "";
                    document.getElementById("humidity").textContent = wData.current.relative_humidity_2m;
                    document.getElementById("wind").textContent = wData.current.wind_speed_10m;

                    weatherCard.style.display = "block";
                    saveCity(place.name);
                });
        });
}

function saveCity(city) {
    var list = JSON.parse(localStorage.getItem("cities")) || [];
    if (list.indexOf(city) == -1) {
        list.unshift(city);
        if (list.length > 5) {
            list.pop();
        }
        localStorage.setItem("cities", JSON.stringify(list));
    }
    showRecent();
}

function showRecent() {
    var list = JSON.parse(localStorage.getItem("cities")) || [];
    recentList.innerHTML = "";
    for (var i = 0; i < list.length; i++) {
        var btn = document.createElement("button");
        btn.className = "recent-btn";
        btn.textContent = list[i];
        btn.onclick = function() {
            getWeather(this.textContent);
        };
        recentList.appendChild(btn);
    }
}