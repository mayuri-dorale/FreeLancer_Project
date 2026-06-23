  import { createFileRoute } from "@tanstack/react-router";
  import { useEffect, useMemo, useState } from "react";
  import { api } from "../lib/api";
  import { socket } from "../socket";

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
    | "clientProposals"
    | "myProposals"
    | "chat"
    | "payment"
    | "tracking"
    | "reviews"
    | "auth"
    | "profile";

  const CLIENT_TABS = [
    { id: "client", label: "📋 Projects" },
    { id: "clientProposals", label: "📨 Proposals" },
    { id: "chat", label: "💬 Chat" },
    { id: "payment", label: "💳 Payments" },
    { id: "reviews", label: "⭐ Reviews" },
     { id: "profile", label: "👤 Profile" },
  ];

  const FREELANCER_TABS = [
    { id: "home", label: "🏠 Dashboard" },
    { id: "browse", label: "🔍 Browse Jobs" },
    { id: "myProposals", label: "📨 My Proposals" },
    { id: "chat", label: "💬 Chat" },
    { id: "tracking", label: "📊 Tracking" },
    { id: "payment", label: "💳 Payments" },
    { id: "reviews", label: "⭐ Reviews" },
    { id: "profile", label: "👤 Profile" },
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
    const [regSkills, setRegSkills] = useState("");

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
    const [searchKeyword, setSearchKeyword] = useState("");

    const [projects, setProjects] = useState<any[]>([]);
    const [loadingProjects, setLoadingProjects] = useState(false);

    const [myProjects, setMyProjects] = useState<any[]>([]);

    const [selectedCategory, setSelectedCategory] =
      useState("All");

    const [selectedBudget, setSelectedBudget] =
      useState("All budgets");

    //proposal tab
    const [showProposalModal, setShowProposalModal] =
      useState(false);

    const [selectedProject, setSelectedProject] =
      useState<any>(null);

    const [proposalBid, setProposalBid] =
      useState("");

    const [deliveryTime, setDeliveryTime] =
      useState("1 week");

    const [phone, setPhone] =
      useState("");

    const [email, setEmail] =
      useState("");

    const [portfolio, setPortfolio] =
      useState("");
    const [startDate, setStartDate] =
      useState("");

    const [linkedin, setLinkedin] =
      useState("");

    const [github, setGithub] =
      useState("");

    const [experience, setExperience] =
      useState("");

    const [availability, setAvailability] =
      useState("Available Immediately");

    const [resumeLink, setResumeLink] =
      useState("");

    const [coverPageLink, setCoverPageLink] =
      useState("");

      const [dashboardData,setDashboardData] = useState<any>(null);

const [recommendedProjects,setRecommendedProject] = useState([]);

    const [myProposals, setMyProposals] =
      useState<any[]>([]);

    //client side proposals
    const [receivedProposals, setReceivedProposals] =
      useState<any[]>([]);

    const [selectedProjectId, setSelectedProjectId] =
      useState("");
    const acceptedCount =
      receivedProposals.filter(
        p => p.status === "Accepted"
      ).length;
    const pendingCount =
      receivedProposals.filter(
        p => p.status === "Pending"
      ).length;

    const rejectedCount =
      receivedProposals.filter(
        p => p.status === "Rejected"
      ).length;

    const [viewProposal, setViewProposal] =
      useState<any>(null);

    const [showViewModal, setShowViewModal] =
      useState(false);

    const [conversations, setConversations] =
      useState<any[]>([]);

    const [selectedConversation, setSelectedConversation] = useState<any | null>(null);

    const [messages, setMessages] = useState<any[]>([]);

    const [message, setMessage] = useState("");
    const [typingUser, setTypingUser] = useState("");
    
    //notifications
    
    const [notifications, setNotifications] = useState<any[]>([]);
    const [showNotifications, setShowNotifications] =useState(false);
    const [progress,setProgress] = useState(0);

    //review
const [reviewModal, setReviewModal] = useState(false);

const [reviewProject, setReviewProject] = useState<any>(null);

const [reviewRating, setReviewRating] = useState(5);

const [reviewComment, setReviewComment] = useState("");
const [ freelancerReviews, setFreelancerReviews] = useState<any[]>([]);
const [
  topRatedUsers,
  setTopRatedUsers
] = useState<any[]>([]);
const [payments, setPayments] = useState<any[]>([]);
const [
  myReviews,
  setMyReviews
] = useState<any[]>([]);

const [profile, setProfile] =useState<any>(null);

const [profileLoading, setProfileLoading] =useState(false);

const reviewsSource =
  loggedInRole === "client"
    ? freelancerReviews
    : myReviews;

const totalReviews =
  reviewsSource.length || 1;

const fiveStar =
  reviewsSource.filter(
    r => r.rating === 5
  ).length;

const fourStar =
  reviewsSource.filter(
    r => r.rating === 4
  ).length;

const threeStar =
  reviewsSource.filter(
    r => r.rating === 3
  ).length;

const twoStar =
  reviewsSource.filter(
    r => r.rating === 2
  ).length;

const oneStar =
  reviewsSource.filter(
    r => r.rating === 1
  ).length;

const [
  reviewSummary,
  setReviewSummary
] = useState({
  avgRating: 0,
  totalReviews: 0,
});

//tracking
const [trackingProjects, setTrackingProjects] =
  useState<any[]>([]);
    const NAV_TABS =
      loggedInRole === "client"
        ? CLIENT_TABS
        : FREELANCER_TABS;

    const handleLogin = async () => {
      setAuthError("");
      setAuthLoading(true);
      try {
        const data = await api.login(loginEmail, loginPassword);
        localStorage.setItem(
          "userId",
          data._id
        );

        localStorage.setItem(
          "role",
          data.role
        );

        localStorage.setItem(
          "token",
          data.token
        );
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
        const data = await api.register(regFirst, regLast, regEmail, regPassword, role, regSkills);
        localStorage.setItem("token", data.token);
        localStorage.setItem(
          "userId",
          data._id
        );

        localStorage.setItem(
          "role",
          data.role
        );
        setLoggedInRole(data.role);
        setPage(data.role === "client" ? "client" : "home");
      } catch (e: any) {
        setAuthError(e.message);
      } finally {
        setAuthLoading(false);
      }
    };
  const handleLogout = () => {

  localStorage.clear();

  setProfile(null);

  setLoggedInRole(null);

  setPage("auth");

};
    const handleUpdateProgress =
  async () => {

    if (!selectedProject)
      return;

    try {

      await api.updateProjectProgress(
        selectedProject._id,
        progress
      );

      alert(
        "Project Progress Updated"
      );
      

      // Refresh projects
      const projects =
        await api.getMyProjects();

      setMyProjects(
        projects.projects
      );

      // Update selected project locally
      setSelectedProject({
        ...selectedProject,
        progress,
        status:
          progress === 100
            ? "Completed"
            : progress > 0
            ? "In Progress"
            : "Open",
      });

    } catch (err) {

      console.log(err);

      alert(
        "Failed to update progress"
      );

    }

  };
  const loadRecommendedProjects = async () => {
  try {
    const data = await api.getRecommendedProjects();

    console.log("RECOMMENDED PROJECTS:", data);

    setRecommendedProject(data);
  } catch (err) {
    console.error(err);
  }
};
  const handleReleasePayment =
  async (
    projectId: string
  ) => {

    try {

      await api.releasePayment(
        projectId
      );

      alert(
        "Payment Released Successfully"
      );

      const data = await api.getMyProjects();
      setMyProjects(data.projects);

    } catch (err: any) {

      alert(
        err.message
      );

    }

  };
  
  const fetchTrackingProjects =
  async () => {

    try {

      const data =
        await api.getMyProposals();

      const accepted =
        data.proposals.filter(
          (p: any) =>
            p.status === "Accepted"
        );

      setTrackingProjects(
        accepted
      );

    } catch (err) {

      console.log(err);

    }

  };

  const loadRazorpay = () => {
  return new Promise<boolean>((resolve) => {
    const script = document.createElement("script");

    script.src =
      "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () =>
      resolve(true);

    script.onerror = () =>
      resolve(false);

    document.body.appendChild(
      script
    );
  });
};

const handlePayment = async (
  project: any
) => {

  const loaded =
    await loadRazorpay();

  if (!loaded) {

    alert(
      "Razorpay SDK failed to load"
    );

    return;
  }

  try {

    const response =
      await api.createPaymentOrder({
        projectId:
          project._id,

        amount:
          project.budget,
      });

    const {
      order,
    } = response;

    const options = {
      key:
        "rzp_test_SzV1vuJ24SZ8Qz",

      amount:
        order.amount,

      currency:
        order.currency,

      name:
        "Freilance",

      description:
        project.title,

      order_id:
        order.id,

      handler:
  async function (
    paymentResponse: any
  ) {

    try {

      await api.verifyPayment({
        razorpay_order_id:
          paymentResponse.razorpay_order_id,

        razorpay_payment_id:
          paymentResponse.razorpay_payment_id,

        razorpay_signature:
          paymentResponse.razorpay_signature,
      });

      alert(
        "Payment Verified Successfully!"
      );
      const data =
  await api.getMyProjects();

setMyProjects(
  data.projects
);

    } catch (err) {

      console.log(err);

      alert(
        "Payment verification failed"
      );


    }

  },

      prefill: {
        email:
          localStorage.getItem(
            "email"
          ) || "",

        contact: "",
      },

      theme: {
        color:
          "#2563eb",
      },
    };

    const razor =
      new (
        window as any
      ).Razorpay(
        options
      );

    razor.open();

  } catch (err) {

    console.log(err);

    alert(
      "Payment Failed"
    );

  }
};

    const handleSubmitReview =
  async () => {

    try {

      if (!reviewProject) {
        return;
      }
      console.log({
  projectId:
    reviewProject.projectId,

  reviewFor:
    reviewProject.reviewFor,

 rating:
    reviewRating,

  comment:
    reviewComment,
});

      await api.addReview({
        projectId:
          reviewProject.projectId,

        reviewFor:
          reviewProject.reviewFor,

        rating:
          reviewRating,

        comment:
          reviewComment,
      });

      alert(
        "Review Submitted Successfully"
      );
      if (loggedInRole === "client") {

  const data =
    await api.getMyProjects();

  setMyProjects(
    data.projects
  );

} else {

  fetchTrackingProjects();

}

      setReviewModal(
        false
      );

      setReviewComment(
        ""
      );

      setReviewRating(
        5
      );

    } catch (err: any) {

      console.log(err);

      alert(
        err.message
      );

    }

  };
  const fetchProfile = async () => {
  try {
    setProfileLoading(true);

    const data = await api.getProfile();

    console.log("PROFILE DATA", data);
    console.log("USER DATA", data.user);

    setProfile(data);

  } catch (err) {
    console.log(err);
  } finally {
    setProfileLoading(false);
  }
};
    const handleSubmitProposal = async () => {
      try {
        const data = {
          projectId: selectedProject._id,

          bidAmount: Number(proposalBid),

          deliveryTime,

          startDate,

          phone,

          email,

          portfolioLink: portfolio,

          linkedinLink: linkedin,

          githubLink: github,

          resumeLink,

          coverPageLink,

          experience,

          availability,

        };

        const response =
          await api.sendProposal(data);

        alert(
          "Proposal submitted successfully"
        );

        console.log(response);

        setShowProposalModal(false);

      } catch (err: any) {

        console.log(err);

        alert(
          err.message ||
          "Failed to submit proposal"
        );
      }
    };
    const handleAcceptProposal =
      async (proposalId: string) => {

        try {

          await api.acceptProposal(
            proposalId
          );

          fetchProjectProposals(
            selectedProjectId
          );

          alert(
            "Proposal Accepted"
          );

        } catch (err) {

          console.log(err);
        }
      };
    const handleRejectProposal =
      async (proposalId: string) => {

        try {

          await api.rejectProposal(
            proposalId
          );

          fetchProjectProposals(
            selectedProjectId
          );

          alert(
            "Proposal Rejected"
          );

        } catch (err) {

          console.log(err);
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
    //send messages

    const sendMessage = () => {

      if (
        !message.trim() ||
        !selectedConversation
      ) return;

      socket.emit(
        "sendMessage",
        {
          conversation:
            selectedConversation._id,

          sender:
            localStorage.getItem(
              "userId"
            ),

          text: message,
        }
      );

      setMessage("");
    };
const loadDashboard =
  async () => {

    try {

      const data =
        await api.getFreelancerDashboard();

      console.log(
        "Dashboard Data:",
        data
      );

      setDashboardData(
        data
      );

    } catch (err) {

      console.log(
        "Dashboard Error:",
        err
      );

    }

  };

useEffect(() => {

  if (
    loggedInRole ===
    "freelancer"
  ) {

    loadDashboard();
    loadRecommendedProjects();


  }

}, [loggedInRole]);
useEffect(() => {

  if (page === "profile") {

    fetchProfile();

  }

}, [page]);
useEffect(() => {
  if (page === "payment") {
    loadPayments();
  }
}, [page]);

const loadPayments = async () => {
  try {
    const data = await api.getPaymentHistory();
    setPayments(data);
  } catch (err) {
    console.log(err);
  }
};

   useEffect(() => {

  const loadProfile =
    async () => {

      try {

        const data =
          await api.getProfile();

        setProfile(data);

      } catch (err) {

        console.log(err);

      }

    };

  if (loggedInRole) {

    loadProfile();

  }

}, [loggedInRole]);


    useEffect(() => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (token && role) {
    setLoggedInRole(
      role as "client" | "freelancer"
    );

    setPage(
      role === "client"
        ? "client"
        : "home"
    );
  }
}, []);
useEffect(() => {

  if (
    page === "tracking"
  ) {

    fetchTrackingProjects();

  }

}, [page]);
    useEffect(() => {

      if (
        selectedConversation
      ) {

        socket.emit(
          "joinConversation",
          selectedConversation._id
        );
      }

    }, [selectedConversation]);
    //fetch conversation
    useEffect(() => {

      const fetchConversations =
        async () => {

          try {

            const data =
              await api.getConversations();

            setConversations(data);

          } catch (err) {
            console.log(err);
          }
        };

      if (page === "chat") {
        fetchConversations();
      }

    }, [page]);

    //fetch clientside proposal
    const fetchProjectProposals = async (
      projectId: string
    ) => {
      try {
        const data =
          await api.getProjectProposals(
            projectId
          );

        setReceivedProposals(
          data.proposals
        );

      } catch (err) {
        console.log(err);
      }
    };
    useEffect(() => {

      if (
        page === "clientProposals" &&
        myProjects.length > 0
      ) {

        setSelectedProjectId(
          myProjects[0]._id
        );

        fetchProjectProposals(
          myProjects[0]._id
        );
      }

    }, [page, myProjects]);

    //notifications
    useEffect(() => {

  const userId =
    localStorage.getItem(
      "userId"
    );
   const loadReviews =
  async () => {

    try {

      console.log(
        "loggedInRole:",
        loggedInRole
      );

     if (
  loggedInRole === "client"
) {

  const topRated =
    await api.getTopRatedFreelancers();

  setTopRatedUsers(
    topRated
  );

} else {

  const topRated =
    await api.getTopRatedClients();

  setTopRatedUsers(
    topRated
  );

}

      if (
        loggedInRole ===
        "client"
      ) {

        const reviewsData =
          await api.getAllFreelancerReviews();

        console.log(
          "ALL FREELANCER REVIEWS:",
          reviewsData
        );

        setFreelancerReviews(
          reviewsData
        );

      } else {

        const reviewsData =
          await api.getUserReviews(
            userId!
          );

        console.log(
          "MY REVIEWS:",
          reviewsData
        );

        setMyReviews(
          reviewsData
        );

      }

      const summary =
        await api.getReviewSummary(
          userId!
        );

      console.log(
        "SUMMARY:",
        summary
      );

      setReviewSummary(
        summary
      );

    } catch (err) {

      console.log(
        "LOAD REVIEWS ERROR:",
        err
      );

    }

  };

loadReviews();

  if (userId) {

    socket.emit(
      "registerUser",
      userId
    );
  }

}, [loggedInRole]);

    useEffect(() => {

      const loadNotifications =
        async () => {

          const data =
            await api.getNotifications();

          setNotifications(data);
        };

      if (loggedInRole) {
        loadNotifications();
      }

    }, [loggedInRole]);

    useEffect(() => {
  const handleNotification = (
    notification: any
  ) => {
    setNotifications((prev) => [
      ...prev,
      notification,
    ]);
  };

  socket.on(
    "newNotification",
    handleNotification
  );

  return () => {
    socket.off(
      "newNotification",
      handleNotification
    );
  };
}, []);

    //fetch messages
    useEffect(() => {

      const fetchMessages =
        async () => {

          if (!selectedConversation)
            return;

          const data =
            await api.getMessages(
              selectedConversation._id
            );

          console.log(
            "MESSAGES:",
            data
          );

          setMessages(data);
        };

      fetchMessages();

    }, [selectedConversation]);
    //message received
    useEffect(() => {

      socket.on(
        "receiveMessage",
        (newMessage) => {

          setMessages(
            (prev) => [
              ...prev,
              newMessage,
            ]
          );

        }
      );

      return () => {
        socket.off(
          "receiveMessage"
        );
      };

    }, []);
    //fetch my-proposals
    useEffect(() => {

      const fetchMyProposals =
        async () => {

          try {

            const data =
              await api.getMyProposals();

            setMyProposals(
              data.proposals
            );

          } catch (err) {

            console.log(err);
          }
        };

      if (
        page === "myProposals" &&
        loggedInRole === "freelancer"
      ) {
        fetchMyProposals();
      }

    }, [page, loggedInRole]);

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
console.log(
  "Top Rated:",
  topRatedUsers
);

console.log(
  "My Reviews:",
  myReviews
);

console.log(
  "Summary:",
  reviewSummary
);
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
                <div
  style={{
    position: "relative",
    cursor: "pointer",
  }}
  onClick={async () => {

  setShowNotifications(
    !showNotifications
  );

  if (!showNotifications) {

    try {

      await api.markAllNotificationsRead();

      setNotifications(prev =>
        prev.map(n => ({
          ...n,
          isRead: true,
        }))
      );

    } catch (err) {
      console.log(err);
    }

  }

}}
>
  🔔

  {notifications.filter(
    (n) => !n.isRead
  ).length > 0 && (
    <span
  style={{
    position: "absolute",
    top: "-6px",
    right: "-8px",
    background: "#ef4444",
    color: "#fff",
    borderRadius: "50%",
    minWidth: "18px",
    height: "18px",
    fontSize: "11px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 600,
  }}
>
  {
    notifications.filter(
      n => !n.isRead
    ).length
  }
</span>
  )}
  {showNotifications && (
  <div
    style={{
      position: "absolute",
      top: "40px",
      right: "0",
      width: "320px",
      background: "#fff",
      border: "1px solid #ddd",
      borderRadius: "10px",
      boxShadow:
        "0 4px 20px rgba(0,0,0,.15)",
      zIndex: 9999,
      maxHeight: "400px",
      overflowY: "auto",
    }}
  >
    {notifications.length === 0 ? (
      <div
        style={{
          padding: "20px",
          textAlign: "center",
        }}
      >
        No Notifications
      </div>
    ) : (
      notifications.map(
  (n: any) => (
    <div
      key={n._id}
      style={{
        padding: "12px",
        borderBottom:
          "1px solid #eee",
        cursor: "pointer",
      }}
     onClick={() => {

  if (
    n.type === "review"
  ) {

    setReviewProject({
      projectId:
        n.project,

      reviewFor:
        n.reviewFor,
    });

    setReviewModal(
      true
    );

  }

}}
    >
      <b>{n.title}</b>

      <div>
        {n.message}
      </div>
    </div>
  )
)
    )}
  </div>
)}
                </div>
              </div>
              <div className="avatar">{dashboardData?.profile?.firstName?.[0]}
{dashboardData?.profile?.lastName?.[0]}</div>
            </div>
          </nav>
        )}
       {page === "profile" && (
  <div className="page active">

    <div
      style={{
        maxWidth: "900px",
        margin: "0 auto",
      }}
    >

      <div className="card">

        <div
          style={{
            display: "flex",
            gap: "30px",
            alignItems: "center",
            marginBottom: "30px",
          }}
        >

          <div
            style={{
              width: "120px",
              height: "120px",
              borderRadius: "50%",
              background: "#2563eb",
              color: "#fff",
              fontSize: "40px",
              fontWeight: "700",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {profile?.firstName?.[0]}
            {profile?.lastName?.[0]}
          </div>

          <div>

            <h2
              style={{
                margin: 0,
                marginBottom: "10px",
              }}
            >
              {profile?.firstName} {profile?.lastName}
            </h2>

            <p
              style={{
                color: "#64748b",
                marginBottom: "8px",
              }}
            >
              {profile?.email}
            </p>

            <span
              className="badge badge-blue"
            >
              {profile?.role}
            </span>

          </div>

        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "1fr 1fr",
            gap: "20px",
          }}
        >

          <div className="card-sm">

            <h3>
              Personal Information
            </h3>

            <p>
              <b>First Name:</b>
              {" "}
              {profile?.firstName}
            </p>

            <p>
              <b>Last Name:</b>
              {" "}
              {profile?.lastName}
            </p>

            <p>
              <b>Email:</b>
              {" "}
              {profile?.email}
            </p>

            <p>
              <b>Role:</b>
              {" "}
              {profile?.role}
            </p>

          </div>

          <div className="card-sm">

          <h3>Account Statistics</h3>

<p>
  <b>Reviews:</b>
  {" "}
  {reviewSummary.totalReviews}
</p>

<p>
  <b>Average Rating:</b>
  {" "}
  {Number(
    reviewSummary.avgRating || 0
  ).toFixed(1)}
  ⭐
</p>

{
  loggedInRole === "client" ? (
    <>
      <p>
        <b>Projects Posted:</b>
        {" "}
        {myProjects.length}
      </p>

      <p>
        <b>Freelancers Hired:</b>
        {" "}
        {
          myProjects.filter(
            p => p.acceptedFreelancer
          ).length
        }
      </p>
    </>
  ) : (
    <>
      <p>
  <b>Proposals Sent:</b>{" "}
  {profile?.proposalsSent || 0}
</p>

<p>
  <b>Projects Won:</b>{" "}
  {profile?.projectsWon || 0}
</p>
    </>
  )
}

          </div>

        </div>

        <div
          style={{
            marginTop: "25px",
          }}
        >

          <div
  style={{
    marginTop: "25px",
    display: "flex",
    gap: "10px",
  }}
>
  <button
    className="btn btn-danger"
    onClick={handleLogout}
  >
    🚪 Logout
  </button>
</div>

        </div>

      </div>

    </div>

  </div>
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
                {dashboardData?.profile?.firstName}{" "}
{dashboardData?.profile?.lastName}
              </h1>
              <p style={{ fontSize: 13, opacity: 0.75, marginBottom: 20 }}>
               {dashboardData?.profile?.skills?.map(
  (skill: string) => (

    <span
      className="tag"
      key={skill}
    >
      {skill}
    </span>

  )
)}
              </p>
              <div style={{ display: "flex", gap: 20 }}>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700 }}>₹{dashboardData?.stats?.totalEarned || 0}</div>
                  <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>Total Earned</div>
                </div>
                <div style={{ width: 1, background: "rgba(255,255,255,.2)" }} />
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700 }}>{dashboardData?.stats?.projectsDone || 0}</div>
                  <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>Projects Done</div>
                </div>
                <div style={{ width: 1, background: "rgba(255,255,255,.2)" }} />
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700 }}>{Number(
  dashboardData?.stats?.avgRating || 0
).toFixed(1)} ⭐</div>
                  <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>Avg Rating</div>
                </div>
              </div>
            </div>

            <div className="grid4 mb20">
              <div className="stat">
                <div className="stat-label">Active Projects</div>
                <div className="stat-value">{dashboardData?.stats?.inProgress || 0}</div>
                <div className="stat-sub stat-green">↑ 1 this week</div>
              </div>
              <div className="stat">
                <div className="stat-label">Open Proposals</div>
                <div className="stat-value"><div className="stat-value">
  {dashboardData?.stats?.openProposals || 0}
