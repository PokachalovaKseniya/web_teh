let menu = [];
let menuLoaded = false;

function byCategory(category) {
    return menu.filter(function (item) {
        return item.category === category;
    });
}

function names() {
    return menu.map(function (item) {
        return item.name;
    });
}

function sortByNumber() {
    const copy = [...menu];

    copy.sort(function (a, b) {
        return b.price - a.price;
    });

    return copy;
}

function findByName(name) {
    return menu.find(function (item) {
        return item.name === name;
    });
}
const catalogGrid = document.querySelector("#catalogGrid");
const catalogSearch = document.querySelector("#catalogSearch");
const showMore = document.querySelector("#showMore");
const favoritesToggle = document.querySelector("#favoritesToggle");
const catalogEmpty = document.querySelector("#catalogEmpty");
const catalogStatus = document.querySelector("#catalogStatus");

let visibleCount = 4;
let onlyFavorites = false;

let favorites = JSON.parse(
    localStorage.getItem("knFavorites")
) || [];

function renderCards() {

    if (!menuLoaded) {
        return;
    }

    catalogGrid.textContent = "";

    const searchText = catalogSearch.value
        .trim()
        .toLowerCase();

    let filteredMenu = menu.filter(function (item) {

        return item.name.toLowerCase().includes(searchText);

    });

    if (onlyFavorites === true) {

        filteredMenu = filteredMenu.filter(function (item) {

            return favorites.includes(item.name);

        });

    }

    const visibleItems = filteredMenu.slice(0, visibleCount);

    visibleItems.forEach(function (item) {

        const card = document.createElement("article");
        card.classList.add("catalog-card");

        const category = document.createElement("p");
        category.classList.add("catalog-category");
        category.textContent = item.category;

        const name = document.createElement("h3");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.classList.add("catalog-price");

        price.textContent =
            item.price.toLocaleString("ru-RU") + " ₽";

        const favoriteButton = document.createElement("button");

        favoriteButton.classList.add("favorite-button");

        favoriteButton.title =
            "Добавить или убрать из избранного";

        if (favorites.includes(item.name)) {

            favoriteButton.textContent = "♥";

        } else {

            favoriteButton.textContent = "♡";

        }

        favoriteButton.addEventListener("click", function () {

            if (favorites.includes(item.name)) {

                favorites = favorites.filter(function (name) {

                    return name !== item.name;

                });

            } else {

                favorites.push(item.name);

            }

            localStorage.setItem(
                "knFavorites",
                JSON.stringify(favorites)
            );

            renderCards();

        });

        card.append(category, name, price, favoriteButton);

        catalogGrid.append(card);

    });

    showMore.hidden = visibleCount >= filteredMenu.length;

    catalogEmpty.hidden = filteredMenu.length !== 0;

}

showMore.addEventListener("click", function () {

    visibleCount = menu.length;

    renderCards();

});

catalogSearch.addEventListener("input", function () {

    visibleCount = 4;

    renderCards();

});

favoritesToggle.addEventListener("click", function () {

    onlyFavorites = !onlyFavorites;

    if (onlyFavorites === true) {

        favoritesToggle.textContent = "Все позиции";

    } else {

        favoritesToggle.textContent = "♡ Избранное";

    }

    visibleCount = 4;

    renderCards();

});

async function loadMenu() {
    catalogStatus.hidden = false;
    catalogStatus.textContent = "Загрузка...";
    showMore.hidden = true;
    catalogEmpty.hidden = true;

    try {
        const res = await fetch("./data.json");

        if (!res.ok) {
            throw new Error("Ошибка загрузки каталога");
        }

        menu = await res.json();
        menuLoaded = true;

        renderCards();

        catalogStatus.hidden = true;

        console.table(menu);

    } catch (error) {
        menuLoaded = false;
        catalogStatus.textContent = "Ошибка: не удалось загрузить каталог";
    }
}

