import pandas as pd
import numpy as np
import joblib
from flask import Flask, request, jsonify
from sklearn.preprocessing import StandardScaler, LabelEncoder
from flask_cors import CORS, cross_origin  # NEW
import json
import warnings

warnings.filterwarnings('ignore')  # Suppress sklearn warnings about feature names

app = Flask(_name_)

# Enable CORS for specific origins on the predict_risk route
# List both 127.0.0.1 and localhost with correct scheme and port
CORS(
    app,
    resources={r"/predict_risk": {"origins": ["http://127.0.0.1:3001", "http://localhost:3001"]}},
    supports_credentials=False,
    methods=["POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

# --- Load the trained model and tools ---
try:
    model = joblib.load("xgb_model_numeric_features.pkl")
    scaler = joblib.load("scaler_numeric_features.pkl")
    le_dict = joblib.load("label_encoders_numeric_features.pkl")
    risk_bucket_encoder = le_dict['risk_bucket']
    print("Model and tools loaded successfully!")
except FileNotFoundError as e:
    print(f"Error loading model or tools: {e}. Make sure they are in the same directory as app.py")
    exit(1)
except Exception as e:
    print(f"An unexpected error occurred while loading model or tools: {e}")
    exit(1)

# This list MUST match the columns the model was trained on
feature_columns = [
    'ebitda_margin_pct', 'ebit_margin_pct', 'debt_to_equity',
    'interest_coverage', 'dscr', 'current_ratio', 'quick_ratio',
    'revenue_usd_m', 'revenue_cagr_3y_pct', 'years_in_operation',
    'governance_score_0_100', 'esg_controversies_3y', 'country_risk_0_100',
    'fx_revenue_pct', 'collateral_coverage_pct', 'payment_incidents_12m',
    'legal_disputes_open'
]

def evaluate_individual_factors(client_data):
    """
    Applies predefined rules to evaluate each of the 17 factors.
    "Low" = Low Risk (Good)
    "Medium" = Average Risk
    "High" = High Risk (Bad)
    """
    evaluations = []
    def add_eval(factor, evaluation):
        evaluations.append({"factor": factor, "evaluation": evaluation})

    if 20 <= client_data.get("ebitda_margin_pct", 0):
        add_eval("ebitda_margin_pct", "Low")
    elif 10 <= client_data.get("ebitda_margin_pct", 0) < 20:
        add_eval("ebitda_margin_pct", "Medium")
    else:
        add_eval("ebitda_margin_pct", "High")

    if 12 <= client_data.get("ebit_margin_pct", 0):
        add_eval("ebit_margin_pct", "Low")
    elif 6 <= client_data.get("ebit_margin_pct", 0) < 12:
        add_eval("ebit_margin_pct", "Medium")
    else:
        add_eval("ebit_margin_pct", "High")

    if 0 <= client_data.get("debt_to_equity", 0) <= 0.9999:
        add_eval("debt_to_equity", "Low")
    elif 1 <= client_data.get("debt_to_equity", 0) <= 2.5:
        add_eval("debt_to_equity", "Medium")
    else:
        add_eval("debt_to_equity", "High")

    if 6.0001 <= client_data.get("interest_coverage", 0):
        add_eval("interest_coverage", "Low")
    elif 2 <= client_data.get("interest_coverage", 0) <= 6:
        add_eval("interest_coverage", "Medium")
    else:
        add_eval("interest_coverage", "High")

    if 1.5001 <= client_data.get("dscr", 0):
        add_eval("dscr", "Low")
    elif 1 <= client_data.get("dscr", 0) <= 1.5:
        add_eval("dscr", "Medium")
    else:
        add_eval("dscr", "High")

    if 1.5 <= client_data.get("current_ratio", 0):
        add_eval("current_ratio", "Low")
    elif 1 <= client_data.get("current_ratio", 0) < 1.5:
        add_eval("current_ratio", "Medium")
    else:
        add_eval("current_ratio", "High")

    if 1 <= client_data.get("quick_ratio", 0):
        add_eval("quick_ratio", "Low")
    elif 0.8 <= client_data.get("quick_ratio", 0) < 1:
        add_eval("quick_ratio", "Medium")
    else:
        add_eval("quick_ratio", "High")

    if 2000 <= client_data.get("revenue_usd_m", 0):
        add_eval("revenue_usd_m", "Low")
    elif 500 <= client_data.get("revenue_usd_m", 0) < 2000:
        add_eval("revenue_usd_m", "Medium")
    else:
        add_eval("revenue_usd_m", "High")

    if 5 <= client_data.get("revenue_cagr_3y_pct", 0):
        add_eval("revenue_cagr_3y_pct", "Low")
    elif 0 <= client_data.get("revenue_cagr_3y_pct", 0) < 5:
        add_eval("revenue_cagr_3y_pct", "Medium")
    else:
        add_eval("revenue_cagr_3y_pct", "High")

    if 10 <= client_data.get("years_in_operation", 0):
        add_eval("years_in_operation", "Low")
    elif 3 <= client_data.get("years_in_operation", 0) < 10:
        add_eval("years_in_operation", "Medium")
    else:
        add_eval("years_in_operation", "High")

    if 75 <= client_data.get("governance_score_0_100", 0):
        add_eval("governance_score_0_100", "Low")
    elif 60 <= client_data.get("governance_score_0_100", 0) < 75:
        add_eval("governance_score_0_100", "Medium")
    else:
        add_eval("governance_score_0_100", "High")

    if 0 <= client_data.get("esg_controversies_3y", 0) <= 1:
        add_eval("esg_controversies_3y", "Low")
    elif 2 <= client_data.get("esg_controversies_3y", 0) <= 3:
        add_eval("esg_controversies_3y", "Medium")
    else:
        add_eval("esg_controversies_3y", "High")

    if 0 <= client_data.get("country_risk_0_100", 0) <= 20:
        add_eval("country_risk_0_100", "Low")
    elif 21 <= client_data.get("country_risk_0_100", 0) <= 40:
        add_eval("country_risk_0_100", "Medium")
    else:
        add_eval("country_risk_0_100", "High")

    if 0 <= client_data.get("fx_revenue_pct", 0) <= 20:
        add_eval("fx_revenue_pct", "Low")
    elif 20.0001 <= client_data.get("fx_revenue_pct", 0) <= 50:
        add_eval("fx_revenue_pct", "Medium")
    else:
        add_eval("fx_revenue_pct", "High")

    if 100 <= client_data.get("collateral_coverage_pct", 0):
        add_eval("collateral_coverage_pct", "Low")
    elif 50 <= client_data.get("collateral_coverage_pct", 0) < 100:
        add_eval("collateral_coverage_pct", "Medium")
    else:
        add_eval("collateral_coverage_pct", "High")

    if client_data.get("payment_incidents_12m", 0) == 0:
        add_eval("payment_incidents_12m", "Low")
    elif 1 <= client_data.get("payment_incidents_12m", 0) <= 2:
        add_eval("payment_incidents_12m", "Medium")
    else:
        add_eval("payment_incidents_12m", "High")

    if 0 <= client_data.get("legal_disputes_open", 0) <= 1:
        add_eval("legal_disputes_open", "Low")
    elif 2 <= client_data.get("legal_disputes_open", 0) <= 3:
        add_eval("legal_disputes_open", "Medium")
    else:
        add_eval("legal_disputes_open", "High")

    return evaluations

def generate_summary(evaluated_factors, final_evaluation):
    """Generates a narrative summary."""
    strengths = [f["factor"] for f in evaluated_factors if f["evaluation"] == "Low"]
    weaknesses = [f["factor"] for f in evaluated_factors if f["evaluation"] == "High"]
    summary = f"The model's final evaluation is '{final_evaluation}'. "
    if strengths:
        summary += f"Key strengths include: {', '.join(strengths[:3])}. "
    if weaknesses:
        summary += f"Areas to monitor include: {', '.join(weaknesses[:2])}. "
    return summary.strip()

@app.route('/predict_risk', methods=['POST', 'OPTIONS'])
@cross_origin(
    origins=["http://127.0.0.1:3001", "http://localhost:3001"],
    methods=["POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
    max_age=86400
)
def predict_risk():
    # Handle preflight
    if request.method == 'OPTIONS':
        return ('', 204)

    # POST flow
    if not request.is_json:
        return jsonify({"error": "Request must be JSON"}), 400

    client_data = request.get_json()

    # Validate/complete input keys
    for col in feature_columns:
        if col not in client_data:
            client_data[col] = 0

    try:
        client_df = pd.DataFrame([client_data], columns=feature_columns)
        X_new_scaled = scaler.transform(client_df)
        prediction_numeric = model.predict(X_new_scaled)
        final_evaluation = risk_bucket_encoder.inverse_transform(prediction_numeric)[0]

        evaluated_factors = evaluate_individual_factors(client_data)
        summary = generate_summary(evaluated_factors, final_evaluation)

        full_report = {
            "factors": evaluated_factors,
            "summary": summary,
            "final_evaluation": final_evaluation
        }
        return jsonify(full_report), 200

    except Exception as e:
        app.logger.error(f"Prediction failed: {e}", exc_info=True)
        return jsonify({"error": f"An error occurred during prediction: {str(e)}"}), 500

@app.route('/')
def home():
    return "Credit Risk Prediction Microservice is running!"

if _name_ == '_main_':
    # For development, run with debug=True.
    # For production, use a production-ready WSGI server like Gunicorn.
    app.run(debug=True, host='0.0.0.0', port=5000)
