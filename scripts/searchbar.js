(function () {
    const input = document.getElementById("search-input");
    const list = document.getElementById("food-list");
    const emptyMessage = document.getElementById("search-empty");

    // Bỏ dấu + chữ thường để gõ "ga" vẫn tìm ra "gà"
    function normalize(text) {
        return text
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d");
    }

    function filterCards() {
        const keyword = normalize(input.value.trim());
        const cards = list.querySelectorAll(".food-card");
        let visible = 0;

        cards.forEach(function (card) {
            const name = normalize(card.querySelector("h3").textContent);
            const match = name.includes(keyword);

            card.hidden = !match;
            if (match) visible++;
        });

        // Chỉ báo "không tìm thấy" khi có thẻ nhưng không thẻ nào khớp
        emptyMessage.hidden = !(cards.length > 0 && visible === 0);
    }

    input.addEventListener("input", filterCards);

    // Khi chuyển Món ăn / Thức uống, danh sách mới vẫn được lọc theo từ khóa
    new MutationObserver(filterCards).observe(list, { childList: true });
})();