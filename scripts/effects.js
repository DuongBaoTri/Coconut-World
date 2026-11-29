const list = document.getElementById("food-list");

// Khi thẻ cuộn vào màn hình thì thêm class "show" để chạy hiệu ứng
const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.15 });

// Gắn hiệu ứng cho các thẻ mới được tạo
function revealCards() {
    const cards = list.querySelectorAll(".food-card:not(.reveal)");

    cards.forEach(function (card, i) {
        card.classList.add("reveal");
        // Các thẻ hiện lần lượt, cách nhau 80ms
        card.style.setProperty("--d", (i % 6) * 80 + "ms");
        observer.observe(card);
    });
}

// index.js tạo thẻ sau khi gọi API, nên phải theo dõi danh sách
new MutationObserver(revealCards).observe(list, { childList: true });

revealCards();