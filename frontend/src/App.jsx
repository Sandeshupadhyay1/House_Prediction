import { useRef, useState } from "react";
import axios from "axios";
import "./App.css";

const MENU_ITEMS = [
  "Dashboard",
  "Price Prediction",
  "Property Portfolio",
  "Top Builders",
  "Appointments",
  "AI Assistant",
  "Login",
  "Register",
];

const CITY_LOCALITIES = {
  Mumbai: ["Andheri", "Bandra", "Thane", "Borivali", "Worli", "Marine Drive", "Colaba", "Dadar"],
  Delhi: ["Dwarka", "Rohini", "Noida", "Greater Noida", "Vasant Kunj", "Karol Bagh", "Connaught Place", "Pitampura"],
  Bangalore: ["Whitefield", "Electronic City", "Koramangala", "HSR Layout", "Indiranagar", "Malleshwaram", "Yeshwantpur", "Marathahalli"],
  Hyderabad: ["Gachibowli", "Madhapur", "Kondapur", "Miyapur", "Banjara Hills", "Jubilee Hills", "Secunderabad", "HITECH City"],
  Chennai: ["Adyar", "Velachery", "Chorampet", "Selaiyur", "Thiruvanmiyur", "Anna Nagar", "Teynampet", "Egmore"],
  Kolkata: ["Salt Lake", "Alipore", "Ballygunge", "New Alipore", "Behala", "Howrah", "Gariahat", "Park Circus"],
  Pune: ["Baner", "Wakad", "Kharadi", "Hinjewadi", "Kalyani Nagar", "Viman Nagar", "Aundh", "Pune Station"],
  Ahmedabad: ["Thaltej", "SG Highway", "Iscon Ambli", "Satellite", "Nikol", "Motera", "Navrangpura", "Akshar Marg"],
  Jaipur: ["C-Scheme", "Bani Park", "Mansarovar", "Vaishali Nagar", "Malviya Nagar", "Raja Park", "Tonk Road", "Ashok Nagar"],
  Indore: ["Vijay Nagar", "Rajwada", "MR 10", "Khajrana", "Bhawarkuan", "Rau", "Indrapuri", "Sudama Nagar"],
  Lucknow: ["Gomti Nagar", "Indira Nagar", "Hazratganj", "Alambagh", "Aliganj", "LDA Colony", "Saket", "Vrindavan Yojana"],
  Chandigarh: ["Sector 17", "Sector 35", "Sector 22", "Sector 8", "Panchkula", "Mohali", "Sector 11", "Sector 15"],
  Coimbatore: ["RS Puram", "Saibaba Nagar", "Peelamedu", "Kuniyamuthur", "Gandhipuram", "Avinashi Road", "Tatabad", "Coimbatore South"],
  Surat: ["Vesu", "Adajan", "Varachha", "Urvashi Complex", "Piplod", "Katargam", "Palanpur", "Limbayat"],
  Bhopal: ["Arera Hills", "Bhairopur", "Zone 1", "Zone 2", "Habbibganj", "Sultania", "New Market", "Jahangirabad"],
  Visakhapatnam: ["Vizag Beach", "Visakhapatnam downtown", "Naval Officer Colony", "Pedagantyada", "Madhurawada", "Gajuwaka", "Pendurthi", "Kasimkota"],
  Nagpur: ["Downtown", "Sitabuldi", "North Ambazari", "Civil Lines", "Itwari", "Futala", "Lakhanpal", "Ramdaspeth"],
  Kochi: ["Kacherikottayam", "Elamakkara", "Fort Kochi", "Ernakulathuruthu", "Kakkanad", "Thrip", "Panangad", "Vyttilla"],
  Noida: ["Sector 18", "Sector 62", "Sector 50", "Sector 120", "Knowledge Park", "Noida City Center", "Sector 31", "Sector 37"],
  Gurgaon: ["Sector 31", "DLF Cyber City", "MG Road", "Sohna Road", "Gurugram Sector 82", "Sector 56", "Golf Course Road", "Sector 57"],
};

const CITY_COORDINATES = {
  Mumbai: [19.076, 72.8777],
  Delhi: [28.7041, 77.1025],
  Bangalore: [12.9716, 77.5946],
  Hyderabad: [17.385, 78.4867],
  Chennai: [13.0827, 80.2707],
  Kolkata: [22.5726, 88.3639],
  Pune: [18.5204, 73.8567],
  Ahmedabad: [23.0225, 72.5714],
  Jaipur: [26.9124, 75.7873],
  Indore: [22.7196, 75.8577],
  Lucknow: [26.8467, 80.9462],
  Chandigarh: [30.7333, 76.7794],
  Coimbatore: [11.0066, 76.9655],
  Surat: [21.1702, 72.8311],
  Bhopal: [23.1815, 79.9864],
  Visakhapatnam: [17.6869, 83.2185],
  Nagpur: [21.1458, 79.0882],
  Kochi: [9.9312, 76.2673],
  Noida: [28.5921, 77.3292],
  Gurgaon: [28.4595, 77.0266],
};

