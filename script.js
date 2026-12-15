// script.js — состояние страницы и переключение разделов.
// Связывает каталог (catalog.js), корзину (cart.js), кабинет (account.js) и банк (bank.js).

let selectedCategory = "all";
let selectedSort = "none";
let searchQuery = "";
let minPrice = null;
let maxPrice = null;
let selectedId = null;

const categoryButtons = document.querySelectorAll(".cat");
const upButton = document.querySelector("#sort-up");
const downButton = document.querySelector("#sort-down");

const searchInput = document.querySelector("#search");
const priceMinInput = document.querySelector("#price-min");
const priceMaxInput = document.querySelector("#price-max");
const filterMessage = document.querySelector("#filter-message");

const detailsBox = document.querySelector("#details");
const detailsIdInput = document.querySelector("#details-id");
const detailsMessage = document.querySelector("#details-message");
const addButton = document.querySelector("#add-to-cart");

function setMessage(node, text) {
    node.textContent = text;
}

const navButtons = document.querySelectorAll(".nav-button");

// Показывает один раздел и подсвечивает его кнопку в навигации.
function showView(name) {
    const views = document.querySelectorAll(".view");
    const activeName = name === "checkout" ? "cart" : name;

    for (let i = 0; i < views.length; i++) {
        views[i].hidden = views[i].id !== "view-" + name;
    }

    for (let i = 0; i < navButtons.length; i++) {
        if (navButtons[i].getAttribute("data-view") === activeName) {
            navButtons[i].classList.add("active");
        } else {
            navButtons[i].classList.remove("active");
        }
    }

    if (name === "cart") {
        drawCart();
    }

    if (name === "account") {
        drawAccount();
    }

    if (name === "bank") {
        drawBank();
    }

    if (name === "history") {
        drawHistory();
    }

    if (name === "checkout") {
        drawCheckout();
    }

    window.scrollTo(0, 0);
}

// Снимает активную подсветку со всех кнопок категорий.
function clearActive(buttons) {
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove("active");
    }
}

// Читает границу цены: пустая строка — без ограничения.
function readPrice(text) {
    const value = text.trim();

    if (value === "") {
        return null;
    }

    return Number(value);
}

// Проверяет, что граница цены не отрицательная и не NaN/Infinity.
function priceIsValid(value) {
    if (value === null) {
        return true;
    }

    return Number.isFinite(value) && value >= 0;
}

// Применяет поиск и диапазон цен, затем перерисовывает каталог.
function applyFilters() {
    const min = readPrice(priceMinInput.value);
    const max = readPrice(priceMaxInput.value);

    if (!priceIsValid(min) || !priceIsValid(max)) {
        setMessage(filterMessage, "Цена должна быть неотрицательным числом. Проверьте поля «от» и «до».");
        return;
    }

    if (min !== null && max !== null && min > max) {
        setMessage(filterMessage, "Минимальная цена больше максимальной.");
        return;
    }

    searchQuery = searchInput.value.trim();
    minPrice = min;
    maxPrice = max;

    setMessage(filterMessage, "");
    drawList();
}

// Сбрасывает поиск, цену, категорию и сортировку к исходным значениям.
function resetFilters() {
    searchInput.value = "";
    priceMinInput.value = "";
    priceMaxInput.value = "";

    searchQuery = "";
    minPrice = null;
    maxPrice = null;
    selectedCategory = "all";
    selectedSort = "none";

    clearActive(categoryButtons);
    categoryButtons[0].classList.add("active");
    upButton.classList.remove("active");
    downButton.classList.remove("active");

    setMessage(filterMessage, "");
    drawList();
}

// Сбрасывает выбранный товар и возвращает заглушку в блок деталей.
function clearSelection() {
    selectedId = null;
    drawDetails();
}

// Выбирает товар по ID; если ID неверный, показывает ошибку.
function selectProduct(productId) {
    const product = findProduct(productId);

    if (product === null) {
        setMessage(detailsMessage, "Товар с ID " + productId + " не найден.");
        clearSelection();
        return;
    }

    selectedId = productId;
    detailsIdInput.value = String(productId);
    setMessage(detailsMessage, "");
    drawDetails();
}

// Рисует таблицу «Информация о товаре» для выбранного ID.
function drawDetails() {
    detailsBox.textContent = "";

    if (selectedId === null) {
        detailsBox.appendChild(el("p", "empty", "Товар не выбран"));
        return;
    }

    const product = findProduct(selectedId);

    const rows = [
        ["Название", product.name],
        ["ID", String(product.id)],
        ["Категория", product.category],
        ["Цена", priceText(product.price)],
        ["Описание", product.description]
    ];

    for (let i = 0; i < rows.length; i++) {
        const row = document.createElement("div");
        row.className = "detail-row";
        row.appendChild(el("span", "detail-label", rows[i][0]));
        row.appendChild(el("span", "detail-value", rows[i][1]));
        detailsBox.appendChild(row);
    }
}

for (let i = 0; i < categoryButtons.length; i++) {
    categoryButtons[i].addEventListener("click", function () {
        selectedCategory = this.getAttribute("data-cat");
        clearActive(categoryButtons);
        this.classList.add("active");
        drawList();
    });
}

upButton.addEventListener("click", function () {
    selectedSort = "up";
    upButton.classList.add("active");
    downButton.classList.remove("active");
    drawList();
});

downButton.addEventListener("click", function () {
    selectedSort = "down";
    downButton.classList.add("active");
    upButton.classList.remove("active");
    drawList();
});

document.querySelector("#apply").addEventListener("click", applyFilters);
document.querySelector("#reset").addEventListener("click", resetFilters);

document.querySelector("#show-id").addEventListener("click", function () {
    const text = detailsIdInput.value.trim();

    if (text === "") {
        setMessage(detailsMessage, "Введите ID товара.");
        clearSelection();
        return;
    }

    const productId = Number(text);

    if (!Number.isInteger(productId)) {
        setMessage(detailsMessage, "ID должен быть целым числом, например 7.");
        clearSelection();
        return;
    }

    selectProduct(productId);
});

addButton.addEventListener("click", function () {
    if (selectedId === null) {
        setMessage(detailsMessage, "Сначала выберите товар.");
        return;
    }

    if (!addPosition(selectedId)) {
        setMessage(detailsMessage, "Товар не найден в каталоге.");
        return;
    }

    setMessage(detailsMessage, "");
    drawCart();
});

document.querySelector("#clear-cart").addEventListener("click", function () {
    clearCart();
    setMessage(cartMessage, "");
    drawCart();
});

for (let i = 0; i < navButtons.length; i++) {
    navButtons[i].addEventListener("click", function () {
        showView(this.getAttribute("data-view"));
    });
}

document.querySelector("#mini-cart-button").addEventListener("click", function () {
    showView("cart");
});

const savedCart = loadCartFromStorage();

for (let i = 0; i < savedCart.length; i++) {
    cart.push(savedCart[i]);
}

initAccount();
drawList();
drawCart();
drawDetails();
showView("catalog");
showStorageError();
