import os
import io
import base64
import numpy as np
import pandas as pd
import joblib
from PIL import Image
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict

app = FastAPI(
    title="CycleSense Hybrid ML & CNN Risk Screening API",
    description="Microservice providing hybrid tabular Random Forest & Keras CNN model predictions for PCOD/PCOS risk",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(MODEL_DIR, "pcos_model.pkl")
SCALER_PATH = os.path.join(MODEL_DIR, "scaler.pkl")
FEATURES_PATH = os.path.join(MODEL_DIR, "feature_names.pkl")
CNN_MODEL_PATH = os.path.join(MODEL_DIR, "pcos_cnn_model.keras")

# Global variables for model artifacts
model = None
scaler = None
feature_names = None
cnn_model = None

def load_artifacts():
    global model, scaler, feature_names, cnn_model
    # Load Tabular Random Forest
    if not os.path.exists(MODEL_PATH):
        print("Tabular model artifacts not found. Automatically running train_model.py...")
        from train_model import train_and_save
        train_and_save()
        
    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
    feature_names = joblib.load(FEATURES_PATH)
    print("Loaded tabular model and scaler successfully.")

    # Load Keras CNN model if present
    if os.path.exists(CNN_MODEL_PATH):
        try:
            import keras
            cnn_model = keras.models.load_model(CNN_MODEL_PATH)
            print(f"Loaded User Keras 3 CNN Model successfully from {CNN_MODEL_PATH}")
        except Exception as e:
            try:
                import tensorflow as tf
                cnn_model = tf.keras.models.load_model(CNN_MODEL_PATH)
                print(f"Loaded User Keras CNN Model via TensorFlow successfully from {CNN_MODEL_PATH}")
            except Exception as ex:
                print(f"Could not load Keras CNN model: {ex}")

@app.on_event("startup")
def startup_event():
    load_artifacts()

class HealthIntakeData(BaseModel):
    age: int = Field(24, ge=10, le=70, description="Age in years")
    weight: float = Field(62.5, ge=30, le=200, description="Weight in kg")
    height: float = Field(162.0, ge=120, le=220, description="Height in cm")
    cycle_length: int = Field(28, ge=15, le=120, description="Average cycle length in days")
    cycle_irregularity: int = Field(0, ge=0, le=1, description="1 if cycles are irregular, 0 otherwise")
    hair_growth: int = Field(0, ge=0, le=1, description="Excessive facial/body hair growth (hirsutism)")
    skin_darkening: int = Field(0, ge=0, le=1, description="Dark velvety patches on neck/skin (Acanthosis Nigricans)")
    hair_loss: int = Field(0, ge=0, le=1, description="Scalp hair thinning/hair loss")
    acne_severity: int = Field(0, ge=0, le=3, description="0=None, 1=Mild, 2=Moderate, 3=Severe")
    weight_gain: int = Field(0, ge=0, le=1, description="Unexplained recent weight gain")
    fast_food: int = Field(0, ge=0, le=1, description="Frequent fast food intake")
    exercise_regular: int = Field(1, ge=0, le=1, description="Regular exercise routine")
    family_history: int = Field(0, ge=0, le=1, description="Family history of PCOS/Diabetes")
    ultrasound_image_b64: Optional[str] = Field(None, description="Base64 encoded ultrasound image string")

class RiskPredictionResponse(BaseModel):
    risk_level: str  # "Low", "Moderate", "High"
    probability: float
    confidence_percentage: float
    tabular_probability: Optional[float] = None
    cnn_probability: Optional[float] = None
    bmi: float
    key_contributing_factors: List[Dict[str, str]]
    personalized_recommendations: List[str]
    model_version: str = "v2.0-Hybrid-CNN-RF"

def process_ultrasound_image(b64_str: str) -> Optional[float]:
    if not cnn_model:
        return None
    try:
        # Remove header if present
        if "," in b64_str:
            b64_str = b64_str.split(",")[1]

        image_bytes = base64.b64decode(b64_str)
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        img = img.resize((224, 224))
        
        arr = np.array(img, dtype=np.float32) / 255.0
        arr = np.expand_dims(arr, axis=0) # [1, 224, 224, 3]

        pred = cnn_model.predict(arr, verbose=0)
        cnn_prob = float(pred[0][0])
        return round(cnn_prob, 4)
    except Exception as e:
        print(f"Error processing ultrasound CNN image: {e}")
        return None

def generate_recommendations(risk_level: str, factors: List[Dict[str, str]], bmi: float) -> List[str]:
    recs = []
    if bmi >= 25.0:
        recs.append("Incorporate low-GI (Glycemic Index) foods to assist insulin regulation and weight management.")
    if any(f['key'] == 'cycle_irregularity' for f in factors):
        recs.append("Track ovulation window & schedule an ultrasound consultation with a gynecologist for follicular monitoring.")
    if any(f['key'] in ['hair_growth', 'acne_severity', 'skin_darkening'] for f in factors):
        recs.append("Consider consulting an endocrinologist to check free testosterone & LH/FSH hormone ratios.")
    if any(f['key'] == 'fast_food' for f in factors):
        recs.append("Reduce ultra-processed foods & simple sugars to lower systemic inflammatory markers.")
    
    recs.append("Maintain 30 minutes of moderate aerobic or resistance training 4 days a week.")
    recs.append("Target 2.5–3.0L daily hydration to support metabolic detoxification.")
    return recs[:4]

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "CycleSense Hybrid ML & CNN Microservice",
        "tabular_model_loaded": model is not None,
        "keras_cnn_model_loaded": cnn_model is not None,
        "cnn_model_path": CNN_MODEL_PATH
    }

