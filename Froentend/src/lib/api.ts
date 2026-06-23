const BASE =import.meta.env.VITE_API_URL;

async function request(path: string, options?: RequestInit) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

function authHeader(): Record<string, string> {
  const token = localStorage.getItem("token");

  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
}

export const api = {
  login: (email: string, password: string) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),

  register: (
  firstName: string,
  lastName: string,
  email: string,
  password: string,
  role: string,
  skills: string
) =>
  request("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      firstName,
      lastName,
      email,
      password,
      role,
      skills,
    }),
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
      headers: authHeader(),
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
  sendProposal: (data: {
    projectId: string;
    bidAmount: number;
    deliveryTime: string;
    startDate: string;
    phone: string;
    email: string;
    portfolioLink: string;
    linkedinLink: string;
    githubLink: string;
    resumeLink: string;
    coverPageLink: string;
    experience: string;
    availability: string;

  }) =>
    request("/proposals/send", {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify(data),
    }),
  getMyProposals: () =>
    request("/proposals/my-proposals", {
      method: "GET",
      headers: authHeader(),
    }),

  getProjectProposals: (projectId: string) =>
    request(`/proposals/project/${projectId}`, {
      method: "GET",
      headers: authHeader(),
    }),

  acceptProposal: (id: string) =>
    request(`/proposals/accept/${id}`, {
      method: "PUT",
      headers: authHeader(),
    }),

  rejectProposal: (id: string) =>
    request(`/proposals/reject/${id}`, {
      method: "PUT",
      headers: authHeader(),
    }),
  getConversations: () =>
    request("/chat/conversations", {
      method: "GET",
      headers: authHeader(),
    }),

  getMessages: (conversationId: string) =>
    request(
      `/chat/messages/${conversationId}`,
      {
        method: "GET",
        headers: authHeader(),
      }
    ),
    markMessagesRead: (
  conversationId: string
) =>
  request(
    `/chat/read/${conversationId}`,
    {
      method: "PUT",
      headers: authHeader(),
    }
  ),

getNotifications: () =>
  request("/notifications", {
    method: "GET",
    headers: authHeader(),
  }),

markNotificationRead: (id: string) =>
  request(`/notifications/read/${id}`, {
    method: "PUT",
    headers: authHeader(),
  }),

markAllNotificationsRead: () =>
  request("/notifications/read-all", {
    method: "PUT",
    headers: authHeader(),
  }),

  updateProjectProgress: (
  projectId: string,
  progress: number
) =>
  request(
    `/projects/progress/${projectId}`,
    {
      method: "PUT",
      headers: authHeader(),
      body: JSON.stringify({
        progress,
      }),
    }
  ),
  addReview: (data: {
  projectId: string;
  reviewFor: string;
  rating: number;
  comment: string;
}) =>
  request(
    "/reviews/add",
    {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify(data),
    }
  ),

getUserReviews: (
  userId: string
) =>
  request(
    `/reviews/user/${userId}`,
    {
      method: "GET",
      headers: authHeader(),
    }
  ),

getTopRatedFreelancers: () =>
  request(
    "/reviews/top-rated-freelancers"
  ),

getTopRatedClients: () =>
  request(
    "/reviews/top-rated-clients"
  ),  

getReviewSummary: (
  userId: string
) =>
  request(
    `/reviews/summary/${userId}`,
    {
      method: "GET",
      headers: authHeader(),
    }
  ),
 createPaymentOrder: (
  data: {
    projectId: string;
    amount: number;
  }
) =>
  request(
    "/payments/create-order",
    {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify(
        data
      ),
    }
  ),
  verifyPayment: (
  data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }
) =>
  request(
    "/payments/verify",
    {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify(data),
    }
  ),

  releasePayment: (projectId: string) =>
    request(`/payments/release/${projectId}`, {
      method: "PUT",
      headers: authHeader(),
    }),
    getProfile: () =>
  request("/users/profile", {
    method: "GET",
    headers: authHeader(),
  }),
  getPaymentHistory: () =>
  request("/payments/history", {
    headers: authHeader(),
  }),
  getAllFreelancerReviews: () =>
  request(
    "/reviews/all/freelancers"
  ),
  getFreelancerDashboard: () =>
  request(
    "/dashboard/freelancer",
    {
      headers:
        authHeader(),
    }
  ),
  getRecommendedProjects: () =>
  request(
    "/projects/recommended",
    {
      method: "GET",
      headers: authHeader(),
    }
  ),
};


