const RecipeApp = (() => {

    // ---------- DATA ----------
    const recipes = [
        {
            id: 1,
            title: "Pasta",
            difficulty: "easy",
            time: 20,
            ingredients: ["pasta", "salt", "water"],
            steps: ["Boil water", "Add pasta", "Cook 10 minutes"]
        },
        {
            id: 2,
            title: "Fried Rice",
            difficulty: "medium",
            time: 30,
            ingredients: ["rice", "oil", "vegetables"],
            steps: [
                "Cook rice",
                {
                    text: "Prepare vegetables",
                    substeps: ["Chop veggies", "Heat pan", "Fry"]
                },
                "Mix everything"
            ]
        }
    ];

    // ---------- STATE ----------
    let currentFilter = "all";
    let currentSort = "none";
    let searchQuery = "";
    let favorites = JSON.parse(localStorage.getItem("recipeFavorites")) || [];

    // ---------- DOM ----------
    const container = document.getElementById("recipe-container");
    const filterButtons = document.querySelectorAll("[data-filter]");
    const sortButtons = document.querySelectorAll("[data-sort]");
    const searchInput = document.getElementById("search-input");
    const clearBtn = document.getElementById("clear-search");
    const counter = document.getElementById("recipe-counter");

    // ---------- PURE FUNCTIONS ----------
    const applySearch = (data) => {
        if (!searchQuery) return data;
        const q = searchQuery.toLowerCase();

        return data.filter(r =>
            r.title.toLowerCase().includes(q) ||
            r.ingredients.some(i => i.toLowerCase().includes(q))
        );
    };

    const applyFilter = (data) => {
        switch (currentFilter) {
            case "easy":
            case "medium":
            case "hard":
                return data.filter(r => r.difficulty === currentFilter);
            case "quick":
                return data.filter(r => r.time < 30);
            case "favorites":
                return data.filter(r => favorites.includes(r.id));
            default:
                return data;
        }
    };

    const applySort = (data) => {
        const copy = [...data];
        if (currentSort === "name") {
            return copy.sort((a, b) => a.title.localeCompare(b.title));
        }
        if (currentSort === "time") {
            return copy.sort((a, b) => a.time - b.time);
        }
        return copy;
    };

    // ---------- RENDER ----------
    const renderSteps = (steps) => {
        return steps.map(step => {
            if (typeof step === "string") {
                return `<li>${step}</li>`;
            }
            return `
                <li>
                    ${step.text}
                    <ul>${renderSteps(step.substeps)}</ul>
                </li>
            `;
        }).join("");
    };

    const createCard = (recipe) => {
        const favActive = favorites.includes(recipe.id) ? "active" : "";

        return `
        <div class="recipe-card">
            <h3>${recipe.title}</h3>
            <p>Difficulty: ${recipe.difficulty}</p>
            <p>Time: ${recipe.time} min</p>

            <span class="favorite ${favActive}" data-id="${recipe.id}">❤</span>

            <button data-toggle="steps" data-id="${recipe.id}">Show Steps</button>
            <div class="steps-container" id="steps-${recipe.id}">
                <ul>${renderSteps(recipe.steps)}</ul>
            </div>

            <button data-toggle="ingredients" data-id="${recipe.id}">Show Ingredients</button>
            <div class="ingredients-container" id="ingredients-${recipe.id}">
                <ul>
                    ${recipe.ingredients.map(i => `<li>${i}</li>`).join("")}
                </ul>
            </div>
        </div>
        `;
    };

    const render = (data) => {
        container.innerHTML = data.map(createCard).join("");
        counter.textContent = `Showing ${data.length} of ${recipes.length} recipes`;
    };

    // ---------- UPDATE FLOW ----------
    const updateDisplay = () => {
        let data = recipes;
        data = applySearch(data);
        data = applyFilter(data);
        data = applySort(data);
        render(data);
    };

    // ---------- FAVORITES ----------
    const toggleFavorite = (id) => {
        id = Number(id);
        if (favorites.includes(id)) {
            favorites = favorites.filter(f => f !== id);
        } else {
            favorites.push(id);
        }
        localStorage.setItem("recipeFavorites", JSON.stringify(favorites));
        updateDisplay();
    };

    // ---------- EVENTS ----------
    const handleContainerClick = (e) => {
        if (e.target.classList.contains("favorite")) {
            toggleFavorite(e.target.dataset.id);
        }

        if (e.target.dataset.toggle) {
            const id = e.target.dataset.id;
            const type = e.target.dataset.toggle;
            const el = document.getElementById(`${type}-${id}`);
            el.classList.toggle("visible");
        }
    };

    filterButtons.forEach(btn =>
        btn.addEventListener("click", () => {
            currentFilter = btn.dataset.filter;
            updateDisplay();
        })
    );

    sortButtons.forEach(btn =>
        btn.addEventListener("click", () => {
            currentSort = btn.dataset.sort;
            updateDisplay();
        })
    );

    let debounceTimer;
    searchInput.addEventListener("input", () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            searchQuery = searchInput.value;
            updateDisplay();
        }, 300);
    });

    clearBtn.addEventListener("click", () => {
        searchInput.value = "";
        searchQuery = "";
        updateDisplay();
    });

    container.addEventListener("click", handleContainerClick);

    // ---------- INIT ----------
    const init = () => {
        updateDisplay();
        console.log("RecipeApp Ready ✅");
    };

    return { init };

})();

document.addEventListener("DOMContentLoaded", RecipeApp.init);
