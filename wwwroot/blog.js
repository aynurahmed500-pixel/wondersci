 
function toggleMenu() {
  var menu = document.getElementById("menu");
  menu.classList.toggle("active");
}
const elements = document.querySelectorAll(".fade-in");

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
        }
    });
});

elements.forEach(element => {
    observer.observe(element);
});


const blogGrid = document.getElementById("blogGrid");
const blogSearch = document.getElementById("blogSearch");
const blogCount = document.getElementById("blogCount");
const noBlogPosts = document.getElementById("noBlogPosts");
const blogCatButtons = document.querySelectorAll(".blog-cat-btn");

let selectedBlogCategory = "all";

const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add("show");
    });
});

function observeFadeElements() {
    document.querySelectorAll(".fade-in").forEach(el => fadeObserver.observe(el));
}

function renderBlogPosts() {
    if (!blogGrid) return;
    const posts = window.WONDERSCI_POSTS || [];
    const term = blogSearch ? blogSearch.value.trim().toLowerCase() : "";

    const visible = posts.filter(post => {
        const matchesCat = selectedBlogCategory === "all" || post.category === selectedBlogCategory;
        const searchable = `${post.title} ${post.excerpt} ${post.categoryName}`.toLowerCase();
        return matchesCat && searchable.includes(term);
    });

    blogGrid.replaceChildren();
    if (blogCount) {
        blogCount.textContent = visible.length + (visible.length === 1 ? " статия" : " статии");
    }
    if (noBlogPosts) noBlogPosts.hidden = visible.length !== 0;

    visible.forEach(post => {
        const card = document.createElement("article");
        card.className = "blog-card fade-in";
        card.style.cursor = "pointer";
        card.addEventListener("click", () => {
            window.location.href = `statia.html?id=${encodeURIComponent(post.id)}`;
        });

        card.innerHTML = `
            <div class="blog-card-visual">${post.image}</div>
            <div class="blog-badge">${post.categoryName} • ${post.readTime}</div>
            <h2 class="blog-card-title">${post.title}</h2>
            <p class="blog-card-excerpt">${post.excerpt}</p>
        `;
        blogGrid.appendChild(card);
    });

    observeFadeElements();
}

blogCatButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        selectedBlogCategory = btn.dataset.category;
        blogCatButtons.forEach(b => b.classList.toggle("active", b === btn));
        renderBlogPosts();
    });
});

if (blogSearch) blogSearch.addEventListener("input", renderBlogPosts);
document.addEventListener("DOMContentLoaded", () => {
    observeFadeElements();
    renderBlogPosts();
});
