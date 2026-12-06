import os
import numpy as np
import pandas as pd
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, classification_report

def generate_pcos_dataset(n_samples=1200, random_state=42):
    np.random.seed(random_state)
    
    # 0 = No PCOS, 1 = PCOS
    has_pcos = np.random.binomial(1, 0.35, n_samples)
    
    # Age: 18 - 45
    age = np.random.randint(18, 46, n_samples)
    
    # Height in cm: 150 - 175
    height = np.random.normal(160, 6, n_samples).round(1)
    height = np.clip(height, 145, 185)
    
    # Weight & BMI
    # PCOS patients generally have higher average BMI and weight gain tendency
    bmi_base = np.where(has_pcos == 1, np.random.normal(27.5, 4.5, n_samples), np.random.normal(22.0, 3.5, n_samples))
    bmi = np.clip(bmi_base, 17.5, 42.0).round(1)
    weight = (bmi * (height / 100) ** 2).round(1)
    
    # Cycle length in days (Normal: 21-35. Irregular/PCOS: > 35 or variable)
    cycle_length = np.where(
        has_pcos == 1,
        np.random.choice([28, 38, 45, 55, 60, 90], size=n_samples, p=[0.15, 0.25, 0.25, 0.2, 0.1, 0.05]),
        np.random.normal(28, 2.5, n_samples).round()
    )
    cycle_length = np.clip(cycle_length, 20, 90)
    
    # Irregular cycles (0: Regular, 1: Irregular)
    cycle_irregularity = np.where(
        has_pcos == 1,
        np.random.binomial(1, 0.85, n_samples),
        np.random.binomial(1, 0.12, n_samples)
    )
    
    # Symptoms (0: No, 1: Yes)
    hair_growth = np.where(has_pcos == 1, np.random.binomial(1, 0.78, n_samples), np.random.binomial(1, 0.15, n_samples)) # Hirsutism
    skin_darkening = np.where(has_pcos == 1, np.random.binomial(1, 0.65, n_samples), np.random.binomial(1, 0.10, n_samples)) # Acanthosis Nigricans
    hair_loss = np.where(has_pcos == 1, np.random.binomial(1, 0.60, n_samples), np.random.binomial(1, 0.18, n_samples))
    acne_severity = np.where(has_pcos == 1, np.random.choice([0, 1, 2, 3], size=n_samples, p=[0.1, 0.2, 0.4, 0.3]),
                                             np.random.choice([0, 1, 2, 3], size=n_samples, p=[0.6, 0.25, 0.1, 0.05]))
    weight_gain = np.where(has_pcos == 1, np.random.binomial(1, 0.75, n_samples), np.random.binomial(1, 0.20, n_samples))
    
    # Lifestyle factors
    fast_food = np.where(has_pcos == 1, np.random.binomial(1, 0.65, n_samples), np.random.binomial(1, 0.35, n_samples))
    exercise_regular = np.where(has_pcos == 1, np.random.binomial(1, 0.25, n_samples), np.random.binomial(1, 0.60, n_samples))
    family_history = np.where(has_pcos == 1, np.random.binomial(1, 0.45, n_samples), np.random.binomial(1, 0.12, n_samples))

    df = pd.DataFrame({
        'age': age,
        'weight': weight,
        'height': height,
        'bmi': bmi,
        'cycle_length': cycle_length,
        'cycle_irregularity': cycle_irregularity,
        'hair_growth': hair_growth,
        'skin_darkening': skin_darkening,
        'hair_loss': hair_loss,
        'acne_severity': acne_severity,
        'weight_gain': weight_gain,
        'fast_food': fast_food,
        'exercise_regular': exercise_regular,
        'family_history': family_history,
        'pcos_target': has_pcos
    })
    return df

def train_and_save():
    print("Generating synthetic clinical PCOS dataset...")
    df = generate_pcos_dataset()
    
    X = df.drop(columns=['pcos_target'])
    y = df['pcos_target']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    clf = RandomForestClassifier(n_estimators=150, max_depth=8, random_state=42)
    clf.fit(X_train_scaled, y_train)
    
    y_pred = clf.predict(X_test_scaled)
    acc = accuracy_score(y_test, y_pred)
    print(f"Model Training Completed. Accuracy: {acc * 100:.2f}%")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    
    model_dir = os.path.dirname(os.path.abspath(__file__))
    joblib.dump(clf, os.path.join(model_dir, 'pcos_model.pkl'))
    joblib.dump(scaler, os.path.join(model_dir, 'scaler.pkl'))
    joblib.dump(list(X.columns), os.path.join(model_dir, 'feature_names.pkl'))
    print("Artifacts saved successfully: pcos_model.pkl, scaler.pkl, feature_names.pkl")

if __name__ == '__main__':
    train_and_save()
