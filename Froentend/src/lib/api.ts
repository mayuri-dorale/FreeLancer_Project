const BASE = "http://localhost:5000/api";

async function request(path: string, options?: RequestInit) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

function authHeader() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  login: (email: string, password: string) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),

  register: (firstName: string, lastName: string, email: string, password: string, role: string) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ firstName, lastName, email, password, role }),
    }),

  postProject: (data: {
    title: string;
    category: string;
    description: string;
    budget: number;
    deadline: string;
    skillsRequired: string[];
  }) =>
    request("/projects", {
      method: "POST",
      body: JSON.stringify(data),
    }),

    getProjects: async () => {
    const res = await fetch(`${BASE}/projects`);

    const data = await res.json();

    if (!res.ok) throw new Error(data.message);

    return data;
  },

  getMyProjects: async () => {
    const token = localStorage.getItem("token");

    const res = await fetch(
      `${BASE}/projects/client/my-projects`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await res.json();

    if (!res.ok) throw new Error(data.message);

    return data;
  },

  searchProjects: async (keyword: string) => {
    const res = await fetch(
      `${BASE}/projects/search/${keyword}`
    );

    const data = await res.json();

    return data;
  },
  getProjectsByCategory: async (category: string) => {
  const res = await fetch(
    `${BASE}/projects/category/${category}`
  );

  return await res.json();
},

getProjectsByBudget: async (
  min: number,
  max: number
) => {
  const res = await fetch(
    `${BASE}/projects/budget/${min}/${max}`
  );

  return await res.json();
},
};


