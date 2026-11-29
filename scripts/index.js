const MEAL_API =
    "https://www.themealdb.com/api/json/v1/1/";

const DRINK_API =
    "https://www.thecocktaildb.com/api/json/v1/1/";

// true: chỉ hiện đồ uống không cồn (hợp mọi lứa tuổi)
// false: hiện cả đồ uống có cồn, kèm nhãn cảnh báo trên thẻ
const ONLY_NON_ALCOHOLIC = false;

const foodList = document.getElementById("food-list");
const categoryTitle = document.getElementById("category-title");
const loading = document.getElementById("loading");

// Chống lỗi khi đưa dữ liệu API vào HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// API có thể trả về chuỗi ("no data found") thay vì mảng
function toArray(value) {
    return Array.isArray(value) ? value : [];
}

// Hiển thị danh sách món ăn / thức uống
function displayFoods(items, type, emptyText) {
    foodList.innerHTML = "";

    if (!items || items.length === 0) {
        foodList.textContent = emptyText || "Chưa tìm thấy món phù hợp.";
        return;
    }

    items.forEach(item => {
        const card = document.createElement("div");
        card.className = "food-card";

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.name;
        image.loading = "lazy";

        const title = document.createElement("h3");
        title.textContent = item.name;

        card.append(image, title);

        // Nhãn cho đồ uống có cồn (chỉ xuất hiện khi tắt chế độ lọc)
        if (item.alcoholic) {
            const tag = document.createElement("p");
            tag.textContent = "⚠️ Có cồn";
            card.appendChild(tag);
        }

        const button = document.createElement("button");
        button.textContent = "Xem chi tiết";

                button.addEventListener("click", () => {
            window.location.href =
                "detail.html?type=" + type +
                "&id=" + encodeURIComponent(item.id);
        });

        card.appendChild(button);
        foodList.appendChild(card);
    });
}

// 1. LẤY DANH SÁCH MÓN ĂN TỪ DỪA
async function loadMeals() {
    categoryTitle.textContent = "🥥 Món ăn từ dừa";
    loading.textContent = "Đang tải món ăn...";
    foodList.innerHTML = "";

    try {
        const response = await fetch(
            MEAL_API + "filter.php?i=coconut"
        );

        if (!response.ok) throw new Error("API lỗi");

        const data = await response.json();

        const meals = toArray(data.meals).map(item => ({
            id: item.idMeal,
            name: item.strMeal,
            image: item.strMealThumb
        }));

        displayFoods(meals, "meal");

    } catch (error) {
        foodList.textContent = "Không tải được danh sách món ăn.";
        console.error(error);
    } finally {
        loading.textContent = "";
    }
}

