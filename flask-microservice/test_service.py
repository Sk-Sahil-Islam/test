import requests
import json

# URL of your Flask microservice's prediction endpoint
url = "http://127.0.0.1:5000/predict_risk"

# Sample client data to send for prediction
# This should match the 'feature_columns' your model was trained on
new_client_data = {
    'ebitda_margin_pct': 25.5,
    'ebit_margin_pct': 18.2,
    'debt_to_equity': 3.1,              # <-- Expected to be a 'High' risk factor
    'interest_coverage': 12.5,
    'dscr': 3.5,
    'current_ratio': 2.8,
    'quick_ratio': 2.2,
    'revenue_usd_m': 5500.0,
    'revenue_cagr_3y_pct': 9.5,
    'years_in_operation': 40,
    'governance_score_0_100': 92,
    'esg_controversies_3y': 0,
    'country_risk_0_100': 15,
    'fx_revenue_pct': 10,
    'collateral_coverage_pct': 200,
    'payment_incidents_12m': 3,         # <-- Expected to be a 'High' risk factor
    'legal_disputes_open': 2            # <-- Expected to be a 'High' risk factor
}

# Set the request headers to indicate that you're sending JSON
headers = {'Content-Type': 'application/json'}

print(f"Sending POST request to {url} with the following data:")
print(json.dumps(new_client_data, indent=4))
print("-" * 50)

try:
    # Send the POST request
    response = requests.post(url, data=json.dumps(new_client_data), headers=headers)

    # Check the response status code
    if response.status_code == 200:
        print("Request successful! Received report:")
        # Parse and pretty-print the JSON response
        print(json.dumps(response.json(), indent=4))
    else:
        print(f"Error: Received status code {response.status_code}")
        print("Response content:")
        try:
            print(json.dumps(response.json(), indent=4))
        except json.JSONDecodeError:
            print(response.text) # If response is not JSON
except requests.exceptions.ConnectionError:
    print(f"Error: Could not connect to the service at {url}.")
    print("Please ensure your Flask app (app.py) is running in another terminal.")
except Exception as e:
    print(f"An unexpected error occurred: {e}")
    