const PROPERTY_IMAGES = [
  "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1559027615-cd2628902d4a?w=600&h=400&fit=crop",
];

const PROPERTY_VIDEOS = [
  {
    title: "Luxury Flat Walkthrough",
    poster: "https://images.unsplash.com/photo-1494526585095-c41746248156?w=1200&h=675&fit=crop",
    source: "https://www.w3schools.com/html/mov_bbb.mp4",
  },
  {
    title: "Modern House Tour",
    poster: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&h=675&fit=crop",
    source: "https://www.w3schools.com/html/movie.mp4",
  },
  {
    title: "Interior Design Showcase",
    poster: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200&h=675&fit=crop",
    source: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  },
];

const FEATURE_ROADMAP = [
  "Project Foundation",
  "Authentication",
  "User Dashboard",
  "Property Database",
  "AI Price Prediction",
  "Fair Price Engine",
  "Property Score",
  "Area Intelligence",
  "Location Score",
  "Interactive Map",
  "Natural Language Search",
  "AI Recommendations",
  "Property Comparison",
  "ROI Calculator",
  "Rental Yield",
  "Investment Score",
  "EMI Calculator",
  "Affordability Score",
  "Buy vs Rent",
  "Future Price Prediction",
  "Scenario Forecast",
  "Locality Forecast",
  "Infrastructure Intelligence",
  "Image Analyzer",
  "Property Condition AI",
  "Renovation Estimator",
  "Video Analyzer",
  "Floor Plan AI",
  "2D → 3D",
  "Virtual Property Tour",
  "Document Upload",
  "OCR",
  "Document Intelligence",
  "Risk Score",
  "Overpricing Detector",
  "AI Property Advisor",
  "AI Negotiation Assistant",
  "AI Property Report",
  "City Intelligence",
  "City Comparison",
  "Market Heatmap",
  "Market Forecast",
  "Green Score",
  "Energy Prediction",
  "My Properties",
  "Portfolio Analytics",
  "Portfolio AI Advisor",
  "Price Alerts",
  "Market Alerts",
  "Property Alerts",
  "RAG Knowledge System",
  "Multi-Agent AI",
  "AI Decision Engine",
  "Digital Property Twin",
  "Property Lifecycle AI",
  "REALAI PROPERTY OS",
];

