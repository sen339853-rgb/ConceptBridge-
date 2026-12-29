
import { useState } from "react";
import "./App.css";
import ReactMarkdown from "react-markdown";
import ReactFlow, { Background, Controls } from "reactflow";
import "reactflow/dist/style.css";
const API_BASE_URL = "https://conceptbridge-1.onrender.com";
function App() {
  const [page, setPage] = useState("home");
  const [student, setStudent] = useState(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [topic, setTopic] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [mapSubject, setMapSubject] = useState("");
  const [mapNodes, setMapNodes] = useState([]);
  const [mapEdges, setMapEdges] = useState([]);
  const [mapLoading, setMapLoading] = useState(false);
  const [mapError, setMapError] = useState("");
  const [selectedConcept, setSelectedConcept] = useState(null);
// QUIZ PORTAL
const [quizSubject, setQuizSubject] = useState("");
const [quizTopic, setQuizTopic] = useState("");
const [quizDifficulty, setQuizDifficulty] = useState("Medium");
const [quizQuestions, setQuizQuestions] = useState([]);
const [quizAnswers, setQuizAnswers] = useState([]);
const [quizId, setQuizId] = useState("");
const [quizResult, setQuizResult] = useState(null);
const [quizLoading, setQuizLoading] = useState(false);
const [quizError, setQuizError] = useState("");
  // LOGIN AND SIGNUP
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    try {
      const endpoint =
        page === "signup"
          ? "/api/auth/register"
          : "/api/auth/login";

      const body =
        page === "signup"
          ? { name, email, password }
          : { email, password };

      const response = await fetch(
  `${API_BASE_URL}${endpoint}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      localStorage.setItem("studentToken", data.token);
      setStudent(data.user);
      setPassword("");
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("studentToken");
    setStudent(null);
    setPassword("");
    setExplanation("");
    setPage("home");
  };

  // AI CONCEPT EXPLAINER
  const explainTopic = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic first.");
      return;
    }

    setLoading(true);
    setError("");
    setExplanation("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/explain`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setExplanation(data.explanation);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // AI KNOWLEDGE MAP
  const generateKnowledgeMap = async () => {
    if (!mapSubject.trim()) {
      setMapError("Please enter a subject first.");
      return;
    }

    setMapLoading(true);
    setMapError("");
    setMapNodes([]);
    setMapEdges([]);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/knowledge-map`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subject: mapSubject }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to generate map.");
      }

      const nodes = data.topics.map((item, index) => ({
        id: item.id,
        position: {
          x: (index % 3) * 260,
          y: Math.floor(index / 3) * 150,
        },
        data: {
          label: item.title,
          description: item.description,
        },
        style: {
          background: "#ffffff",
          color: "#17365d",
          border: "1px solid #3984d6",
          borderRadius: "12px",
          padding: "12px",
          width: 190,
        },
      }));

      const edges = data.topics.flatMap((item) =>
        (item.prerequisites || []).map((prerequisite) => ({
          id: `${prerequisite}-${item.id}`,
          source: prerequisite,
          target: item.id,
          animated: true,
          style: { stroke: "#3984d6" },
        }))
      );

      setMapNodes(nodes);
      setMapEdges(edges);
    } catch (err) {
      setMapError(err.message);
    } finally {
      setMapLoading(false);
    }
  };
  // GENERATE STUDENT QUIZ
const generateQuiz = async () => {
  if (!quizSubject.trim() || !quizTopic.trim()) {
    setQuizError("Please enter both subject and topic.");
    return;
  }

  setQuizLoading(true);
  setQuizError("");
  setQuizResult(null);
  setQuizQuestions([]);

  try {
    const token = localStorage.getItem("studentToken");

    const response = await fetch(
      `${API_BASE_URL}/api/quiz/generate`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: quizSubject,
          topic: quizTopic,
          difficulty: quizDifficulty,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Quiz generation failed.");
    }

    setQuizId(data.quizId);
    setQuizQuestions(data.questions);
    setQuizAnswers(Array(data.questions.length).fill(""));
  } catch (err) {
    setQuizError(err.message);
  } finally {
    setQuizLoading(false);
  }
};
// SUBMIT STUDENT QUIZ
const submitQuiz = async () => {
  if (quizAnswers.some((answer) => !answer)) {
    setQuizError("Please answer all questions before submitting.");
    return;
  }

  setQuizLoading(true);
  setQuizError("");

  try {
    const token = localStorage.getItem("studentToken");

    const response = await fetch(
      `${API_BASE_URL}/api/quiz/submit`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          quizId,
          answers: quizAnswers,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Quiz submission failed.");
    }

    setQuizResult(data);
    setQuizQuestions([]);
  } catch (err) {
    setQuizError(err.message);
  } finally {
    setQuizLoading(false);
  }
};

  // REUSABLE NAVIGATION
  const goToAuth = (selectedPage) => {
    setAuthError("");
    setPage(selectedPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // PUBLIC HOMEPAGE
  if (!student && page === "home") {
    return (
      <div className="website">

        <nav className="navbar">
          <a
            href="#home"
            className="brand"
            onClick={() => setPage("home")}
          >
            <span className="brand-icon">C</span>
            Concept<span>Bridge</span>
          </a>

          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#features">Features</a>
            <a href="#about">About</a>
          </div>

          <div className="nav-actions">
            <button
              className="login-link"
              onClick={() => goToAuth("login")}
            >
              Login
            </button>

            <button
              className="primary-btn nav-signup"
              onClick={() => goToAuth("signup")}
            >
              Get Started
            </button>
          </div>
        </nav>

        <section className="hero-section" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <span>✦</span> THE FUTURE OF LEARNING
            </div>

            <h1>
              Don't just learn.
              <br />
              <span>Understand.</span>
              <br />
              Connect.
            </h1>

            <p className="hero-description">
              Discover a smarter way to learn with AI-powered
              explanations and interactive knowledge maps.
              Connect concepts and make learning meaningful.
            </p>

            <div className="hero-buttons">
              <button
                className="primary-btn hero-btn"
                onClick={() => goToAuth("signup")}
              >
                Start Learning Free →
              </button>

              <a href="#features" className="secondary-btn">
                Explore Features
              </a>
            </div>

            <div className="hero-note">
              ✦ Learn at your own pace. Build your own understanding.
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-glow"></div>

            <div className="learning-card">
              <div className="card-top">
                <div>
                  <span className="small-label">YOUR LEARNING SPACE</span>
                  <h3>Knowledge Map</h3>
                </div>
                <span className="live-dot">● LIVE</span>
              </div>

              <div className="map-preview">
                <div className="map-line line-one"></div>
                <div className="map-line line-two"></div>
                <div className="map-line line-three"></div>
                <div className="map-line line-four"></div>

                <div className="map-node node-main">
                  <span>✦</span>
                  Artificial Intelligence
                </div>

                <div className="map-node node-one">
                  Machine Learning
                </div>

                <div className="map-node node-two">
                  Deep Learning
                </div>

                <div className="map-node node-three">
                  Neural Networks
                </div>

                <div className="map-node node-four">
                  Data Science
                </div>
              </div>

              <div className="card-bottom">
                <span>✦ AI-powered learning</span>
                <span>Interactive concepts</span>
              </div>
            </div>

            <div className="floating-badge badge-one">
              <span>✦</span> Smart Learning
            </div>

            <div className="floating-badge badge-two">
              <span>✓</span> Concept Connected
            </div>
          </div>
        </section>

        <section className="trust-strip">
          <p>A smarter approach to understanding every subject.</p>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <span className="eyebrow">WHAT WE OFFER</span>
            <h2>Everything you need to <span>learn better.</span></h2>
            <p>
              Move beyond memorisation and develop a deeper
              understanding of every concept.
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">✦</div>
              <h3>AI Concept Explainer</h3>
              <p>
                Understand difficult topics through simple,
                structured AI-generated explanations.
              </p>
              <span>Learn with clarity →</span>
            </div>

            <div className="feature-card">
              <div className="feature-icon">⌘</div>
              <h3>Interactive Knowledge Maps</h3>
              <p>
                Visualise how different concepts connect
                and build your learning roadmap.
              </p>
              <span>Connect your knowledge →</span>
            </div>

            <div className="feature-card">
              <div className="feature-icon">◎</div>
              <h3>Student Learning Space</h3>
              <p>
                Access your personal learning dashboard
                and explore concepts at your own pace.
              </p>
              <span>Learn your way →</span>
            </div>
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="about-visual">
            <div className="about-circle circle-one"></div>
            <div className="about-circle circle-two"></div>
            <div className="about-center">
              <span>✦</span>
              <strong>Learn.</strong>
              <strong>Connect.</strong>
              <strong>Grow.</strong>
            </div>
          </div>

          <div className="about-content">
            <span className="eyebrow">ABOUT CONCEPT BRIDGE</span>
            <h2>
              Bridging the gap between
              <span> learning and understanding.</span>
            </h2>
            <p>
              Concept Bridge is an AI-powered learning platform
              designed to make complex subjects easier to
              understand. It helps students explore topics,
              discover relationships between concepts and
              develop meaningful knowledge.
            </p>

            <button
              className="primary-btn"
              onClick={() => goToAuth("signup")}
            >
              Join Concept Bridge →
            </button>
          </div>
        </section>

        <section className="steps-section">
          <div className="section-heading">
            <span className="eyebrow">HOW IT WORKS</span>
            <h2>Three steps to <span>smarter learning.</span></h2>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <span className="step-number">01</span>
              <h3>Create your account</h3>
              <p>Join Concept Bridge and enter your personal learning space.</p>
            </div>

            <div className="step-card">
              <span className="step-number">02</span>
              <h3>Explore any concept</h3>
              <p>Use AI explanations and generate interactive knowledge maps.</p>
            </div>

            <div className="step-card">
              <span className="step-number">03</span>
              <h3>Build understanding</h3>
              <p>Discover connections and learn concepts step by step.</p>
            </div>
          </div>
        </section>

        <section className="cta-section">
          <span className="eyebrow">YOUR LEARNING JOURNEY STARTS HERE</span>
          <h2>Ready to make learning meaningful?</h2>
          <p>Take the first step towards smarter, connected learning.</p>

          <button
            className="cta-button"
            onClick={() => goToAuth("signup")}
          >
            Get Started for Free →
          </button>
        </section>

        <footer className="footer">
          <a href="#home" className="brand">
            <span className="brand-icon">C</span>
            Concept<span>Bridge</span>
          </a>

          <p>Connecting concepts. Creating understanding.</p>

          <span>© 2026 Concept Bridge. All rights reserved.</span>
        </footer>
      </div>
    );
  }

  // LOGIN AND SIGNUP PAGE
  if (!student) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <button
            className="back-home"
            onClick={() => setPage("home")}
          >
            ← Back to Home
          </button>

          <div className="auth-brand">
            <span className="brand-icon">C</span>
            <h1>Concept<span>Bridge</span></h1>
          </div>

          <p className="auth-subtitle">
            Your personal AI-powered learning space.
          </p>

          <h2>
            {page === "signup"
              ? "Create Student Account"
              : "Welcome Back!"}
          </h2>

          <p className="auth-description">
            {page === "signup"
              ? "Start your smarter learning journey today."
              : "Login to continue your learning journey."}
          </p>

          <form onSubmit={handleAuth}>
            {page === "signup" && (
              <input
                className="auth-input"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}

            <input
              className="auth-input"
              type="email"
              placeholder="Student Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              className="auth-input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            {authError && (
              <p className="error-message">{authError}</p>
            )}

            <button
              className="primary-btn auth-submit"
              type="submit"
              disabled={authLoading}
            >
              {authLoading
                ? "Please wait..."
                : page === "signup"
                  ? "Create Account →"
                  : "Login →"}
            </button>
          </form>

          <p className="auth-switch">
            {page === "signup"
              ? "Already have an account? "
              : "New student? "}

            <button
              onClick={() => {
                setPage(page === "signup" ? "login" : "signup");
                setAuthError("");
              }}
            >
              {page === "signup" ? "Login" : "Sign Up"}
            </button>
          </p>
        </div>
      </main>
    );
  }

  // STUDENT DASHBOARD
  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <a className="brand" href="#dashboard">
          <span className="brand-icon">C</span>
          Concept<span>Bridge</span>
        </a>

        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </header>

      <section className="welcome-card">
        <span className="eyebrow">YOUR PERSONAL LEARNING SPACE</span>
        <h1>Welcome, {student.name}!</h1>
        <p>{student.email}</p>
        <p>Ready to explore something new today?</p>
      </section>

      <h2 className="dashboard-title">My Learning Dashboard</h2>

      <div className="dashboard-grid">
        {[
  "AI Concept Explainer",
  "Interactive Knowledge Maps",
  "My Learning Space",
  "Quiz Portal"
].map((item) => (
          <div className="dashboard-card" key={item}>
            <span>✦</span>
            <h3>{item}</h3>
          </div>
        ))}
      </div>

      <section className="tool-section">
        <h2>✦ AI Concept Explainer</h2>
        <p>Enter any topic to understand it better.</p>

        <input
          className="tool-input"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Enter a topic (e.g. Machine Learning)"
        />

        <button
          className="primary-btn"
          onClick={explainTopic}
          disabled={loading}
        >
          {loading ? "Generating..." : "Explain with AI"}
        </button>

        {error && <p className="error-message">{error}</p>}

        {explanation && (
          <div className="result-card">
            <h3>AI Explanation</h3>
            <ReactMarkdown>{explanation}</ReactMarkdown>
          </div>
        )}
      </section>

      <section className="tool-section">
        <h2>⌘ Knowledge Map</h2>
        <p>Generate an AI-powered learning roadmap for any subject.</p>

        <input
          className="tool-input"
          value={mapSubject}
          onChange={(e) => setMapSubject(e.target.value)}
          placeholder="Enter subject (e.g. Data Structures)"
        />

        <button
          className="primary-btn"
          onClick={generateKnowledgeMap}
          disabled={mapLoading}
        >
          {mapLoading ? "Generating Map..." : "Generate Knowledge Map"}
        </button>

        {mapError && <p className="error-message">{mapError}</p>}

        {mapNodes.length > 0 && (
          <div className="knowledge-map">
            <ReactFlow
              nodes={mapNodes}
              edges={mapEdges}
              fitView
              onNodeClick={(event, node) =>
                setSelectedConcept(node.data)
              }
            >
              <Background color="#dbeafe" />
              <Controls />
            </ReactFlow>
          </div>
        )}

        {selectedConcept && (
          <div className="result-card">
            <h3>{selectedConcept.label}</h3>
            <p>{selectedConcept.description}</p>
            <button
              className="primary-btn"
              onClick={() => setSelectedConcept(null)}
            >
              Close
            </button>
          </div>
        )}
      </section>
            <section className="tool-section">
        <h2>✦ Student Quiz Portal</h2>
        <p>Test your understanding with AI-generated quizzes.</p>

        <input
          className="tool-input"
          value={quizSubject}
          onChange={(e) => setQuizSubject(e.target.value)}
          placeholder="Enter subject (e.g. Computer Science)"
        />

        <input
          className="tool-input"
          value={quizTopic}
          onChange={(e) => setQuizTopic(e.target.value)}
          placeholder="Enter topic (e.g. Data Structures)"
        />

        <select
          className="tool-input"
          value={quizDifficulty}
          onChange={(e) => setQuizDifficulty(e.target.value)}
        >
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <button
          className="primary-btn"
          onClick={generateQuiz}
          disabled={quizLoading}
        >
          {quizLoading ? "Generating Quiz..." : "Generate Quiz"}
        </button>

        {quizError && <p className="error-message">{quizError}</p>}

        {quizQuestions.map((question, index) => (
          <div className="result-card" key={index}>
            <h3>{index + 1}. {question.question}</h3>

            {question.options.map((option, optionIndex) => (
              <label key={optionIndex} style={{ display: "block", margin: "10px 0" }}>
                <input
                  type="radio"
                  name={`question-${index}`}
                  checked={quizAnswers[index] === option}
                  onChange={() => {
                    const updatedAnswers = [...quizAnswers];
                    updatedAnswers[index] = option;
                    setQuizAnswers(updatedAnswers);
                  }}
                />
                {" "}{option}
              </label>
            ))}
          </div>
        ))}

        {quizQuestions.length > 0 && (
          <button
            className="primary-btn"
            onClick={submitQuiz}
            disabled={quizLoading}
          >
            Submit Quiz
          </button>
        )}

        {quizResult && (
          <div className="result-card">
            <h3>Quiz Result</h3>
            <p>Score: {quizResult.score} / {quizResult.totalQuestions}</p>
            <p>Percentage: {quizResult.percentage}%</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
