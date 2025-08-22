let items = JSON.parse(localStorage.getItem("movieData")) || [];
let tmdbKey = localStorage.getItem("tmdbKey") || "";

document.getElementById("tmdbKey").value = tmdbKey;

function saveTMDbKey() {
  tmdbKey = document.getElementById("tmdbKey").value;
  localStorage.setItem("tmdbKey", tmdbKey);
  alert("TMDb key opgeslagen!");
}

function addItem() {
  const title = document.getElementById("titleInput").value;
  const time = document.getElementById("timeInput").value;
  if (!title) return alert("Voer een titel in!");

  items.push({ title, time, status: "watching", poster: "" });
  document.getElementById("titleInput").value = "";
  document.getElementById("timeInput").value = "";

  saveData();
  fetchPoster(title);
}

function fetchPoster(title) {
  if (!tmdbKey) return render();
  fetch(`https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(title)}&api_key=${tmdbKey}`)
    .then(res => res.json())
    .then(data => {
      if (data.results && data.results[0]) {
        const posterPath = data.results[0].poster_path;
        const item = items.find(i => i.title === title);
        if (item) item.poster = posterPath ? `https://image.tmdb.org/t/p/w200${posterPath}` : "";
      }
      saveData();
      render();
    })
    .catch(() => render());
}

function changeStatus(title, newStatus) {
  const item = items.find(i => i.title === title);
  if (item) item.status = newStatus;
  saveData();
  render();
}

function saveData() {
  localStorage.setItem("movieData", JSON.stringify(items));
}

function render() {
  const watchingList = document.getElementById("watchingList");
  const toWatchList = document.getElementById("toWatchList");
  const watchedList = document.getElementById("watchedList");

  watchingList.innerHTML = "";
  toWatchList.innerHTML = "";
  watchedList.innerHTML = "";

  items.forEach(item => {
    const card = document.createElement("div");
    card.className = "card";
    if (item.poster) {
      const img = document.createElement("img");
      img.src = item.poster;
      card.appendChild(img);
    }
    const text = document.createElement("div");
    text.innerText = `${item.title} (${item.time || "0:00"})`;
    card.appendChild(text);

    if (item.status !== "watched") {
      const btn = document.createElement("button");
      btn.innerText = item.status === "watching" ? "Nog te kijken" : "Klaar";
      btn.onclick = () => changeStatus(item.title, item.status === "watching" ? "toWatch" : "watched");
      card.appendChild(btn);
    }

    if (item.status === "watching") watchingList.appendChild(card);
    else if (item.status === "toWatch") toWatchList.appendChild(card);
    else watchedList.appendChild(card);
  });
}

render();
