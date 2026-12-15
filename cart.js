// cart.js — корзина: массив позиций {productId, quantity}.
// Товары и цены берёт из data.js, сохраняет корзину через storage.js, рисует блок #cart.

const cart = [];

const cartBox = document.querySelector("#cart");
const cartPositions = document.querySelector("#cart-positions");
const cartUnits = document.querySelector("#cart-units");
const cartTotal = document.querySelector("#cart-total");
const cartMessage = document.querySelector("#cart-message");

// Ищет товар в каталоге по ID.
function findProduct(productId) {
    for (let i = 0; i < items.length; i++) {
        if (items[i].id === productId) {
            return items[i];
        }
    }

    return null;
}

// Сохраняет корзину после изменения; при ошибке показывает общее сообщение.
function persistCart() {
    if (!saveCartToStorage()) {
        showStorageError();
    }
}

// Ищет позицию корзины по ID товара.
function findPosition(productId) {
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].productId === productId) {
            return cart[i];
        }
    }

    return null;
}

// Добавляет товар в корзину; если он уже есть, увеличивает количество.
function addPosition(productId) {
    if (findProduct(productId) === null) {
        return false;
    }

    const position = findPosition(productId);

    if (position === null) {
        cart.push({ productId: productId, quantity: 1 });
    } else {
        position.quantity++;
    }

    persistCart();
    return true;
}

// Меняет количество на delta; при нуле удаляет позицию.
function changeQuantity(productId, delta) {
    const position = findPosition(productId);

    if (position === null) {
        return false;
    }

    position.quantity += delta;

    if (position.quantity < 1) {
        removePosition(productId);
    } else {
        persistCart();
    }

    return true;
}

// Удаляет позицию из корзины.
function removePosition(productId) {
    const position = findPosition(productId);

    if (position === null) {
        return false;
    }

    const index = cart.indexOf(position);
    cart.splice(index, 1);
    persistCart();
    return true;
}

// Очищает корзину целиком и сохраняет пустой массив.
function clearCart() {
    cart.length = 0;
    persistCart();
}

// Обновляет бейдж в навигации и короткую сводку корзины над каталогом.
function updateCartSummary(positions, units, total) {
    const badge = document.querySelector("#cart-badge");
    const miniPositions = document.querySelector("#mini-positions");
    const miniUnits = document.querySelector("#mini-units");
    const miniTotal = document.querySelector("#mini-total");

    if (badge !== null) {
        badge.textContent = String(units);
    }

    if (miniPositions !== null) {
        miniPositions.textContent = String(positions);
    }

    if (miniUnits !== null) {
        miniUnits.textContent = String(units);
    }

    if (miniTotal !== null) {
        miniTotal.textContent = priceText(total);
    }
}

// Кнопка «−» в строке корзины.
function makeMinusButton(productId) {
    const button = el("button", "small-button", "−");
    button.addEventListener("click", function () {
        changeQuantity(productId, -1);
        setMessage(cartMessage, "");
        drawCart();
    });
    return button;
}

// Кнопка «+» в строке корзины.
function makePlusButton(productId) {
    const button = el("button", "small-button", "+");
    button.addEventListener("click", function () {
        changeQuantity(productId, 1);
        setMessage(cartMessage, "");
        drawCart();
    });
    return button;
}

// Кнопка «Удалить» в строке корзины.
function makeRemoveButton(productId) {
    const button = el("button", "small-button danger", "Удалить");
    button.addEventListener("click", function () {
        removePosition(productId);
        setMessage(cartMessage, "");
        drawCart();
    });
    return button;
}

// Строка корзины: название, ID, цена × количество и кнопки действий.
function makeCartRow(product, position, sum) {
    const row = document.createElement("div");
    row.className = "cart-row";
    row.setAttribute("data-id", String(product.id));

    const info = document.createElement("div");
    info.className = "cart-info";
    info.appendChild(el("strong", "cart-name", product.name));
    info.appendChild(el("span", "cart-meta",
        "ID " + product.id + " • " + priceText(product.price) +
        " × " + position.quantity + " = " + priceText(sum)));
    row.appendChild(info);

    const actions = document.createElement("div");
    actions.className = "cart-actions";
    actions.appendChild(makeMinusButton(product.id));
    actions.appendChild(makePlusButton(product.id));
    actions.appendChild(makeRemoveButton(product.id));
    row.appendChild(actions);

    return row;
}

// Перерисовывает корзину и считает позиции, единицы и общий итог.
function drawCart() {
    cartBox.textContent = "";

    let units = 0;
    let total = 0;

    if (cart.length === 0) {
        cartBox.appendChild(el("p", "empty", "Корзина пуста"));
    }

    for (let i = 0; i < cart.length; i++) {
        const position = cart[i];
        const product = findProduct(position.productId);
        const sum = product.price * position.quantity;

        units += position.quantity;
        total += sum;

        cartBox.appendChild(makeCartRow(product, position, sum));
    }

    cartPositions.textContent = "Позиций: " + cart.length;
    cartUnits.textContent = "Единиц: " + units;
    cartTotal.textContent = "Итого: " + priceText(total);
    updateCartSummary(cart.length, units, total);
}
