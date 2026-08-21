import { useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

/* =========================================================
   SAFE NUMBER HELPERS
   ========================================================= */

const toNumber = (value, fallback = null) => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  const number =
    typeof value === "number"
      ? value
      : Number(String(value).replace(/,/g, ""));

  return Number.isFinite(number) ? number : fallback;
};

const firstValidNumber = (...values) => {
  for (const value of values) {
    const number = toNumber(value);

    if (number !== null) {
      return number;
    }
  }

  return null;
};

/* =========================================================
   PRICE FORMATTERS
   ========================================================= */

const formatCrore = (value) => {
  const number = toNumber(value);

  if (number === null) {
    return "—";
  }

  return `₹${number.toFixed(2)} Cr`;
};

const formatLakh = (value) => {
  const number = toNumber(value);

  if (number === null) {
    return "—";
  }

  return `₹${number.toFixed(2)} L`;
};

const formatSqft = (value) => {
  const number = toNumber(value);

  if (number === null) {
    return "—";
  }

  return `₹${number.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
};

/* =========================================================
   NORMALIZE BACKEND RESPONSE
   ========================================================= */

const normalizePredictionResponse = (data, form) => {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid response received from FastAPI.");
  }

  const backendPrediction =
    data.prediction && typeof data.prediction === "object"
      ? data.prediction
      : {};

  const backendProperty =
    data.property && typeof data.property === "object"
      ? data.property
      : {};

  /*
   * Support multiple possible backend field names.
   */

  const areaSqft = firstValidNumber(
    backendProperty.area_sqft,
    backendProperty.area,
    data.area_sqft,
    data.area,
    form.sqft
  );

  const priceCrore = firstValidNumber(
    backendPrediction.price_crore,
    backendPrediction.predicted_price_crore,
    backendPrediction.predicted_price,
    data.price_crore,
    data.predicted_price_crore,
    data.predicted_price
  );

  const priceLakh = firstValidNumber(
    backendPrediction.price_lakh,
    backendPrediction.predicted_price_lakh,
    data.price_lakh,
    data.predicted_price_lakh,
    priceCrore !== null ? priceCrore * 100 : null
  );

  const pricePerSqft = firstValidNumber(
    backendPrediction.price_per_sqft,
    backendPrediction.price_per_square_feet,
    backendPrediction.rate_per_sqft,
    data.price_per_sqft,
    data.price_per_square_feet,
    data.rate_per_sqft,
    priceCrore !== null && areaSqft
      ? (priceCrore * 10000000) / areaSqft
      : null
  );

  /*
   * Minimum and maximum price.
   * If backend provides them, use backend values.
   * Otherwise create a UI range around predicted value.
   */

  let minimumPrice = firstValidNumber(
    backendPrediction.minimum_price,
    backendPrediction.min_price,
    data.minimum_price,
    data.min_price
  );

  let maximumPrice = firstValidNumber(
    backendPrediction.maximum_price,
    backendPrediction.max_price,
    data.maximum_price,
    data.max_price
  );

  if (minimumPrice === null && priceCrore !== null) {
    minimumPrice = priceCrore * 0.95;
  }

  if (maximumPrice === null && priceCrore !== null) {
    maximumPrice = priceCrore * 1.05;
  }

  /*
   * Recommendation
   */

  let recommendation =
    backendPrediction.ai_recommendation ||
    backendPrediction.recommendation ||
    data.ai_recommendation ||
    data.recommendation ||
    "";

  if (!recommendation && pricePerSqft !== null) {
    recommendation = "AI valuation generated";
  }

  /*
   * Confidence
   */

  const confidence = firstValidNumber(
    backendPrediction.confidence,
    backendPrediction.ai_confidence,
    data.confidence,
    data.ai_confidence,
    92
  );

  return {
    prediction: {
      price_crore: priceCrore,
      price_lakh: priceLakh,
      price_per_sqft: pricePerSqft,
      minimum_price: minimumPrice,
      maximum_price: maximumPrice,
      ai_recommendation: recommendation,
      confidence: Math.min(100, Math.max(0, confidence)),
    },

    property: {
      city:
        backendProperty.city ||
        data.city ||
        form.city,

      locality:
        backendProperty.locality ||
        backendProperty.area ||
        data.locality ||
        data.area ||
        form.area,

      bhk:
        firstValidNumber(
          backendProperty.bhk,
          data.bhk,
          form.bhk
        ),

      area_sqft: areaSqft,

      property_age:
        firstValidNumber(
          backendProperty.property_age,
          backendProperty.age,
          data.property_age,
          data.age,
          form.age
        ),

      bathrooms:
        firstValidNumber(
          backendProperty.bathrooms,
          data.bathrooms,
          form.bathrooms
        ),
    },
  };
};


/* =========================================================
   MAIN APP
   ========================================================= */

function App() {
  const [form, setForm] = useState({
    city: "Mumbai",
    area: "Andheri",
    bhk: 2,
    sqft: 900,
    age: 5,
    bathrooms: 2,
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activePage, setActivePage] =
    useState("Dashboard");
  const [error, setError] = useState("");

  /* =====================================================
     FORM CHANGE
     ===================================================== */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    /*
     * Remove old error/result when user changes input.
     */
    if (error) {
      setError("");
    }
  };


  /* =====================================================
     FASTAPI PRICE PREDICTION
     ===================================================== */

  const predictPrice = async () => {
    setLoading(true);
    setResult(null);
    setError("");

    try {
      /*
       * Validate text fields
       */

      const city = String(form.city || "").trim();
      const area = String(form.area || "").trim();

      if (!city) {
        throw new Error("Please enter city.");
      }

      if (!area) {
        throw new Error("Please enter area/locality.");
      }

      /*
       * Convert numeric values safely
       */

      const bhk = toNumber(form.bhk);
      const sqft = toNumber(form.sqft);
      const age = toNumber(form.age);
      const bathrooms = toNumber(form.bathrooms);

      if (bhk === null || bhk <= 0) {
        throw new Error("Please enter a valid BHK.");
      }

      if (sqft === null || sqft <= 0) {
        throw new Error(
          "Please enter a valid property area."
        );
      }

      if (age === null || age < 0) {
        throw new Error(
          "Please enter a valid property age."
        );
      }

      if (bathrooms === null || bathrooms <= 0) {
        throw new Error(
          "Please enter valid bathrooms."
        );
      }

      /*
       * Exact payload expected by FastAPI
       */

      const payload = {
        city,
        locality: area,
        bhk,
        area_sqft: sqft,
        property_age: age,
        bathrooms,
      };

      console.log(
        "===================================="
      );

      console.log(
        "Sending request to FastAPI:"
      );

      console.table(payload);

      console.log(
        "===================================="
      );

      const response = await axios.post(
        `${API_URL}/predict`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },

          timeout: 30000,
        }
      );

      console.log(
        "FastAPI raw response:",
        response.data
      );

      /*
       * Normalize response so frontend never
       * directly renders undefined / NaN.
       */

      const normalized =
        normalizePredictionResponse(
          response.data,
          {
            city,
            area,
            bhk,
            sqft,
            age,
            bathrooms,
          }
        );

      /*
       * At least predicted price must exist.
       */

      if (
        normalized.prediction.price_crore === null &&
        normalized.prediction.price_lakh === null &&
        normalized.prediction.price_per_sqft === null
      ) {
        throw new Error(
          "FastAPI response does not contain a valid predicted price."
        );
      }

      console.log(
        "Normalized prediction:",
        normalized
      );

      setResult(normalized);

    } catch (err) {
      console.error(
        "Prediction Error:",
        err
      );

      if (err.response) {
        console.error(
          "FastAPI status:",
          err.response.status
        );

        console.error(
          "FastAPI error:",
          err.response.data
        );

        const backendMessage =
          err.response.data?.detail ||
          err.response.data?.message ||
          "Prediction request failed.";

        setError(
          `Backend Error: ${backendMessage}`
        );

      } else if (err.request) {
        setError(
          "FastAPI backend se connection nahi ho raha. Check karo ki backend port 8000 par running hai."
        );

      } else {
        setError(
          err.message ||
          "Prediction failed. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  };


  /* =====================================================
     RETURN
     ===================================================== */

  return (
    <div className="app">

      {/* =================================================
          SIDEBAR
          ================================================= */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-icon">
            🏠
          </div>

          <div>
            <h2>RealAI</h2>

            <span>
              Real Estate Intelligence
            </span>
          </div>

        </div>


        <div className="menu-title">
          MAIN MENU
        </div>


        <nav>

          <MenuButton
            icon="📊"
            title="Dashboard"
            active={
              activePage === "Dashboard"
            }
            onClick={() =>
              setActivePage("Dashboard")
            }
          />

          <MenuButton
            icon="🏡"
            title="Price Prediction"
            active={
              activePage ===
              "Price Prediction"
            }
            onClick={() =>
              setActivePage(
                "Price Prediction"
              )
            }
          />

          <MenuButton
            icon="📍"
            title="Area Intelligence"
            active={
              activePage ===
              "Area Intelligence"
            }
            onClick={() =>
              setActivePage(
                "Area Intelligence"
              )
            }
          />

          <MenuButton
            icon="📈"
            title="Market Analytics"
            active={
              activePage ===
              "Market Analytics"
            }
            onClick={() =>
              setActivePage(
                "Market Analytics"
              )
            }
          />

          <MenuButton
            icon="🔮"
            title="Price Forecast"
            active={
              activePage ===
              "Price Forecast"
            }
            onClick={() =>
              setActivePage(
                "Price Forecast"
              )
            }
          />

          <MenuButton
            icon="💰"
            title="ROI Calculator"
            active={
              activePage ===
              "ROI Calculator"
            }
            onClick={() =>
              setActivePage(
                "ROI Calculator"
              )
            }
          />

          <MenuButton
            icon="📸"
            title="Property Images"
            active={
              activePage ===
              "Property Images"
            }
            onClick={() =>
              setActivePage(
                "Property Images"
              )
            }
          />

          <MenuButton
            icon="🤖"
            title="AI Assistant"
            active={
              activePage ===
              "AI Assistant"
            }
            onClick={() =>
              setActivePage(
                "AI Assistant"
              )
            }
          />

        </nav>


        <div className="sidebar-bottom">

          <div className="ai-status">

            <span className="online-dot"></span>

            <div>
              <strong>
                AI Engine
              </strong>

              <small>
                Online & Ready
              </small>
            </div>

          </div>


          <div className="user-box">

            <div className="avatar">
              SU
            </div>

            <div>
              <strong>
                Sandesh
              </strong>

              <small>
                Property Analyst
              </small>
            </div>

          </div>

        </div>

      </aside>


      {/* =================================================
          MAIN
          ================================================= */}

      <main className="main">

        {/* =================================================
            TOP BAR
            ================================================= */}

        <header className="topbar">

          <div>

            <p className="breadcrumb">
              RealAI / {activePage}
            </p>

            <h1>
              {activePage ===
              "Dashboard"
                ? "Real Estate Intelligence"
                : activePage}
            </h1>

          </div>


          <div className="top-actions">

            <button
              className="icon-btn"
              type="button"
            >
              🔔
            </button>


            <button
              className="profile-btn"
              type="button"
            >

              <div className="avatar small">
                SU
              </div>

              <span>
                Sandesh
              </span>

              <span>
                ⌄
              </span>

            </button>

          </div>

        </header>


        {/* =================================================
            DASHBOARD
            ================================================= */}

        {activePage === "Dashboard" && (

          <>

            <section className="hero-card">

              <div className="hero-content">

                <div className="hero-badge">
                  ✨ AI POWERED
                </div>

                <h2>
                  Smart decisions for
                  <br />

                  <span>
                    smarter properties.
                  </span>

                </h2>

                <p>
                  Predict property prices,
                  analyze locations, evaluate
                  investments and make
                  data-driven real estate
                  decisions.
                </p>

                <button
                  className="primary-btn"
                  onClick={() =>
                    setActivePage(
                      "Price Prediction"
                    )
                  }
                >
                  Start Property Analysis →
                </button>

              </div>


              <div className="hero-visual">

                <div className="house-illustration">
                  🏡
                </div>


                <div className="floating-card card-one">

                  <span>
                    AI Valuation
                  </span>

                  <strong>
                    ₹1.28 Cr
                  </strong>

                  <small>
                    ↑ 8.4%
                  </small>

                </div>


                <div className="floating-card card-two">

                  <span>
                    Investment Score
                  </span>

                  <strong>
                    91/100
                  </strong>

                  <small>
                    Excellent
                  </small>

                </div>

              </div>

            </section>


            <section className="stats-grid">

              <StatCard
                icon="🏠"
                className="purple"
                title="Properties Analyzed"
                value="12,840"
                description="↑ 12.8% this month"
              />

              <StatCard
                icon="📊"
                className="blue"
                title="Prediction Accuracy"
                value="92.6%"
                description="ML model performance"
              />

              <StatCard
                icon="📈"
                className="green"
                title="Market Growth"
                value="8.7%"
                description="Annual estimate"
              />

              <StatCard
                icon="💰"
                className="orange"
                title="Average Property"
                value="₹1.42 Cr"
                description="Across tracked cities"
              />

            </section>


            <section className="section">

              <div className="section-heading">

                <div>

                  <h2>
                    AI Tools
                  </h2>

                  <p>
                    Powerful tools for property
                    analysis
                  </p>

                </div>

              </div>


              <div className="tools-grid">

                <ToolCard
                  icon="🏡"
                  title="Price Prediction"
                  description="Predict property value using ML"
                  onClick={() =>
                    setActivePage(
                      "Price Prediction"
                    )
                  }
                />

                <ToolCard
                  icon="📍"
                  title="Area Intelligence"
                  description="Analyze locality and city prices"
                  onClick={() =>
                    setActivePage(
                      "Area Intelligence"
                    )
                  }
                />

                <ToolCard
                  icon="📈"
                  title="Market Analytics"
                  description="Understand real estate trends"
                  onClick={() =>
                    setActivePage(
                      "Market Analytics"
                    )
                  }
                />

                <ToolCard
                  icon="🔮"
                  title="Price Forecast"
                  description="Estimate future property value"
                  onClick={() =>
                    setActivePage(
                      "Price Forecast"
                    )
                  }
                />

                <ToolCard
                  icon="💰"
                  title="ROI Calculator"
                  description="Calculate rental investment returns"
                  onClick={() =>
                    setActivePage(
                      "ROI Calculator"
                    )
                  }
                />

                <ToolCard
                  icon="🤖"
                  title="AI Assistant"
                  description="Ask anything about real estate"
                  onClick={() =>
                    setActivePage(
                      "AI Assistant"
                    )
                  }
                />

              </div>

            </section>


            <section className="section">

              <div className="section-heading">

                <div>

                  <h2>
                    Popular Markets
                  </h2>

                  <p>
                    Current AI market
                    intelligence
                  </p>

                </div>


                <button
                  className="view-btn"
                  type="button"
                >
                  View all →
                </button>

              </div>


              <div className="market-grid">

                <MarketCard
                  city="Mumbai"
                  price="₹28,500"
                  growth="+8.4%"
                  score="92"
                />

                <MarketCard
                  city="Pune"
                  price="₹11,800"
                  growth="+9.1%"
                  score="89"
                />

                <MarketCard
                  city="Bangalore"
                  price="₹13,600"
                  growth="+10.2%"
                  score="94"
                />

                <MarketCard
                  city="Hyderabad"
                  price="₹9,800"
                  growth="+8.8%"
                  score="87"
                />

              </div>

            </section>

          </>

        )}


        {/* =================================================
            PRICE PREDICTION
            ================================================= */}

        {activePage ===
          "Price Prediction" && (

          <section className="prediction-page">

            <div className="page-intro">

              <span>
                🤖 MACHINE LEARNING
              </span>

              <h2>
                AI Property Price Prediction
              </h2>

              <p>
                Enter property details and our
                machine learning model will
                estimate the market value.
              </p>

            </div>


            <div className="prediction-grid">

              {/* FORM */}

              <div className="panel">

                <h3>
                  Property Details
                </h3>


                <div className="form-grid">

                  <Input
                    label="City"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                  />

                  <Input
                    label="Area / Locality"
                    name="area"
                    value={form.area}
                    onChange={handleChange}
                  />

                  <Input
                    label="BHK"
                    name="bhk"
                    type="number"
                    min="1"
                    value={form.bhk}
                    onChange={handleChange}
                  />

                  <Input
                    label="Area (sq.ft)"
                    name="sqft"
                    type="number"
                    min="1"
                    value={form.sqft}
                    onChange={handleChange}
                  />

                  <Input
                    label="Property Age"
                    name="age"
                    type="number"
                    min="0"
                    value={form.age}
                    onChange={handleChange}
                  />

                  <Input
                    label="Bathrooms"
                    name="bathrooms"
                    type="number"
                    min="1"
                    value={form.bathrooms}
                    onChange={handleChange}
                  />

                </div>


                <button
                  className="predict-btn"
                  onClick={predictPrice}
                  disabled={loading}
                  type="button"
                >

                  {loading
                    ? "⏳ Analyzing Property..."
                    : "🚀 Predict Property Price"}

                </button>


                {error && (

                  <div className="error-box">
                    ❌ {error}
                  </div>

                )}

              </div>


              {/* RESULT */}

              <div className="result-panel">

                {!result ? (

                  <div className="result-empty">

                    <div className="big-house">
                      🏠
                    </div>

                    <h3>
                      Your AI valuation
                      <br />
                      will appear here
                    </h3>

                    <p>
                      Enter the property
                      details and start the
                      prediction.
                    </p>

                  </div>

                ) : (

                  <>

                    {/* MAIN PRICE */}

                    <div className="result-label">
                      ESTIMATED MARKET VALUE
                    </div>


                    <div className="result-price">

                      {formatCrore(
                        result.prediction
                          .price_crore
                      )}

                    </div>


                    {/* PRICE RANGE */}

                    <div className="price-range">

                      <div>

                        <span>
                          Price in Lakhs
                        </span>

                        <strong>
                          {formatLakh(
                            result.prediction
                              .price_lakh
                          )}
                        </strong>

                      </div>


                      <div>

                        <span>
                          Price / sq.ft
                        </span>

                        <strong>
                          {formatSqft(
                            result.prediction
                              .price_per_sqft
                          )}
                        </strong>

                      </div>

                    </div>


                    {/* MIN / MAX */}

                    <div className="price-range">

                      <div>

                        <span>
                          Minimum
                        </span>

                        <strong>
                          {formatCrore(
                            result.prediction
                              .minimum_price
                          )}
                        </strong>

                      </div>


                      <div>

                        <span>
                          Maximum
                        </span>

                        <strong>
                          {formatCrore(
                            result.prediction
                              .maximum_price
                          )}
                        </strong>

                      </div>

                    </div>


                    {/* AI RECOMMENDATION */}

                    <div className="result-metrics">

                      <div>

                        <span>
                          AI Recommendation
                        </span>

                        <strong>
                          {result.prediction
                            .ai_recommendation ||
                            "AI valuation generated"}
                        </strong>

                      </div>

                    </div>


                    {/* PROPERTY DETAILS */}

                    <div className="result-metrics">

                      <div>

                        <span>
                          City
                        </span>

                        <strong>
                          {result.property.city ||
                            "—"}
                        </strong>

                      </div>


                      <div>

                        <span>
                          Locality
                        </span>

                        <strong>
                          {result.property.locality ||
                            "—"}
                        </strong>

                      </div>

                    </div>


                    <div className="result-metrics">

                      <div>

                        <span>
                          Property
                        </span>

                        <strong>

                          {result.property.bhk !==
                          null
                            ? `${result.property.bhk} BHK`
                            : "—"}

                        </strong>

                      </div>


                      <div>

                        <span>
                          Area
                        </span>

                        <strong>

                          {result.property
                            .area_sqft !== null
                            ? `${result.property.area_sqft} sq.ft`
                            : "—"}

                        </strong>

                      </div>

                    </div>


                    <div className="result-metrics">

                      <div>

                        <span>
                          Property Age
                        </span>

                        <strong>

                          {result.property
                            .property_age !==
                          null
                            ? `${result.property.property_age} years`
                            : "—"}

                        </strong>

                      </div>


                      <div>

                        <span>
                          Bathrooms
                        </span>

                        <strong>
                          {result.property
                            .bathrooms ?? "—"}
                        </strong>

                      </div>

                    </div>


                    {/* AI CONFIDENCE */}

                    <div className="confidence">

                      <div className="confidence-top">

                        <span>
                          AI Confidence
                        </span>

                        <strong>
                          {result.prediction
                            .confidence}
                          %
                        </strong>

                      </div>


                      <div className="progress">

                        <div
                          style={{
                            width: `${result.prediction.confidence}%`,
                          }}
                        />

                      </div>

                    </div>

                  </>

                )}

              </div>

            </div>

          </section>

        )}


        {/* =================================================
            OTHER MODULES
            ================================================= */}

        {activePage !== "Dashboard" &&
          activePage !==
            "Price Prediction" && (

          <section className="coming-page">

            <div className="coming-icon">

              {activePage ===
                "Area Intelligence" &&
                "📍"}

              {activePage ===
                "Market Analytics" &&
                "📈"}

              {activePage ===
                "Price Forecast" &&
                "🔮"}

              {activePage ===
                "ROI Calculator" &&
                "💰"}

              {activePage ===
                "Property Images" &&
                "📸"}

              {activePage ===
                "AI Assistant" &&
                "🤖"}

            </div>


            <span>
              MODULE READY
            </span>


            <h2>
              {activePage}
            </h2>


            <p>
              This module is ready for the
              next development phase.
            </p>


            <button
              className="primary-btn"
              onClick={() =>
                setActivePage(
                  "Price Prediction"
                )
              }
            >
              Try Price Prediction
            </button>

          </section>

        )}

      </main>

    </div>
  );
}


/* =========================================================
   MENU BUTTON
   ========================================================= */

function MenuButton({
  icon,
  title,
  active,
  onClick,
}) {
  return (

    <button
      className={
        active
          ? "menu-item active"
          : "menu-item"
      }
      onClick={onClick}
      type="button"
    >

      <span className="menu-icon">
        {icon}
      </span>

      <span>
        {title}
      </span>

    </button>

  );
}


/* =========================================================
   STAT CARD
   ========================================================= */

function StatCard({
  icon,
  className,
  title,
  value,
  description,
}) {
  return (

    <div className="stat-card">

      <div
        className={`stat-icon ${className}`}
      >
        {icon}
      </div>


      <div>

        <span>
          {title}
        </span>

        <strong>
          {value}
        </strong>

        <small>
          {description}
        </small>

      </div>

    </div>

  );
}


/* =========================================================
   TOOL CARD
   ========================================================= */

function ToolCard({
  icon,
  title,
  description,
  onClick,
}) {
  return (

    <button
      className="tool-card"
      onClick={onClick}
      type="button"
    >

      <div className="tool-icon">
        {icon}
      </div>


      <div>

        <h3>
          {title}
        </h3>

        <p>
          {description}
        </p>

      </div>


      <span className="arrow">
        →
      </span>

    </button>

  );
}


/* =========================================================
   MARKET CARD
   ========================================================= */

function MarketCard({
  city,
  price,
  growth,
  score,
}) {
  return (

    <div className="market-card">

      <div className="city-icon">
        🌆
      </div>


      <div className="market-info">

        <h3>
          {city}
        </h3>

        <span>
          Avg. ₹/sq.ft
        </span>

        <strong>
          {price}
        </strong>

      </div>


      <div className="market-right">

        <span className="growth">
          {growth}
        </span>


        <div className="score">

          {score}

          <small>
            /100
          </small>

        </div>

      </div>

    </div>

  );
}


/* =========================================================
   INPUT
   ========================================================= */

function Input({
  label,
  name,
  value,
  onChange,
  type = "text",
  min,
}) {
  return (

    <div className="input-group">

      <label>
        {label}
      </label>


      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        min={min}
      />

    </div>

  );
}


export default App;