from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
import time
import logging

# Set up logging for clearer console output
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Allow all origins for local development

# --- START: BINANCE API KEY ---
# অনুগ্রহ করে এখানে আপনার Binance API Key যোগ করুন (শুধুমাত্র Read Access প্রয়োজন)
# একটি API Key তৈরি করতে: https://www.binance.com/en/my/settings/api-management
BINANCE_API_KEY = "zykM4h2OrfKjGoEztD898Krq67RRCIvIWeW1RSPAIqX9usXvSgZhGip5EF92cRIB" # <--- নিশ্চিত করুন আপনার আসল Key এখানে আছে
# --- END: BINANCE API KEY ---


# Simple cache to avoid hitting Binance API too often
cache = {}
CACHE_DURATION = 60  # seconds

@app.route('/get-options-data', methods=['GET'])
def get_options_data():
    symbol = request.args.get('symbol')
    if not symbol:
        return jsonify({"message": "Symbol parameter is required"}), 400

    cache_key = f"options-{symbol}" # Changed cache key
    current_time = time.time()

    if cache_key in cache and (current_time - cache[cache_key]['timestamp'] < CACHE_DURATION):
        logger.info(f"Returning cached data for {symbol} options")
        return jsonify(cache[cache_key]['data'])

    try:
        symbol_upper = symbol.upper()
        logger.info(f"Requesting options data for {symbol_upper}")

        ticker_url = "https://eapi.binance.com/eapi/v1/ticker"
        params = {'instFamily': symbol_upper}
        
        # Options ডেটার জন্য API Key প্রয়োজন হতে পারে যদি রেট লিমিট বেশি হয়, তাই যোগ করছি
        headers = {
            'X-MBX-APIKEY': BINANCE_API_KEY
        }

        ticker_response = requests.get(ticker_url, headers=headers, params=params, timeout=10) # headers যোগ করা হয়েছে

        if not ticker_response.ok:
            # Handle specific error codes if needed
            if ticker_response.status_code == 403: # Forbidden - likely IP issue
                 logger.error(f"Options API 403 Forbidden Error. Check IP restrictions on Binance API Key.")
                 return jsonify({"message": "Binance API Forbidden - Check IP restrictions"}), 403
            logger.error(f"Options Ticker API error: {ticker_response.status_code} - {ticker_response.text[:200]}")
            # Options ডেটা না পেলে খালি লিস্ট রিটার্ন করুন, সার্ভার ক্র্যাশ করবেন না
            return jsonify([]), 200

        options_data = ticker_response.json()

        if not isinstance(options_data, list):
            logger.error(f"Unexpected options response format: {type(options_data)}")
            return jsonify([]), 200

        filtered_data = [
            item for item in options_data
            if item.get('symbol', '').startswith(symbol_upper)
        ]

        if filtered_data:
            logger.info(f"Successfully retrieved and filtered {len(filtered_data)} options records for {symbol_upper}")

            cache[cache_key] = {
                'data': filtered_data,
                'timestamp': current_time
            }
            return jsonify(filtered_data)
        else:
            logger.warning(f"No options ticker data found for {symbol_upper} after filtering.")
            return jsonify([]), 200

    except requests.exceptions.Timeout:
        logger.error("Options API request timed out.")
        return jsonify({"message": "Request to Binance Options API timed out"}), 504 # Gateway Timeout
    except Exception as e:
        logger.exception(f"An unexpected error occurred in get_options_data: {str(e)}")
        # কোনো অপ্রত্যাশিত ত্রুটি ঘটলে খালি লিস্ট রিটার্ন করুন
        return jsonify([]), 200 # ব্রাউজারে 500 এরর না পাঠিয়ে 200 পাঠাচ্ছি

# --- START: NEW BINANCE FUTURES ROUTES ---

