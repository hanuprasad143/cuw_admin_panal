export default (initialData = {}) => ({
  items: initialData.items || [],
  search: "",
  perPage: initialData.perPage || 5,
  currentPage: 1,
  filteredItems: [],

  init() {
    this.filteredItems = this.items;
    this.$watch("search", () => {
      this.filterItems();
    });
  },

  filterItems() {
    const query = this.search.toLowerCase();
    this.filteredItems = this.items.filter((item) => {
      return (
        item.name.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query) ||
        item.package.toLowerCase().includes(query)
      );
    });
    this.currentPage = 1;
  },

  get paginatedItems() {
    const start = (this.currentPage - 1) * this.perPage;
    const end = start + this.perPage;
    return this.filteredItems.slice(start, end);
  },

  get totalPages() {
    return Math.ceil(this.filteredItems.length / this.perPage);
  },

  get startIndex() {
    if (this.filteredItems.length === 0) return 0;
    return (this.currentPage - 1) * this.perPage + 1;
  },

  get endIndex() {
    return Math.min(this.currentPage * this.perPage, this.filteredItems.length);
  },

  get pages() {
    const total = this.totalPages;
    const current = this.currentPage;
    const pages = [];

    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else {
      if (current <= 4) {
        for (let i = 1; i <= 5; i++) pages.push(i);
        pages.push("...");
        pages.push(total);
      } else if (current >= total - 3) {
        pages.push(1);
        pages.push("...");
        for (let i = total - 4; i <= total; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(current - 1);
        pages.push(current);
        pages.push(current + 1);
        pages.push("...");
        pages.push(total);
      }
    }
    return pages;
  },

  prev() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  },

  next() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  },

  goToPage(page) {
    if (page !== "...") {
      this.currentPage = page;
    }
  },
});
