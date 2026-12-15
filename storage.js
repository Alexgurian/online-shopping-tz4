// storage.js — общие функции localStorage: чтение, запись, профиль, корзина, заказы.
// Ключи os_profile, os_cart, os_orders. Банк хранится отдельно в os_bank (bank.js).

const PROFILE_KEY = "os_profile";
const CART_KEY = "os_cart";
const ORDERS_KEY = "os_orders";

let storageError = "";

// Читает JSON по ключу. При ошибке пишет текст в storageError и возвращает null.
function readStorage(key) {
    try {
        const raw = localStorage.getItem(key);

        if (raw === null) {
            return null;
        }

        return JSON.parse(raw);
    } catch (error) {
        storageError = "Не удалось прочитать сохранённые данные. Начните с пустой корзины.";
        return null;
    }
}

// Сохраняет значение как JSON. Возвращает true/false и не роняет страницу.
function writeStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        storageError = "Не удалось сохранить данные в браузере. Проверьте настройки хранилища.";
        return false;
    }
}

// Загружает учебный профиль; email приводится к нижнему регистру.
function loadProfileFromStorage() {
    const data = readStorage(PROFILE_KEY);

    if (data === null || typeof data !== "object") {
        return null;
    }

    const name = typeof data.name === "string" ? data.name.trim() : "";
    const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";

    if (name === "" || email === "") {
        return null;
    }

    return { name: name, email: email };
}

// Сохраняет только name и email, без пароля и лишних полей.
function saveProfileToStorage(profile) {
    return writeStorage(PROFILE_KEY, {
        name: profile.name,
        email: profile.email
    });
}

// Загружает корзину и отбрасывает битые позиции и товары не из каталога.
function loadCartFromStorage() {
    const data = readStorage(CART_KEY);
    const result = [];

    if (!Array.isArray(data)) {
        return result;
    }

    for (let i = 0; i < data.length; i++) {
        const position = data[i];

        if (position === null || typeof position !== "object") {
            continue;
        }

        const productId = Number(position.productId);
        const quantity = Number(position.quantity);

        if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) {
            continue;
        }

        if (findProduct(productId) === null) {
            continue;
        }

        result.push({ productId: productId, quantity: quantity });
    }

    return result;
}

// Сохраняет текущий массив cart в os_cart.
function saveCartToStorage() {
    return writeStorage(CART_KEY, cart);
}

// Загружает заказы и проверяет поля заказа и вложенных товаров.
function loadOrdersFromStorage() {
    const data = readStorage(ORDERS_KEY);
    const result = [];

    if (!Array.isArray(data)) {
        return result;
    }

    for (let i = 0; i < data.length; i++) {
        const order = data[i];

        if (order === null || typeof order !== "object") {
            continue;
        }

        if (typeof order.id !== "number" || typeof order.userEmail !== "string" || !Array.isArray(order.items)) {
            continue;
        }

        if (typeof order.createdAt !== "string" || typeof order.total !== "number" ||
            typeof order.paymentMethod !== "string" || typeof order.status !== "string") {
            continue;
        }

        let itemsOk = true;

        for (let j = 0; j < order.items.length; j++) {
            const item = order.items[j];

            if (item === null || typeof item !== "object" ||
                typeof item.productId !== "number" || typeof item.name !== "string" ||
                typeof item.price !== "number" || !Number.isInteger(item.quantity) ||
                item.quantity < 1) {
                itemsOk = false;
                break;
            }
        }

        if (!itemsOk) {
            continue;
        }

        result.push(order);
    }

    return result;
}

// Сохраняет историю заказов в os_orders.
function saveOrdersToStorage(list) {
    return writeStorage(ORDERS_KEY, list);
}

// Показывает общую ошибку хранилища над разделами.
function showStorageError() {
    const box = document.querySelector("#storage-message");

    if (storageError === "" || box === null) {
        return;
    }

    box.textContent = storageError;
    box.hidden = false;
}