def fetch_binance_futures_data(endpoint, symbol):
    """Helper function to fetch data from Binance Futures API with caching."""
    symbol_upper = symbol.upper()
    cache_key = f"{endpoint}-{symbol_upper}"
    current_time = time.time()

    # 1. Check cache
    if cache_key in cache and (current_time - cache[cache_key]['timestamp'] < CACHE_DURATION):
        logger.info(f"Returning cached data for {cache_key}")
        return jsonify(cache[cache_key]['data'])

    # 2. Prepare API Call
    base_url = "https://fapi.binance.com"

    # --- START: MODIFICATION ---
    # API Key হেডারটি আবার চালু করা হয়েছে
    headers = {
        'X-MBX-APIKEY': BINANCE_API_KEY
    }
    # --- END: MODIFICATION ---

    params = {'symbol': symbol_upper}

    # Add specific params for L/S Ratio
    if endpoint == "/fapi/v1/topLongShortAccountRatio":
        params['period'] = '5m' # 5m is the most common period

    try:
        # 3. Make API Call
        url = f"{base_url}{endpoint}"
        logger.info(f"Requesting Binance Futures data: {url} with params {params}")
        response = requests.get(url, headers=headers, params=params, timeout=10)

        if not response.ok:
            # --- START: MODIFICATION (BUG FIX & 404 HANDLING) ---

            # বিশেষ দ্রষ্টব্য: L/S Ratio এন্ডপয়েন্টটি (topLongShortAccountRatio) কিছু অঞ্চলে 404 এরর দেয়।
            # যদি 404 এরর আসে, আমরা সার্ভার ক্র্যাশ না করে একটি খালি লিস্ট/অবজেক্ট পাঠাব।
            if response.status_code == 404 and endpoint == "/fapi/v1/topLongShortAccountRatio":
                logger.warning(f"L/S Ratio endpoint returned 404 (Not Found). This is likely a regional block. Returning empty data.")
                # L/S Ratio একটি লিস্ট আশা করে, তাই আমরা একটি খালি লিস্ট পাঠাচ্ছি।
                data = [] 
                # ক্যাশে সেভ করুন যাতে বারবার 404 না আসে
                cache[cache_key] = { 'data': data, 'timestamp': current_time }
                return jsonify(data)

            # Handle specific error codes if needed
            if response.status_code == 403: # Forbidden - likely IP issue
                 logger.error(f"Futures API 403 Forbidden Error ({url}). Check IP restrictions on Binance API Key.")
                 return jsonify({"message": "Binance API Forbidden - Check IP restrictions"}), 403
            elif response.status_code == 401: # Unauthorized - likely invalid API Key or permissions
                 logger.error(f"Futures API 401 Unauthorized Error ({url}). Check API Key and permissions (Enable Futures?).")
                 return jsonify({"message": "Binance API Unauthorized - Check Key/Permissions"}), 401
            
            # Log other errors
            logger.error(f"Binance API error ({url}): {response.status_code} - {response.text[:200]}")
            
            # --- BUG FIX: response.status_text কে response.reason দিয়ে পরিবর্তন করা হলো ---
            return jsonify({"message": f"Binance API error: {response.reason}"}), response.status_code
            # --- END: MODIFICATION ---

        data = response.json()

        # 4. Update cache
        cache[cache_key] = {
            'data': data,
            'timestamp': current_time
        }

        return jsonify(data)

    except requests.exceptions.Timeout:
        logger.error(f"Futures API request timed out for {endpoint}.")
        return jsonify({"message": f"Request to Binance Futures API ({endpoint}) timed out"}), 504 # Gateway Timeout
    except Exception as e:
        logger.exception(f"An unexpected error occurred while fetching {endpoint}: {str(e)}")
        return jsonify({"message": "Internal server error"}), 500

@app.route('/api/binance/funding', methods=['GET'])
def get_funding_rate():
    symbol = request.args.get('symbol')
    if not symbol:
        return jsonify({"message": "Symbol parameter is required"}), 400
    # /fapi/v1/premiumIndex - This gives the next funding rate (public, but key helps with rate limits)
    return fetch_binance_futures_data("/fapi/v1/premiumIndex", symbol)

@app.route('/api/binance/oi', methods=['GET'])
def get_open_interest():
    symbol = request.args.get('symbol')
    if not symbol:
        return jsonify({"message": "Symbol parameter is required"}), 400
    # /fapi/v1/openInterest (public, but key helps with rate limits)
    return fetch_binance_futures_data("/fapi/v1/openInterest", symbol)

@app.route('/api/binance/lsratio', methods=['GET'])
def get_ls_ratio():
    symbol = request.args.get('symbol')
    if not symbol:
        return jsonify({"message": "Symbol parameter is required"}), 400
    # /fapi/v1/topLongShortAccountRatio (Requires API Key and "Enable Futures")
    return fetch_binance_futures_data("/fapi/v1/topLongShortAccountRatio", symbol)

# --- END: NEW BINANCE FUTURES ROUTES ---


@app.route('/')
def index():
    return """
    <html>
        <head>
            <title>Project Phoenix Data Server</title>
            <style>
                body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; margin: 40px; line-height: 1.6; background-color: #f4f7f6; color: #333; }
                .container { max-width: 800px; margin: 0 auto; }
                h1 { color: #0056b3; }
                .success { color: #28a745; font-weight: bold;}
                .box { border: 1px solid #ddd; padding: 25px; border-radius: 8px; background: #fff; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
                a { color: #007bff; text-decoration: none; }
                a:hover { text-decoration: underline; }
                code { background-color: #e9ecef; padding: 2px 6px; border-radius: 4px;}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="box">
                    <h1>Project Phoenix Data Server</h1>
                    <p class="success">Server is running successfully!</p>
                    <p>This local server provides real-time options and futures data for your Project Phoenix dashboard.</p>
                    <p>To test the API manually, you can try these links:</p>
                    <ul>
                        <li><a href="/get-options-data?symbol=BTC" target="_blank">/get-options-data?symbol=BTC</a></li>
                        <li><a href="/api/binance/funding?symbol=BTCUSDT" target="_blank">/api/binance/funding?symbol=BTCUSDT</a></li>
                        <li><a href="/api/binance/oi?symbol=BTCUSDT" target="_blank">/api/binance/oi?symbol=BTCUSDT</a></li>
                        <li><a href="/api/binance/lsratio?symbol=BTCUSDT" target="_blank">/api/binance/lsratio?symbol=BTCUSDT</a></li>
                    </ul>
                    <p><strong>Important: Keep this terminal window open</strong> while you are using the dashboard.</p>
                </div>
            </div>
        </body>
    </html>
    """

if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("      Project Phoenix Data Server (v2) is LIVE")
    print("      (Now includes Options and Futures data)")
    print("=" * 60)
    print("  > Server running at: http://localhost:5000")
    print("  > Open this URL in your browser to check server status.")
    print("  > Keep this window open while using the dashboard.")
    print("  > To stop the server, press CTRL+C in this window.")
    print("=" * 60 + "\n")
    app.run(host='0.0.0.0', port=5000, debug=False)