const buildersList = [
  { id: 1, name: "Prestige Group", short: "PR", city: "Bangalore", projects: 42, rating: 4.8, specialty: "Luxury apartments and villas", delivery: "On-time 92%", response: "Response in 15 mins", phone: "+91 98765 00001" },
  { id: 2, name: "DLF Limited", short: "DL", city: "Gurugram", projects: 36, rating: 4.9, specialty: "Premium residential communities", delivery: "Ready-to-move inventory", response: "Sales desk available", phone: "+91 98765 00002" },
  { id: 3, name: "Sobha Limited", short: "SB", city: "Bangalore", projects: 28, rating: 4.7, specialty: "High-end apartments", delivery: "Strong quality delivery", response: "Dedicated CRM support", phone: "+91 98765 00003" },
  { id: 4, name: "Godrej Properties", short: "GJ", city: "Mumbai", projects: 31, rating: 4.8, specialty: "Urban mixed-use projects", delivery: "Fastest launch cycle", response: "Site visit slots daily", phone: "+91 98765 00004" },
  { id: 5, name: "Hiranandani Group", short: "HN", city: "Mumbai", projects: 25, rating: 4.9, specialty: "Townships and villas", delivery: "Excellent infrastructure", response: "Priority support", phone: "+91 98765 00005" },
  { id: 6, name: "Brigade Group", short: "BG", city: "Bangalore", projects: 38, rating: 4.7, specialty: "Commercial and residential", delivery: "Transparent process", response: "Quick callback", phone: "+91 98765 00006" },
  { id: 7, name: "Lodha Group", short: "LD", city: "Mumbai", projects: 40, rating: 4.8, specialty: "Luxury housing", delivery: "Strong brand trust", response: "Priority booking desk", phone: "+91 98765 00007" },
  { id: 8, name: "Tata Housing", short: "TT", city: "Pune", projects: 22, rating: 4.8, specialty: "Green communities", delivery: "Premium quality", response: "Fast response", phone: "+91 98765 00008" },
  { id: 9, name: "Puravankara", short: "PV", city: "Bangalore", projects: 33, rating: 4.6, specialty: "Affordable to premium homes", delivery: "Construction updates", response: "Live chat support", phone: "+91 98765 00009" },
  { id: 10, name: "Omaxe", short: "OM", city: "Delhi", projects: 29, rating: 4.5, specialty: "Commercial and residential", delivery: "Wide city footprint", response: "Weekend visits", phone: "+91 98765 00010" },
  { id: 11, name: "M3M India", short: "M3", city: "Gurugram", projects: 24, rating: 4.7, specialty: "High-rise apartments", delivery: "Reputed investor choice", response: "Sales consultant assigned", phone: "+91 98765 00011" },
  { id: 12, name: "NCC Urban", short: "NC", city: "Hyderabad", projects: 17, rating: 4.6, specialty: "Smart homes", delivery: "RERA compliant", response: "Quick follow-up", phone: "+91 98765 00012" },
  { id: 13, name: "K Raheja Corp", short: "KR", city: "Mumbai", projects: 18, rating: 4.5, specialty: "Integrated townships", delivery: "Trusted sales process", response: "Site tour support", phone: "+91 98765 00013" },
  { id: 14, name: "Max Estates", short: "MX", city: "Pune", projects: 14, rating: 4.4, specialty: "Affordable housing", delivery: "Fast approvals", response: "Dedicated support", phone: "+91 98765 00014" },
  { id: 15, name: "Panchsheel Group", short: "PC", city: "Delhi", projects: 12, rating: 4.6, specialty: "Luxury homes and plots", delivery: "Strong reputation", response: "Priority scheduling", phone: "+91 98765 00015" },
  { id: 16, name: "Aman Group", short: "AM", city: "Hyderabad", projects: 11, rating: 4.5, specialty: "Residential developments", delivery: "Competitive pricing", response: "Fast consultation", phone: "+91 98765 00016" },
  { id: 17, name: "Sunteck Realty", short: "ST", city: "Mumbai", projects: 20, rating: 4.7, specialty: "Luxury penthouses", delivery: "Prime locations", response: "Rapid callbacks", phone: "+91 98765 00017" },
  { id: 18, name: "Rustomjee", short: "RS", city: "Mumbai", projects: 27, rating: 4.6, specialty: "Community living", delivery: "Strong market presence", response: "CRM support", phone: "+91 98765 00018" },
  { id: 19, name: "Anant Raj Limited", short: "AR", city: "Gurugram", projects: 16, rating: 4.4, specialty: "Commercial and residential", delivery: "Swift project launches", response: "Best for investments", phone: "+91 98765 00019" },
  { id: 20, name: "Conscient Infra", short: "CI", city: "Pune", projects: 13, rating: 4.5, specialty: "Premium apartments and villas", delivery: "Customer-first process", response: "Fast site visits", phone: "+91 98765 00020" },
];

