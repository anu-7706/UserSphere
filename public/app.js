const $ = (id) => document.getElementById(id);

let token = localStorage.getItem("usersphere_token") || "";
let currentUser = JSON.parse(localStorage.getItem("usersphere_user") || "null");

let mode = "login";
let page = 1;
let searchTimer;

let currentView = "overview";

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");

  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2800);
}

async function api(url, options = {}) {
  const response = await fetch(`/api${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}


// NAVIGATION

function navigate(view) {
  if (!currentUser || !token) return;

  currentView = view === "people" ? "people" : "overview";

  $("overviewView").classList.toggle("hidden", currentView !== "overview");
  $("peopleView").classList.toggle("hidden", currentView !== "people");

  $("navDashboard").classList.toggle("active", currentView === "overview");
  $("navUsers").classList.toggle("active", currentView === "people");

  if (currentView === "overview") {
    $("pageTitle").textContent = "Good things start with people.";
    $("pageSubtitle").textContent = "A clear view of your team, all in one place.";
  } else {
    $("pageTitle").textContent = "Your people, your workspace.";
    $("pageSubtitle").textContent = "Everything you need to manage your team.";
    loadPeople();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("navDashboard").addEventListener("click", () => navigate("overview"));
$("navUsers").addEventListener("click", () => navigate("people"));

$("overviewPeopleBtn").addEventListener("click", () => navigate("people"));
$("quickPeopleBtn").addEventListener("click", () => navigate("people"));

$("quickProfileBtn").addEventListener("click", () => {
  navigate("people");
  setTimeout(() => {
    $("profileSection").scrollIntoView({ behavior: "smooth", block: "center" });
    $("profileName").focus();
  }, 100);
});


// APP VISIBILITY

function showApp() {
  const signedIn = Boolean(token && currentUser);

  $("authPanel").classList.toggle("hidden", signedIn);
  $("dashboard").classList.toggle("hidden", !signedIn);
  $("logoutBtn").classList.toggle("hidden", !signedIn);

  $("userBadge").textContent = signedIn ? currentUser.name : "Guest";

  if (signedIn) {
    $("profileName").value = currentUser.name;
    $("welcomeName").textContent = currentUser.name.split(" ")[0];

    navigate(currentView);
    loadPeople();
  }
}


// LOGIN / REGISTER

function setMode(next) {
  mode = next;

  document.querySelectorAll(".tab").forEach(button => {
    button.classList.toggle("active", button.dataset.tab === mode);
  });

  $("nameLabel").classList.toggle("hidden", mode !== "register");

  $("authSubmit").innerHTML =
    mode === "login"
      ? 'Sign in <span>→</span>'
      : 'Create account <span>→</span>';

  $("authHint").textContent =
    mode === "login"
      ? "New here? Create a member account in seconds."
      : "Already have an account? Choose Sign in.";

  $("name").required = mode === "register";
}

document.querySelectorAll(".tab").forEach(button => {
  button.addEventListener("click", () => setMode(button.dataset.tab));
});

$("authForm").addEventListener("submit", async event => {
  event.preventDefault();

  try {
    const body = {
      email: $("email").value,
      password: $("password").value
    };

    if (mode === "register") {
      body.name = $("name").value;
    }

    const data = await api(
      `/auth/${mode === "login" ? "login" : "register"}`,
      {
        method: "POST",
        body: JSON.stringify(body)
      }
    );

    if (mode === "register") {
      toast(data.message || "Account created. Please sign in.");
      setMode("login");
      $("password").value = "";
      return;
    }

    token = data.token;
    currentUser = data.user;

    localStorage.setItem("usersphere_token", token);
    localStorage.setItem("usersphere_user", JSON.stringify(currentUser));

    currentView = "overview";
    showApp();

    toast("Welcome back, " + currentUser.name + "!");

  } catch (error) {
    toast(error.message);
  }
});


// LOGOUT

$("logoutBtn").addEventListener("click", () => {
  token = "";
  currentUser = null;

  localStorage.removeItem("usersphere_token");
  localStorage.removeItem("usersphere_user");

  currentView = "overview";

  $("authForm").reset();
  setMode("login");
  showApp();

  toast("Signed out.");
});


// HTML SAFETY

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));
}


// PEOPLE DIRECTORY

async function loadPeople() {
  if (!currentUser || !token) return;

  if (currentUser.role !== "admin") {
    $("usersBody").innerHTML =
      '<tr><td colspan="5" class="empty">You are signed in as a member. Your profile is available below.</td></tr>';

    $("peopleCount").textContent = "—";
    $("totalCount").textContent = "—";
    $("activeCount").textContent = "—";
    $("adminCount").textContent = "—";

    $("addUserBtn").classList.add("hidden");
    $("search").disabled = true;
    $("refreshBtn").disabled = true;

    $("pageInfo").textContent = "Member account";
    $("prevPage").disabled = true;
    $("nextPage").disabled = true;

    return;
  }

  $("addUserBtn").classList.remove("hidden");
  $("search").disabled = false;
  $("refreshBtn").disabled = false;

  try {
    const query = new URLSearchParams({
      page,
      limit: 8,
      search: $("search").value.trim()
    });

    const data = await api(`/users?${query}`);

    const users = data.users || [];
    const pagination = data.pagination || {};

    $("peopleCount").textContent = pagination.total ?? 0;
    $("totalCount").textContent = pagination.total ?? 0;

    $("activeCount").textContent =
      users.filter(user => user.status === "active").length;

    $("adminCount").textContent =
      users.filter(user => user.role === "admin").length;

    $("pageInfo").textContent =
      `Page ${pagination.page || 1} of ${Math.max(1, pagination.pages || 1)}`;

    $("prevPage").disabled = page <= 1;
    $("nextPage").disabled = page >= (pagination.pages || 1);

    $("usersBody").innerHTML = users.length
      ? users.map(user => `
        <tr>
          <td>
            <div class="person">
              <span class="avatar">
                ${escapeHtml(user.name.charAt(0).toUpperCase())}
              </span>
              <span>
                <b>${escapeHtml(user.name)}</b>
                <small>${escapeHtml(user.email)}</small>
              </span>
            </div>
          </td>

          <td>${escapeHtml(user.role)}</td>

          <td>
            <span class="pill ${user.status === "inactive" ? "inactive" : ""}">
              ${escapeHtml(user.status)}
            </span>
          </td>

          <td>${user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</td>

          <td>
            <button class="action" data-edit="${escapeHtml(user._id)}" type="button">Edit</button>
            <button class="action" data-delete="${escapeHtml(user._id)}" type="button">Delete</button>
          </td>
        </tr>
      `).join("")
      : '<tr><td colspan="5" class="empty">No people found. Try another search.</td></tr>';

  } catch (error) {
    toast(error.message);
  }
}


// EDIT / DELETE PERSON

$("usersBody").addEventListener("click", async event => {
  const edit = event.target.dataset.edit;
  const del = event.target.dataset.delete;

  if (edit) {
    const row = event.target.closest("tr");
    const cells = row.querySelectorAll("td");

    $("dialogTitle").textContent = "Edit a person";
    $("editId").value = edit;

    $("newName").value = cells[0].querySelector("b").textContent;
    $("newEmail").value = cells[0].querySelector("small").textContent;

    $("newEmail").disabled = true;

    $("newPasswordLabel").classList.add("hidden");
    $("newPassword").required = false;

    $("newRole").value = cells[1].textContent.trim();
    $("newStatus").value = cells[2].textContent.trim();

    $("userDialog").showModal();
  }

  if (del && confirm("Delete this person permanently?")) {
    try {
      await api(`/users/${del}`, { method: "DELETE" });

      toast("Person deleted.");
      loadPeople();

    } catch (error) {
      toast(error.message);
    }
  }
});


// ADD PERSON

$("addUserBtn").addEventListener("click", () => {
  $("userForm").reset();

  $("dialogTitle").textContent = "Add a person";
  $("editId").value = "";

  $("newEmail").disabled = false;

  $("newPasswordLabel").classList.remove("hidden");
  $("newPassword").required = true;

  $("userDialog").showModal();
});


// SAVE PERSON

$("userForm").addEventListener("submit", async event => {
  event.preventDefault();

  const id = $("editId").value;

  const body = {
    name: $("newName").value,
    role: $("newRole").value,
    status: $("newStatus").value
  };

  if (!id) {
    body.email = $("newEmail").value;
    body.password = $("newPassword").value;
  }

  try {
    await api(
      id ? `/users/${id}` : "/users",
      {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(body)
      }
    );

    $("userDialog").close();

    toast(id ? "Person updated." : "Person added.");

    loadPeople();

  } catch (error) {
    toast(error.message);
  }
});


// DIALOG CLOSE

document.querySelector(".close").addEventListener("click", () => {
  $("userDialog").close();
});


// SEARCH

$("search").addEventListener("input", () => {
  clearTimeout(searchTimer);

  searchTimer = setTimeout(() => {
    page = 1;
    loadPeople();
  }, 350);
});


// REFRESH / PAGINATION

$("refreshBtn").addEventListener("click", loadPeople);

$("prevPage").addEventListener("click", () => {
  if (page > 1) {
    page--;
    loadPeople();
  }
});

$("nextPage").addEventListener("click", () => {
  page++;
  loadPeople();
});


// PROFILE UPDATE

$("profileForm").addEventListener("submit", async event => {
  event.preventDefault();

  try {
    const data = await api("/users/me", {
      method: "PATCH",
      body: JSON.stringify({
        name: $("profileName").value
      })
    });

    currentUser.name = data.user.name;

    localStorage.setItem(
      "usersphere_user",
      JSON.stringify(currentUser)
    );

    $("userBadge").textContent = currentUser.name;
    $("welcomeName").textContent = currentUser.name.split(" ")[0];

    toast("Profile updated.");

  } catch (error) {
    toast(error.message);
  }
});


// START APP

setMode("login");
showApp();