</div></div>
                <div className="stat-sub">Awaiting reply</div>
              </div>
              <div className="stat">
                <div className="stat-label">Unread Messages</div>
                <div className="stat-value">
  {dashboardData?.stats?.unreadMessages || 0}
</div>
                <div className="stat-sub stat-red">3 urgent</div>
              </div>
              <div className="stat">
                <div className="stat-label">Pending Payment</div>
                <div className="stat-value">₹{dashboardData?.stats?.pendingPayment || 0}</div>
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
{recommendedProjects.map(
  (project: any) => (

    <div
      key={project._id}
      className="card-sm"
    >

      <div
        className="flex-between mb8"
      >
        <span
          style={{
            fontWeight: 600,
          }}
        >
          {project.title}
        </span>

        <span
          className="badge badge-blue"
        >
          ₹{project.budget}
        </span>
      </div>

      <div
        className="text-muted mb8"
      >
        {project.description}
      </div>

      <div>
        {project.skillsRequired?.map(
          (skill: string) => (
            <span
              key={skill}
              className="tag"
            >
              {skill}
            </span>
          )
        )}
      </div>

    </div>

  )
)}
                     
                   
                  </div>
                </div>

                <div className="card">
                  <div className="section-head mb12">
                    <div className="section-title">Monthly Earnings</div>
                    <div className="badge badge-green">+23% vs last month</div>
                  </div>
               <Bars
  data={
    dashboardData?.earnings ||
    [0,0,0,0,0,0,0]
  }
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
              <div className="col-side">
                <div className="card mb16">
                  <div className="section-title mb12">Active Projects</div>
                  <div
  style={{
    display: "flex",
    flexDirection: "column",
    gap: 12,
  }}