loadMenu();


const feedbackForm = document.querySelector("#feedbackForm");
const feedbackName = document.querySelector("#feedbackName");
const feedbackEmail = document.querySelector("#feedbackEmail");
const feedbackMessage = document.querySelector("#feedbackMessage");

const feedbackNameError = document.querySelector("#feedbackNameError");
const feedbackEmailError = document.querySelector("#feedbackEmailError");
const feedbackMessageError = document.querySelector("#feedbackMessageError");
const feedbackResult = document.querySelector("#feedbackResult");

feedbackForm.addEventListener("submit", function (event) {

    event.preventDefault();

    feedbackNameError.textContent = "";
    feedbackEmailError.textContent = "";
    feedbackMessageError.textContent = "";
    feedbackResult.textContent = "";

    let isValid = true;

    if (feedbackName.value.trim() === "") {

        feedbackNameError.textContent = "Введите ваше имя";

        isValid = false;

    }

    if (feedbackEmail.value.trim() === "") {

        feedbackEmailError.textContent = "Введите email";

        isValid = false;

    } else if (feedbackEmail.validity.typeMismatch) {

        feedbackEmailError.textContent = "Введите корректный email";

        isValid = false;

    }

    if (feedbackMessage.value.trim() === "") {

        feedbackMessageError.textContent = "Введите сообщение";

        isValid = false;

    }

    if (isValid === true) {

        feedbackResult.textContent =
            "Проверка пройдена! Спасибо за обратную связь.";

        feedbackForm.reset();

    }

});


const themeToggle = document.querySelector("#themeToggle");

const savedTheme = localStorage.getItem("knTheme");

if (savedTheme === "dark") {

    document.body.classList.add("dark");

    themeToggle.textContent = "☀ Светлая тема";

}

themeToggle.addEventListener("click", function () {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        localStorage.setItem("knTheme", "dark");

        themeToggle.textContent = "☀ Светлая тема";

    } else {

        localStorage.setItem("knTheme", "light");

        themeToggle.textContent = "☾ Тёмная тема";

    }

});

const mapButton = document.getElementById("mapButton");
const mapStatus = document.getElementById("mapStatus");
const venueMap = document.getElementById("venueMap");

async function loadVenueMap() {
    mapStatus.textContent = "Загрузка...";
    mapButton.disabled = true;

    try {
        let coordinates = JSON.parse(
            localStorage.getItem("knMapCoordinates")
        );

        if (!coordinates) {
            const address = "Москва, 1-й Красногвардейский проезд, 19";

            const url = "https://nominatim.openstreetmap.org/search"
                + "?format=jsonv2&limit=1&q="
                + encodeURIComponent(address);

            const res = await fetch(url);

            if (!res.ok) {
                throw new Error("Ошибка загрузки данных");
            }

            const data = await res.json();

            if (data.length === 0) {
                throw new Error("Адрес не найден");
            }

            coordinates = {
                lat: Number(data[0].lat),
                lon: Number(data[0].lon)
            };

            localStorage.setItem(
                "knMapCoordinates",
                JSON.stringify(coordinates)
            );
        }

        const lat = coordinates.lat;
        const lon = coordinates.lon;

        const bbox = [
            lon - 0.005,
            lat - 0.003,
            lon + 0.005,
            lat + 0.003
        ].join(",");

        venueMap.src =
            "https://www.openstreetmap.org/export/embed.html"
            + "?bbox=" + bbox
            + "&layer=mapnik"
            + "&marker=" + lat + "," + lon;

        venueMap.hidden = false;
        mapButton.hidden = true;
        mapStatus.textContent = "Адрес найден";

    } catch (error) {
        mapStatus.textContent = "Ошибка: " + error.message;
    } finally {
        setTimeout(() => {
            mapButton.disabled = false;
        }, 1000);
    }
}

mapButton.addEventListener("click", loadVenueMap);