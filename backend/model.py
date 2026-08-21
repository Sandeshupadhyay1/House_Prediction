import os
import joblib
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.ensemble import RandomForestRegressor


MODEL_PATH = os.path.join(
    os.path.dirname(__file__),
    "real_estate_model.pkl"
)


def create_sample_data():

    data = {
        "city": [
            # METROS
            "Mumbai", "Mumbai", "Mumbai", "Mumbai", "Mumbai", "Mumbai", "Mumbai", "Mumbai",
            "Delhi", "Delhi", "Delhi", "Delhi", "Delhi", "Delhi", "Delhi", "Delhi",
            "Bangalore", "Bangalore", "Bangalore", "Bangalore", "Bangalore", "Bangalore", "Bangalore", "Bangalore",
            "Hyderabad", "Hyderabad", "Hyderabad", "Hyderabad", "Hyderabad", "Hyderabad", "Hyderabad", "Hyderabad",
            "Chennai", "Chennai", "Chennai", "Chennai", "Chennai", "Chennai", "Chennai", "Chennai",
            "Kolkata", "Kolkata", "Kolkata", "Kolkata", "Kolkata", "Kolkata", "Kolkata", "Kolkata",
            
            # TIER 2 CITIES
            "Pune", "Pune", "Pune", "Pune", "Pune", "Pune", "Pune", "Pune",
            "Ahmedabad", "Ahmedabad", "Ahmedabad", "Ahmedabad", "Ahmedabad", "Ahmedabad", "Ahmedabad", "Ahmedabad",
            "Jaipur", "Jaipur", "Jaipur", "Jaipur", "Jaipur", "Jaipur", "Jaipur", "Jaipur",
            "Indore", "Indore", "Indore", "Indore", "Indore", "Indore", "Indore", "Indore",
            "Lucknow", "Lucknow", "Lucknow", "Lucknow", "Lucknow", "Lucknow", "Lucknow", "Lucknow",
            "Chandigarh", "Chandigarh", "Chandigarh", "Chandigarh", "Chandigarh", "Chandigarh", "Chandigarh", "Chandigarh",
            
            # TIER 3 CITIES
            "Coimbatore", "Coimbatore", "Coimbatore", "Coimbatore", "Coimbatore", "Coimbatore", "Coimbatore", "Coimbatore",
            "Surat", "Surat", "Surat", "Surat", "Surat", "Surat", "Surat", "Surat",
            "Bhopal", "Bhopal", "Bhopal", "Bhopal", "Bhopal", "Bhopal", "Bhopal", "Bhopal",
            "Visakhapatnam", "Visakhapatnam", "Visakhapatnam", "Visakhapatnam", "Visakhapatnam", "Visakhapatnam", "Visakhapatnam", "Visakhapatnam",
            "Nagpur", "Nagpur", "Nagpur", "Nagpur", "Nagpur", "Nagpur", "Nagpur", "Nagpur",
            "Kochi", "Kochi", "Kochi", "Kochi", "Kochi", "Kochi", "Kochi", "Kochi",
            
            # TOWNS & VILLAGES
            "Noida", "Noida", "Noida", "Noida", "Noida", "Noida", "Noida", "Noida",
            "Gurgaon", "Gurgaon", "Gurgaon", "Gurgaon", "Gurgaon", "Gurgaon", "Gurgaon", "Gurgaon",
            "Thane", "Thane", "Thane", "Thane", "Thane", "Thane", "Thane", "Thane",
            "Navi Mumbai", "Navi Mumbai", "Navi Mumbai", "Navi Mumbai", "Navi Mumbai", "Navi Mumbai", "Navi Mumbai", "Navi Mumbai",
            "Faridabad", "Faridabad", "Faridabad", "Faridabad", "Faridabad", "Faridabad", "Faridabad", "Faridabad",
            "Ghaziabad", "Ghaziabad", "Ghaziabad", "Ghaziabad", "Ghaziabad", "Ghaziabad", "Ghaziabad", "Ghaziabad",
        ],

        "locality": [
            # MUMBAI
            "Andheri", "Bandra", "Thane", "Borivali", "Worli", "Marine Drive", "Colaba", "Dadar",
            # DELHI
            "Dwarka", "Rohini", "Noida", "Greater Noida", "Vasant Kunj", "Karol Bagh", "Connaught Place", "Pitampura",
            # BANGALORE
            "Whitefield", "Electronic City", "Koramangala", "HSR Layout", "Indiranagar", "Malleshwaram", "Yeshwantpur", "Marathahalli",
            # HYDERABAD
            "Gachibowli", "Madhapur", "Kondapur", "Miyapur", "Banjara Hills", "Jubilee Hills", "Secunderabad", "HITECH City",
            # CHENNAI
            "Adyar", "Velachery", "Chorampet", "Selaiyur", "Thiruvanmiyur", "Anna Nagar", "Teynampet", "Egmore",
            # KOLKATA
            "Salt Lake", "Alipore", "Ballygunge", "New Alipore", "Behala", "Howrah", "Gariahat", "Park Circus",
            
            # PUNE
            "Baner", "Wakad", "Kharadi", "Hinjewadi", "Kalyani Nagar", "Viman Nagar", "Aundh", "Pune Station",
            # AHMEDABAD
            "Thaltej", "SG Highway", "Iscon Ambli", "Satellite", "Nikol", "Motera", "Navrangpura", "Akshar Marg",
            # JAIPUR
            "C-Scheme", "Bani Park", "Mansarovar", "Vaishali Nagar", "Malviya Nagar", "Raja Park", "Tonk Road", "Ashok Nagar",
            # INDORE
            "Vijay Nagar", "Rajwada", "MR 10", "Khajrana", "Bhawarkuan", "Rau", "Indrapuri", "Sudama Nagar",
            # LUCKNOW
            "Gomti Nagar", "Indira Nagar", "Hazratganj", "Alambagh", "Aliganj", "LDA Colony", "Saket", "Vrindavan Yojana",
            # CHANDIGARH
            "Sector 17", "Sector 35", "Sector 22", "Sector 8", "Panchkula", "Mohali", "Sector 11", "Sector 15",
            
            # COIMBATORE
            "RS Puram", "Saibaba Nagar", "Peelamedu", "Kuniyamuthur", "Gandhipuram", "Avinashi Road", "Tatabad", "Coimbatore South",
            # SURAT
            "Vesu", "Adajan", "Varachha", "Urvashi Complex", "Piplod", "Katargam", "Palanpur", "Limbayat",
            # BHOPAL
            "Arera Hills", "Bhairopur", "Zone 1", "Zone 2", "Habbibganj", "Sultania", "New Market", "Jahangirabad",
            # VISAKHAPATNAM
            "Vizag Beach", "Visakhapatnam downtown", "Naval Officer Colony", "Pedagantyada", "Madhurawada", "Gajuwaka", "Pendurthi", "Kasimkota",
            # NAGPUR
            "Downtown", "Sitabuldi", "North Ambazari", "Civil Lines", "Itwari", "Futala", "Lakhanpal", "Ramdaspeth",
            # KOCHI
            "Kacherikottayam", "Elamakkara", "Fort Kochi", "Ernakulathuruthu", "Kakkanad", "Thrip", "Panangad", "Vyttilla",
            
            # NOIDA
            "Sector 18", "Sector 62", "Sector 50", "Sector 120", "Knowledge Park", "Noida City Center", "Sector 31", "Sector 37",
            # GURGAON
            "Sector 31", "DLF Cyber City", "MG Road", "Sohna Road", "Gurugram Sector 82", "Sector 56", "Golf Course Road", "Sector 57",
            # THANE
            "Majiwada", "Hiranandani", "Lodha Iridium", "Kolshet", "Pokharan Road", "Viviana Mall Area", "Ghodbunder Road", "Vartak Nagar",
            # NAVI MUMBAI
            "Kharghar", "Nerul", "Panvel", "Vashi", "Kamothe", "Taloja", "Khanda Colony", "Sanpada",
            # FARIDABAD
            "Sector 15", "Sector 16", "Sector 31", "Sector 37", "Neelam Ajronda", "Moti Nagar", "Badkal Pur", "Ballabgarh",
            # GHAZIABAD
            "Indirapuram", "Raj Nagar", "Vasundhara", "Kaushambi", "Surya Nagar", "Vijay Nagar", "Sahibabad", "Loni",
        ],

        "bhk": [
            2, 3, 2, 2, 3, 4, 3, 2,  # Mumbai
            2, 2, 2, 3, 3, 2, 2, 2,  # Delhi
            2, 2, 3, 2, 2, 3, 2, 2,  # Bangalore
            2, 2, 3, 2, 3, 3, 2, 2,  # Hyderabad
            2, 2, 2, 2, 3, 2, 2, 2,  # Chennai
            2, 2, 3, 2, 2, 2, 2, 2,  # Kolkata
            
            2, 2, 3, 2, 2, 2, 3, 2,  # Pune
            2, 2, 2, 2, 2, 3, 2, 2,  # Ahmedabad
            2, 2, 2, 2, 2, 2, 3, 2,  # Jaipur
            2, 2, 2, 2, 2, 2, 2, 3,  # Indore
            2, 2, 2, 2, 2, 2, 3, 2,  # Lucknow
            2, 2, 3, 2, 2, 2, 2, 2,  # Chandigarh
            
            2, 2, 2, 2, 3, 2, 2, 2,  # Coimbatore
            2, 2, 2, 2, 2, 2, 3, 2,  # Surat
            2, 2, 2, 2, 2, 2, 2, 3,  # Bhopal
            2, 2, 2, 2, 2, 2, 3, 2,  # Visakhapatnam
            2, 2, 2, 2, 2, 3, 2, 2,  # Nagpur
            2, 2, 2, 2, 2, 2, 2, 2,  # Kochi
            
            2, 2, 2, 2, 2, 2, 3, 2,  # Noida
            2, 3, 3, 2, 2, 2, 2, 2,  # Gurgaon
            2, 2, 2, 2, 2, 2, 2, 2,  # Thane
            2, 2, 2, 2, 2, 2, 2, 2,  # Navi Mumbai
            2, 2, 2, 2, 2, 2, 2, 3,  # Faridabad
            2, 2, 2, 2, 2, 2, 2, 2,  # Ghaziabad
        ],

        "area_sqft": [
            900, 1400, 1000, 950, 1100, 1800, 1600, 1200,  # Mumbai
            950, 900, 1000, 1300, 1200, 850, 1100, 900,  # Delhi
            1000, 900, 1400, 1000, 1100, 1300, 950, 1000,  # Bangalore
            1000, 950, 1300, 900, 1200, 1100, 950, 1000,  # Hyderabad
            950, 1000, 900, 1100, 1200, 1000, 1100, 950,  # Chennai
            900, 1000, 1200, 950, 1100, 1000, 1050, 900,  # Kolkata
            
            950, 900, 1200, 850, 950, 1000, 1100, 900,  # Pune
            950, 1000, 900, 1100, 1000, 1250, 950, 900,  # Ahmedabad
            900, 1000, 950, 1100, 1050, 1000, 1200, 900,  # Jaipur
            950, 900, 1100, 950, 1000, 850, 1050, 900,  # Indore
            900, 1000, 950, 1100, 1000, 1050, 1200, 950,  # Lucknow
            950, 1000, 1100, 900, 1050, 950, 1200, 1000,  # Chandigarh
            
            900, 950, 1000, 850, 1100, 900, 1050, 950,  # Coimbatore
            950, 900, 1100, 950, 1000, 1050, 1200, 900,  # Surat
            900, 1000, 950, 1100, 1050, 900, 1000, 950,  # Bhopal
            950, 1000, 900, 1100, 1050, 950, 1200, 1000,  # Visakhapatnam
            900, 950, 1000, 900, 1100, 1050, 1200, 950,  # Nagpur
            850, 950, 1000, 900, 1050, 950, 1100, 1000,  # Kochi
            
            900, 950, 1000, 900, 1100, 1050, 1200, 950,  # Noida
            1000, 1200, 1400, 1100, 950, 1050, 1300, 1000,  # Gurgaon
            900, 1000, 950, 1100, 1000, 1050, 1150, 950,  # Thane
            900, 950, 1000, 1050, 1100, 900, 1050, 1000,  # Navi Mumbai
            850, 950, 1000, 900, 1050, 950, 1100, 1000,  # Faridabad
            900, 950, 1000, 1050, 1100, 1000, 1150, 950,  # Ghaziabad
        ],

        "property_age": [
            5, 3, 8, 10, 2, 1, 4, 6,  # Mumbai
            8, 10, 6, 4, 3, 5, 7, 9,  # Delhi
            4, 7, 3, 5, 2, 6, 8, 4,  # Bangalore
            5, 4, 3, 8, 2, 5, 7, 6,  # Hyderabad
            6, 3, 9, 5, 2, 4, 5, 8,  # Chennai
            7, 5, 2, 6, 8, 4, 5, 9,  # Kolkata
            
            5, 4, 3, 6, 2, 5, 4, 7,  # Pune
            6, 5, 7, 3, 4, 2, 5, 8,  # Ahmedabad
            4, 6, 5, 3, 7, 2, 4, 6,  # Jaipur
            5, 7, 2, 5, 3, 6, 4, 8,  # Indore
            6, 3, 4, 5, 2, 7, 3, 5,  # Lucknow
            4, 5, 2, 6, 3, 5, 4, 7,  # Chandigarh
            
            5, 4, 6, 3, 2, 5, 4, 7,  # Coimbatore
            4, 6, 5, 3, 7, 2, 4, 6,  # Surat
            6, 3, 4, 5, 2, 7, 3, 5,  # Bhopal
            5, 4, 6, 3, 2, 5, 4, 7,  # Visakhapatnam
            4, 6, 5, 3, 7, 2, 4, 6,  # Nagpur
            6, 3, 4, 5, 2, 7, 3, 5,  # Kochi
            
            5, 4, 6, 3, 2, 5, 4, 7,  # Noida
            4, 2, 1, 3, 5, 6, 2, 4,  # Gurgaon
            5, 6, 4, 3, 2, 5, 4, 7,  # Thane
            3, 4, 5, 2, 6, 3, 5, 4,  # Navi Mumbai
            6, 3, 4, 5, 2, 7, 3, 5,  # Faridabad
            5, 4, 6, 3, 2, 5, 4, 7,  # Ghaziabad
        ],

        "bathrooms": [
            2, 3, 2, 2, 3, 4, 3, 2,  # Mumbai
            2, 2, 2, 3, 3, 2, 2, 2,  # Delhi
            2, 2, 3, 2, 2, 3, 2, 2,  # Bangalore
            2, 2, 3, 2, 3, 3, 2, 2,  # Hyderabad
            2, 2, 2, 2, 3, 2, 2, 2,  # Chennai
            2, 2, 3, 2, 2, 2, 2, 2,  # Kolkata
            
            2, 2, 2, 2, 2, 2, 2, 2,  # Pune
            2, 2, 2, 2, 2, 3, 2, 2,  # Ahmedabad
            2, 2, 2, 2, 2, 2, 3, 2,  # Jaipur
            2, 2, 2, 2, 2, 2, 2, 3,  # Indore
            2, 2, 2, 2, 2, 2, 3, 2,  # Lucknow
            2, 2, 3, 2, 2, 2, 2, 2,  # Chandigarh
            
            2, 2, 2, 2, 3, 2, 2, 2,  # Coimbatore
            2, 2, 2, 2, 2, 2, 3, 2,  # Surat
            2, 2, 2, 2, 2, 2, 2, 3,  # Bhopal
            2, 2, 2, 2, 2, 2, 3, 2,  # Visakhapatnam
            2, 2, 2, 2, 2, 3, 2, 2,  # Nagpur
            2, 2, 2, 2, 2, 2, 2, 2,  # Kochi
            
            2, 2, 2, 2, 2, 2, 3, 2,  # Noida
            2, 3, 3, 2, 2, 2, 2, 2,  # Gurgaon
            2, 2, 2, 2, 2, 2, 2, 2,  # Thane
            2, 2, 2, 2, 2, 2, 2, 2,  # Navi Mumbai
            2, 2, 2, 2, 2, 2, 2, 3,  # Faridabad
            2, 2, 2, 2, 2, 2, 2, 2,  # Ghaziabad
        ],

        "price_lakh": [
            180, 420, 150, 140, 250, 550, 400, 200,  # Mumbai
            115, 90, 110, 160, 200, 80, 120, 100,  # Delhi
            130, 90, 260, 150, 180, 240, 120, 140,  # Bangalore
            125, 115, 175, 95, 140, 160, 120, 130,  # Hyderabad
            100, 90, 120, 110, 160, 130, 140, 105,  # Chennai
            80, 70, 110, 85, 95, 75, 90, 65,  # Kolkata
            
            110, 100, 145, 90, 120, 130, 140, 95,  # Pune
            85, 95, 105, 120, 100, 150, 90, 80,  # Ahmedabad
            70, 85, 80, 95, 90, 75, 110, 70,  # Jaipur
            65, 75, 85, 70, 80, 60, 90, 75,  # Indore
            60, 70, 75, 80, 65, 85, 95, 70,  # Lucknow
            100, 110, 130, 95, 105, 120, 140, 110,  # Chandigarh
            
            55, 65, 75, 50, 80, 60, 70, 65,  # Coimbatore
            70, 80, 95, 75, 85, 90, 110, 65,  # Surat
            50, 60, 70, 65, 75, 55, 80, 70,  # Bhopal
            65, 70, 80, 75, 85, 70, 100, 80,  # Visakhapatnam
            55, 65, 75, 60, 80, 70, 95, 65,  # Nagpur
            80, 90, 110, 85, 100, 95, 120, 100,  # Kochi
            
            60, 70, 80, 65, 90, 85, 110, 75,  # Noida
            120, 180, 220, 150, 110, 130, 200, 140,  # Gurgaon
            65, 75, 85, 95, 80, 90, 110, 70,  # Thane
            55, 65, 75, 85, 95, 70, 100, 80,  # Navi Mumbai
            50, 60, 70, 65, 80, 75, 95, 70,  # Faridabad
            45, 55, 65, 70, 80, 75, 100, 60,  # Ghaziabad
        ]
    }

    return pd.DataFrame(data)