>
  {dashboardData?.activeProjects?.map(
    (project: any) => (

      <div
        key={project._id}
        style={{
          borderTop:
            ".5px solid var(--border)",
          paddingTop: 12,
        }}
      >

        <div className="flex-between mb8">

          <span className="text-sm font-semibold">
            {project.title}
          </span>

          <span className="badge badge-blue">
            {project.status}
          </span>

        </div>

        <div className="prog-bar">

          <div
            className="prog-fill"
            style={{
              width:
                `${project.progress || 0}%`,
            }}
          />

        </div>

        <div className="flex-between mt8 text-xs text-muted2">

          <span>
            {project.progress || 0}%
            complete
          </span>

          <span>
            ₹{project.budget}
          </span>

        </div>

      </div>

    )
  )}
</div>
                </div>
                <div className="card">
                  <div className="section-title mb12">Notifications</div>
                  
                      {notifications
  .slice(0, 5)
  .map((n) => (

    <div
      key={n._id}
      className="notif"
    >
      <div
        className="notif-icon"
      >
        🔔
      </div>

      <div>

        <div
          className="notif-text"
        >
          {n.message}
        </div>

        <div
          className="notif-time"
        >
          {new Date(
            n.createdAt
          ).toLocaleString()}
        </div>

      </div>

    </div>

))}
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
                    {project.skillsRequired?.map((skill: string) => (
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
                      onClick={() => {
                        setSelectedProject(project);
                        setShowProposalModal(true);
                      }}
                    >
                      Send Proposal
                    </button>


                  </div>
                  {showProposalModal && (
                    <div className="modal-overlay">
                      <div className="proposal-modal">

                        <div className="modal-header">
                          <h2>Send Proposal</h2>

                          <button
                            className="close-btn"
                            onClick={() =>
                              setShowProposalModal(false)
                            }
                          >
                            ✕
                          </button>
                        </div>

                        <div className="selected-project">
                          <h4>{selectedProject?.title}</h4>
                          <p>
                            Budget: ₹{selectedProject?.budget}
                          </p>
                        </div>

                        <div className="form-group">
                          <label>Your Bid (₹)</label>

                          <input
                            className="form-input"
                            placeholder="e.g. 30000"
                            value={proposalBid}
                            onChange={(e) =>
                              setProposalBid(e.target.value)
                            }
                          />
                        </div>

                        <div className="form-group">
                          <label>Delivery Time</label>

                          <select
                            className="form-input"
                            value={deliveryTime}
                            onChange={(e) =>
                              setDeliveryTime(e.target.value)
                            }
                          >
                            <option>1 week</option>
                            <option>2 weeks</option>
                            <option>3 weeks</option>
                            <option>1 month</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label>Phone Number</label>

                          <input
                            className="form-input"
                            placeholder="+91 9876543210"
                            value={phone}
                            onChange={(e) =>
                              setPhone(e.target.value)
                            }
                          />
                        </div>

                        <div className="form-group">
                          <label>Email</label>

                          <input
                            className="form-input"
                            placeholder="your@email.com"
                            value={email}
                            onChange={(e) =>
                              setEmail(e.target.value)
                            }
                          />
                        </div>
                        <div className="form-group">
                          <label>Expected Start Date</label>

                          <input
                            type="date"
                            className="form-input"
                            value={startDate}
                            onChange={(e) =>
                              setStartDate(e.target.value)
                            }
                          />
                        </div>
                        <div className="form-group">
                          <label>LinkedIn Profile</label>

                          <input
                            className="form-input"
                            placeholder="https://linkedin.com/in/username"
                            value={linkedin}
                            onChange={(e) =>
                              setLinkedin(e.target.value)
                            }
                          />
                        </div>
                        <div className="form-group">
                          <label>GitHub Profile</label>

                          <input
                            className="form-input"
                            placeholder="https://github.com/username"
                            value={github}
                            onChange={(e) =>
                              setGithub(e.target.value)
                            }
                          />
                        </div>
                        <div className="form-group">
                          <label>Years of Experience</label>

                          <select
                            className="form-input"
                            value={experience}
                            onChange={(e) =>
                              setExperience(e.target.value)
                            }
                          >
                            <option value="">
                              Select Experience
                            </option>

                            <option>0-1 Years</option>
                            <option>1-3 Years</option>
                            <option>3-5 Years</option>
                            <option>5-10 Years</option>
                            <option>10+ Years</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Availability</label>

                          <select
                            className="form-input"
                            value={availability}
                            onChange={(e) =>
                              setAvailability(e.target.value)
                            }
                          >
                            <option>
                              Available Immediately
                            </option>

                            <option>
                              Available in 1 Week
                            </option>

                            <option>
                              Available in 2 Weeks
                            </option>

                            <option>
                              Part-Time
                            </option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label>Portfolio / Website</label>

                          <input
                            className="form-input"
                            placeholder="Paste Google Drive Portfolio link"
                            value={portfolio}
                            onChange={(e) =>
                              setPortfolio(e.target.value)
                            }
                          />
                        </div>
                        <div className="form-group">
                          <label>Resume(Give Drive Link)</label>

                          <input
                            className="form-input"
                            placeholder="Paste Google Drive Resume link"
                            value={resumeLink}
                            onChange={(e) =>
                              setResumeLink(e.target.value)
                            }
                          />
                        </div>

                        <div className="form-group">
                          <label>Cover Letter(Give Drive Link)</label>

                          <input
                            className="form-input"
                            placeholder="Paste Google Drive Cover Letter link"
                            value={coverPageLink}
                            onChange={(e) =>
                              setCoverPageLink(e.target.value)
                            }
                          />
                        </div>

                        <div className="ai-section">
                          <div className="ai-header">
                            <span>AI Proposal Generator</span>

                            <span className="ai-badge">
                              ✨ AI
                            </span>
                          </div>

                          <button
                            className="btn"
                            style={{ width: "100%" }}
                          >
                            🤖 Generate with AI
                          </button>
                        </div>

                        <button
                          className="btn btn-primary"
                          style={{
                            width: "100%",
                            marginTop: "15px",
                          }}
                          onClick={handleSubmitProposal}
                        >
                          📤 Submit Proposal
                        </button>

                      </div>
                    </div>
                  )}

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
                <div className="stat-value">{myProjects.length}</div>
              </div>
              <div className="stat">
                <div className="stat-label">Active Hires</div>
                <div className="stat-value">{
  myProjects.filter(
    (p:any) => p.acceptedFreelancer
  ).length
}</div>
              </div>
              <div className="stat">
                <div className="stat-label">Total Spent</div>
                <div className="stat-value">₹{
  myProjects
    .filter(
      (p:any) =>
        p.paymentStatus === "Paid" ||
        p.paymentStatus === "Released"
    )
    .reduce(
      (sum:any, p:any) =>
        sum + p.budget,
      0
    )
    .toLocaleString()
}</div>
              </div>
              <div className="stat">
                <div className="stat-label">Pending Review</div>
                <div className="stat-value">{
  myProjects.filter(
    (p:any) =>
      p.status === "Completed" &&
      !p.clientReviewed
  ).length
}</div>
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
  <span
    className={`status-badge ${
      project.status === "Completed"
        ? "completed"
        : project.status ===
          "In Progress"
        ? "progress"
        : "active"
    }`}
  >
    {project.status}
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
                              <button
                                className="btn btn-sm"
                                onClick={() => {
                                  setSelectedProject(project);
                                  setProgress(project.progress || 0);
                                }}
                              >
                                View
                              </button>
                              {project.paymentStatus ===
"Released" ? (

  <button
    className="btn btn-success"
    disabled
  >
    ✅ Released
  </button>

) : project.paymentStatus ===
"Paid" ? (

  project.status ===
  "Completed" &&

  project.clientReviewed ? (

    <button
      className="btn btn-success"
      onClick={() =>
        handleReleasePayment(
          project._id
        )
      }
    >
      💰 Release Payment
    </button>

  ) : (

    <button
      className="btn"
      disabled
    >
      ⏳ Waiting Review
    </button>

  )

) : (

  <button
    className="btn btn-primary"
    onClick={() =>
      handlePayment(
        project
      )
    }
  >
    💳 Pay
  </button>

)}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                  {selectedProject && (

  <div className="modal-overlay">

    <div
      className="proposal-modal"
      style={{
        width: "700px",
        maxWidth: "95%",
      }}
    >

      <div className="modal-header">

        <h3>
          Project Details
        </h3>

        <button
          className="close-btn"
          onClick={() =>
            setSelectedProject(null)
          }
        >
          ✕
        </button>

      </div>

      <div
        style={{
          display: "grid",
          gap: "12px",
        }}
      >

        <p>
          <b>Title:</b>
          {" "}
          {selectedProject.title}
        </p>

        <p>
          <b>Category:</b>
          {" "}
          {selectedProject.category}
        </p>

        <p>
          <b>Budget:</b>
          ₹{selectedProject.budget}
        </p>

        <p>
          <b>Description:</b>
          {" "}
          {selectedProject.description}
        </p>

        <p>
          <b>Deadline:</b>
          {" "}
          {new Date(
            selectedProject.deadline
          ).toLocaleDateString()}
        </p>

        <div>

          <b>
            Progress:
          </b>

          <div
            className="prog-bar"
            style={{
              marginTop: "10px",
            }}
          >
            <div
              className="prog-fill"
              style={{
                width:
                  `${progress}%`,
              }}
            />
          </div>

          <div
            style={{
              marginTop: "8px",
            }}
          >
            {progress}%
          </div>
          <input
  type="range"
  min="0"
  max="100"
  value={progress}
  onChange={(e) =>
    setProgress(
      Number(
        e.target.value
      )
    )
  }
  style={{
    width: "100%",
    marginTop: "15px",
  }}
/>
<div
  style={{
    marginTop: "20px",
  }}
>
  <button
    className="btn"
    onClick={
      handleUpdateProgress
    }
  >
    Update Progress
  </button>
  {
  selectedProject.status === "Completed" &&
  !selectedProject.clientReviewed && (
  <button
    className="btn btn-primary"
    style={{
      marginTop: "12px",
      marginLeft: "10px",
    }}
    onClick={() => {
      console.log(
  selectedProject
);

      setReviewProject({
  projectId:
    selectedProject._id,

  reviewFor:
    selectedProject
      .acceptedFreelancer?._id,
});
      setReviewModal(
        true
      );

    }}
  >
  
    ⭐ Give Review
  </button>
)}
</div>

        </div>

      </div>

    </div>

  </div>

)}
                </div>
              </div>

              <div className="col-side">
               <div className="card">

  <div className="section-title mb12">
    Top Haired Freelancers
  </div>

  {topRatedUsers
    ?.slice(0, 5)
    .map((user: any) => (

      <div
        key={user._id}
        className="card-sm"
        style={{
          marginBottom: 10,
        }}
      >

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >

          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              background: "#2563eb",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 600,
            }}
          >
            {user.firstName?.[0]}
            {user.lastName?.[0]}
          </div>

          <div>

            <div
              style={{
                fontWeight: 600,
              }}
            >
              {user.firstName}
              {" "}
              {user.lastName}
            </div>

            <div
              className="text-xs text-muted2"
            >
              ⭐
              {user.avgRating.toFixed(1)}
              {" • "}
              {user.totalReviews}
              {" "}
              reviews
            </div>

          </div>

        </div>

      </div>

    ))}
</div>
                <div className="card">
                  <div className="section-title mb12">Spending Overview</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div className="flex-between text-sm">
                      <span className="text-muted">This month</span>
                      <span className="font-semibold">₹{
  myProjects
    .filter((p:any) => {

      const created =
        new Date(
          p.createdAt
        );

      const now =
        new Date();

      return (
        created.getMonth() ===
          now.getMonth() &&
        created.getFullYear() ===
          now.getFullYear()
      );

    })
    .reduce(
      (sum:any, p:any) =>
        sum + p.budget,
      0
    )
    .toLocaleString()
}</span>
                    </div>
                    <div className="prog-bar">
                      <div className="prog-fill" style={{ width: "70%" }} />
                    </div>
                    <div className="flex-between text-sm mt8">
                      <span className="text-muted">In escrow</span>
                      <span className="font-semibold">₹{
  myProjects
    .filter(
      (p:any) =>
        p.paymentStatus === "Paid"
    )
    .reduce(
      (sum:any, p:any) =>
        sum + p.budget,
      0
    )
    .toLocaleString()
}</span>
                    </div>
                    <div className="prog-bar">
                      <div className="prog-fill amber" style={{ width: "30%" }} />
                    </div>
                    <div className="flex-between text-sm mt8">
                      <span className="text-muted">Released</span>
                      <span className="font-semibold">₹{
  myProjects
    .filter(
      (p:any) =>
        p.paymentStatus ===
        "Released"
    )
    .reduce(
      (sum:any, p:any) =>
        sum + p.budget,
      0
    )
    .toLocaleString()
}</span>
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
              <div className="col-side">
                <div className="card mb16">
                  <div className="profile-head">
                    <div
                      className="profile-avatar-lg"
                      style={{ background: "var(--primary-light)", color: "var(--primary)" }}
                    >
                      AK
                    </div>
                    <div>
                      <div className="profile-name">{dashboardData?.profile?.firstName}
{" "}
{dashboardData?.profile?.lastName}</div>
                      <div className="profile-title">{
 dashboardData?.profile?.skills?.map(
  (skill:string) => (
    <span
      className="tag"
      key={skill}
    >
      {skill}
    </span>
  )
 )
}</div>
                      <div className="stars mt8">{Number(
  dashboardData?.stats?.avgRating || 0
).toFixed(1)}</div>
                      <div className="text-xs text-muted2">dashboardStats.avgRating</div>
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
                  <div className="responsive-grid">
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
                    <div className="stat-value">₹
{
 dashboardData?.stats
   ?.totalEarned
}</div>
                    <div className="stat-sub stat-green">↑ 18% this month</div>
                  </div>
                  <div className="stat">
                    <div className="stat-label">Projects Done</div>
                    <div className="stat-value">{
 dashboardData?.stats
   ?.projectsDone
}</div>
                  </div>
                  <div className="stat">
                    <div className="stat-label">In Progress</div>
                    <div className="stat-value">{
 dashboardData?.stats
   ?.inProgress
}</div>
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
                 {
dashboardData?.activeProjects?.map(
(project:any) => (

<div
  className="card-sm"
  key={project._id}
>

<div className="flex-between mb8">

<span
 style={{
  fontSize:"13px",
  fontWeight:600
 }}
>
 {project.title}
</span>

<span
 className="badge badge-blue"
>
 {project.status}
</span>

</div>

<div
 className="text-xs text-muted mb8"
>
 Client:
 {" "}
 {project.client?.firstName}
 {" "}
 {project.client?.lastName}

 {" · "}
 Budget:
 ₹
 {project.budget}
</div>

<div
 className="prog-bar"
>

<div
 className="prog-fill"
 style={{
  width:
   `${project.progress}%`
 }}
/>

</div>

<div
 className="mt8 text-xs"
>
 {project.progress}%
 Complete
</div>

</div>

))
}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PROPOSALS */}
        {page === "clientProposals" && (
          <div className="page active">
            <div className="grid4 mb16">
              <div className="stat">
                <div className="stat-label">Total Proposals</div>
                <div className="stat-value">7</div>
              </div>
              <div className="stat">
                <div className="stat-label">Accepted</div>
                <div className="stat-value stat-green">
                  {acceptedCount}
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Pending</div>
                <div className="stat-value">
                  {pendingCount}
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">Rejected</div>
                <div className="stat-value stat-red">
                  {rejectedCount}
                </div>
              </div>
            </div>

            <div className="cols">
              <div className="col-main">
                <div className="card mb16">
                  <div className="section-head">
                    <div>
                      <div className="section-title">Proposals Received</div>
                      <select
                        className="form-input"
                        value={selectedProjectId}
                        onChange={(e) => {

                          setSelectedProjectId(
                            e.target.value
                          );

                          fetchProjectProposals(
                            e.target.value
                          );
                        }}
                      >
                        {myProjects.map(
                          (project) => (

                            <option
                              key={project._id}
                              value={project._id}
                            >
                              {project.title}
                            </option>

                          )
                        )}
                      </select>
                    </div>
                    <div className="flex gap6">
                      <button className="btn btn-sm">Sort by rating</button>
                      <button className="btn btn-sm">Filter</button>
                    </div>
                  </div>
                  <div>

                    {receivedProposals.length === 0 ? (

                      <div
                        style={{
                          textAlign: "center",
                          padding: "40px",
                        }}
                      >
                        No proposals received yet
                      </div>

                    ) : (

                      receivedProposals.map((proposal) => (

                        <div
                          className="proposal-item"
                          key={proposal._id}
                        >

                          <div
                            className="proposal-avatar"
                            style={{
                              background:
                                "var(--primary-light)",
                              color:
                                "var(--primary)",
                            }}
                          >
                            {proposal.freelancer?.firstName?.[0]}
                          </div>

                          <div style={{ flex: 1 }}>

                            <div className="flex-between">

                              <div>

                                <div className="proposal-name">
                                  {proposal.freelancer?.firstName}
                                  {" "}
                                  {proposal.freelancer?.lastName}
                                </div>

                                <div
                                  className="text-xs text-muted2"
                                >
                                  {proposal.email}
                                </div>

                              </div>

                              <div className="proposal-bid">
                                ₹{proposal.bidAmount}
                              </div>

                            </div>

                            <div className="proposal-letter">

                              Experience:
                              {" "}
                              {proposal.experience}
                              <br />

                              Availability:
                              {" "}
                              {proposal.availability}

                            </div>

                            <div
                              className="flex gap6 mt8"
                            >

                              <span className="tag">
                                {proposal.deliveryTime}
                              </span>

                              <span
                                className={`badge ${proposal.status ===
                                    "Accepted"
                                    ? "badge-green"
                                    : proposal.status ===
                                      "Rejected"
                                      ? "badge-red"
                                      : "badge-amber"
                                  }`}
                              >
                                {proposal.status}
                              </span>

                              <div
                                style={{
                                  marginLeft: "auto",
                                  display: "flex",
                                  gap: 6,
                                }}
                              >

                                <button
                                  className="btn btn-sm btn-success"
                                  disabled={proposal.status !== "Pending"}
                                  onClick={() =>
                                    handleAcceptProposal(proposal._id)
                                  }
                                >
                                  ✓ Accept
                                </button>

                                <button
                                  className="btn btn-sm btn-danger"
                                  disabled={proposal.status !== "Pending"}
                                  onClick={() =>
                                    handleRejectProposal(proposal._id)
                                  }
                                >
                                  ✗ Reject
                                </button>

                                <button
                                  className="btn btn-sm"
                                  onClick={() => {

                                    setViewProposal(
                                      proposal
                                    );

                                    setShowViewModal(true);

                                  }}
                                >
                                  View
                                </button>

                              </div>

                            </div>

                          </div>
                          {showViewModal &&
                            viewProposal && (

                              <div className="modal-overlay">

                                <div
                                  className="proposal-modal"
                                  style={{
                                    width: "700px",
                                    maxWidth: "95%",
                                  }}
                                >

                                  <div className="modal-header">

                                    <h3>
                                      Proposal Details
                                    </h3>

                                    <button
                                      className="close-btn"
                                      onClick={() =>
                                        setShowViewModal(
                                          false
                                        )
                                      }
                                    >
                                      ✕
                                    </button>

                                  </div>

                                  <div
                                    style={{
                                      display: "grid",
                                      gap: "12px",
                                    }}
                                  >

                                    <p>
                                      <b>Freelancer:</b>{" "}
                                      {
                                        viewProposal
                                          .freelancer
                                          ?.firstName
                                      }{" "}
                                      {
                                        viewProposal
                                          .freelancer
                                          ?.lastName
                                      }
                                    </p>

                                    <p>
                                      <b>Email:</b>{" "}
                                      {
                                        viewProposal.email
                                      }
                                    </p>

                                    <p>
                                      <b>Phone:</b>{" "}
                                      {
                                        viewProposal.phone
                                      }
                                    </p>

                                    <p>
                                      <b>Bid Amount:</b>
                                      ₹
                                      {
                                        viewProposal.bidAmount
                                      }
                                    </p>

                                    <p>
                                      <b>Delivery:</b>{" "}
                                      {
                                        viewProposal.deliveryTime
                                      }
                                    </p>

                                    <p>
                                      <b>Experience:</b>{" "}
                                      {
                                        viewProposal.experience
                                      }
                                    </p>

                                    <p>
                                      <b>Availability:</b>{" "}
                                      {
                                        viewProposal.availability
                                      }
                                    </p>

                                    <p>
                                      <b>Status:</b>{" "}
                                      {
                                        viewProposal.status
                                      }
                                    </p>

                                    <p>
                                      <b>Portfolio:</b>{" "}
                                      <a
                                        href={
                                          viewProposal
                                            .portfolioLink
                                        }
                                        target="_blank"
                                      >
                                        Open
                                      </a>
                                    </p>

                                    <p>
                                      <b>LinkedIn:</b>{" "}
                                      <a
                                        href={
                                          viewProposal
                                            .linkedinLink
                                        }
                                        target="_blank"
                                      >
                                        Open
                                      </a>
                                    </p>

                                    <p>
                                      <b>GitHub:</b>{" "}
                                      <a
                                        href={
                                          viewProposal
                                            .githubLink
                                        }
                                        target="_blank"
                                      >
                                        Open
                                      </a>
                                    </p>

                                    <p>
                                      <b>Resume:</b>{" "}
                                      <a
                                        href={
                                          viewProposal
                                            .resumeLink
                                        }
                                        target="_blank"
                                      >
                                        Open Resume
                                      </a>
                                    </p>

                                    <p>
                                      <b>Cover Page:</b>{" "}
                                      <a
                                        href={
                                          viewProposal
                                            .coverPageLink
                                        }
                                        target="_blank"
                                      >
                                        Open Cover Page
                                      </a>
                                    </p>

                                  </div>

                                </div>

                              </div>

                            )}

                        </div>

                      ))

                    )}

                  </div>
                </div>
              </div>

            </div>
          </div>
        )}
        {/* My-Proposal */}
        {page === "myProposals" && (
          <div className="page active">

            <div className="grid4 mb16">
              <div className="stat">
                <div className="stat-label">
                  Total Proposals
                </div>

                <div className="stat-value">
                  {myProposals.length}
                </div>
              </div>

              <div className="stat">
                <div className="stat-label">
                  Accepted
                </div>

                <div className="stat-value stat-green">
                  {
                    myProposals.filter(
                      p => p.status === "Accepted"
                    ).length
                  }
                </div>
              </div>

              <div className="stat">
                <div className="stat-label">
                  Pending
                </div>

                <div className="stat-value">
                  {
                    myProposals.filter(
                      p => p.status === "Pending"
                    ).length
                  }
                </div>
              </div>

              <div className="stat">
                <div className="stat-label">
                  Rejected
                </div>

                <div className="stat-value stat-red">
                  {
                    myProposals.filter(
                      p => p.status === "Rejected"
                    ).length
                  }
                </div>
              </div>
            </div>

            <div className="card">
              <div className="section-title mb12">
                My Submitted Proposals
              </div>

              {myProposals.map((proposal) => (
                <div
                  key={proposal._id}
                  className="proposal-item"
                >
                  <div style={{ flex: 1 }}>

                    <div className="flex-between">

                      <div>
                        <div className="proposal-name">
                          {proposal.project?.title}
                        </div>

                        <div className="text-xs text-muted2">
                          {proposal.project?.category}
                        </div>
                      </div>

                      <div className="proposal-bid">
                        ₹{proposal.bidAmount}
                      </div>
                    </div>

                    <div className="mt8">
                      Delivery:
                      {" "}
                      {proposal.deliveryTime}
                    </div>

                    <div className="mt8">
                      Status:
                      {" "}
                      <span
                        className={`badge ${proposal.status === "Accepted"
                            ? "badge-green"
                            : proposal.status === "Rejected"
                              ? "badge-red"
                              : "badge-amber"
                          }`}
                      >
                        {proposal.status}
                      </span>
                    </div>

                  </div>
                </div>
              ))}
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
                  <div className="chat-contacts">

                    {conversations.map(
                      (conversation) => (
                        <div
                          key={conversation._id}
                          className={`chat-contact ${selectedConversation?._id === conversation._id
                              ? "active"
                              : ""
                            }`}
                          onClick={async () => {

  setSelectedConversation(
    conversation
  );

  try {

    await api.markMessagesRead(
      conversation._id
    );

    const updated =
      await api.getConversations();

    setConversations(
      updated
    );

  } catch (err) {

    console.log(err);

  }

}}  
                        >
                          <div className="avatar">
                            {conversation.otherUser?.firstName?.[0]}
                          </div>

                          <div>
                            <div
  style={{
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
  }}
>
  <span>
    {
      conversation
        .otherUser
        .firstName
    }
  </span>

  {conversation.unreadCount >
    0 && (
    <span
      className="chat-badge"
    >
      {
        conversation.unreadCount
      }
    </span>
  )}
</div>
                          </div>
                        </div>
                      )
                    )}
                  </div>

                </div>
                <div className="chat-main">
                  <div className="chat-header">
                    <div className="online-dot" />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>
                        {selectedConversation?.otherUser?.firstName}
                        {" "}
                        {selectedConversation?.otherUser?.lastName}
                      </div>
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

                    {messages.map((msg) => (

                      <div
                        key={msg._id}
                        className={`msg ${msg.sender?._id ===
                            localStorage.getItem("userId")
                            ? "me"
                            : "them"
                          }`}
                      >
                        <div className="msg-bubble">
                          {msg.text}
                        </div>
                      </div>

                    ))}

                  </div>
                  {typingUser && (
                    <div
                      style={{
                        padding: "8px 16px",
                        fontSize: 11,
                        color: "var(--text3)",
                        fontStyle: "italic",
                      }}
                    >
                      {typingUser} is typing...
                    </div>
                  )}
                  <div className="chat-input-row">
                    <input
                      className="chat-inp"
                      value={message}
                      onChange={(e) =>
                        setMessage(
                          e.target.value
                        )
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          sendMessage();
                        }
                      }}
                      placeholder="Type a message..."
                    />

                    <button
                      className="btn btn-primary btn-sm"
                      onClick={sendMessage}
                    >
                      Send ↑
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

       {/* PAYMENT */}

