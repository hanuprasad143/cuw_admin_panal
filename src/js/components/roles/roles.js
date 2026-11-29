import Alpine from "alpinejs";

const rolesPage = () => {
  // dev server (port other than 80): webpack proxy -> XAMPP
  // hosted next to the PHP files: relative paths
  const IS_DEV =
    (window.location.port !== "" && window.location.port !== "80") ||
    !/(^|\.)cuftw\.org$/i.test(window.location.hostname);
  const API = IS_DEV ? "/cuw-api/roles_api.php" : "../roles_api.php";
  const SIGNIN_PAGE = "signin.html";
  const DASHBOARD_URL = IS_DEV
    ? "https://cuftw.org/cuwapp/dashboard.php"
    : "../dashboard.php";

  return {
    // ---- roles table
    roles: [],
    columns: [
      { key: "id", label: "ID" },
      { key: "role_name", label: "Role name" },
      { key: "role_code", label: "Role code" },
      { key: "created_at", label: "Created" },
    ],
    loading: true,
    error: "",
    forbidden: false,
    flash: "",
    search: "",
    sort: { key: null, asc: true }, // null = server order (by id)
    page: 1,
    perPage: 7,
    dashboardUrl: DASHBOARD_URL,

    // ---- add role form
    roleName: "",
    nameError: "",
    formError: "",
    busy: false,
    inputBase:
      "dark:bg-dark-900 shadow-theme-xs focus:border-brand-300 focus:ring-brand-500/10 dark:focus:border-brand-800 h-11 w-full rounded-lg border bg-transparent px-4 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:ring-3 focus:outline-hidden dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30",

    // ---- delete confirmation
    del: { open: false, role: null, busy: false, error: "" },

    init() {
      this.loadRoles();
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

    async loadRoles() {
      this.loading = true;
      this.error = "";
      try {
        const { status, result } = await this.request(API + "?action=list");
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
            "Could not load roles. Check browser console (F12).";
          return;
        }
        this.roles = result.data.roles;
      } catch (e) {
        console.error("ROLES LOAD ERROR:", e);
        this.error =
          "Unable to connect to server. Check browser console (F12).";
      } finally {
        this.loading = false;
      }
    },

    // ---- add role
    // same rule as roles.php: "County Leader" -> "COUNTY_LEADER"
    generatedCode() {
      return this.roleName
        .trim()
        .replace(/[^a-zA-Z0-9]+/g, "_")
        .toUpperCase()
        .replace(/^_+|_+$/g, "");
    },

    resetForm() {
      this.roleName = "";
      this.nameError = "";
      this.formError = "";
    },

    async addRole() {
      this.formError = "";
      this.flash = "";
      this.nameError = "";
      if (!this.generatedCode()) {
        this.nameError = "Role name is required";
        return;
      }
      this.busy = true;
      try {
        const { status, result } = await this.request(API + "?action=create", {
          method: "POST",
          body: { role_name: this.roleName.trim() },
        });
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
            (result && result.message) || "Could not create this role.";
          return;
        }
        this.roles.push(result.data.role);
        this.resetForm();
        this.flash = result.message || "Role created";
        setTimeout(() => (this.flash = ""), 4000);
      } catch (e) {
        console.error("ADD ROLE ERROR:", e);
        this.formError = "Unable to connect to server.";
      } finally {
        this.busy = false;
      }
    },

    // ---- delete role
    askDelete(r) {
      this.del = { open: true, role: r, busy: false, error: "" };
    },

    async deleteRole() {
      const r = this.del.role;
      this.del.busy = true;
      this.del.error = "";
      try {
        const { status, result } = await this.request(API + "?action=delete", {
          method: "POST",
          body: { id: r.id },
        });
        if (status === 401) {
          window.location.href = SIGNIN_PAGE;
          return;
        }
        if (!result || !result.success) {
          this.del.error =
            (result && result.message) || "Could not delete this role.";
          return;
        }
        this.roles = this.roles.filter((x) => x.id !== r.id);
        if (this.page > this.totalPages()) this.page = this.totalPages();
        this.del.open = false;
        this.flash = result.message || "Role deleted";
        setTimeout(() => (this.flash = ""), 4000);
      } catch (e) {
        console.error("DELETE ROLE ERROR:", e);
        this.del.error = "Unable to connect to server.";
      } finally {
        this.del.busy = false;
      }
    },

    // ---- table (search / sort / pagination)
    fmtDate(v) {
      if (!v) return "-";
      const d = new Date(String(v).replace(" ", "T"));
      return isNaN(d)
        ? v
        : d.toLocaleString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          });
    },
    sortBy(key) {
      if (this.sort.key === key) {
        this.sort.asc = !this.sort.asc;
      } else {
        this.sort.key = key;
        this.sort.asc = true;
      }
    },
    filteredRoles() {
      const q = this.search.trim().toLowerCase();
      if (!q) return this.roles;
      return this.roles.filter((r) =>
        [r.role_name, r.role_code].some((v) =>
          String(v == null ? "" : v)
            .toLowerCase()
            .includes(q),
        ),
      );
    },
    sortedRoles() {
      const key = this.sort.key;
      if (!key) return this.filteredRoles();
      const dir = this.sort.asc ? 1 : -1;
      return [...this.filteredRoles()].sort(
        (a, b) =>
          dir *
          String(a[key] == null ? "" : a[key]).localeCompare(
            String(b[key] == null ? "" : b[key]),
            undefined,
            { numeric: true, sensitivity: "base" },
          ),
      );
    },
    paginatedRoles() {
      const start = (this.page - 1) * this.perPage;
      return this.sortedRoles().slice(start, start + this.perPage);
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredRoles().length / this.perPage));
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
      return this.filteredRoles().length === 0
        ? 0
        : (this.page - 1) * this.perPage + 1;
    },
    endItem() {
      return Math.min(this.page * this.perPage, this.filteredRoles().length);
    },
  };
};

// Register with Alpine here, so index.js only needs to import this file.
Alpine.data("rolesPage", rolesPage);

export default rolesPage;
