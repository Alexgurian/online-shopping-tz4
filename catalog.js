// catalog.js — вывод каталога: карточки, поиск, цена, категория и сортировка.
// Читает товары из data.js, а выбранный товар передаёт в script.js.

const catalogBox = document.querySelector("#catalog");
const counter = document.querySelector("#count");

// Создаёт элемент с классом и текстом; используется во всех модулях.
function el(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
}

// Превращает число в строку с пробелами и знаком рубля: 9650 → «9 650 ₽».
function priceText(price) {
    const digits = String(price);
    let result = "";
    let count = 0;

    for (let i = digits.length - 1; i >= 0; i--) {
        result = digits[i] + result;
        count++;
        if (count % 3 === 0 && i > 0) {
            result = " " + result;
        }
    }

    return result + " ₽";
}

// Оставляет товары выбранной категории; "all" — все.
function getByCategory(category) {
    const result = [];

    for (let i = 0; i < items.length; i++) {
        if (category === "all" || items[i].category === category) {
            result.push(items[i]);
        }
    }

    return result;
}

// Поиск по части названия без учёта регистра.
function filterBySearch(list, query) {
    if (query === "") {
        return list;
    }

    const result = [];
    const lowerQuery = query.toLowerCase();

    for (let i = 0; i < list.length; i++) {
        if (list[i].name.toLowerCase().includes(lowerQuery)) {
            result.push(list[i]);
        }
    }

    return result;
}

// Фильтр по цене: границы включительно, null значит «без ограничения».
function filterByPrice(list, min, max) {
    const result = [];

    for (let i = 0; i < list.length; i++) {
        const price = list[i].price;
        const aboveMin = min === null || price >= min;
        const belowMax = max === null || price <= max;

        if (aboveMin && belowMax) {
            result.push(list[i]);
        }
    }

    return result;
}

// Сортирует копию списка по цене, чтобы не менять исходный массив items.
function sortList(list, sort) {
    const copy = [];

    for (let i = 0; i < list.length; i++) {
        copy.push(list[i]);
    }

    if (sort === "none") {
        return copy;
    }

    copy.sort(function (a, b) {
        if (sort === "up") {
            return a.price - b.price;
        }
        return b.price - a.price;
    });

    return copy;
}

// Собирает все фильтры вместе и возвращает список для показа.
function getVisibleItems() {
    let list = getByCategory(selectedCategory);
    list = filterBySearch(list, searchQuery);
    list = filterByPrice(list, minPrice, maxPrice);
    return sortList(list, selectedSort);
}

// Создаёт карточку товара с кнопкой «Подробнее».
function makeCard(item) {
    const card = document.createElement("div");
    card.className = "card";

    const info = document.createElement("div");
    info.className = "card-info";
    info.appendChild(el("strong", "card-name", item.name));
    info.appendChild(el("span", "card-meta", item.category + " • ID " + item.id));
    card.appendChild(info);

    card.appendChild(el("span", "card-price", priceText(item.price)));

    const button = el("button", "small-button", "Подробнее");
    button.addEventListener("click", function () {
        selectProduct(item.id);
    });
    card.appendChild(button);

    return card;
}

// Перерисовывает каталог и счётчик найденных товаров.
function drawList() {
    const list = getVisibleItems();
    catalogBox.textContent = "";

    if (list.length === 0) {
        catalogBox.textContent = "Товары не найдены";
    } else {
        for (let i = 0; i < list.length; i++) {
            catalogBox.appendChild(makeCard(list[i]));
        }
    }

    counter.textContent = "Найдено: " + list.length;
}
