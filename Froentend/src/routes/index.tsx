import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

export const Route = createFileRoute("/")({
  component: FreilancePage,
  head: () => ({
    meta: [
      { title: "Freilance — Freelance Marketplace" },
      { name: "description", content: "Connect with top freelancers and clients worldwide." },
    ],
  }),
});

type PageId =
  | "home"
  | "browse"
  | "client"
  | "freelancer"
  | "proposals"
  | "chat"
  | "payment"
  | "tracking"
  | "reviews"
  | "auth";

const CLIENT_TABS = [
  { id: "client", label: "📋 Projects" },
  { id: "proposals", label: "📨 Proposals" },
  { id: "chat", label: "💬 Chat" },
  { id: "payment", label: "💳 Payments" },
  { id: "reviews", label: "⭐ Reviews" },
];

const FREELANCER_TABS = [
  { id: "home", label: "🏠 Dashboard" },
  { id: "browse", label: "🔍 Browse Jobs" },
  { id: "proposals", label: "📨 My Proposals" },
  { id: "chat", label: "💬 Chat" },
  { id: "tracking", label: "📊 Tracking" },
  { id: "payment", label: "💳 Payments" },
  { id: "reviews", label: "⭐ Reviews" },
  { id: "freelancer", label: "👤 Profile" },
];

function Bars({ data, color = "var(--primary)" }: { data: number[]; color?: string }) {
  const max = useMemo(() => Math.max(...data), [data]);
  return (
    <div className="earn-chart">
      {data.map((v, i) => (
        <div className="bar-wrap" key={i}>
          <div
            className="bar"
            style={{ background: color, height: Math.round((v / max) * 70) + "px" }}
          />
        </div>
      ))}
    </div>
  );
}