def train_model():

    print("Training new RealAI property model...")

    df = create_sample_data()

    X = df[
        [
            "city",
            "locality",
            "bhk",
            "area_sqft",
            "property_age",
            "bathrooms"
        ]
    ]

    y = df["price_lakh"]

    categorical_features = [
        "city",
        "locality"
    ]

    numeric_features = [
        "bhk",
        "area_sqft",
        "property_age",
        "bathrooms"
    ]

    preprocessor = ColumnTransformer(
        transformers=[
            (
                "categorical",
                OneHotEncoder(
                    handle_unknown="ignore"
                ),
                categorical_features
            )
        ],
        remainder="passthrough"
    )

    model = Pipeline(
        steps=[
            ("preprocessor", preprocessor),

            (
                "regressor",
                RandomForestRegressor(
                    n_estimators=200,
                    random_state=42,
                    n_jobs=-1
                )
            )
        ]
    )

    model.fit(X, y)

    joblib.dump(model, MODEL_PATH)

    print("Model saved at:")
    print(MODEL_PATH)

    return model


def get_model():

    if not os.path.exists(MODEL_PATH):

        print("No model found.")
        return train_model()

    print("Loading existing model:")
    print(MODEL_PATH)

    return joblib.load(MODEL_PATH)


model = get_model()


def predict_price(
    city,
    locality,
    bhk,
    area_sqft,
    property_age,
    bathrooms
):

    input_data = pd.DataFrame([
        {
            "city": str(city).strip(),
            "locality": str(locality).strip(),
            "bhk": float(bhk),
            "area_sqft": float(area_sqft),
            "property_age": float(property_age),
            "bathrooms": float(bathrooms)
        }
    ])

    print("\n========== PREDICTION ==========")
    print(input_data)

    prediction = model.predict(input_data)[0]

    prediction = float(prediction)

    print("Predicted price lakh:", prediction)
    print("================================\n")

    if not pd.notna(prediction):
        raise ValueError(
            "ML model returned an invalid prediction."
        )

    if prediction <= 0:
        raise ValueError(
            f"ML model returned invalid price: {prediction}"
        )

    return round(prediction, 2)