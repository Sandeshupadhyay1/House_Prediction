# 🏠 RealAI Property Intelligence API

AI-powered Real Estate Price Prediction application built with FastAPI (backend) and React + Vite (frontend).

## 🌍 Coverage: 20+ Indian Cities & 100+ Localities

The AI model is trained on property data from major Indian cities, tier-2 cities, and towns:

**Metro Cities:** Mumbai, Delhi, Bangalore, Hyderabad, Chennai, Kolkata  
**Tier 2 Cities:** Pune, Ahmedabad, Jaipur, Indore, Lucknow, Chandigarh  
**Tier 3 Cities:** Coimbatore, Surat, Bhopal, Visakhapatnam, Nagpur, Kochi  
**Towns & Suburbs:** Noida, Gurgaon, Thane, Navi Mumbai, Faridabad, Ghaziabad  

**Latest Update:** Model trained on 192 property samples across diverse Indian localities with realistic pricing patterns.

### Supported Cities & Major Localities:

<details open>
<summary><b>Click to expand/collapse supported cities list</b></summary>

**Mumbai** - Andheri, Bandra, Thane, Borivali, Worli, Marine Drive, Colaba, Dadar  
**Delhi** - Dwarka, Rohini, Noida, Greater Noida, Vasant Kunj, Karol Bagh, Connaught Place, Pitampura  
**Bangalore** - Whitefield, Electronic City, Koramangala, HSR Layout, Indiranagar, Malleshwaram, Yeshwantpur, Marathahalli  
**Hyderabad** - Gachibowli, Madhapur, Kondapur, Miyapur, Banjara Hills, Jubilee Hills, Secunderabad, HITECH City  
**Chennai** - Adyar, Velachery, Chorampet, Selaiyur, Thiruvanmiyur, Anna Nagar, Teynampet, Egmore  
**Kolkata** - Salt Lake, Alipore, Ballygunge, New Alipore, Behala, Howrah, Gariahat, Park Circus  
**Pune** - Baner, Wakad, Kharadi, Hinjewadi, Kalyani Nagar, Viman Nagar, Aundh, Pune Station  
**Ahmedabad** - Thaltej, SG Highway, Iscon Ambli, Satellite, Nikol, Motera, Navrangpura, Akshar Marg  
**Jaipur** - C-Scheme, Bani Park, Mansarovar, Vaishali Nagar, Malviya Nagar, Raja Park, Tonk Road, Ashok Nagar  
**Indore** - Vijay Nagar, Rajwada, MR 10, Khajrana, Bhawarkuan, Rau, Indrapuri, Sudama Nagar  
**Lucknow** - Gomti Nagar, Indira Nagar, Hazratganj, Alambagh, Aliganj, LDA Colony, Saket, Vrindavan Yojana  
**Chandigarh** - Sector 17, Sector 35, Sector 22, Sector 8, Panchkula, Mohali, Sector 11, Sector 15  
**Coimbatore** - RS Puram, Saibaba Nagar, Peelamedu, Kuniyamuthur, Gandhipuram, Avinashi Road, Tatabad, Coimbatore South  
**Surat** - Vesu, Adajan, Varachha, Urvashi Complex, Piplod, Katargam, Palanpur, Limbayat  
**Bhopal** - Arera Hills, Bhairopur, Zone 1, Zone 2, Habbibganj, Sultania, New Market, Jahangirabad  
**Visakhapatnam** - Vizag Beach, Visakhapatnam downtown, Naval Officer Colony, Pedagantyada, Madhurawada, Gajuwaka, Pendurthi, Kasimkota  
**Nagpur** - Downtown, Sitabuldi, North Ambazari, Civil Lines, Itwari, Futala, Lakhanpal, Ramdaspeth  
**Kochi** - Kacherikottayam, Elamakkara, Fort Kochi, Ernakulathuruthu, Kakkanad, Thrip, Panangad, Vyttilla  
**Noida** - Sector 18, Sector 62, Sector 50, Sector 120, Knowledge Park, Noida City Center, Sector 31, Sector 37  
**Gurgaon** - Sector 31, DLF Cyber City, MG Road, Sohna Road, Gurugram Sector 82, Sector 56, Golf Course Road, Sector 57  

</details>

## 📋 Project Structure

```
House_Predictions/
├── backend/              # FastAPI server
│   ├── main.py          # API endpoints & CORS settings
│   ├── model.py         # ML model & price prediction logic
│   ├── requirements.txt  # Python dependencies
│   └── real_estate_model.pkl  # Pre-trained ML model
│
└── frontend/            # React + Vite web app
    ├── src/
    │   ├── App.jsx      # Main app component
    │   ├── main.jsx     # Entry point
    │   └── App.css      # Styling
    ├── package.json     # Node dependencies
    └── vite.config.js   # Vite config
```

## 🚀 Quick Start

### Prerequisites
- **Python 3.8+** (for backend)
- **Node.js 16+** (for frontend)
- **pip** (Python package manager)
- **npm** (Node package manager)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create and activate a Python virtual environment:

**Windows (PowerShell):**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**Windows (CMD):**
```cmd
python -m venv .venv
.venv\Scripts\activate.bat
```

**macOS/Linux:**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Start the FastAPI server:
```bash
uvicorn main:app --reload
```

The backend will be available at: `http://127.0.0.1:8000`

**API Documentation:** Visit `http://127.0.0.1:8000/docs` for interactive Swagger UI

### Frontend Setup

1. In a new terminal, navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at: `http://localhost:5173`

## 📡 API Endpoints