function FreilancePage() {
  const [page, setPage] = useState<PageId>("auth");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<"client" | "freelancer">("freelancer");
  const [loggedInRole, setLoggedInRole] = useState<"client" | "freelancer" | null>(null);
  const [activeChip, setActiveChip] = useState("All");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register form
  const [regFirst, setRegFirst] = useState("");
  const [regLast, setRegLast] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");

  // Project post form
  const [projTitle, setProjTitle] = useState("");
  const [projCategory, setProjCategory] = useState("Web Development");
  const [projDesc, setProjDesc] = useState("");
  const [projBudget, setProjBudget] = useState("");
  const [projDeadline, setProjDeadline] = useState("");
  const [projSkills, setProjSkills] = useState("");
  const [projLoading, setProjLoading] = useState(false);
  const [projMsg, setProjMsg] = useState("");

  //search state
  const [searchKeyword, setSearchKeyword] =useState("");
  
const [projects, setProjects] = useState<any[]>([]);
const [loadingProjects, setLoadingProjects] = useState(false);

const [myProjects, setMyProjects] = useState<any[]>([]);




const [selectedCategory, setSelectedCategory] =
  useState("All");

const [selectedBudget, setSelectedBudget] =
  useState("All budgets");

  const NAV_TABS =
    loggedInRole === "client"
      ? CLIENT_TABS
      : FREELANCER_TABS;

  const handleLogin = async () => {
    setAuthError("");
    setAuthLoading(true);
    try {
      const data = await api.login(loginEmail, loginPassword);
      localStorage.setItem("token", data.token);
      setLoggedInRole(data.role);
      // Login
setPage(data.role === "client" ? "client" : "home");

// Register
setPage(data.role === "client" ? "client" : "home");
    } catch (e: any) {
      setAuthError(e.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async () => {
    setAuthError("");
    setAuthLoading(true);
    try {
      const data = await api.register(regFirst, regLast, regEmail, regPassword, role);
      localStorage.setItem("token", data.token);
      setLoggedInRole(data.role);
      setPage(data.role === "client" ? "client" : "home");
    } catch (e: any) {
      setAuthError(e.message);
    } finally {
      setAuthLoading(false);
    }
  };
  

const handleSearch = async () => {
  try {

    if (!searchKeyword.trim()) {

      const data = await api.getProjects();

      setProjects(data.projects);

      return;
    }

    const data =
      await api.searchProjects(searchKeyword);

    setProjects(data.projects);

  } catch (err) {
    console.log(err);
  }
};
const handleCategoryFilter = async (
  category: string
) => {

  setSelectedCategory(category);

  try {

    if (category === "All") {

      const data = await api.getProjects();

      setProjects(data.projects);

      return;
    }

    const data =
      await api.getProjectsByCategory(category);

    setProjects(data.projects);

  } catch (err) {
    console.log(err);
  }
};

const handleBudgetFilter = async (
  value: string
) => {

  setSelectedBudget(value);

  try {

    if (value === "All budgets") {

      const data = await api.getProjects();

      setProjects(data.projects);

      return;
    }

    let min = 0;
    let max = 999999999;

    switch (value) {

      case "Under ₹10k":
        min = 0;
        max = 10000;
        break;

      case "₹10k-50k":
        min = 10000;
        max = 50000;
        break;

      case "₹50k+":
        min = 50000;
        max = 999999999;
        break;
    }

    const data =
      await api.getProjectsByBudget(min, max);

    setProjects(data.projects);

  } catch (err) {
    console.log(err);
  }
};


  const handlePostProject = async () => {
    setProjMsg("");
    setProjLoading(true);
    try {
      await api.postProject({
        title: projTitle,
        category: projCategory,
        description: projDesc,
        budget: Number(projBudget),
        deadline: projDeadline,
        skillsRequired: projSkills.split(",").map((s) => s.trim()).filter(Boolean),
      });
      setProjMsg("✅ Project posted successfully!");
      setProjTitle(""); setProjDesc(""); setProjBudget(""); setProjDeadline(""); setProjSkills("");
    } catch (e: any) {
      setProjMsg("❌ " + e.message);
    } finally {
      setProjLoading(false);
    }
  };
  //fetch projects
  useEffect(() => {
  const fetchProjects = async () => {
  try {
    setLoadingProjects(true);

    const data = await api.getProjects();

    console.log("Projects API Response:", data);

    setProjects(data.projects);

  } catch (err) {
    console.error("Fetch Projects Error:", err);
  } finally {
    setLoadingProjects(false);
  }
};
  if (page === "browse") {
    fetchProjects();
  }
}, [page]);

//fetch individual projects
useEffect(() => {
  const fetchMyProjects = async () => {
    try {

      const data = await api.getMyProjects();

      setMyProjects(data.projects);

    } catch (err) {
      console.log(err);
    }
  };

  if (
    page === "client" &&
    loggedInRole === "client"
  ) {
    fetchMyProjects();
  }
}, [page, loggedInRole]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [page]);

  const chips = [
  "All",
  "Web Development",
  "Mobile App",
  "UI/UX Design",
  "AI/ML",
];

  return (
    <div className="app">
      <style>{CSS}</style>

      {loggedInRole && (
        <nav className="nav">
          <div className="nav-logo" onClick={() => setPage(loggedInRole === "client" ? "client" : "home")}>
            Frei<span>lance</span>
          </div>
          <div className="nav-tabs">
            {NAV_TABS.map((t) => (
  <button
    key={t.id}
    className={`nav-tab ${page === t.id ? "active" : ""}`}
    onClick={() => setPage(t.id as PageId)}
  >
    {t.label}
  </button>
))}
          </div>
          <div className="nav-right">
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "var(--accent-light)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              🔔
            </div>
            <div className="avatar">AK</div>
          </div>
        </nav>
      )}

      {/* HOME */}
      {page === "home" && (
        <div className="page active">
          <div
            style={{
              background: "linear-gradient(135deg,#1D4ED8 0%,#1e40af 100%)",
              borderRadius: 16,
              padding: "28px 28px 24px",
              marginBottom: 20,
              color: "white",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                right: -20,
                top: -20,
                width: 160,
                height: 160,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.06)",
              }}
            />
            <div
              style={{
                position: "absolute",
                right: 40,
                top: 20,
                width: 80,
                height: 80,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.05)",
              }}
            />
            <p
              style={{
                fontSize: 12,
                fontWeight: 500,
                opacity: 0.7,
                marginBottom: 6,
                textTransform: "uppercase",
                letterSpacing: ".06em",
              }}
            >
              Good morning
            </p>
            <h1
              style={{
                fontSize: 24,
                fontWeight: 600,
                fontFamily: "'Fraunces', serif",
                marginBottom: 4,
              }}
            >
              Arjun Kulkarni
            </h1>
            <p style={{ fontSize: 13, opacity: 0.75, marginBottom: 20 }}>
              Full-stack Developer · Level 2
            </p>
            <div style={{ display: "flex", gap: 20 }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>₹1,24,500</div>
                <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>Total Earned</div>
              </div>
              <div style={{ width: 1, background: "rgba(255,255,255,.2)" }} />
              <div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>34</div>
                <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>Projects Done</div>
              </div>
              <div style={{ width: 1, background: "rgba(255,255,255,.2)" }} />
              <div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>4.9 ⭐</div>
                <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>Avg Rating</div>
              </div>
            </div>
          </div>

          <div className="grid4 mb20">
            <div className="stat">
              <div className="stat-label">Active Projects</div>
              <div className="stat-value">3</div>
              <div className="stat-sub stat-green">↑ 1 this week</div>
            </div>
            <div className="stat">
              <div className="stat-label">Open Proposals</div>
              <div className="stat-value">7</div>
              <div className="stat-sub">Awaiting reply</div>
            </div>
            <div className="stat">
              <div className="stat-label">Unread Messages</div>
              <div className="stat-value">12</div>
              <div className="stat-sub stat-red">3 urgent</div>
            </div>
            <div className="stat">
              <div className="stat-label">Pending Payment</div>
              <div className="stat-value">₹18,200</div>
              <div className="stat-sub">In escrow</div>
            </div>
          </div>

          <div className="cols">
            <div className="col-main">
              <div className="card mb16">
                <div className="section-head">
                  <div>
                    <div className="section-title">Recommended Projects</div>
                    <div className="section-sub">Based on your React + Node.js skills</div>
                  </div>
                  <button className="btn btn-sm" onClick={() => setPage("browse")}>
                    View all →
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div className="proj-card" onClick={() => setPage("browse")}>
                    <div className="flex-between mb8">
                      <div className="proj-title">E-commerce Admin Dashboard (React)</div>
                      <span className="badge badge-green">New</span>
                    </div>
                    <div className="proj-desc">
                      Need a responsive admin dashboard with analytics, product management, order
                      tracking using React + Recharts.
                    </div>
                    <div className="proj-meta">
                      <span>💰 ₹25,000 – ₹40,000</span>
                      <span>⏱ 3 weeks</span>
                      <span>📌 12 proposals</span>
                      <span>🏷️ React, Node.js</span>
                    </div>
                  </div>
                  <div className="proj-card" onClick={() => setPage("browse")}>
                    <div className="flex-between mb8">
                      <div className="proj-title">Node.js REST API with JWT Auth</div>
                      <span className="badge badge-amber">Urgent</span>
                    </div>
                    <div className="proj-desc">
                      Build a complete REST API backend with user auth, role management, and
                      MongoDB integration.
                    </div>
                    <div className="proj-meta">
                      <span>💰 ₹15,000 – ₹22,000</span>
                      <span>⏱ 10 days</span>
                      <span>📌 5 proposals</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="section-head mb12">
                  <div className="section-title">Monthly Earnings</div>
                  <div className="badge badge-green">+23% vs last month</div>
                </div>
                <Bars data={[14000, 22000, 16000, 28000, 19000, 32000, 18200]} />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 11,
                    color: "var(--text3)",
                    marginTop: 4,
                  }}
                >
                  <span>Nov</span>
                  <span>Dec</span>
                  <span>Jan</span>
                  <span>Feb</span>
                  <span>Mar</span>
                  <span>Apr</span>
                  <span>May</span>
                </div>
              </div>
            </div>
            <div className="col-side" style={{ width: 240 }}>
              <div className="card mb16">
                <div className="section-title mb12">Active Projects</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div>
                    <div className="flex-between mb8">
                      <span className="text-sm font-semibold">TechStore Dashboard</span>
                      <span className="badge badge-blue">In Progress</span>
                    </div>
                    <div className="prog-bar">
                      <div className="prog-fill" style={{ width: "68%" }} />
                    </div>
                    <div className="flex-between mt8 text-xs text-muted2">
                      <span>68% complete</span>
                      <span>Due Jun 1</span>
                    </div>
                  </div>
                  <div style={{ borderTop: ".5px solid var(--border)", paddingTop: 12 }}>
                    <div className="flex-between mb8">
                      <span className="text-sm font-semibold">API Integration</span>
                      <span className="badge badge-amber">Review</span>
                    </div>
                    <div className="prog-bar">
                      <div className="prog-fill amber" style={{ width: "90%" }} />
                    </div>
                    <div className="flex-between mt8 text-xs text-muted2">
                      <span>90% complete</span>
                      <span>Due May 20</span>
                    </div>
                  </div>
                  <div style={{ borderTop: ".5px solid var(--border)", paddingTop: 12 }}>
                    <div className="flex-between mb8">
                      <span className="text-sm font-semibold">Mobile UI Kit</span>
                      <span className="badge badge-green">Completed</span>
                    </div>
                    <div className="prog-bar">
                      <div className="prog-fill green" style={{ width: "100%" }} />
                    </div>
                    <div className="flex-between mt8 text-xs text-muted2">
                      <span>100%</span>
                      <span>✓ Done</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="card">
                <div className="section-title mb12">Notifications</div>
                <div className="notif">
                  <div
                    className="notif-icon"
                    style={{ background: "var(--primary-light)", fontSize: 14 }}
                  >
                    💬
                  </div>
                  <div>
                    <div className="notif-text">
                      <strong>Priya Sharma</strong> sent you a message about the dashboard project
                    </div>
                    <div className="notif-time">5 mins ago</div>
                  </div>
                </div>
                <div className="notif">
                  <div
                    className="notif-icon"
                    style={{ background: "var(--success-light)", fontSize: 14 }}
                  >
                    💰
                  </div>
                  <div>
                    <div className="notif-text">
                      Payment of <strong>₹12,000</strong> released for API project
                    </div>
                    <div className="notif-time">2 hrs ago</div>
                  </div>
                </div>
                <div className="notif">
                  <div
                    className="notif-icon"
                    style={{ background: "var(--accent-light)", fontSize: 14 }}
                  >
                    📨
                  </div>
                  <div>
                    <div className="notif-text">
                      Your proposal was <strong>shortlisted</strong> for E-commerce project
                    </div>
                    <div className="notif-time">1 day ago</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BROWSE */}
      {page === "browse" && (
        <div className="page active">
          <div className="card mb16">
            <div className="section-head mb12">
              <div className="section-title">Browse Projects</div>
              <div className="text-sm text-muted">248 projects available</div>
            </div>
            <div className="search-bar">
             <input
  className="search-inp"
  value={searchKeyword}
  placeholder="Search projects..."
  onChange={(e) =>
    setSearchKeyword(e.target.value)
  }
  onKeyDown={(e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  }}
/>
              <select
  className="form-input"
  style={{ width: 130 }}
  value={selectedBudget}
  onChange={(e) =>
    handleBudgetFilter(e.target.value)
  }
>
  <option>All budgets</option>
  <option>Under ₹10k</option>
  <option>₹10k-50k</option>
  <option>₹50k+</option>
</select>
              <select className="form-input" style={{ width: 120 }}>
                <option>All types</option>
                <option>Fixed price</option>
                <option>Hourly</option>
              </select>
            </div>
            <div className="flex gap6" style={{ flexWrap: "wrap" }}>
              {chips.map((c) => (
                <span
                  key={c}
                  className={`filter-chip ${activeChip === c ? "on" : ""}`}
                  onClick={() => {
  setActiveChip(c);
  handleCategoryFilter(c);
}}
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {projects.map((project) => (
  <div className="proj-card" key={project._id}>
    
    <div className="flex-between mb8">
      <div className="proj-title">
        {project.title}
      </div>
    </div>

    <div className="proj-desc">
      {project.description}
    </div>

    <div style={{ marginBottom: 10 }}>
      {project.skillsRequired?.map((skill:string) => (
        <span key={skill} className="tag">
          {skill}
        </span>
      ))}
    </div>

    <div className="flex-between">

      <div className="proj-meta">
        <span>
          💰 ₹{project.budget}
        </span>

        <span>
          📂 {project.category}
        </span>

        <span>
          📅 {new Date(project.deadline)
            .toLocaleDateString()}
        </span>
      </div>

      <button
        className="btn btn-primary btn-sm"
      >
        Send Proposal
      </button>

    </div>

  </div>
))}
                
          </div>
        </div>
      )}

      {/* CLIENT */}
      {page === "client" && (
        <div className="page active">
          <div className="grid4 mb16">
            <div className="stat">
              <div className="stat-label">Posted Projects</div>
              <div className="stat-value">12</div>
            </div>
            <div className="stat">
              <div className="stat-label">Active Hires</div>
              <div className="stat-value">4</div>
            </div>
            <div className="stat">
              <div className="stat-label">Total Spent</div>
              <div className="stat-value">₹2.4L</div>
            </div>
            <div className="stat">
              <div className="stat-label">Pending Review</div>
              <div className="stat-value">2</div>
              <div className="stat-sub" style={{ color: "var(--accent)" }}>
                Action needed
              </div>
            </div>
          </div>

          <div className="cols">
            <div className="col-main">
              <div className="card mb16">
                <div className="section-head">
                  <div className="section-title">Post a New Project</div>
                  <span className="badge badge-blue">Quick Post</span>
                </div>
                <div className="form-row mb12">
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Project Title</label>
                    <input className="form-input" placeholder="e.g. E-commerce website with React" value={projTitle} onChange={(e) => setProjTitle(e.target.value)} />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Category</label>
                    <select className="form-input" value={projCategory} onChange={(e) => setProjCategory(e.target.value)}>
                      <option>Web Development</option>
                      <option>Mobile App</option>
                      <option>UI/UX Design</option>
                      <option>AI/ML</option>
                    </select>
                  </div>
                </div>
                <div className="form-group mb12">
                  <label className="form-label">Project Description</label>
                  <textarea
                    className="form-input form-textarea"
                    placeholder="Describe what you need, requirements, deliverables..."
                    value={projDesc}
                    onChange={(e) => setProjDesc(e.target.value)}
                  />
                </div>
                <div className="form-row mb12">
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Budget (₹)</label>
                    <input className="form-input" placeholder="e.g. 25000" value={projBudget} onChange={(e) => setProjBudget(e.target.value)} />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Deadline</label>
                    <input type="date" className="form-input" value={projDeadline} onChange={(e) => setProjDeadline(e.target.value)} />
                  </div>
                </div>
                <div className="form-group mb12">
                  <label className="form-label">Skills Required</label>
                  <input className="form-input" placeholder="e.g. React, Node.js, MongoDB" value={projSkills} onChange={(e) => setProjSkills(e.target.value)} />
                </div>
                {projMsg && <div style={{ fontSize: 12, marginBottom: 10, color: projMsg.startsWith("✅") ? "var(--success)" : "var(--danger)" }}>{projMsg}</div>}
                <div className="flex gap8">
                  <button className="btn btn-primary" onClick={handlePostProject} disabled={projLoading}>
                    {projLoading ? "Posting..." : "📤 Post Project"}
                  </button>
                  <button className="btn">Save Draft</button>
                </div>
              </div>

              <div className="card">
                <div className="section-head mb12">
                  <div className="section-title">My Projects</div>
                  <button className="btn btn-sm">Filter</button>
                </div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Project</th>
                      <th>Status</th>
                      <th>Budget</th>
                      <th>Proposals</th>
                      <th>Deadline</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {
                    myProjects.map((project) => (
  <tr key={project._id}>
    <td>{project.title}</td>

    <td>
      <span className="badge badge-blue">
        Active
      </span>
    </td>

    <td>
      ₹{project.budget}
    </td>

    <td>
      -
    </td>

    <td>
      {new Date(project.deadline)
        .toLocaleDateString()}
    </td>

    <td>
      <button className="btn btn-sm">
        View
      </button>
    </td>
  </tr>
))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="col-side" style={{ width: 240 }}>
              <div className="card mb16">
                <div className="section-title mb12">Top Hired Freelancers</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[
                    { i: "RK", n: "Rohan Kumar", r: "React Dev · ⭐ 4.9", b: "#7C3AED", st: "badge-green", t: "Hired" },
                    { i: "NS", n: "Neha Singh", r: "UI/UX · ⭐ 4.8", b: "#059669", st: "badge-blue", t: "Active" },
                    { i: "AM", n: "Amit Mehta", r: "Node.js · ⭐ 5.0", b: "#D97706", st: "badge-gray", t: "Past" },
                  ].map((f, i) => (
                    <div className="flex-center gap8" key={i}>
                      <div className="avatar" style={{ background: f.b }}>
                        {f.i}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{f.n}</div>
                        <div className="text-xs text-muted2">{f.r}</div>
                      </div>
                      <span className={`badge ${f.st}`} style={{ marginLeft: "auto" }}>
                        {f.t}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card">
                <div className="section-title mb12">Spending Overview</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div className="flex-between text-sm">
                    <span className="text-muted">This month</span>
                    <span className="font-semibold">₹42,000</span>
                  </div>
                  <div className="prog-bar">
                    <div className="prog-fill" style={{ width: "70%" }} />
                  </div>
                  <div className="flex-between text-sm mt8">
                    <span className="text-muted">In escrow</span>
                    <span className="font-semibold">₹18,200</span>
                  </div>
                  <div className="prog-bar">
                    <div className="prog-fill amber" style={{ width: "30%" }} />
                  </div>
                  <div className="flex-between text-sm mt8">
                    <span className="text-muted">Released</span>
                    <span className="font-semibold">₹2,16,500</span>
                  </div>
                  <div className="prog-bar">
                    <div className="prog-fill green" style={{ width: "85%" }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FREELANCER */}
      {page === "freelancer" && (
        <div className="page active">
          <div className="cols">
            <div className="col-side" style={{ width: 240 }}>
              <div className="card mb16">
                <div className="profile-head">
                  <div
                    className="profile-avatar-lg"
                    style={{ background: "var(--primary-light)", color: "var(--primary)" }}
                  >
                    AK
                  </div>
                  <div>
                    <div className="profile-name">Arjun Kulkarni</div>
                    <div className="profile-title">Full-Stack Developer</div>
                    <div className="stars mt8">★★★★★</div>
                    <div className="text-xs text-muted2">4.9 (34 reviews)</div>
                  </div>
                </div>
                <div
                  style={{
                    borderTop: ".5px solid var(--border)",
                    paddingTop: 12,
                    marginBottom: 12,
                  }}
                >
                  {[
                    ["Hourly Rate", "₹1,800/hr"],
                    ["Experience", "3 Years"],
                  ].map(([k, v]) => (
                    <div className="flex-between text-sm mb8" key={k}>
                      <span className="text-muted">{k}</span>
                      <span className="font-semibold">{v}</span>
                    </div>
                  ))}
                  <div className="flex-between text-sm mb8">
                    <span className="text-muted">Availability</span>
                    <span className="badge badge-green">Open to Work</span>
                  </div>
                  <div className="flex-between text-sm">
                    <span className="text-muted">Location</span>
                    <span className="font-semibold">Pune, India</span>
                  </div>
                </div>
                <div className="mb12">
                  <div className="text-xs text-muted2 mb8">Skills</div>
                  <div>
                    {["React", "Node.js", "MongoDB", "Express", "Socket.io", "TypeScript"].map(
                      (s) => (
                        <span className="tag" key={s}>
                          {s}
                        </span>
                      ),
                    )}
                  </div>
                </div>
                <button className="btn btn-primary" style={{ width: "100%" }}>
                  ✏️ Edit Profile
                </button>
              </div>

              <div className="card">
                <div className="section-title mb12">Portfolio</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                  {["🛒", "📱", "🎨", "➕"].map((e, i) => (
                    <div
                      key={i}
                      style={{
                        background: "var(--surface3)",
                        borderRadius: 8,
                        height: 60,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 20,
                        cursor: "pointer",
                      }}
                    >
                      {e}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-main">
              <div className="grid4 mb16">
                <div className="stat">
                  <div className="stat-label">Total Earned</div>
                  <div className="stat-value">₹1.24L</div>
                  <div className="stat-sub stat-green">↑ 18% this month</div>
                </div>
                <div className="stat">
                  <div className="stat-label">Projects Done</div>
                  <div className="stat-value">34</div>
                </div>
                <div className="stat">
                  <div className="stat-label">In Progress</div>
                  <div className="stat-value">3</div>
                </div>
                <div className="stat">
                  <div className="stat-label">Success Rate</div>
                  <div className="stat-value">97%</div>
                  <div className="stat-sub stat-green">Excellent</div>
                </div>
              </div>

              <div className="card mb16">
                <div className="section-head mb12">
                  <div className="section-title">Earnings Breakdown</div>
                  <div className="badge badge-green">This year</div>
                </div>
                <Bars
                  data={[8200, 12500, 9800, 15600, 11200, 24000, 18200]}
                  color="#10B981"
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 11,
                    color: "var(--text3)",
                    marginTop: 4,
                  }}
                >
                  <span>Oct</span>
                  <span>Nov</span>
                  <span>Dec</span>
                  <span>Jan</span>
                  <span>Feb</span>
                  <span>Mar</span>
                  <span>Apr</span>
                </div>
              </div>

              <div className="card">
                <div className="section-head mb12">
                  <div className="section-title">Active Projects</div>
                  <button className="btn btn-sm" onClick={() => setPage("tracking")}>
                    Track all →
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div className="card-sm">
                    <div className="flex-between mb8">
                      <span style={{ fontSize: 13, fontWeight: 600 }}>
                        TechStore Admin Dashboard
                      </span>
                      <span className="badge badge-blue">In Progress</span>
                    </div>
                    <div className="text-xs text-muted mb8">
                      Client: Priya Sharma · Due: Jun 1, 2025 · Budget: ₹40,000
                    </div>
                    <div className="prog-bar">
                      <div className="prog-fill" style={{ width: "68%" }} />
                    </div>
                    <div className="flex-between mt8 text-xs text-muted2">
                      <span>68% complete</span>
                      <div className="flex gap6">
                        <button className="btn btn-sm">Update</button>
                        <button className="btn btn-sm" onClick={() => setPage("chat")}>
                          Message
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="card-sm">
                    <div className="flex-between mb8">
                      <span style={{ fontSize: 13, fontWeight: 600 }}>
                        Node.js API Integration
                      </span>
                      <span className="badge badge-amber">Under Review</span>
                    </div>
                    <div className="text-xs text-muted mb8">
                      Client: Vikram Nair · Due: May 20, 2025 · Budget: ₹22,000
                    </div>
                    <div className="prog-bar">
                      <div className="prog-fill amber" style={{ width: "90%" }} />
                    </div>
                    <div className="flex-between mt8 text-xs text-muted2">
                      <span>Submitted for review</span>
                      <div className="flex gap6">
                        <button className="btn btn-sm">View</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PROPOSALS */}
      {page === "proposals" && (
        <div className="page active">
          <div className="grid4 mb16">
            <div className="stat">
              <div className="stat-label">Total Proposals</div>
              <div className="stat-value">7</div>
            </div>
            <div className="stat">
              <div className="stat-label">Accepted</div>
              <div className="stat-value stat-green">2</div>
            </div>
            <div className="stat">
              <div className="stat-label">Pending</div>
              <div className="stat-value">4</div>
            </div>
            <div className="stat">
              <div className="stat-label">Rejected</div>
              <div className="stat-value stat-red">1</div>
            </div>
          </div>

          <div className="cols">
            <div className="col-main">
              <div className="card mb16">
                <div className="section-head">
                  <div>
                    <div className="section-title">Proposals Received</div>
                    <div className="section-sub">E-commerce Dashboard · 8 proposals</div>
                  </div>
                  <div className="flex gap6">
                    <button className="btn btn-sm">Sort by rating</button>
                    <button className="btn btn-sm">Filter</button>
                  </div>
                </div>
                <div>
                  {[
                    {
                      i: "RK",
                      bg: "var(--primary-light)",
                      c: "var(--primary)",
                      n: "Rohan Kumar",
                      stars: "★★★★★",
                      r: "4.9 (42 reviews)",
                      bid: "₹36,000",
                      letter:
                        "I have 4+ years of experience building React dashboards with real-time data. I've delivered similar projects for 3 e-commerce companies.",
                      tags: ["React", "Redux", "Recharts"],
                    },
                    {
                      i: "NS",
                      bg: "#F0FDF4",
                      c: "#065F46",
                      n: "Neha Singh",
                      stars: "★★★★☆",
                      r: "4.7 (28 reviews)",
                      bid: "₹42,000",
                      letter:
                        "Full-stack developer specializing in MERN stack. I've built 15+ admin dashboards. Delivery in 3 weeks.",
                      tags: ["React", "TypeScript", "Tailwind"],
                    },
                    {
                      i: "AM",
                      bg: "#FFF7ED",
                      c: "#92400E",
                      n: "Amit Mehta",
                      stars: "★★★★★",
                      r: "5.0 (19 reviews)",
                      bid: "₹28,000",
                      letter:
                        "Senior developer with 6 years experience. I'll deliver a blazing-fast dashboard with chart components and role-based access.",
                      tags: ["React", "Node.js", "MongoDB"],
                    },
                  ].map((p) => (
                    <div className="proposal-item" key={p.i}>
                      <div
                        className="proposal-avatar"
                        style={{ background: p.bg, color: p.c }}
                      >
                        {p.i}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div className="flex-between">
                          <div>
                            <div className="proposal-name">{p.n}</div>
                            <div className="stars" style={{ fontSize: 12 }}>
                              {p.stars}{" "}
                              <span className="text-xs text-muted2">{p.r}</span>
                            </div>
                          </div>
                          <div className="proposal-bid">{p.bid}</div>
                        </div>
                        <div className="proposal-letter">{p.letter}</div>
                        <div className="flex gap6 mt8">
                          {p.tags.map((t) => (
                            <span className="tag" key={t}>
                              {t}
                            </span>
                          ))}
                          <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
                            <button className="btn btn-sm btn-success">✓ Accept</button>
                            <button className="btn btn-sm btn-danger">✗ Reject</button>
                            <button className="btn btn-sm" onClick={() => setPage("chat")}>
                              Message
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-side" style={{ width: 260 }}>
              <div className="card">
                <div className="section-title mb12">Send a Proposal</div>
                <div className="form-group">
                  <label className="form-label">Project</label>
                  <select className="form-input">
                    <option>E-commerce Dashboard</option>
                    <option>Food Delivery App</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Your Bid (₹)</label>
                  <input className="form-input" placeholder="e.g. 32000" />
                </div>
                <div className="form-group">
                  <label className="form-label">Delivery Time</label>
                  <select className="form-input">
                    <option>1 week</option>
                    <option>2 weeks</option>
                    <option>3 weeks</option>
                    <option>1 month</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Cover Letter</label>
                  <textarea
                    className="form-input form-textarea"
                    placeholder="Introduce yourself and explain why you're the best fit..."
                  />
                </div>
                <div className="mb12">
                  <div className="flex-between mb8">
                    <div className="text-xs text-muted2">AI Proposal Generator</div>
                    <span className="badge badge-blue">✨ AI</span>
                  </div>
                  <button className="btn" style={{ width: "100%", fontSize: 12 }}>
                    🤖 Generate with AI
                  </button>
                </div>
                <button className="btn btn-primary" style={{ width: "100%" }}>
                  📤 Submit Proposal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CHAT */}
      {page === "chat" && (
        <div className="page active">
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div className="chat-wrap">
              <div className="chat-contacts" style={{ padding: "12px 0" }}>
                <div
                  style={{
                    padding: "8px 14px 12px",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--text2)",
                    textTransform: "uppercase",
                    letterSpacing: ".04em",
                  }}
                >
                  Messages
                </div>
                {[
                  { i: "PS", n: "Priya Sharma", m: "Can we do a call today?", b: "var(--primary)", u: 3, a: true },
                  { i: "VN", n: "Vikram Nair", m: "Review done, looks good!", b: "#7C3AED" },
                  { i: "RK", n: "Rohan Kumar", m: "Thanks for the feedback", b: "#059669" },
                  { i: "AM", n: "Amit Mehta", m: "Sending files now", b: "#D97706", u: 1 },
                  { i: "SJ", n: "Sneha Joshi", m: "Great work on the API!", b: "#DB2777" },
                ].map((c, idx) => (
                  <div className={`chat-contact ${c.a ? "active" : ""}`} key={idx}>
                    <div
                      className="avatar"
                      style={{ background: c.b, width: 36, height: 36, fontSize: 12 }}
                    >
                      {c.i}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="contact-name">{c.n}</div>
                      <div className="contact-msg">{c.m}</div>
                    </div>
                    {c.u && <div className="unread">{c.u}</div>}
                  </div>
                ))}
              </div>
              <div className="chat-main">
                <div className="chat-header">
                  <div className="online-dot" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>Priya Sharma</div>
                    <div style={{ fontSize: 11, color: "var(--text3)" }}>
                      Client · E-commerce Dashboard Project
                    </div>
                  </div>
                  <div className="flex gap6">
                    <button className="btn btn-sm">📎 File</button>
                    <button className="btn btn-sm">📋 Project</button>
                  </div>
                </div>
                <div className="msgs">
                  {[
                    { side: "them", t: "Hi Arjun! I just reviewed the latest dashboard build. The charts look amazing! 🎉", time: "10:15 AM" },
                    { side: "me", t: "Thank you! I added the real-time data refresh feature you requested. Let me know if you want any adjustments.", time: "10:17 AM" },
                    { side: "them", t: "Can we do a quick call today to go over the final requirements? The deadline is next week.", time: "10:20 AM" },
                    { side: "me", t: "Sure! I'm free between 3 PM – 5 PM IST. Does that work for you?", time: "10:22 AM" },
                    { side: "them", t: "Perfect, let's say 4 PM. I'll send a Google Meet link. Also, can we add an export to PDF feature on the analytics page?", time: "10:25 AM" },
                    { side: "me", t: "Absolutely! I'll add PDF export using jsPDF. It'll be ready before the call. 👍", time: "10:28 AM" },
                  ].map((m, i) => (
                    <div className={`msg ${m.side}`} key={i}>
                      <div className="msg-bubble">{m.t}</div>
                      <div className="msg-time">{m.time}</div>
                    </div>
                  ))}
                </div>
                <div
                  style={{
                    padding: "8px 16px",
                    fontSize: 11,
                    color: "var(--text3)",
                    fontStyle: "italic",
                  }}
                >
                  Priya is typing...
                </div>
                <div className="chat-input-row">
                  <input className="chat-inp" placeholder="Type a message..." />
                  <button className="btn btn-sm">📎</button>
                  <button className="btn btn-primary btn-sm">Send ↑</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT */}
      {page === "payment" && (
        <div className="page active">
          <div className="grid4 mb16">
            <div className="stat">
              <div className="stat-label">Total Earned</div>
              <div className="stat-value">₹1.24L</div>
              <div className="stat-sub stat-green">All time</div>
            </div>
            <div className="stat">
              <div className="stat-label">In Escrow</div>
              <div className="stat-value">₹18,200</div>
              <div className="stat-sub">Pending release</div>
            </div>
            <div className="stat">
              <div className="stat-label">This Month</div>
              <div className="stat-value">₹22,800</div>
              <div className="stat-sub stat-green">↑ 23%</div>
            </div>
            <div className="stat">
              <div className="stat-label">Withdrawable</div>
              <div className="stat-value">₹8,400</div>
              <div className="stat-sub">
                <button className="btn btn-sm" style={{ fontSize: 10, padding: "2px 8px" }}>
                  Withdraw
                </button>
              </div>
            </div>
          </div>

          <div className="cols">
            <div className="col-main">
              <div className="card mb16">
                <div className="section-title mb12">Payment Flow — How Escrow Works</div>
                <div className="payment-flow">
                  <div className="flow-step done">✓ Client Pays</div>
                  <div className="flow-arrow">→</div>
                  <div className="flow-step done">✓ Escrow Holds</div>
                  <div className="flow-arrow">→</div>
                  <div className="flow-step active">⏳ Work in Progress</div>
                  <div className="flow-arrow">→</div>
                  <div className="flow-step">Client Approves</div>
                  <div className="flow-arrow">→</div>
                  <div className="flow-step">Freelancer Paid</div>
                </div>
                <div
                  className="card-sm"
                  style={{
                    background: "var(--primary-light)",
                    borderColor: "var(--primary-mid)",
                  }}
                >
                  <div className="flex-between">
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "var(--primary)" }}>
                        TechStore Dashboard
                      </div>
                      <div className="text-xs text-muted2">Milestone 2 of 3 · In progress</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 16, fontWeight: 700, color: "var(--primary)" }}>
                        ₹18,200
                      </div>
                      <div className="text-xs text-muted2">Held in escrow</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="section-head mb12">
                  <div className="section-title">Transaction History</div>
                  <button className="btn btn-sm">Export CSV</button>
                </div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Project</th>
                      <th>Type</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Invoice</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["API Backend Dev", "badge-green", "Released", "+₹22,000", "var(--success)", "badge-green", "Completed", "May 10, 2025"],
                      ["Mobile App UI", "badge-green", "Released", "+₹28,000", "var(--success)", "badge-green", "Completed", "Apr 15, 2025"],
                      ["Landing Page", "badge-amber", "Escrow", "₹8,000", "var(--accent)", "badge-amber", "Pending", "Apr 2, 2025"],
                      ["SaaS Dashboard", "badge-green", "Released", "+₹35,000", "var(--success)", "badge-green", "Completed", "Mar 20, 2025"],
                      ["Chatbot Integration", "badge-red", "Refunded", "-₹12,000", "var(--danger)", "badge-red", "Cancelled", "Mar 1, 2025"],
                    ].map((r, i) => (
                      <tr key={i}>
                        <td>{r[0]}</td>
                        <td>
                          <span className={`badge ${r[1]}`}>{r[2]}</span>
                        </td>
                        <td style={{ fontWeight: 600, color: r[4] }}>{r[3]}</td>
                        <td>
                          <span className={`badge ${r[5]}`}>{r[6]}</span>
                        </td>
                        <td>{r[7]}</td>
                        <td>
                          <button className="btn btn-sm">📄 PDF</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="col-side" style={{ width: 240 }}>
              <div className="card mb16">
                <div className="section-title mb12">Withdraw Funds</div>
                <div className="form-group">
                  <label className="form-label">Amount (₹)</label>
                  <input className="form-input" placeholder="e.g. 8000" />
                </div>
                <div className="form-group">
                  <label className="form-label">Withdraw to</label>
                  <select className="form-input">
                    <option>Bank Account (SBI ••• 4392)</option>
                    <option>UPI (arjun@upi)</option>
                    <option>Add new account</option>
                  </select>
                </div>
                <div
                  className="card-sm"
                  style={{ background: "var(--success-light)", marginBottom: 12 }}
                >
                  <div className="text-xs" style={{ color: "#065F46" }}>
                    Available balance: <strong>₹8,400</strong>
                    <br />
                    Processing time: 1-2 business days
                  </div>
                </div>
                <button className="btn btn-success" style={{ width: "100%" }}>
                  💸 Withdraw ₹8,400
                </button>
              </div>
              <div className="card">
                <div className="section-title mb12">Razorpay / Stripe</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div className="card-sm flex-center gap8">
                    <span style={{ fontSize: 18 }}>🔵</span>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>Razorpay</div>
                      <div className="text-xs text-muted2">Connected · INR payments</div>
                    </div>
                    <span className="badge badge-green" style={{ marginLeft: "auto" }}>
                      Active
                    </span>
                  </div>
                  <div className="card-sm flex-center gap8">
                    <span style={{ fontSize: 18 }}>💳</span>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>Stripe</div>
                      <div className="text-xs text-muted2">For international clients</div>
                    </div>
                    <span className="badge badge-gray" style={{ marginLeft: "auto" }}>
                      Setup
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TRACKING */}
      {page === "tracking" && (
        <div className="page active">
          <div className="cols">
            <div className="col-main">
              <div className="card mb16">
                <div className="section-head">
                  <div className="section-title">TechStore Admin Dashboard</div>
                  <span className="badge badge-blue">In Progress</span>
                </div>
                <div className="text-xs text-muted2 mb12">
                  Client: Priya Sharma · Budget: ₹40,000 · Deadline: Jun 1, 2025
                </div>

                <div
                  className="section-title"
                  style={{ fontSize: 13, marginBottom: 10 }}
                >
                  Project Status
                </div>
                <div className="status-track">
                  {[
                    { s: "done", l: "Posted", d: "✓" },
                    { s: "done", l: "Hired", d: "✓" },
                    { s: "done", l: "Started", d: "✓" },
                    { s: "active", l: "In Progress", d: "↻" },
                    { s: "", l: "Review", d: "" },
                    { s: "", l: "Completed", d: "" },
                  ].map((n, i) => (
                    <div className={`status-node ${n.s}`} key={i}>
                      <div className="status-dot">{n.d}</div>
                      <div className="status-lbl">{n.l}</div>
                    </div>
                  ))}
                </div>

                <div className="flex-between mb8 mt12">
                  <span className="text-sm font-semibold">Overall Progress</span>
                  <span className="text-sm font-semibold" style={{ color: "var(--primary)" }}>
                    68%
                  </span>
                </div>
                <div className="prog-bar" style={{ height: 10 }}>
                  <div className="prog-fill" style={{ width: "68%" }} />
                </div>
                <div className="text-xs text-muted2 mt8">
                  17 days remaining · Due Jun 1, 2025
                </div>
              </div>

              <div className="card mb16">
                <div className="section-head mb12">
                  <div className="section-title">Milestones & Tasks</div>
                  <button className="btn btn-sm">+ Add Task</button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div
                    className="card-sm"
                    style={{ borderLeft: "3px solid var(--success)", borderRadius: "0 8px 8px 0" }}
                  >
                    <div className="flex-between">
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 600 }}>
                          Milestone 1: Project Setup & Auth
                        </div>
                        <div className="text-xs text-muted2">
                          React app, routing, JWT auth, protected routes
                        </div>
                      </div>
                      <span className="badge badge-green">✓ Completed</span>
                    </div>
                    <div className="text-xs text-muted2 mt8">
                      Completed Apr 28 · ₹12,000 released
                    </div>
                  </div>
                  <div
                    className="card-sm"
                    style={{ borderLeft: "3px solid var(--primary)", borderRadius: "0 8px 8px 0" }}
                  >
                    <div className="flex-between mb8">
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 600 }}>
                          Milestone 2: Dashboard & Charts
                        </div>
                        <div className="text-xs text-muted2">
                          Analytics page, Recharts integration, real-time data
                        </div>
                      </div>
                      <span className="badge badge-blue">In Progress</span>
                    </div>
                    <div className="prog-bar">
                      <div className="prog-fill" style={{ width: "60%" }} />
                    </div>
                    <div className="flex-between mt8 text-xs text-muted2">
                      <span>60% complete · Due May 20</span>
                      <span>₹16,000 in escrow</span>
                    </div>
                    <div
                      style={{
                        marginTop: 10,
                        display: "flex",
                        flexDirection: "column",
                        gap: 6,
                      }}
                    >
                      {[
                        ["✅", "Sales chart with filters", false],
                        ["✅", "User growth analytics", false],
                        ["🔄", "PDF export feature", true],
                        ["⬜", "Mobile responsiveness", true],
                      ].map(([e, t, mut], i) => (
                        <div className="flex-center gap8" key={i}>
                          <span style={{ fontSize: 14 }}>{e as string}</span>
                          <span className={`text-sm ${mut ? "text-muted" : ""}`}>
                            {t as string}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div
                    className="card-sm"
                    style={{
                      borderLeft: "3px solid var(--border2)",
                      borderRadius: "0 8px 8px 0",
                    }}
                  >
                    <div className="flex-between">
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 600 }}>
                          Milestone 3: Product & Orders Module
                        </div>
                        <div className="text-xs text-muted2">
                          CRUD operations, search, pagination, image upload
                        </div>
                      </div>
                      <span className="badge badge-gray">Upcoming</span>
                    </div>
                    <div className="text-xs text-muted2 mt8">
                      Scheduled May 22 – Jun 1 · ₹12,000
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-side" style={{ width: 240 }}>
              <div className="card mb16">
                <div className="section-title mb12">Deadline Monitor</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div className="card-sm" style={{ background: "var(--primary-light)" }}>
                    <div className="text-xs text-muted2">TechStore Dashboard</div>
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: "var(--primary)",
                        margin: "4px 0",
                      }}
                    >
                      17 days
                    </div>
                    <div className="text-xs" style={{ color: "var(--primary)" }}>
                      Jun 1, 2025 · On track ✓
                    </div>
                  </div>
                  <div className="card-sm" style={{ background: "var(--accent-light)" }}>
                    <div className="text-xs text-muted2">API Integration</div>
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: "#D97706",
                        margin: "4px 0",
                      }}
                    >
                      5 days
                    </div>
                    <div className="text-xs" style={{ color: "#D97706" }}>
                      May 20, 2025 · ⚠️ Urgent
                    </div>
                  </div>
                </div>
              </div>
              <div className="card mb16">
                <div className="section-title mb12">Submit Work</div>
                <div className="form-group">
                  <label className="form-label">Project</label>
                  <select className="form-input">
                    <option>TechStore Dashboard</option>
                    <option>API Integration</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Deliverable Notes</label>
                  <textarea
                    className="form-input form-textarea"
                    style={{ minHeight: 60 }}
                    placeholder="Describe what you've submitted..."
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Attach Files</label>
                  <input className="form-input" type="file" />
                </div>
                <button className="btn btn-primary" style={{ width: "100%" }}>
                  📤 Submit for Review
                </button>
              </div>
              <div className="card">
                <div className="section-title mb12">Request Revision</div>
                <div className="text-xs text-muted mb12">
                  Client can request a revision before approving the submission.
                </div>
                <textarea
                  className="form-input form-textarea"
                  style={{ minHeight: 60, marginBottom: 10 }}
                  placeholder="Describe requested changes..."
                />
                <button className="btn" style={{ width: "100%" }}>
                  ↩ Request Revision
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REVIEWS */}
      {page === "reviews" && (
        <div className="page active">
          <div className="cols">
            <div className="col-main">
              <div className="card mb16">
                <div className="section-head mb12">
                  <div className="section-title">Reviews Received</div>
                  <div className="flex-center gap8">
                    <div className="stars">★★★★★</div>
                    <span className="font-semibold">4.9</span>
                    <span className="text-xs text-muted2">(34 reviews)</span>
                  </div>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "100px 1fr",
                    gap: 6,
                    marginBottom: 16,
                    alignItems: "center",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {[5, 4, 3, 2, 1].map((s) => (
                      <span className="text-xs text-muted2" key={s}>
                        {s} ★
                      </span>
                    ))}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {[
                      ["green", "88%"],
                      ["", "9%"],
                      ["amber", "2%"],
                      ["red", "1%"],
                      ["", "0%"],
                    ].map(([cls, w], i) => (
                      <div className="prog-bar" style={{ height: 5 }} key={i}>
                        <div
                          className={`prog-fill ${cls === "red" ? "" : cls}`}
                          style={{
                            width: w,
                            ...(cls === "red" ? { background: "var(--danger)" } : {}),
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {[
                  {
                    i: "PS",
                    bg: "var(--primary)",
                    n: "Priya Sharma",
                    p: "E-commerce Dashboard",
                    s: "★★★★★",
                    t: "Arjun is an exceptional developer. Delivered the dashboard ahead of schedule, communicated proactively, and went above and beyond.",
                    d: "May 10, 2025",
                  },
                  {
                    i: "VN",
                    bg: "#7C3AED",
                    n: "Vikram Nair",
                    p: "API Backend Dev",
                    s: "★★★★★",
                    t: "Top-notch backend developer. The Node.js API was clean, well-documented, and perfectly structured. All edge cases were handled.",
                    d: "Apr 15, 2025",
                  },
                  {
                    i: "SJ",
                    bg: "#059669",
                    n: "Sneha Joshi",
                    p: "Mobile App UI",
                    s: "★★★★☆",
                    t: "Great work overall. The UI looks beautiful and matches the design exactly. Minor delay in one milestone but Arjun resolved it quickly.",
                    d: "Mar 20, 2025",
                  },
                ].map((r) => (
                  <div className="review-item" key={r.i}>
                    <div className="flex-between mb8">
                      <div className="flex-center gap8">
                        <div
                          className="avatar"
                          style={{
                            width: 32,
                            height: 32,
                            fontSize: 11,
                            background: r.bg,
                          }}
                        >
                          {r.i}
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{r.n}</div>
                          <div className="text-xs text-muted2">{r.p}</div>
                        </div>
                      </div>
                      <div className="stars" style={{ fontSize: 14 }}>
                        {r.s}
                      </div>
                    </div>
                    <div className="review-text">{r.t}</div>
                    <div className="text-xs text-muted2 mt8">{r.d}</div>
                  </div>
                ))}
              </div>

              <div className="card">
                <div className="section-title mb12">Leave a Review</div>
                <div className="form-group">
                  <label className="form-label">Project</label>
                  <select className="form-input">
                    <option>TechStore Dashboard · Arjun Kulkarni</option>
                    <option>API Backend · Amit Mehta</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Rating</label>
                  <div className="flex gap8" style={{ marginTop: 4 }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span
                        key={s}
                        style={{
                          fontSize: 24,
                          cursor: "pointer",
                          color: s < 5 ? "var(--accent)" : "var(--surface3)",
                        }}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Review</label>
                  <textarea
                    className="form-input form-textarea"
                    placeholder="Share your experience with this freelancer..."
                  />
                </div>
                <button className="btn btn-primary">⭐ Submit Review</button>
              </div>
            </div>

            <div className="col-side" style={{ width: 240 }}>
              <div className="card mb16">
                <div className="section-title mb12">Top Rated Freelancers</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[
                    { i: "AK", n: "Arjun Kulkarni", r: "React + Node.js", b: "var(--primary)", rt: "4.9 · 34 reviews" },
                    { i: "NS", n: "Neha Singh", r: "UI/UX Design", b: "#7C3AED", rt: "5.0 · 28 reviews" },
                    { i: "AM", n: "Amit Mehta", r: "Node.js + DevOps", b: "#059669", rt: "5.0 · 19 reviews" },
                  ].map((f) => (
                    <div className="card-sm" key={f.i}>
                      <div className="flex-center gap8" style={{ marginBottom: 6 }}>
                        <div
                          className="avatar"
                          style={{ width: 32, height: 32, fontSize: 11, background: f.b }}
                        >
                          {f.i}
                        </div>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 600 }}>{f.n}</div>
                          <div className="text-xs text-muted2">{f.r}</div>
                        </div>
                      </div>
                      <div className="flex-between text-xs">
                        <div className="stars" style={{ fontSize: 13 }}>
                          ★★★★★
                        </div>
                        <span className="text-muted2">{f.rt}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card">
                <div className="section-title mb12">AI Recommendation</div>
                <div className="text-xs text-muted mb12">
                  Based on your React project requirements:
                </div>
                <div
                  className="card-sm"
                  style={{
                    background: "var(--primary-light)",
                    borderColor: "var(--primary-mid)",
                  }}
                >
                  <div className="flex-center gap8" style={{ marginBottom: 6 }}>
                    <div className="avatar" style={{ width: 36, height: 36, background: "var(--primary)" }}>
                      🤖
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: "var(--primary)" }}>
                        AI Picked: Arjun K.
                      </div>
                      <div className="text-xs text-muted2">97% skill match</div>
                    </div>
                  </div>
                  <div className="text-xs" style={{ color: "var(--primary)" }}>
                    ✓ React expertise ✓ Budget fit ✓ 5-star track record
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AUTH */}
      {(page === "auth" || !loggedInRole) && (
        <div className="page active">
          <div style={{ maxWidth: 440, margin: "0 auto" }}>
            <div className="card mb16">
              <div style={{ textAlign: "center", marginBottom: 20 }}>
                <div
                  style={{
                    fontFamily: "'Fraunces',serif",
                    fontSize: 26,
                    fontWeight: 600,
                    color: "var(--primary)",
                  }}
                >
                  Frei<span style={{ color: "var(--accent)" }}>lance</span>
                </div>
                <div className="text-xs text-muted2 mt8">
                  Connect with top freelancers & clients worldwide
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  background: "var(--surface3)",
                  borderRadius: 10,
                  padding: 3,
                  marginBottom: 20,
                }}
              >
                {(["login", "register"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setAuthMode(m)}
                    style={{
                      flex: 1,
                      padding: 8,
                      border: "none",
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 500,
                      cursor: "pointer",
                      background: authMode === m ? "var(--surface)" : "none",
                      color: authMode === m ? "var(--text1)" : "var(--text2)",
                      fontFamily: "inherit",
                      transition: "all .15s",
                    }}
                  >
                    {m === "login" ? "Sign In" : "Register"}
                  </button>
                ))}
              </div>

              {authMode === "login" && (
                <div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input className="form-input" type="email" placeholder="you@example.com" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <input className="form-input" type="password" placeholder="••••••••" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
                  </div>
                  <div className="flex-between mb16 text-xs">
                    <label className="flex-center gap6">
                      <input type="checkbox" style={{ margin: 0 }} /> Remember me
                    </label>
                    <span style={{ color: "var(--primary)", cursor: "pointer" }}>Forgot password?</span>
                  </div>
                  {authError && <div style={{ color: "var(--danger)", fontSize: 12, marginBottom: 10 }}>{authError}</div>}
                  <button
                    className="btn btn-primary"
                    style={{ width: "100%", marginBottom: 12 }}
                    onClick={handleLogin}
                    disabled={authLoading}
                  >
                    {authLoading ? "Signing in..." : "Sign In"}
                  </button>
                  <div className="text-xs text-muted2" style={{ textAlign: "center" }}>Protected by JWT Authentication</div>
                </div>
              )}

              {authMode === "register" && (
                <div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">First Name</label>
                      <input className="form-input" placeholder="Arjun" value={regFirst} onChange={(e) => setRegFirst(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last Name</label>
                      <input className="form-input" placeholder="Kulkarni" value={regLast} onChange={(e) => setRegLast(e.target.value)} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input className="form-input" type="email" placeholder="arjun@example.com" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <input className="form-input" type="password" placeholder="Min 8 characters" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">I am a</label>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 8,
                        marginTop: 4,
                      }}
                    >
                      {[
                        { id: "client" as const, e: "🏢", n: "Client", d: "Post projects & hire" },
                        { id: "freelancer" as const, e: "💻", n: "Freelancer", d: "Find work & earn" },
                      ].map((r) => (
                        <div
                          key={r.id}
                          onClick={() => setRole(r.id)}
                          style={{
                            border:
                              role === r.id
                                ? "2px solid var(--primary)"
                                : ".5px solid var(--border2)",
                            borderRadius: 10,
                            padding: 12,
                            textAlign: "center",
                            cursor: "pointer",
                            background:
                              role === r.id ? "var(--primary-light)" : "transparent",
                            transition: "all .15s",
                          }}
                        >
                          <div style={{ fontSize: 22, marginBottom: 4 }}>{r.e}</div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{r.n}</div>
                          <div className="text-xs text-muted2">{r.d}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {authError && <div style={{ color: "var(--danger)", fontSize: 12, marginBottom: 10 }}>{authError}</div>}
                  <button
                    className="btn btn-primary"
                    style={{ width: "100%", marginBottom: 12 }}
                    onClick={handleRegister}
                    disabled={authLoading}
                  >
                    {authLoading ? "Creating..." : "🚀 Create Account"}
                  </button>
                  <div className="text-xs text-muted2" style={{ textAlign: "center" }}>
                    By registering you agree to our Terms & Privacy Policy
                  </div>
                </div>
              )}
            </div>

        
          </div>
        </div>
      )}
    </div>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Fraunces:ital,wght@0,300;0,600;1,300&display=swap');

.app * { box-sizing: border-box; }

.app {
  --primary: #1D4ED8;
  --primary-light: #EFF6FF;
  --primary-mid: #93C5FD;
  --accent: #F59E0B;
  --accent-light: #FFFBEB;
  --success: #10B981;
  --success-light: #ECFDF5;
  --danger: #EF4444;
  --danger-light: #FEF2F2;
  --surface: #FFFFFF;
  --surface2: #F8FAFC;
  --surface3: #F1F5F9;
  --border: rgba(0,0,0,0.08);
  --border2: rgba(0,0,0,0.14);
  --text1: #0F172A;
  --text2: #475569;
  --text3: #94A3B8;
  --radius: 10px;
  --radius-lg: 14px;
  --shadow: 0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.06);
  font-family: 'DM Sans', sans-serif;
  color: var(--text1);
  background: var(--surface2);
  min-height: 100vh;
}

.nav { background: var(--surface); border-bottom: 0.5px solid var(--border); display: flex; align-items: center; padding: 0 20px; height: 52px; gap: 0; position: sticky; top: 0; z-index: 100; }
.nav-logo { font-family: 'Fraunces', serif; font-weight: 600; font-size: 17px; color: var(--primary); margin-right: 24px; cursor: pointer; white-space: nowrap; }
.nav-logo span { color: var(--accent); }
.nav-tabs { display: flex; gap: 2px; flex: 1; overflow-x: auto; scrollbar-width: none; }
.nav-tabs::-webkit-scrollbar { display: none; }
.nav-tab { padding: 6px 12px; border-radius: 7px; font-size: 13px; font-weight: 500; color: var(--text2); cursor: pointer; border: none; background: none; white-space: nowrap; transition: all .15s; font-family: inherit; }
.nav-tab:hover { background: var(--surface3); color: var(--text1); }
.nav-tab.active { background: var(--primary-light); color: var(--primary); }
.nav-right { display: flex; align-items: center; gap: 8px; margin-left: 12px; }
.avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--primary); color: white; font-size: 12px; font-weight: 600; display: flex; align-items: center; justify-content: center; cursor: pointer; }

.page { padding: 20px; }

.card { background: var(--surface); border: 0.5px solid var(--border); border-radius: var(--radius-lg); padding: 16px 18px; box-shadow: var(--shadow); }
.card-sm { background: var(--surface); border: 0.5px solid var(--border); border-radius: var(--radius); padding: 14px 16px; }

.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.cols { display: flex; gap: 14px; }
.col-main { flex: 1; min-width: 0; }
.col-side { width: 260px; flex-shrink: 0; }

.stat { background: var(--surface2); border-radius: var(--radius); padding: 14px; }
.stat-label { font-size: 11px; font-weight: 500; color: var(--text3); text-transform: uppercase; letter-spacing: .05em; margin-bottom: 6px; }
.stat-value { font-size: 22px; font-weight: 600; color: var(--text1); line-height: 1; }
.stat-sub { font-size: 12px; color: var(--text2); margin-top: 4px; }
.stat-green { color: var(--success); }
.stat-red { color: var(--danger); }

.badge { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 500; padding: 3px 8px; border-radius: 20px; }
.badge-blue { background: var(--primary-light); color: var(--primary); }
.badge-green { background: var(--success-light); color: #065F46; }
.badge-amber { background: var(--accent-light); color: #92400E; }
.badge-red { background: var(--danger-light); color: #991B1B; }
.badge-gray { background: var(--surface3); color: var(--text2); }

.tag { display: inline-block; font-size: 11px; padding: 3px 9px; border-radius: 20px; background: var(--surface3); color: var(--text2); margin: 2px; }

.btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer; border: 0.5px solid var(--border2); background: var(--surface); color: var(--text1); transition: all .15s; font-family: inherit; }
.btn:hover { background: var(--surface3); }
.btn-primary { background: var(--primary); color: white; border-color: var(--primary); }
.btn-primary:hover { background: #1e40af; }
.btn-sm { padding: 5px 11px; font-size: 12px; }
.btn-success { background: var(--success); color: white; border-color: var(--success); }
.btn-success:hover { background: #059669; }
.btn-danger { background: var(--danger); color: white; border-color: var(--danger); }

.section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.section-title { font-size: 15px; font-weight: 600; color: var(--text1); }
.section-sub { font-size: 12px; color: var(--text3); margin-top: 2px; }

.proj-card { background: var(--surface); border: 0.5px solid var(--border); border-radius: var(--radius-lg); padding: 16px; transition: border-color .15s, box-shadow .15s; cursor: pointer; }
.proj-card:hover { border-color: var(--primary-mid); box-shadow: var(--shadow-md); }
.proj-title { font-size: 14px; font-weight: 600; color: var(--text1); margin-bottom: 5px; }
.proj-desc { font-size: 12px; color: var(--text2); line-height: 1.5; margin-bottom: 10px; }
.proj-meta { display: flex; align-items: center; gap: 10px; font-size: 12px; color: var(--text3); flex-wrap: wrap; }
.proj-meta span { display: flex; align-items: center; gap: 3px; }

.proposal-item { display: flex; gap: 12px; padding: 14px 0; border-bottom: 0.5px solid var(--border); }
.proposal-item:last-child { border-bottom: none; }
.proposal-avatar { width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; flex-shrink: 0; }
.proposal-name { font-size: 13px; font-weight: 600; color: var(--text1); }
.proposal-bid { font-size: 13px; font-weight: 600; color: var(--primary); }
.proposal-letter { font-size: 12px; color: var(--text2); line-height: 1.5; margin: 5px 0; }

.stars { color: var(--accent); font-size: 13px; letter-spacing: 1px; }

.chat-wrap { display: flex; gap: 14px; height: 460px; }
.chat-contacts { width: 220px; flex-shrink: 0; border-right: 0.5px solid var(--border); overflow-y: auto; }
.chat-contact { display: flex; align-items: center; gap: 10px; padding: 10px 14px; cursor: pointer; border-radius: var(--radius); margin: 2px 4px; }
.chat-contact:hover, .chat-contact.active { background: var(--primary-light); }
.contact-name { font-size: 13px; font-weight: 500; color: var(--text1); }
.contact-msg { font-size: 11px; color: var(--text3); }
.unread { width: 18px; height: 18px; background: var(--primary); border-radius: 50%; color: white; font-size: 10px; font-weight: 600; display: flex; align-items: center; justify-content: center; margin-left: auto; }
.chat-main { flex: 1; display: flex; flex-direction: column; }
.chat-header { padding: 12px 16px; border-bottom: 0.5px solid var(--border); display: flex; align-items: center; gap: 10px; }
.online-dot { width: 8px; height: 8px; background: var(--success); border-radius: 50%; }
.msgs { flex: 1; overflow-y: auto; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }
.msg { max-width: 72%; }
.msg.me { align-self: flex-end; }
.msg-bubble { padding: 9px 13px; border-radius: 14px; font-size: 13px; line-height: 1.5; }
.msg.them .msg-bubble { background: var(--surface3); color: var(--text1); border-bottom-left-radius: 4px; }
.msg.me .msg-bubble { background: var(--primary); color: white; border-bottom-right-radius: 4px; }
.msg-time { font-size: 10px; color: var(--text3); margin-top: 3px; }
.msg.me .msg-time { text-align: right; }
.chat-input-row { display: flex; gap: 8px; padding: 12px 16px; border-top: 0.5px solid var(--border); }
.chat-inp { flex: 1; padding: 9px 13px; border: 0.5px solid var(--border2); border-radius: 20px; font-size: 13px; outline: none; font-family: inherit; background: var(--surface2); }

.payment-flow { display: flex; align-items: center; gap: 6px; margin: 16px 0; flex-wrap: wrap; }
.flow-step { background: var(--surface2); border: 0.5px solid var(--border); border-radius: 8px; padding: 8px 12px; font-size: 12px; font-weight: 500; color: var(--text2); }
.flow-step.done { background: var(--success-light); border-color: var(--success); color: #065F46; }
.flow-step.active { background: var(--primary-light); border-color: var(--primary); color: var(--primary); }
.flow-arrow { color: var(--text3); font-size: 14px; }

.prog-bar { background: var(--surface3); border-radius: 20px; height: 6px; overflow: hidden; margin: 6px 0; }
.prog-fill { height: 100%; border-radius: 20px; background: var(--primary); }
.prog-fill.green { background: var(--success); }
.prog-fill.amber { background: var(--accent); }

.form-group { margin-bottom: 14px; }
.form-label { font-size: 12px; font-weight: 500; color: var(--text2); margin-bottom: 5px; display: block; }
.form-input { width: 100%; padding: 8px 12px; border: 0.5px solid var(--border2); border-radius: 8px; font-size: 13px; font-family: inherit; background: var(--surface); color: var(--text1); outline: none; }
.form-input:focus { border-color: var(--primary); }
.form-textarea { min-height: 80px; resize: vertical; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

.earn-chart { display: flex; align-items: flex-end; gap: 6px; height: 80px; padding: 4px 0; }
.bar-wrap { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; }
.bar { width: 100%; border-radius: 4px 4px 0 0; background: var(--primary); min-height: 4px; transition: height .3s; }

.profile-head { display: flex; gap: 16px; align-items: flex-start; margin-bottom: 16px; }
.profile-avatar-lg { width: 64px; height: 64px; border-radius: 50%; font-size: 22px; font-weight: 600; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.profile-name { font-size: 18px; font-weight: 600; font-family: 'Fraunces', serif; }
.profile-title { font-size: 13px; color: var(--text2); margin-top: 2px; }

.review-item { padding: 12px 0; border-bottom: 0.5px solid var(--border); }
.review-item:last-child { border-bottom: none; }
.review-text { font-size: 12px; color: var(--text2); line-height: 1.6; margin: 5px 0; }

.status-track { display: flex; gap: 0; margin: 14px 0; }
.status-node { flex: 1; text-align: center; position: relative; }
.status-node::before { content: ''; position: absolute; top: 11px; right: 0; left: 50%; height: 2px; background: var(--border2); z-index: 0; }
.status-node:last-child::before { display: none; }
.status-node::after { content: ''; position: absolute; top: 11px; right: 50%; left: 0; height: 2px; background: var(--border2); z-index: 0; }
.status-node:first-child::after { display: none; }
.status-node.done::before, .status-node.done::after { background: var(--success); }
.status-node.active::after { background: var(--success); }
.status-dot { width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--border2); background: var(--surface); margin: 0 auto 5px; position: relative; z-index: 1; display: flex; align-items: center; justify-content: center; font-size: 10px; }
.status-node.done .status-dot { background: var(--success); border-color: var(--success); color: white; }
.status-node.active .status-dot { background: var(--primary); border-color: var(--primary); color: white; }
.status-lbl { font-size: 10px; color: var(--text3); }
.status-node.done .status-lbl, .status-node.active .status-lbl { color: var(--text2); font-weight: 500; }

table.data-table { width: 100%; border-collapse: collapse; font-size: 12px; }
table.data-table th { text-align: left; padding: 8px 10px; color: var(--text3); font-weight: 500; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; border-bottom: 0.5px solid var(--border); }
table.data-table td { padding: 10px; border-bottom: 0.5px solid var(--border); color: var(--text1); vertical-align: middle; }
table.data-table tr:last-child td { border-bottom: none; }
table.data-table tr:hover td { background: var(--surface2); }

.notif { display: flex; align-items: flex-start; gap: 10px; padding: 10px 0; border-bottom: 0.5px solid var(--border); }
.notif:last-child { border-bottom: none; }
.notif-icon { width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 15px; flex-shrink: 0; }
.notif-text { font-size: 12px; color: var(--text2); line-height: 1.5; }
.notif-time { font-size: 11px; color: var(--text3); margin-top: 2px; }

.search-bar { display: flex; gap: 8px; margin-bottom: 16px; }
.search-inp { flex: 1; padding: 9px 14px; border: 0.5px solid var(--border2); border-radius: 8px; font-size: 13px; font-family: inherit; outline: none; background: var(--surface); }
.filter-chip { padding: 6px 12px; border-radius: 20px; font-size: 12px; border: 0.5px solid var(--border2); background: var(--surface); cursor: pointer; transition: all .15s; }
.filter-chip.on { background: var(--primary-light); border-color: var(--primary); color: var(--primary); }

.mb4 { margin-bottom: 4px; }
.mb8 { margin-bottom: 8px; }
.mb12 { margin-bottom: 12px; }
.mb16 { margin-bottom: 16px; }
.mb20 { margin-bottom: 20px; }
.mt8 { margin-top: 8px; }
.mt12 { margin-top: 12px; }
.flex { display: flex; }
.flex-center { display: flex; align-items: center; }
.flex-between { display: flex; align-items: center; justify-content: space-between; }
.gap6 { gap: 6px; }
.gap8 { gap: 8px; }
.gap12 { gap: 12px; }
.text-sm { font-size: 12px; }
.text-xs { font-size: 11px; }
.text-muted { color: var(--text2); }
.text-muted2 { color: var(--text3); }
.font-semibold { font-weight: 600; }
.font-serif { font-family: 'Fraunces', serif; }
`;