// 2. LẤY DANH SÁCH THỨC UỐNG TỪ DỪA
async function loadDrinks() {
    categoryTitle.textContent = "🥤 Thức uống từ dừa";
    loading.textContent = "Đang tải thức uống...";
    foodList.innerHTML = "";

    try {
        // Bước 1: lấy tất cả nguyên liệu, chọn những cái có chữ "coconut"
        const listRes = await fetch(DRINK_API + "list.php?i=list");
        if (!listRes.ok) throw new Error("API lỗi");

        const listData = await listRes.json();

        const coconutIngredients = toArray(listData.drinks)
            .map(item => item.strIngredient1)
            .filter(name => name && name.toLowerCase().includes("coconut"));

        // Xem trong Console (F12) để biết API có những nguyên liệu dừa nào
        console.log("Nguyên liệu dừa tìm được:", coconutIngredients);

        // Bước 2: lấy đồ uống theo từng nguyên liệu dừa, bỏ trùng
        const drinkMap = new Map();

        await Promise.all(
            coconutIngredients.map(async name => {
                const res = await fetch(
                    DRINK_API + "filter.php?i=" + encodeURIComponent(name)
                );
                if (!res.ok) return;

                const data = await res.json();

                toArray(data.drinks).forEach(drink => {
                    drinkMap.set(drink.idDrink, drink);
                });
            })
        );

        // Bước 3: lấy chi tiết để biết đồ uống có cồn hay không
        const details = await Promise.all(
            [...drinkMap.keys()].map(async id => {
                const res = await fetch(
                    DRINK_API + "lookup.php?i=" + encodeURIComponent(id)
                );
                if (!res.ok) return null;

                const result = await res.json();
                return toArray(result.drinks)[0] || null;
            })
        );

        const coconutDrinks = details
            .filter(drink => {
                if (!drink) return false;
                if (!ONLY_NON_ALCOHOLIC) return true;
                return drink.strAlcoholic === "Non alcoholic";
            })
            .map(drink => ({
                id: drink.idDrink,
                name: drink.strDrink,
                image: drink.strDrinkThumb,
                alcoholic: drink.strAlcoholic !== "Non alcoholic"
            }));

        console.log("Số đồ uống hiển thị:", coconutDrinks.length);

        const emptyText = ONLY_NON_ALCOHOLIC
            ? "API chưa có đồ uống dừa không cồn. Bạn có thể đặt ONLY_NON_ALCOHOLIC = false ở đầu file để xem thêm."
            : "Chưa tìm thấy thức uống phù hợp.";

        displayFoods(coconutDrinks, "drink", emptyText);

    } catch (error) {
        foodList.textContent = "Không tải được danh sách thức uống.";
        console.error(error);
    } finally {
        loading.textContent = "";
    }
}

// 3. HIỂN THỊ CHI TIẾT MÓN ĂN / THỨC UỐNG
async function showDetail(id, type) {
    const modal = document.getElementById("detail-modal");
    const content = document.getElementById("detail-content");

    modal.style.display = "block";
    content.textContent = "Đang tải công thức...";

    const api = type === "meal" ? MEAL_API : DRINK_API;

    try {
        const response = await fetch(
            api + "lookup.php?i=" + encodeURIComponent(id)
        );

        if (!response.ok) throw new Error("API lỗi");

        const data = await response.json();

        const item = type === "meal"
            ? toArray(data.meals)[0]
            : toArray(data.drinks)[0];

        if (!item) {
            content.textContent = "Không tìm thấy thông tin món này.";
            return;
        }

        // Lấy danh sách nguyên liệu và định lượng
        let ingredientsHTML = "";

        for (let i = 1; i <= 20; i++) {
            const ingredient = item["strIngredient" + i];
            const measure = item["strMeasure" + i];

            if (ingredient && ingredient.trim()) {
                ingredientsHTML += `
                    <li>
                        ${escapeHTML(ingredient)}
                        - ${escapeHTML(measure || "Tùy lượng")}
                    </li>
                `;
            }
        }

        const instructions = escapeHTML(
            item.strInstructions || "Chưa có hướng dẫn."
        );

        content.innerHTML = `
            <h2>${escapeHTML(item.strMeal || item.strDrink)}</h2>

            <img
                src="${escapeHTML(item.strMealThumb || item.strDrinkThumb)}"
                alt="${escapeHTML(item.strMeal || item.strDrink)}"
            >

            <p><b>Danh mục:</b>
                ${escapeHTML(item.strCategory || "Thức uống")}
            </p>

            <p><b>Xuất xứ:</b>
                ${escapeHTML(item.strArea || "Chưa cập nhật")}
            </p>

            <h3>🧺 Nguyên liệu</h3>

            <ul>
                ${ingredientsHTML || "<li>Chưa cập nhật nguyên liệu</li>"}
            </ul>

            <h3>👨‍🍳 Cách chế biến</h3>

            <p>${instructions.replace(/\r?\n/g, "<br>")}</p>
        `;

    } catch (error) {
        content.textContent = "Không thể tải chi tiết món ăn.";
        console.error(error);
    }
}

// 4. ĐÓNG CỬA SỔ CHI TIẾT
function closeDetail() {
    document.getElementById("detail-modal").style.display = "none";
}

// Mặc định mở danh sách món ăn
loadMeals();    