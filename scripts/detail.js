const MEAL_API =
    "https://www.themealdb.com/api/json/v1/1/";

const DRINK_API =
    "https://www.thecocktaildb.com/api/json/v1/1/";

const content = document.getElementById("detail-content");

// Chưa đăng nhập thì quay về trang đăng nhập
if (!localStorage.getItem("currentUser")) {
    window.location.href = "login.html";
}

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

function toArray(value) {
    return Array.isArray(value) ? value : [];
}

async function loadDetail() {
    // Đọc type và id từ địa chỉ trang: detail.html?type=meal&id=123
    const params = new URLSearchParams(window.location.search);
    const type = params.get("type");
    const id = params.get("id");

    if ((type !== "meal" && type !== "drink") || !/^\d+$/.test(id || "")) {
        content.textContent = "Đường dẫn không hợp lệ.";
        return;
    }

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

        const name = item.strMeal || item.strDrink;
        document.title = name + " - Coconut World";

        // Lấy danh sách nguyên liệu và định lượng
        let ingredientsHTML = "";

        for (let i = 1; i <= 20; i++) {
            const ingredient = item["strIngredient" + i];
            const measure = item["strMeasure" + i];

            if (ingredient && ingredient.trim()) {
                ingredientsHTML += `
                    <li>
                        <span>${escapeHTML(ingredient)}</span>
                        <span class="measure">${escapeHTML(measure || "Tùy lượng")}</span>
                    </li>
                `;
            }
        }

        const instructions = escapeHTML(
            item.strInstructions || "Chưa có hướng dẫn."
        );

        // Nhãn nhỏ: danh mục, xuất xứ (món ăn), có cồn hay không (đồ uống)
        let chipsHTML = `<span class="chip">📂 ${escapeHTML(item.strCategory || "Thức uống")}</span>`;

        if (item.strArea) {
            chipsHTML += `<span class="chip">🌍 ${escapeHTML(item.strArea)}</span>`;
        }

        if (item.strAlcoholic) {
            chipsHTML += `<span class="chip">🍹 ${escapeHTML(item.strAlcoholic)}</span>`;
        }

        content.innerHTML = `
            <div class="detail-card">
                <div class="box box-image">
                    <img
                        src="${escapeHTML(item.strMealThumb || item.strDrinkThumb)}"
                        alt="${escapeHTML(name)}"
                    >
                </div>

                <div class="box box-info">
                    <h2>${escapeHTML(name)}</h2>
                    <div class="chips">${chipsHTML}</div>
                </div>

                <div class="box box-ingredients">
                    <h3>🧺 Nguyên liệu</h3>
                    <ul>
                        ${ingredientsHTML || "<li>Chưa cập nhật nguyên liệu</li>"}
                    </ul>
                </div>

                <div class="box box-steps">
                    <h3>👨‍🍳 Cách chế biến</h3>
                    <p>${instructions.replace(/\r?\n/g, "<br>")}</p>
                </div>
            </div>
        `;

    } catch (error) {
        content.textContent = "Không thể tải chi tiết món ăn.";
        console.error(error);
    }
}

loadDetail();