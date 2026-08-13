(() => {
  const article = document.querySelector(".knowledge-prose");
  const toc = document.getElementById("knowledge-toc");
  const outline = document.querySelector(".knowledge-outline");

  if (article && toc) {
    const headings = [...article.querySelectorAll("h1, h2, h3")];
    const seen = new Map();
    const slugify = (text) => {
      const base = text.trim().toLowerCase()
        .replace(/[^\p{Letter}\p{Number}\s-]/gu, "")
        .replace(/\s+/g, "-") || "section";
      const count = seen.get(base) || 0;
      seen.set(base, count + 1);
      return count ? `${base}-${count + 1}` : base;
    };

    headings.forEach((heading) => {
      if (!heading.id) heading.id = slugify(heading.textContent);
      const link = document.createElement("a");
      link.href = `#${heading.id}`;
      link.textContent = heading.textContent;
      link.className = `toc-${heading.tagName.toLowerCase()}`;
      toc.appendChild(link);
    });

    if (!headings.length) outline?.classList.add("is-empty");

    if ("IntersectionObserver" in window && headings.length) {
      const links = [...toc.querySelectorAll("a")];
      const observer = new IntersectionObserver((entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (!current) return;
        links.forEach((link) => link.classList.toggle("active", link.hash === `#${current.target.id}`));
      }, { rootMargin: "-18% 0px -72%", threshold: 0 });
      headings.forEach((heading) => observer.observe(heading));
    }
  }

  const search = document.getElementById("knowledge-search");
  const treeLinks = [...document.querySelectorAll(".knowledge-tree-link")];
  search?.addEventListener("input", () => {
    const keyword = search.value.trim().toLowerCase();
    treeLinks.forEach((link) => {
      link.hidden = Boolean(keyword) && !link.textContent.toLowerCase().includes(keyword);
    });
    document.querySelectorAll(".knowledge-tree-group").forEach((group) => {
      if (keyword) group.open = true;
      const visible = [...group.querySelectorAll(".knowledge-tree-link")].some((link) => !link.hidden);
      group.hidden = Boolean(keyword) && !visible;
    });
  });
})();