@app.post("/predict-risk", response_model=RiskPredictionResponse)
def predict_risk(intake: HealthIntakeData):
    if model is None or scaler is None:
        load_artifacts()

    # Calculate BMI
    bmi = round(intake.weight / ((intake.height / 100) ** 2), 1)

    # 1. Tabular Model Prediction
    input_dict = {
        'age': intake.age,
        'weight': intake.weight,
        'height': intake.height,
        'bmi': bmi,
        'cycle_length': intake.cycle_length,
        'cycle_irregularity': intake.cycle_irregularity,
        'hair_growth': intake.hair_growth,
        'skin_darkening': intake.skin_darkening,
        'hair_loss': intake.hair_loss,
        'acne_severity': intake.acne_severity,
        'weight_gain': intake.weight_gain,
        'fast_food': intake.fast_food,
        'exercise_regular': intake.exercise_regular,
        'family_history': intake.family_history,
    }

    input_df = pd.DataFrame([input_dict])[feature_names]
    input_scaled = scaler.transform(input_df)
    tabular_prob = float(model.predict_proba(input_scaled)[0][1])

    # 2. CNN Ultrasound Model Prediction (if image provided)
    cnn_prob = None
    if intake.ultrasound_image_b64:
        cnn_prob = process_ultrasound_image(intake.ultrasound_image_b64)

    # 3. Hybrid Ensemble Probability
    if cnn_prob is not None:
        final_prob = (0.5 * tabular_prob) + (0.5 * cnn_prob)
    else:
        final_prob = tabular_prob

    # Classify Risk Level
    if final_prob < 0.35:
        risk_level = "Low"
    elif final_prob < 0.65:
        risk_level = "Moderate"
    else:
        risk_level = "High"

    confidence_percentage = round(final_prob * 100, 1)

    # Contributing factors analysis
    factors = []
    if intake.cycle_irregularity == 1 or intake.cycle_length > 35:
        factors.append({"key": "cycle_irregularity", "title": "Menstrual Irregularity", "impact": "High", "description": "Extended or unpredictable menstrual cycle duration."})
    if intake.hair_growth == 1:
        factors.append({"key": "hair_growth", "title": "Hirsutism Symptoms", "impact": "High", "description": "Excess facial/body hair growth associated with elevated androgen levels."})
    if intake.skin_darkening == 1:
        factors.append({"key": "skin_darkening", "title": "Skin Darkening", "impact": "Moderate", "description": "Acanthosis nigricans indicating potential insulin resistance."})
    if bmi >= 25.0 or intake.weight_gain == 1:
        factors.append({"key": "bmi_weight", "title": "Elevated BMI / Weight Gain", "impact": "Moderate", "description": f"Current BMI is {bmi} (overweight threshold: 25.0)."})
    if intake.acne_severity >= 2:
        factors.append({"key": "acne_severity", "title": "Persistent Hormonal Acne", "impact": "Moderate", "description": "Moderate to severe acne breakouts on jawline and cheeks."})
    if cnn_prob is not None and cnn_prob >= 0.5:
        factors.append({"key": "ultrasound_cnn", "title": "CNN Ultrasound Follicular Indicators", "impact": "High", "description": f"Keras CNN model detected multi-follicular ovarian pattern (Score: {round(cnn_prob * 100, 1)}%)."})

    recommendations = generate_recommendations(risk_level, factors, bmi)

    return RiskPredictionResponse(
        risk_level=risk_level,
        probability=round(final_prob, 4),
        confidence_percentage=confidence_percentage,
        tabular_probability=round(tabular_prob, 4),
        cnn_probability=cnn_prob,
        bmi=bmi,
        key_contributing_factors=factors,
        personalized_recommendations=recommendations,
        model_version="v2.0-Hybrid-CNN-RF"
    )
