import Alpine from "alpinejs";

const countiesPage = () => {
  // dev server (port other than 80): webpack proxy -> XAMPP
  // hosted next to the PHP files: relative paths
  const IS_DEV =
    (window.location.port !== "" && window.location.port !== "80") ||
    !/(^|\.)cuftw\.org$/i.test(window.location.hostname);
  const COUNTIES_API = IS_DEV
    ? "/cuw-api/counties_api.php"
    : "../counties_api.php";
  const USERS_API = IS_DEV ? "/cuw-api/users_api.php" : "../users_api.php";
  const SIGNIN_PAGE = "signin.html";
  const DASHBOARD_URL = IS_DEV
    ? "https://cuftw.org/cuwapp/dashboard.php"
    : "../dashboard.php";
  const blank = () => ({ country: "", state: "", county_name: "" });

  return {
    // ---- counties
    counties: [],
    columns: [
      { key: "id", label: "ID" },
      { key: "county_name", label: "County" },
      { key: "state", label: "State" },
      { key: "country", label: "Country" },
      { key: "members", label: "Members" },
    ],
    loading: true,
    error: "",
    forbidden: false,
    flash: "",
    search: "",
    sort: { key: null, asc: true }, // null = server order (country, state, county)
    page: 1,
    perPage: 7,
    dashboardUrl: DASHBOARD_URL,

    // ---- add county form
    formFields: [
      { key: "country", label: "Country", placeholder: "Enter country" },
      { key: "state", label: "State", placeholder: "Enter state" },
      {
        key: "county_name",
        label: "County name",
        placeholder: "Enter county name",
      },
    ],
    form: blank(),
    errors: {},
    formError: "",
    busy: false,
    inputBase:
      "dark:bg-dark-900 shadow-theme-xs focus:border-brand-300 focus:ring-brand-500/10 dark:focus:border-brand-800 h-11 w-full rounded-lg border bg-transparent px-4 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:ring-3 focus:outline-hidden dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30",

    // ---- members of the selected county
    current: null,
    members: [],
    memberColumns: ["User ID", "Name", "Role", "Email", "Phone Number", ""],
    mLoading: false,
    mError: "",
    mSearch: "",
    mPage: 1,
    mPerPage: 7,

    init() {
      this.loadCounties();
    },

    async request(url, opts = {}) {
      const method = opts.method || "GET";
      const response = await fetch(url, {
        method,
        credentials: "include",
        headers:
          method === "POST"
            ? {
                "Content-Type": "application/json",
                "X-Requested-With": "XMLHttpRequest",
              }
            : {},
        body: opts.body ? JSON.stringify(opts.body) : undefined,
      });
      const result = await response.json().catch(() => null);
      return { status: response.status, result };
    },

    async loadCounties() {
      this.loading = true;
      this.error = "";
      try {
        const { status, result } = await this.request(
          COUNTIES_API + "?action=list",
        );
        if (status === 401) {
          window.location.href = SIGNIN_PAGE;
          return;
        }
        if (status === 403) {
          this.forbidden = true;
          return;
        }
        if (!result || !result.success) {
          this.error =
            (result && result.message) ||
            "Could not load counties. Check browser console (F12).";
          return;
        }
        this.counties = result.data.counties;
      } catch (e) {
        console.error("COUNTIES LOAD ERROR:", e);
        this.error =
          "Unable to connect to server. Check browser console (F12).";
      } finally {
        this.loading = false;
      }
    },

    // ---- add county
    resetForm() {
      this.form = blank();
      this.errors = {};
      this.formError = "";
    },

    validate() {
      const e = {};
      if (!this.form.country.trim()) e.country = "Country is required";
      if (!this.form.state.trim()) e.state = "State is required";
      if (!this.form.county_name.trim())
        e.county_name = "County name is required";
      this.errors = e;
      return Object.keys(e).length === 0;
    },

    async addCounty() {
      this.formError = "";
      this.flash = "";
      if (!this.validate()) return;
      this.busy = true;
      try {
        const { status, result } = await this.request(
          COUNTIES_API + "?action=create",
          {
            method: "POST",
            body: this.form,
          },
        );
        if (status === 401) {
          window.location.href = SIGNIN_PAGE;
          return;
        }
        if (status === 403) {
          this.forbidden = true;
          return;
        }
        if (!result || !result.success) {
          this.formError =
            (result && result.message) || "Could not add this county.";
          return;
        }
        this.counties.push(result.data.county);
        this.counties.sort(
          (a, b) =>
            String(a.country).localeCompare(String(b.country)) ||
            String(a.state).localeCompare(String(b.state)) ||
            String(a.county_name).localeCompare(String(b.county_name)),
        );
        this.resetForm();
        this.flash = result.message || "County added";
        setTimeout(() => (this.flash = ""), 4000);
      } catch (e) {
        console.error("ADD COUNTY ERROR:", e);
        this.formError = "Unable to connect to server.";
      } finally {
        this.busy = false;
      }
    },

    // ---- counties table (search / sort / pagination)
    sortBy(key) {
      if (this.sort.key === key) {
        this.sort.asc = !this.sort.asc;
      } else {
        this.sort.key = key;
        this.sort.asc = true;
      }
    },
    filteredCounties() {
      const q = this.search.trim().toLowerCase();
      if (!q) return this.counties;
      return this.counties.filter((c) =>
        [c.county_name, c.state, c.country].some((v) =>
          String(v == null ? "" : v)
            .toLowerCase()
            .includes(q),
        ),
      );
    },
    sortedCounties() {
      const key = this.sort.key;
      if (!key) return this.filteredCounties();
      const dir = this.sort.asc ? 1 : -1;
      return [...this.filteredCounties()].sort(
        (a, b) =>
          dir *
          String(a[key] == null ? "" : a[key]).localeCompare(
            String(b[key] == null ? "" : b[key]),
            undefined,
            { numeric: true, sensitivity: "base" },
          ),
      );
    },
    paginatedCounties() {
      const start = (this.page - 1) * this.perPage;
      return this.sortedCounties().slice(start, start + this.perPage);
    },
    totalPages() {
      return Math.max(
        1,
        Math.ceil(this.filteredCounties().length / this.perPage),
      );
    },
    goToPage(n) {
      if (n >= 1 && n <= this.totalPages()) this.page = n;
    },
    prevPage() {
      if (this.page > 1) this.page--;
    },
    nextPage() {
      if (this.page < this.totalPages()) this.page++;
    },
    startItem() {
      return this.filteredCounties().length === 0
        ? 0
        : (this.page - 1) * this.perPage + 1;
    },
    endItem() {
      return Math.min(this.page * this.perPage, this.filteredCounties().length);
    },

    // ---- members of the selected county
    async viewMembers(c) {
      this.current = c;
      this.members = [];
      this.mError = "";
      this.mSearch = "";
      this.mPage = 1;
      this.mLoading = true;
      this.$nextTick(() => {
        const el = document.getElementById("countyMembers");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });

      const id = c.id;
      try {
        const { status, result } = await this.request(
          USERS_API + "?action=list&county_id=" + encodeURIComponent(id),
        );
        if (!this.current || this.current.id !== id) return; // another county was clicked meanwhile
        if (status === 401) {
          window.location.href = SIGNIN_PAGE;
          return;
        }
        if (!result || !result.success) {
          this.mError =
            (result && result.message) ||
            "Could not load members. Check browser console (F12).";
          return;
        }
        this.members = result.data.users;
      } catch (e) {
        console.error("MEMBERS LOAD ERROR:", e);
        if (this.current && this.current.id === id) {
          this.mError =
            "Unable to connect to server. Check browser console (F12).";
        }
      } finally {
        if (this.current && this.current.id === id) this.mLoading = false;
      }
    },

    closeMembers() {
      this.current = null;
      this.members = [];
    },

    initials(name) {
      const parts = String(name || "?")
        .trim()
        .split(/\s+/);
      const first = parts[0][0] || "";
      const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
      return (first + last).toUpperCase();
    },

    filteredMembers() {
      const q = this.mSearch.trim().toLowerCase();
      if (!q) return this.members;
      return this.members.filter((u) =>
        [u.user_id, u.full_name, u.role_name, u.email, u.mobile_number].some(
          (v) =>
            String(v == null ? "" : v)
              .toLowerCase()
              .includes(q),
        ),
      );
    },
    paginatedMembers() {
      const start = (this.mPage - 1) * this.mPerPage;
      return this.filteredMembers().slice(start, start + this.mPerPage);
    },
    mTotalPages() {
      return Math.max(
        1,
        Math.ceil(this.filteredMembers().length / this.mPerPage),
      );
    },
    mStart() {
      return this.filteredMembers().length === 0
        ? 0
        : (this.mPage - 1) * this.mPerPage + 1;
    },
    mEnd() {
      return Math.min(
        this.mPage * this.mPerPage,
        this.filteredMembers().length,
      );
    },
  };
};

// Register with Alpine here, so index.js only needs to import this file.
// (This module is imported before index.js calls Alpine.start().)
Alpine.data("countiesPage", countiesPage);

export default countiesPage;