{page === "payment" && (

  <div className="page active">

    <div className="card">

      <div className="section-head mb16">

        <div>

          <div className="section-title">
            Payment History
          </div>

          <div className="section-sub">
            All project transactions
          </div>

        </div>

      </div>

      {payments.length === 0 ? (

        <div
          style={{
            textAlign: "center",
            padding: "40px",
          }}
        >
          No Transactions Found
        </div>

      ) : (

        <table className="data-table">

          <thead>

            <tr>

              <th>Project</th>

              <th>
                {loggedInRole === "client"
                  ? "Freelancer"
                  : "Client"}
              </th>

              <th>Amount</th>

              <th>Status</th>

              <th>Date</th>

            </tr>

          </thead>

          <tbody>

            {payments.map(
              (payment: any) => (

                <tr key={payment._id}>

                  <td>
                    {
                      payment.project
                        ?.title
                    }
                  </td>

                  <td>

                    {loggedInRole ===
                    "client"

                      ? `${payment.freelancer?.firstName || ""} ${payment.freelancer?.lastName || ""}`

                      : `${payment.client?.firstName || ""} ${payment.client?.lastName || ""}`}

                  </td>

                  <td>
                    ₹
                    {
                      payment.amount
                    }
                  </td>

                  <td>

                    <span
                      className={`badge ${
                        payment.status ===
                        "Released"

                          ? "badge-green"

                          : payment.status ===
                            "Paid"

                          ? "badge-blue"

                          : "badge-amber"
                      }`}
                    >

                      {
                        payment.status
                      }

                    </span>

                  </td>

                  <td>

                    {new Date(
                      payment.createdAt
                    ).toLocaleDateString()}

                  </td>

                </tr>

              )
            )}

          </tbody>

        </table>

      )}

    </div>

  </div>

)}
        {/* TRACKING */}
      
          {page === "tracking" && (
  <div className="page active">

    <div className="section-head mb16">
      <div>
        <div className="section-title">
          Project Tracking
        </div>

        <div className="section-sub">
          Monitor all accepted projects
        </div>
      </div>
    </div>

    {trackingProjects.length === 0 ? (

      <div className="card">
        <h3>No Active Projects</h3>
      </div>

    ) : (

      trackingProjects.map(
        (proposal: any) => (

          <div
            className="card mb16"
            key={proposal._id}
          >

            <div className="flex-between">

              <div>

                <h3>
                  {
                    proposal.project
                      ?.title
                  }
                </h3>

                <p
                  className="text-muted2"
                >
                  Client:
                  {" "}
                  {
                    proposal.project
                      ?.client
                      ?.firstName
                  }
                  {" "}
                  {
                    proposal.project
                      ?.client
                      ?.lastName
                  }
                </p>

              </div>

              <span
                className={`badge ${
                  proposal.project
                    ?.status ===
                  "Completed"

                    ? "badge-green"

                    : "badge-blue"
                }`}
              >
                {
                  proposal.project
                    ?.status
                }
              </span>

            </div>

            <div
              style={{
                marginTop: 20,
              }}
            >

              <div
                className="prog-bar"
              >
                <div
                  className="prog-fill"
                  style={{
                    width:
                      `${
                        proposal
                          .project
                          ?.progress || 0
                      }%`,
                  }}
                />
              </div>

              <div
                style={{
                  marginTop: 8,
                }}
              >
                {
                  proposal.project
                    ?.progress || 0
                }
                %
                Complete
              </div>

            </div>

            <div
              style={{
                marginTop: 15,
              }}
            >

              <div>
                Budget:
                ₹
                {
                  proposal.bidAmount
                }
              </div>

              <div>
                Delivery:
                {
                  proposal.deliveryTime
                }
              </div>

            </div>

            {
            proposal.project?.status === "Completed" &&
  !proposal.project?.freelancerReviewed && (
    

              <button
                className="btn btn-primary"
                style={{
                  marginTop: 15,
                }}
               onClick={() => {

  console.log(
    "Review Button Clicked"
  );

  console.log(
    proposal.project
  );

  setReviewProject({
    projectId:
      proposal.project._id,

    reviewFor:
      proposal.project.client._id,
  });

  setReviewModal(true);

}}              >
              
                ⭐ Review Client
              </button>

            )}

          </div>
          

        )
      )

    )}

  </div>
)}
      

        {/* REVIEWS */}
        {page === "reviews" && (
          <div className="page active">
            <div className="cols">
              <div className="col-main">
                <div className="card mb16">
                  <div className="section-head mb12">

  <div className="section-title">
    Reviews Received
  </div>

  <div className="flex-center gap8">

    <div className="stars">
      ★★★★★
    </div>

    <span className="font-semibold">

      {Number(
        reviewSummary.avgRating || 0
      ).toFixed(1)}

    </span>

    <span className="text-xs text-muted2">

      (
      {reviewSummary.totalReviews}
      reviews)

    </span>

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
                      <div className="prog-bar" style={{ height: 5 }}><div className="prog-fill green" style={{ width: `${(fiveStar / totalReviews) * 100}%` }} /></div>
                      <div className="prog-bar" style={{ height: 5 }}><div className="prog-fill" style={{ width: `${(fourStar / totalReviews) * 100}%` }} /></div>
                      <div className="prog-bar" style={{ height: 5 }}><div className="prog-fill amber" style={{ width: `${(threeStar / totalReviews) * 100}%` }} /></div>
                      <div className="prog-bar" style={{ height: 5 }}><div className="prog-fill" style={{ width: `${(twoStar / totalReviews) * 100}%`, background: "var(--danger)" }} /></div>
                      <div className="prog-bar" style={{ height: 5 }}><div className="prog-fill" style={{ width: `${(oneStar / totalReviews) * 100}%` }} /></div>
                    </div>
                  </div>
<div>
                  {(
  loggedInRole === "client"
    ? freelancerReviews
    : myReviews
).map(
  (review:any) => (

    <div
      className="review-item"
      key={review._id}
    >

      <div className="flex-between mb8">

        <div>

          <div
            style={{
              fontSize: "13px",
              fontWeight: 600,
            }}
          >

            
  {
  loggedInRole === "client"
  ? review.reviewer?.firstName +
    " " +
    review.reviewer?.lastName
  : review.reviewer?.firstName +
    " " +
    review.reviewer?.lastName
}
          </div>

        </div>

        <div
          className="stars"
          style={{
            fontSize: "14px",
          }}
        >

          {"★".repeat(
            review.rating
          )}

        </div>

      </div>

      <div className="review-text">

        {review.comment}

      </div>

    </div>

  )
)}
</div>
                </div>
              </div>

              <div className="col-side">
                <div className="card mb16">
                  <div className="section-title mb12">{
  loggedInRole === "client"
    ? "Top Rated Freelancers"
    : "Top Rated Clients"
}</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div>{
                      topRatedUsers.map(
  (user: any) => (

    <div
      className="card-sm"
      key={user._id}
    >

      <div
        style={{
          fontSize: "13px",
          fontWeight: 600,
        }}
      >

         {user.firstName}
  {" "}
  {user.lastName}

      </div>

      <div
        className="stars"
        style={{
          marginTop: "5px",
        }}
      >

        ⭐
        {user.avgRating.toFixed(
          1
        )}

      </div>

      <div
        className="text-xs text-muted2"
      >

        {user.totalReviews}
        reviews

      </div>

    </div>

  )
)}</div>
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

<div className="responsive-grid">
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
      <div style={{ fontSize: 22, marginBottom: 4 }}>
        {r.e}
      </div>

      <div style={{ fontSize: 13, fontWeight: 600 }}>
        {r.n}
      </div>

      <div className="text-xs text-muted2">
        {r.d}
      </div>
    </div>
  ))}
