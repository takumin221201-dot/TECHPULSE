async function loadNews() {
    try {
        const response = await fetch("news.json");

        if (!response.ok) {
            throw new Error("ニュースデータを読み込めません");
        }

        const news = await response.json();

        const container = document.querySelector(".news-grid");
        const filterBar = document.querySelector("#category-filter");
        const searchInput = document.querySelector("#news-search");
        const showAllButton = document.querySelector("#show-all");
        const showFavoritesButton = document.querySelector("#show-favorites");

        if (!container || !filterBar || !searchInput ||
            !showAllButton || !showFavoritesButton) {
            throw new Error("HTMLの表示場所が見つかりません");
        }

        const categories = [
            "すべて",
            ...new Set(news.map(item => item.category))
        ];

        let selectedCategory = "すべて";
        let searchWord = "";
        let showFavoritesOnly = false;

        function getFavorites() {
            return JSON.parse(
                localStorage.getItem("techpulse-favorites") || "[]"
            );
        }

        function showNews() {
            container.innerHTML = "";

            const favorites = getFavorites();

            const filteredNews = news.filter(item => {
                const categoryMatch =
                    selectedCategory === "すべて" ||
                    item.category === selectedCategory;

                const searchMatch =
                    item.title.toLowerCase().includes(searchWord.toLowerCase());

                const favoriteMatch =
                    !showFavoritesOnly || favorites.includes(item.link);

                return categoryMatch && searchMatch && favoriteMatch;
            });

            if (filteredNews.length === 0) {
                container.textContent = "該当するニュースがありません。";
                return;
            }

            filteredNews.forEach(item => {
                const card = document.createElement("article");
                card.className = "news-card";

                const category = document.createElement("p");
                category.className = "category";
                category.textContent = item.category;

                const title = document.createElement("h3");
                title.textContent = item.title;
                // 配信元
                // ニュース画像
const image = document.createElement("img");

if (item.image) {
    image.src = item.image;
    image.alt = item.title;
    image.className = "news-image";
    image.loading = "lazy";
}
const source = document.createElement("p");
source.className = "news-source";
source.textContent = "配信元：" + (item.source || "不明");

// 日付
const date = document.createElement("p");
date.className = "news-date";
date.textContent = item.date || "日付不明";

// 概要
const summary = document.createElement("p");
summary.className = "news-summary";
summary.textContent = item.summary || "概要はありません。";

                const link = document.createElement("a");
                link.href = item.link;
                link.textContent = "記事を読む →";
                link.target = "_blank";
                link.rel = "noopener noreferrer";

                const favoriteButton = document.createElement("button");
                favoriteButton.type = "button";

                const isFavorite = favorites.includes(item.link);

                favoriteButton.textContent = isFavorite
                    ? "★ お気に入り登録済み"
                    : "☆ お気に入り";

                favoriteButton.classList.toggle("favorited", isFavorite);

                favoriteButton.addEventListener("click", () => {
                    let updatedFavorites = getFavorites();

                    if (updatedFavorites.includes(item.link)) {
                        updatedFavorites = updatedFavorites.filter(
                            savedLink => savedLink !== item.link
                        );
                    } else {
                        updatedFavorites.push(item.link);
                    }

                    localStorage.setItem(
                        "techpulse-favorites",
                        JSON.stringify(updatedFavorites)
                    );

                    showNews();
                });

                card.append(
    category,
    image,
    title,
    source,
    date,
    summary,
    link,
    favoriteButton
);

container.appendChild(card);
            });
        }

        // カテゴリボタン
        filterBar.innerHTML = "";

        categories.forEach(category => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = category;
            button.dataset.category = category;
            button.className = "filter-button";

            button.addEventListener("click", () => {
                selectedCategory = category;

                filterBar.querySelectorAll("button").forEach(item => {
                    item.classList.toggle(
                        "active",
                        item.dataset.category === category
                    );
                });

                showNews();
            });

            filterBar.appendChild(button);
        });

        // 検索機能
        searchInput.addEventListener("input", event => {
            searchWord = event.target.value.trim();
            showNews();
        });

        // すべてのニュース
        showAllButton.addEventListener("click", () => {
            showFavoritesOnly = false;
            showNews();
        });

        // お気に入り一覧
        showFavoritesButton.addEventListener("click", () => {
            showFavoritesOnly = true;
            showNews();
        });

        filterBar.querySelector('[data-category="すべて"]')
            .classList.add("active");

        showNews();

    } catch (error) {
        console.error("エラー:", error);
    }
}

loadNews();