### 1. Health Check
```
GET /health
```
**Response:**
```json
{
  "status": "healthy",
  "service": "RealAI ML API"
}
```

### 2. Home
```
GET /
```
**Response:**
```json
{
  "message": "RealAI Property Intelligence API is running",
  "version": "1.0.0"
}
```

### 3. Price Prediction
```
POST /predict
Content-Type: application/json
```

**Request Body:**
```json
{
  "city": "Mumbai",
  "locality": "Andheri",
  "bhk": 2,
  "area_sqft": 900,
  "property_age": 5,
  "bathrooms": 2
}
```

**Response:**
```json
{
  "success": true,
  "prediction": {
    "price_lakh": 151.18,
    "price_crore": 1.51,
    "price_per_sqft": 16797.78,
    "minimum_price": 1.43,
    "maximum_price": 1.59,
    "ai_recommendation": "AI valuation generated",
    "confidence": 92
  },
  "property": {
    "city": "Mumbai",
    "locality": "Andheri",
    "bhk": 2,
    "area_sqft": 900,
    "property_age": 5,
    "bathrooms": 2
  }
}
```

**Field Specifications:**
| Field | Type | Constraints | Examples |
|-------|------|-------------|----------|
| city | string | Required, min 1 character | Mumbai, Delhi, Bangalore, Pune, Chennai, etc. |
| locality | string | Required, min 1 character | Andheri, Sector 18, Koramangala, etc. |
| bhk | float | Required, > 0 | 1, 2, 3, 4 |
| area_sqft | float | Required, > 0 | 500-2000 |
| property_age | float | Required, ≥ 0 | 0 (new), 5, 10, 20 |
| bathrooms | float | Required, > 0 | 1, 2, 3 |

## 🔄 Data Flow

1. **Frontend** (React) collects property details from user
2. **POST request** sent to `http://127.0.0.1:8000/predict` with field mappings:
   - `area` → `locality` (backend field)
   - `sqft` → `area_sqft`
   - `age` → `property_age`
3. **Backend** (FastAPI) validates input and runs ML prediction
4. **Model** predicts price based on property features
5. **Response** returned with price in lakh, crore, and per-sqft metrics
6. **Frontend** displays results in formatted UI

## 🛠️ Technologies

### Backend
- **FastAPI** - Modern, fast web framework
- **Uvicorn** - ASGI web server
- **Pandas** - Data manipulation
- **Scikit-learn** - Machine learning
- **Joblib** - Model serialization

### Frontend
- **React 19** - UI framework
- **Vite** - Fast build tool
- **Axios** - HTTP client
- **CSS3** - Styling

## ⚠️ Troubleshooting

### `uvicorn: The term 'uvicorn' is not recognized`
- **Cause:** Dependencies not installed or virtual environment not activated
- **Fix:**
  ```bash
  cd backend
  # Activate venv (see Backend Setup step 2)
  pip install -r requirements.txt
  uvicorn main:app --reload
  ```

### `422 Unprocessable Content` on POST /predict
- **Cause:** Field names mismatch between frontend and backend
- **Fix:** Ensure frontend sends correct field names: `city`, `locality`, `bhk`, `area_sqft`, `property_age`, `bathrooms`

### Frontend can't connect to backend
- **Cause:** FastAPI server not running or port mismatch
- **Fix:**
  - Ensure backend is running: `uvicorn main:app --reload`
  - Check backend is on `http://127.0.0.1:8000`
  - Frontend should be on `http://localhost:5173`

### CORS errors
- **Cause:** Frontend origin not in backend CORS allowlist
- **Current allowed origins:** `http://localhost:5173`, `http://127.0.0.1:5173`
- **Fix:** Add your frontend URL to `app.add_middleware(CORSMiddleware)` in `backend/main.py`

## 📦 Dependencies

### Backend (Requirements.txt)
```
fastapi
uvicorn
pandas
numpy
scikit-learn
joblib
python-multipart
```

### Frontend (package.json)
```json
{
  "dependencies": {
    "axios": "^1.19.0",
    "react": "^19.2.8",
    "react-dom": "^19.2.8"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^6.0.4",
    "vite": "^8.2.0"
  }
}
```

## 🎯 Features

- ✅ Real-time property price predictions across 20+ Indian cities
- ✅ Support for 100+ Indian localities and neighborhoods
- ✅ Price range predictions (min/max with ±5% confidence)
- ✅ Price per square foot calculation
- ✅ Interactive web dashboard with dropdowns for easy city/locality selection
- ✅ Cross-origin resource sharing (CORS) enabled
- ✅ Error handling and validation
- ✅ Advanced ML model trained on diverse property samples
- ✅ Support for different property types (BHK, area, age, bathrooms)

## 📝 Example Workflow

1. **Start backend:**
   ```bash
   cd backend
   .\.venv\Scripts\Activate.ps1  # or appropriate activation script
   uvicorn main:app --reload
   ```

2. **Start frontend** (in new terminal):
   ```bash
   cd frontend
   npm run dev
   ```

3. **Open browser:**
   - Go to `http://localhost:5173`
   - Fill in property details
   - Click "Predict" button
   - View AI-generated price prediction

## 🤝 Contributing

To improve the model or add features:
1. Modify training data in `backend/model.py` → `create_sample_data()`
2. Update the model training logic in `retrain_model()`
3. Restart backend to reload the model

## 📄 License

This project is open source and available for educational purposes.

## 🔗 Useful Links

- FastAPI Docs: http://127.0.0.1:8000/docs (when server is running)
- React Docs: https://react.dev
- Vite Docs: https://vitejs.dev