</div>

{role === "freelancer" && (
  <div className="form-group mt-3">
    <label className="form-label">
      Skills
    </label>

    <input
      className="form-input"
      placeholder="React, Node.js, MongoDB"
      value={regSkills}
      onChange={(e) =>
        setRegSkills(e.target.value)
      }
    />
  </div>
)}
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
        {reviewModal && (

  <div className="modal-overlay">

    <div
      className="proposal-modal"
      style={{
        width: "500px",
      }}
    >

      <div className="modal-header">

        <h3>
  Review {
    loggedInRole === "client"
      ? "Freelancer"
      : "Client"
  }
</h3>

        <button
          className="close-btn"
          onClick={() =>
            setReviewModal(
              false
            )
          }
        >
          ✕
        </button>

      </div>

      <div>

        <label>
          Rating
        </label>

        <select
          value={
            reviewRating
          }
          onChange={(e) =>
            setReviewRating(
              Number(
                e.target.value
              )
            )
          }
          className="form-input"
        >
          <option value={5}>
            ⭐⭐⭐⭐⭐
          </option>

          <option value={4}>
            ⭐⭐⭐⭐
          </option>

          <option value={3}>
            ⭐⭐⭐
          </option>

          <option value={2}>
            ⭐⭐
          </option>

          <option value={1}>
            ⭐
          </option>

        </select>

        <label
          style={{
            marginTop:
              "15px",
            display:
              "block",
          }}
        >
          Comment
        </label>

        <textarea
          value={
            reviewComment
          }
          onChange={(e) =>
            setReviewComment(
              e.target.value
            )
          }
          rows={4}
          className="form-input"
        />

        <button
          className="btn"
          style={{
            marginTop:
              "20px",
          }}
          onClick={
            handleSubmitReview
          }
        >
          Submit Review
        </button>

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
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,.55);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
  }
  .chat-badge {
  background: #2563eb;
  color: white;
  min-width: 20px;
  height: 20px;
  border-radius: 50%;
  font-size: 11px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
}
  .status-badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
}

