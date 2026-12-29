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




document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || "";
    const posts = window.WONDERSCI_POSTS || [];
    const post = posts.find(p => p.id === id) || posts[0];
    const container = document.getElementById("articleContainer");
    if (!post || !container) return;

    document.title = `${post.title} | WonderSci`;

    const badge = document.createElement("span");
    badge.className = "blog-badge fade-in";
    badge.textContent = `${post.categoryName} • ${post.readTime}`;

    const title = document.createElement("h1");
    title.className = "fade-in";
    title.textContent = post.title;

    container.append(badge, title);

    post.paragraphs.forEach(block => {
        const el = document.createElement(block.type);
        el.className = "fade-in";
        el.textContent = block.text;
        container.appendChild(el);
    });

    const cta = document.createElement("div");
    cta.className = "blog-cta fade-in";
    cta.innerHTML = `
        <a href="product.html?id=${encodeURIComponent(post.relatedProductId)}" class="blog-btn-primary">🧪 Разгледай комплекта</a>
        <a href="igri.html" class="blog-btn-secondary">🎮 Пробвай в играта</a>
    `;
    container.appendChild(cta);

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add("show");
        });
    });
    container.querySelectorAll(".fade-in").forEach(el => observer.observe(el));
});