const featuredProperties = [
  { id: 1, title: "Skyline Residency", location: "Andheri East, Mumbai", type: "Apartment", bhk: "3 BHK", area: "1,450 sq.ft", price: "₹2.05 Cr", image: "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80", status: "Ready to move" },
  { id: 2, title: "Lakeview Heights", location: "Whitefield, Bangalore", type: "Villa", bhk: "4 BHK", area: "2,280 sq.ft", price: "₹3.40 Cr", image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80", status: "Pre-launch" },
  { id: 3, title: "Bloom Tower", location: "Hinjewadi, Pune", type: "Apartment", bhk: "2 BHK", area: "980 sq.ft", price: "₹81 L", image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80", status: "Under construction" },
  { id: 4, title: "Gardenia Courtyard", location: "Sohna Road, Gurugram", type: "Townhouse", bhk: "3 BHK", area: "1,620 sq.ft", price: "₹1.65 Cr", image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=80", status: "New launch" },
];

function App() {
  const [form, setForm] = useState({ city: "Mumbai", area: "Andheri", bhk: 2, sqft: 900, age: 5, bathrooms: 2 });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activePage, setActivePage] = useState("Dashboard");
  const [voiceLanguage, setVoiceLanguage] = useState("en-IN");
  const [voiceText, setVoiceText] = useState("");
  const [listening, setListening] = useState(false);
  const [appointmentForm, setAppointmentForm] = useState({ name: "", phone: "", builder: "", date: "", message: "" });
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [selectedRoadmapIndex, setSelectedRoadmapIndex] = useState(0);
  const recognitionRef = useRef(null);

  const selectedRoadmap = FEATURE_ROADMAP[selectedRoadmapIndex] ?? FEATURE_ROADMAP[0];

  const handleRoadmapSelect = (index) => {
    setSelectedRoadmapIndex(index);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const predictPrice = async () => {
    setLoading(true);
    try {
      const response = await axios.post("http://127.0.0.1:8000/predict", {
        city: form.city,
        locality: form.area,
        bhk: Number(form.bhk),
        area_sqft: Number(form.sqft),
        property_age: Number(form.age),
        bathrooms: Number(form.bathrooms),
      });
      setResult(response.data);
    } catch (error) {
      console.error(error);
      alert("Backend is not connected. Please ensure FastAPI is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  const startVoiceAssistant = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceText("Voice recognition is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = voiceLanguage;
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results).map((result) => result[0].transcript).join(" ");
      setVoiceText(transcript);
    };
    recognition.onerror = () => {
      setVoiceText("I could not hear clearly. Please try again.");
      setListening(false);
    };
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopVoiceAssistant = () => {
    if (recognitionRef.current) recognitionRef.current.stop();
    setListening(false);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">🏠</div>
          <div>
            <h2>RealAI</h2>
            <span>Real Estate Intelligence</span>
          </div>
        </div>

        <div className="menu-title">MAIN MENU</div>

        <nav>
          {MENU_ITEMS.map((item) => (
            <button key={item} className={activePage === item ? "menu-item active" : "menu-item"} onClick={() => setActivePage(item)}>
              <span className="menu-icon">
                {item === "Dashboard" && "📊"}
                {item === "Price Prediction" && "🏡"}
                {item === "Property Portfolio" && "🏘️"}
                {item === "Top Builders" && "🏗️"}
                {item === "Appointments" && "📅"}
                {item === "AI Assistant" && "🤖"}
                {item === "Login" && "🔐"}
                {item === "Register" && "📝"}
              </span>
              <span>{item}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="ai-status">
            <span className="online-dot"></span>
            <div>
              <strong>AI Engine</strong>
              <small>Online & Ready</small>
            </div>
          </div>

          <div className="user-box">
            <div className="avatar">SU</div>
            <div>
              <strong>Sandesh</strong>
              <small>Property Analyst</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-shell">
        <header className="topbar">
          <div>
            <p className="breadcrumb">RealAI / {activePage}</p>
            <h1>{activePage === "Dashboard" ? "Real Estate Intelligence" : activePage}</h1>
          </div>

          <div className="top-actions">
            <button className="icon-btn">🔔</button>
            <button className="profile-btn" onClick={() => setActivePage("Login")}>
              <div className="avatar small">SU</div>
              <span>Sandesh</span>
              <span>⌄</span>
            </button>
          </div>
        </header>

        {activePage === "Dashboard" && (
          <>
            <section className="hero-card">
              <div className="hero-content">
                <div className="hero-badge">✨ AI POWERED</div>
                <h2>
                  Smart decisions for
                  <br />
                  <span>smarter properties.</span>
                </h2>
                <p>
                  Predict property prices, analyze builder performance, book visits, and connect with trusted developers in one smart workspace.
                </p>
                <button className="primary-btn" onClick={() => setActivePage("Price Prediction")}>Start Property Analysis →</button>
              </div>

              <div className="hero-visual">
                <div className="house-illustration">🏡</div>
                <div className="floating-card card-one">
                  <span>AI Valuation</span>
                  <strong>₹1.28 Cr</strong>
                  <small>↑ 8.4%</small>
                </div>
                <div className="floating-card card-two">
                  <span>Investment Score</span>
                  <strong>91/100</strong>
                  <small>Excellent</small>
                </div>
              </div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon purple">🏠</div>
                <div>
                  <span>Properties Analyzed</span>
                  <strong>12,840</strong>
                  <small>↑ 12.8% this month</small>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon blue">📊</div>
                <div>
                  <span>Prediction Accuracy</span>
                  <strong>92.6%</strong>
                  <small>ML model performance</small>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">📈</div>
                <div>
                  <span>Market Growth</span>
                  <strong>8.7%</strong>
                  <small>Annual estimate</small>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">💰</div>
                <div>
                  <span>Average Property</span>
                  <strong>₹1.42 Cr</strong>
                  <small>Across tracked cities</small>
                </div>
              </div>
            </section>

            <section className="section">
              <div className="section-heading">
                <div>
                  <h2>AI Tools</h2>
                  <p>Powerful tools for property intelligence</p>
                </div>
              </div>

              <div className="tools-grid">
                <Tool icon="🏡" title="Price Prediction" description="Smart ML valuation" onClick={() => setActivePage("Price Prediction")} />
                <Tool icon="🏘️" title="Properties" description="Browse featured listings" onClick={() => setActivePage("Property Portfolio")} />
                <Tool icon="🏗️" title="Top Builders" description="Connect with trusted developers" onClick={() => setActivePage("Top Builders")} />
                <Tool icon="📅" title="Appointments" description="Schedule builder visits" onClick={() => setActivePage("Appointments")} />
                <Tool icon="🤖" title="AI Assistant" description="Voice chat in multiple languages" onClick={() => setActivePage("AI Assistant")} />
                <Tool icon="🔐" title="Login" description="Access your property account" onClick={() => setActivePage("Login")} />
              </div>
            </section>

            <section className="section">
              <div className="section-heading">
                <div>
                  <h2>REALAI Property OS</h2>
                  <p>Full end-to-end product roadmap</p>
                </div>
              </div>

              <div className="roadmap-grid">
                {FEATURE_ROADMAP.map((item, index) => (
                  <button
                    key={`${item}-${index}`}
                    type="button"
                    className={selectedRoadmapIndex === index ? "roadmap-pill selected" : "roadmap-pill"}
                    onClick={() => handleRoadmapSelect(index)}
                    aria-pressed={selectedRoadmapIndex === index}
                  >
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {item}
                  </button>
                ))}
              </div>

              <div className="roadmap-detail">
                <div className="roadmap-detail-header">
                  <span className="eyebrow">Selected module</span>
                  <strong>{selectedRoadmap}</strong>
                </div>
                <p>
                  {selectedRoadmap === "REALAI PROPERTY OS"
                    ? "The complete property OS unifies forecasting, recommendations, portfolio intelligence, and AI-driven transactions into one end-to-end platform."
                    : `This module represents a core part of the REALAI property system and is designed to support the full real-estate intelligence workflow for buyers, investors, and property teams.`}
                </p>
              </div>
            </section>

            <section className="section">
              <div className="section-heading">
                <div>
                  <h2>Popular Markets</h2>
                  <p>Current AI market intelligence</p>
                </div>
                <button className="view-btn">View all →</button>
              </div>

              <div className="market-grid">
                <MarketCard city="Mumbai" price="₹28,500" growth="+8.4%" score="92" />
                <MarketCard city="Pune" price="₹11,800" growth="+9.1%" score="89" />
                <MarketCard city="Bangalore" price="₹13,600" growth="+10.2%" score="94" />
                <MarketCard city="Hyderabad" price="₹9,800" growth="+8.8%" score="87" />
              </div>
            </section>
          </>
        )}

        {activePage === "Price Prediction" && (
          <>
            <section className="prediction-page">
              <div className="page-intro">
                <span>🤖 MACHINE LEARNING</span>
                <h2>AI Property Price Prediction</h2>
                <p>
                  Enter property details from any Indian city or village and our advanced ML model will estimate the market value instantly.<br />
                  <small>✓ Support for 20+ Indian cities and 100+ localities</small>
                </p>
              </div>

              <div className="prediction-grid">
                <div className="panel">
                  <h3>Property Details</h3>
                  <div className="form-grid">
                    <Input label="City" name="city" value={form.city} onChange={handleChange} options={Object.keys(CITY_LOCALITIES)} />
                    <Input label="Area / Locality" name="area" value={form.area} onChange={handleChange} options={CITY_LOCALITIES[form.city]} />
                    <Input label="BHK" name="bhk" type="number" value={form.bhk} onChange={handleChange} />
                    <Input label="Area (sq.ft)" name="sqft" type="number" value={form.sqft} onChange={handleChange} />
                    <Input label="Property Age" name="age" type="number" value={form.age} onChange={handleChange} />
                    <Input label="Bathrooms" name="bathrooms" type="number" value={form.bathrooms} onChange={handleChange} />
                  </div>
                  <button className="predict-btn" onClick={predictPrice} disabled={loading}>
                    {loading ? "⏳ Analyzing Property..." : "🚀 Predict Property Price"}
                  </button>
                </div>

                <div className="result-panel">
                  {!result ? (
                    <div className="result-empty">
                      <div className="big-house">🏠</div>
                      <h3>Your AI valuation will appear here</h3>
                      <p>Enter the property details and start the prediction.</p>
                    </div>
                  ) : (
                    <div className="result-content">
                      <div className="result-header">
                        <div className="result-label">ESTIMATED MARKET VALUE</div>
                        <div className="result-price">₹{result.prediction.price_lakh.toFixed(2)} L</div>
                        <div className="result-crore">₹{result.prediction.price_crore.toFixed(2)} Cr</div>
                      </div>

                      <div className="price-range">
                        <div>
                          <span>Minimum</span>
                          <strong>₹{result.prediction.minimum_price.toFixed(2)} Cr</strong>
                        </div>
                        <div>
                          <span>Maximum</span>
                          <strong>₹{result.prediction.maximum_price.toFixed(2)} Cr</strong>
                        </div>
                      </div>

                      <div className="result-metrics">
                        <div>
                          <span>₹ / sq.ft</span>
                          <strong>₹{Number(result.prediction.price_per_sqft).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
                        </div>
                        <div>
                          <span>AI Recommendation</span>
                          <strong className="recommendation">{result.prediction.ai_recommendation}</strong>
                        </div>
                      </div>

                      <div className="confidence">
                        <div className="confidence-top">
                          <span>AI Confidence</span>
                          <strong>{result.prediction.confidence}%</strong>
                        </div>
                        <div className="progress">
                          <div style={{ width: `${result.prediction.confidence}%` }}></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {result && (
              <section className="property-details-section">
                <div className="details-grid">
                  <div className="detail-card">
                    <h3>📍 Property Location</h3>
                    <PropertyMap city={form.city} locality={form.area} />
                  </div>

                  <div className="detail-card">
                    <h3>📸 Property Gallery</h3>
                    <PropertyImageGallery images={PROPERTY_IMAGES} />
                  </div>
                </div>

                <div className="detail-card full-width">
                  <h3>🎥 Property & Market Videos</h3>
                  <PropertyVideos videos={PROPERTY_VIDEOS} />
                </div>
              </section>
            )}
          </>
        )}

        {activePage === "Property Portfolio" && (
          <section className="page-shell">
            <div className="section-header">
              <div>
                <span className="eyebrow">Portfolio</span>
                <h2>Featured Properties</h2>
              </div>
              <button className="primary-btn small-btn" onClick={() => setActivePage("Price Prediction")}>Analyze New Property</button>
            </div>

            <div className="property-grid">
              {featuredProperties.map((property) => (
                <div className="property-card" key={property.id}>
                  <div className="property-image">
                    <img src={property.image} alt={property.title} />
                    <span className="property-tag">{property.type}</span>
                  </div>
                  <div className="property-body">
                    <div className="property-topline">
                      <h3>{property.title}</h3>
                      <span>{property.location}</span>
                    </div>
                    <div className="property-meta">
                      <span>{property.bhk}</span>
                      <span>{property.area}</span>
                      <span>{property.status}</span>
                    </div>
                    <div className="property-footer">
                      <strong>{property.price}</strong>
                      <button onClick={() => setActivePage("Appointments")}>Book Visit</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activePage === "Top Builders" && (
          <section className="page-shell">
            <div className="section-header">
              <div>
                <span className="eyebrow">Trusted Developers</span>
                <h2>Top 20 Builders</h2>
              </div>
              <button className="primary-btn small-btn" onClick={() => setActivePage("Appointments")}>Schedule Appointment</button>
            </div>

            <div className="builder-grid">
              {buildersList.map((builder) => (
                <div className="builder-card" key={builder.id}>
                  <div className="builder-header">
                    <div className="builder-logo">{builder.short}</div>
                    <div>
                      <h3>{builder.name}</h3>
                      <p>{builder.city}</p>
                    </div>
                  </div>
                  <div className="builder-badges">
                    <span>{builder.projects} projects</span>
                    <span>{builder.rating} ★</span>
                  </div>
                  <ul>
                    <li>{builder.specialty}</li>
                    <li>{builder.delivery}</li>
                    <li>{builder.response}</li>
                  </ul>
                  <div className="builder-actions">
                    <a href={`tel:${builder.phone}`} className="ghost-btn">Call</a>
                    <a href={`https://wa.me/91${builder.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="ghost-btn">WhatsApp</a>
                    <button onClick={() => {
                      setActivePage("Appointments");
                      setAppointmentForm((prev) => ({ ...prev, builder: builder.name }));
                    }}>Book Visit</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activePage === "Appointments" && (
          <section className="page-shell auth-shell">
            <div className="auth-panel wide-panel">
              <div className="auth-topbar">
                <div>
                  <span className="eyebrow">Appointments</span>
                  <h2>Book a Builder Meeting</h2>
                </div>
                <button className="primary-btn small-btn" onClick={() => setActivePage("Top Builders")}>Browse Builders</button>
              </div>

              <form className="appointment-form" onSubmit={(e) => {
                e.preventDefault();
                alert(`Appointment request sent for ${appointmentForm.builder || "selected builder"}. Our sales team will contact you shortly.`);
              }}>
                <div className="two-col">
                  <label>
                    <span>Full Name</span>
                    <input value={appointmentForm.name} onChange={(e) => setAppointmentForm({ ...appointmentForm, name: e.target.value })} placeholder="Enter your full name" />
                  </label>
                  <label>
                    <span>Phone Number</span>
                    <input value={appointmentForm.phone} onChange={(e) => setAppointmentForm({ ...appointmentForm, phone: e.target.value })} placeholder="+91 98765 43210" />
                  </label>
                </div>

                <div className="two-col">
                  <label>
                    <span>Preferred Builder</span>
                    <select value={appointmentForm.builder} onChange={(e) => setAppointmentForm({ ...appointmentForm, builder: e.target.value })}>
                      <option value="">Select builder</option>
                      {buildersList.map((builder) => (
                        <option key={builder.id} value={builder.name}>{builder.name}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Date</span>
                    <input type="date" value={appointmentForm.date} onChange={(e) => setAppointmentForm({ ...appointmentForm, date: e.target.value })} />
                  </label>
                </div>

                <label>
                  <span>Purpose of Visit</span>
                  <textarea rows="5" value={appointmentForm.message} onChange={(e) => setAppointmentForm({ ...appointmentForm, message: e.target.value })} placeholder="Tell us the project or property you want to discuss." />
                </label>

                <button className="primary-btn" type="submit">Confirm Appointment</button>
              </form>
            </div>
          </section>
        )}

        {activePage === "AI Assistant" && (
          <section className="page-shell voice-shell">
            <div className="section-header">
              <div>
                <span className="eyebrow">AI Voice Chatbot</span>
                <h2>Multilingual Property Assistant</h2>
              </div>
              <div className="language-select-wrap">
                <label>Language</label>
                <select value={voiceLanguage} onChange={(e) => setVoiceLanguage(e.target.value)}>
                  <option value="en-IN">English</option>
                  <option value="hi-IN">Hindi</option>
                  <option value="ta-IN">Tamil</option>
                  <option value="te-IN">Telugu</option>
                  <option value="mr-IN">Marathi</option>
                  <option value="bn-IN">Bengali</option>
                </select>
              </div>
            </div>

            <div className="voice-card">
              <div className="voice-visual">
                <div className="voice-orb">🤖</div>
                <div className={`voice-status ${listening ? "listening" : ""}`}>{listening ? "Listening..." : "Ready to help"}</div>
              </div>

              <div className="voice-controls">
                <button className="primary-btn" onClick={startVoiceAssistant} disabled={listening}>{listening ? "Listening" : "Start Voice Chat"}</button>
                <button className="ghost-btn" onClick={stopVoiceAssistant}>Stop</button>
              </div>

              <div className="chatbox">
                <div className="chat-header">Live transcript</div>
                <div className="chat-output">{voiceText || "Say something like: I want a 2 BHK flat in Pune under 80 lakh."}</div>
              </div>

              <div className="quick-prompt-row">
                <button onClick={() => setVoiceText("I want a 2 BHK property near Banjara Hills in Hyderabad.")}>Hyderabad</button>
                <button onClick={() => setVoiceText("Show me affordable apartments in Mumbai under 1 crore.")}>Mumbai</button>
                <button onClick={() => setVoiceText("Tell me the best builders for villas in Pune.")}>Builders</button>
              </div>
            </div>
          </section>
        )}

        {(activePage === "Login" || activePage === "Register") && (
          <section className="page-shell auth-shell">
            <div className="auth-layout">
              <div className="auth-panel left-panel">
                <span className="eyebrow">Welcome</span>
                <h2>{activePage === "Login" ? "Login to your real estate account" : "Create your property account"}</h2>
                <p>Track site visits, manage saved properties, and get instant builder updates.</p>
                <ul className="feature-list">
                  <li>Smart price alerts</li>
                  <li>Builder appointment history</li>
                  <li>Multi-language AI guidance</li>
                </ul>
              </div>

              <div className="auth-panel right-panel">
                <div className="auth-tabs">
                  <button className={activePage === "Login" ? "active" : ""} onClick={() => setActivePage("Login")}>Login</button>
                  <button className={activePage === "Register" ? "active" : ""} onClick={() => setActivePage("Register")}>Register</button>
                </div>

                <form className="auth-form" onSubmit={(e) => {
                  e.preventDefault();
                  alert(activePage === "Login" ? "Login successful. Welcome back!" : "Registration successful. Your account is ready.");
                }}>
                  {activePage === "Register" && (
                    <label>
                      <span>Full Name</span>
                      <input placeholder="Your name" value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} />
                    </label>
                  )}

                  <label>
                    <span>Email</span>
                    <input type="email" placeholder="you@example.com" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} />
                  </label>

                  <label>
                    <span>Password</span>
                    <input type="password" placeholder="Enter password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} />
                  </label>

                  {activePage === "Register" && (
                    <label>
                      <span>Phone</span>
                      <input placeholder="+91 9876543210" value={authForm.phone} onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })} />
                    </label>
                  )}

                  <button type="submit" className="primary-btn">{activePage === "Login" ? "Login" : "Create Account"}</button>
                </form>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function Tool({ icon, title, description, onClick }) {
  return (
    <button className="tool-card" onClick={onClick}>
      <div className="tool-icon">{icon}</div>
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <span className="arrow">→</span>
    </button>
  );
}

function MarketCard({ city, price, growth, score }) {
  return (
    <div className="market-card">
      <div className="city-icon">🌆</div>
      <div className="market-info">
        <h3>{city}</h3>
        <span>Avg. ₹/sq.ft</span>
        <strong>{price}</strong>
      </div>
      <div className="market-right">
        <span className="growth">{growth}</span>
        <div className="score">{score}<small>/100</small></div>
      </div>
    </div>
  );
}

function Input({ label, name, value, onChange, type = "text", options = null }) {
  if (options) {
    return (
      <div className="input-group">
        <label>{label}</label>
        <select name={name} value={value} onChange={onChange}>
          {options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div className="input-group">
      <label>{label}</label>
      <input type={type} name={name} value={value} onChange={onChange} />
    </div>
  );
}

function PropertyMap({ city, locality }) {
  const coords = CITY_COORDINATES[city] || [20.5937, 78.9629];
  return (
    <div className="map-wrapper">
      <div className="map-inner">
        <div className="map-placeholder">
          <div className="map-header">
            <span className="map-icon">📍</span>
            <div className="map-info">
              <strong>{city}</strong>
              <small>{locality}</small>
            </div>
          </div>
          <div className="coordinates-display">Latitude: {coords[0].toFixed(4)} | Longitude: {coords[1].toFixed(4)}</div>
          <iframe
            title="Property Location Map"
            width="100%"
            height="300"
            style={{ border: "none", borderRadius: "8px" }}
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${coords[1] - 0.05},${coords[0] - 0.05},${coords[1] + 0.05},${coords[0] + 0.05}&layer=mapnik`}
          ></iframe>
          <a href={`https://www.openstreetmap.org/?bbox=${coords[1] - 0.05},${coords[0] - 0.05},${coords[1] + 0.05},${coords[0] + 0.05}&layer=mapnik`} target="_blank" rel="noopener noreferrer" className="map-link">🔗 View in OpenStreetMap</a>
        </div>
      </div>
    </div>
  );
}

function PropertyImageGallery({ images }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextImage = () => setCurrentIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="gallery-wrapper">
      <div className="main-image">
        <img src={images[currentIndex]} alt={`Property ${currentIndex + 1}`} onError={(e) => { e.target.src = "https://via.placeholder.com/600x400/1f2937/9ca3af?text=Property+Image"; }} />
        <button className="gallery-btn prev" onClick={prevImage}>❮</button>
        <button className="gallery-btn next" onClick={nextImage}>❯</button>
        <div className="gallery-counter">{currentIndex + 1} / {images.length}</div>
      </div>

      <div className="thumbnail-row">
        {images.map((img, idx) => (
          <div key={idx} className={`thumbnail ${idx === currentIndex ? "active" : ""}`} onClick={() => setCurrentIndex(idx)}>
            <img src={img} alt={`Thumbnail ${idx}`} onError={(e) => { e.target.src = "https://via.placeholder.com/100x80/1f2937/9ca3af?text=Img"; }} />
          </div>
        ))}
      </div>
    </div>
  );
}

function PropertyVideos({ videos }) {
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);
  const selectedVideo = videos[selectedVideoIndex] || videos[0];

  return (
    <div className="videos-wrapper">
      <div className="video-player">
        <video className="video-element" controls poster={selectedVideo?.poster} key={selectedVideo?.title}>
          <source src={selectedVideo?.source} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>

      <div className="video-playlist">
        {videos.map((video, idx) => (
          <button key={video.title} className={`video-item ${selectedVideoIndex === idx ? "active" : ""}`} onClick={() => setSelectedVideoIndex(idx)}>
            <div className="video-play-icon">▶</div>
            <span>{video.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default App;