.status-badge.active {
  background: #e8f0ff;
  color: #2563eb;
}

.status-badge.progress {
  background: #fff7e6;
  color: #d97706;
}

.status-badge.completed {
  background: #dcfce7;
  color: #16a34a;
}

  .proposal-modal {
    width: 500px;
    max-height: 90vh;
    overflow-y: auto;
    background: white;
    border-radius: 18px;
    padding: 24px;
    box-shadow: 0 20px 60px rgba(0,0,0,.25);
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .modal-header h2 {
    margin: 0;
  }

  .close-btn {
    border: none;
    background: transparent;
    font-size: 22px;
    cursor: pointer;
  }

  .selected-project {
    background: #f8fafc;
    padding: 12px;
    border-radius: 10px;
    margin-bottom: 16px;
  }

  .selected-project h4 {
    margin: 0;
    margin-bottom: 4px;
  }

  .ai-section {
    margin-top: 12px;
  }

  .ai-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 10px;
  }

  .ai-badge {
    background: #eef2ff;
    color: #4f46e5;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 12px;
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
  /* ==========================================
   RESPONSIVE DESIGN
========================================== */

.profile-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.table-wrapper {
  width: 100%;
  overflow-x: auto;
}

/* ---------- Tablet ---------- */

@media (max-width: 1024px) {

  .page {
    padding: 16px;
  }

  .grid4 {
    grid-template-columns: repeat(2, 1fr);
  }

  .grid3 {
    grid-template-columns: repeat(2, 1fr);
  }

  .grid2 {
    grid-template-columns: 1fr;
  }

  .cols {
    flex-direction: column;
  }

  .col-side {
    width: 100% !important;
  }

  .chat-wrap {
    flex-direction: column;
    height: auto;
  }

  .chat-contacts {
    width: 100%;
    max-height: 220px;
    border-right: none;
    border-bottom: 1px solid var(--border);
  }

  .proposal-modal {
    width: 90%;
    max-width: 700px;
  }

  .profile-grid {
    grid-template-columns: 1fr;
  }
}
  .proposal-actions{
  display:flex;
  gap:10px;
  align-items:center;
  flex-wrap:wrap;
}

@media(max-width:768px){
  .proposal-actions{
    gap:8px;
  }
}

/* ---------- Mobile ---------- */

@media (max-width: 768px) {

  .page {
    padding: 12px;
  }

  .grid2,
  .grid3,
  .grid4 {
    grid-template-columns: 1fr;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .search-bar {
    flex-direction: column;
  }

  .search-bar .form-input {
    width: 100% !important;
  }

  .section-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .flex-between {
    flex-wrap: wrap;
    gap: 8px;
  }

  .profile-head {
    flex-direction: column;
    text-align: center;
    align-items: center;
  }

  .proposal-modal {
    width: 95%;
    padding: 16px;
    border-radius: 12px;
  }

  .btn {
    width: 100%;
    justify-content: center;
  }

  .nav {
    padding: 0 10px;
  }

  .nav-logo {
    font-size: 15px;
    margin-right: 10px;
  }

  .nav-right {
    margin-left: 6px;
  }

  .avatar {
    width: 28px;
    height: 28px;
    font-size: 11px;
  }

  .stat-value {
    font-size: 18px;
  }

  .proj-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }

  .msg {
    max-width: 90%;
  }

  .chat-input-row {
    flex-direction: column;
  }

  .chat-input-row .btn {
    width: 100%;
  }

  .payment-flow {
    flex-direction: column;
    align-items: stretch;
  }

  .flow-arrow {
    display: none;
  }

  .status-track {
    overflow-x: auto;
  }

  .status-node {
    min-width: 90px;
  }

  .profile-avatar-lg {
    width: 56px;
    height: 56px;
    font-size: 20px;
  }

  .notif {
    align-items: flex-start;
  }
}

/* ---------- Small Mobile ---------- */

@media (max-width: 480px) {

  .page {
    padding: 10px;
  }

  .card {
    padding: 12px;
  }

  .card-sm {
    padding: 10px;
  }

  .proj-card {
    padding: 12px;
  }

  .proposal-modal {
    width: 98%;
    padding: 12px;
  }

  .nav-tab {
    padding: 6px 8px;
    font-size: 12px;
  }

  .section-title {
    font-size: 14px;
  }

  .proj-title {
    font-size: 13px;
  }

  .stat-value {
    font-size: 16px;
  }

  .chat-contacts {
    max-height: 180px;
  }
}

/* ---------- Tables ---------- */

@media (max-width: 768px) {

  table.data-table {
    display: block;
    width: 100%;
    overflow-x: auto;
    white-space: nowrap;
  }

}
  `;
