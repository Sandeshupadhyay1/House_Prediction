from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

try:
    from .model import predict_price
except ImportError:  # pragma: no cover
    from model import predict_price


app = FastAPI(
    title="RealAI Property Intelligence API",
    description="AI-powered Real Estate Price Prediction API",
    version="1.0.0"
)


# =========================================================
# CORS
# =========================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],
)


# =========================================================
# REQUEST MODEL
# =========================================================

class PropertyInput(BaseModel):

    city: str = Field(..., min_length=1)
    locality: str = Field(..., min_length=1)

    bhk: float = Field(..., gt=0)

    area_sqft: float = Field(..., gt=0)

    property_age: float = Field(..., ge=0)

    bathrooms: float = Field(..., gt=0)


# =========================================================
# HOME
# =========================================================

@app.get("/")
def home():

    return {
        "message": "RealAI Property Intelligence API is running",
        "version": "1.0.0"
    }


# =========================================================
# HEALTH
# =========================================================

@app.get("/health")
def health():

    return {
        "status": "healthy",
        "service": "RealAI ML API"
    }


# =========================================================
# PRICE PREDICTION
# =========================================================

@app.post("/predict")
def predict(data: PropertyInput):

    try:

        # -------------------------------------------------
        # CLEAN INPUT
        # -------------------------------------------------

        city = data.city.strip()
        locality = data.locality.strip()

        try:
            bhk = float(data.bhk)
            area_sqft = float(data.area_sqft)
            property_age = float(data.property_age)
            bathrooms = float(data.bathrooms)
        except (ValueError, TypeError):
            raise HTTPException(
                status_code=400,
                detail="All numeric fields (bhk, area_sqft, property_age, bathrooms) must be valid numbers."
            )


        # -------------------------------------------------
        # EXTRA VALIDATION
        # -------------------------------------------------

        if not city:
            raise HTTPException(
                status_code=400,
                detail="City is required."
            )

        if not locality:
            raise HTTPException(
                status_code=400,
                detail="Locality is required."
            )

        if bhk <= 0:
            raise HTTPException(
                status_code=400,
                detail="BHK must be greater than 0."
            )

        if area_sqft <= 0:
            raise HTTPException(
                status_code=400,
                detail="Area (sqft) must be greater than 0."
            )

        if property_age < 0:
            raise HTTPException(
                status_code=400,
                detail="Property age cannot be negative."
            )

        if bathrooms <= 0:
            raise HTTPException(
                status_code=400,
                detail="Bathrooms must be greater than 0."
            )


        # -------------------------------------------------
        # DEBUG LOG
        # -------------------------------------------------

        print("\n======================================")
        print("REALAI API REQUEST")
        print("======================================")

        print("City:", city)
        print("Locality:", locality)
        print("BHK:", bhk)
        print("Area:", area_sqft)
        print("Property Age:", property_age)
        print("Bathrooms:", bathrooms)

        print("======================================")


        # -------------------------------------------------
        # ML PREDICTION
        # -------------------------------------------------

        price_lakh = predict_price(

            city=city,

            locality=locality,

            bhk=bhk,

            area_sqft=area_sqft,

            property_age=property_age,

            bathrooms=bathrooms

        )


        # -------------------------------------------------
        # PRICE CALCULATIONS
        # -------------------------------------------------

        price_crore = round(
            price_lakh / 100,
            2
        )


        price_per_sqft = round(
            (price_lakh * 100000) / area_sqft,
            2
        )


        # -------------------------------------------------
        # AI PRICE RANGE
        # -------------------------------------------------

        minimum_price = round(
            price_crore * 0.95,
            2
        )


        maximum_price = round(
            price_crore * 1.05,
            2
        )


        # -------------------------------------------------
        # RESPONSE
        # -------------------------------------------------

        response = {

            "success": True,

            "prediction": {

                "price_lakh": price_lakh,

                "price_crore": price_crore,

                "price_per_sqft": price_per_sqft,

                "minimum_price": minimum_price,

                "maximum_price": maximum_price,

                "ai_recommendation":
                    "AI valuation generated",

                "confidence": 92

            },

            "property": {

                "city": city,

                "locality": locality,

                "bhk": bhk,

                "area_sqft": area_sqft,

                "property_age": property_age,

                "bathrooms": bathrooms

            }

        }


        print("\n======================================")
        print("REALAI PREDICTION RESULT")
        print("======================================")

        print("Price Lakh:", price_lakh)
        print("Price Crore:", price_crore)
        print("Price / Sqft:", price_per_sqft)

        print("======================================\n")


        return response


    except HTTPException:

        raise


    except Exception as e:

        print("\nPrediction error:", str(e))

        raise HTTPException(

            status_code=500,

            detail=f"Prediction failed: {str(e)}"

        )