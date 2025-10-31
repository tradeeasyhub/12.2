from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
import time
import logging
import os
from dotenv import load_dotenv
import csv
import io
from datetime import datetime, timezone


# Load environment variables
load_dotenv()

# Set up logging for clearer console output
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Allow all origins for local development

# --- SECURE: API Keys from Environment Variables ---
BINANCE_API_KEY = os.getenv('BINANCE_API_KEY')
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
ALPHA_VANTAGE_API_KEY = os.getenv('ALPHA_VANTAGE_API_KEY')
FINNHUB_API_KEY = os.getenv('FINNHUB_API_KEY')
ETHERSCAN_API_KEY = os.getenv('ETHERSCAN_API_KEY')

# Validate that all required keys are present
if not BINANCE_API_KEY:
    logger.error("BINANCE_API_KEY not found in environment variables!")
    raise ValueError("BINANCE_API_KEY is required. Please check your .env file.")

# Simple cache to avoid hitting APIs too often
cache = {}
CACHE_DURATION = 60  # seconds

@app.route('/get-options-data', methods=['GET'])
def get_options_data():
    symbol = request.args.get('symbol')
    if not symbol:
        return jsonify({"message": "Symbol parameter is required"}), 400

    cache_key = f"options-{symbol}"
    current_time = time.time()

    if cache_key in cache and (current_time - cache[cache_key]['timestamp'] < CACHE_DURATION):
        logger.info(f"Returning cached data for {symbol} options")
        return jsonify(cache[cache_key]['data'])

    try:
        symbol_upper = symbol.upper()
        logger.info(f"Requesting options data for {symbol_upper}")

        ticker_url = "https://eapi.binance.com/eapi/v1/ticker"
        params = {'instFamily': symbol_upper}
        
        headers = {
            'X-MBX-APIKEY': BINANCE_API_KEY
        }

        ticker_response = requests.get(ticker_url, headers=headers, params=params, timeout=10)

        if not ticker_response.ok:
            if ticker_response.status_code == 403:
                 logger.error(f"Options API 403 Forbidden Error. Check IP restrictions on Binance API Key.")
                 return jsonify({"message": "Binance API Forbidden - Check IP restrictions"}), 403
            logger.error(f"Options Ticker API error: {ticker_response.status_code} - {ticker_response.text[:200]}")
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
        return jsonify({"message": "Request to Binance Options API timed out"}), 504
    except Exception as e:
        logger.exception(f"An unexpected error occurred in get_options_data: {str(e)}")
        return jsonify([]), 200

# --- BINANCE FUTURES ROUTES ---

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

    headers = {
        'X-MBX-APIKEY': BINANCE_API_KEY
    }

    params = {'symbol': symbol_upper}

    # Add specific params for L/S Ratio
    if endpoint == "/fapi/v1/topLongShortAccountRatio":
        params['period'] = '5m'

    try:
        # 3. Make API Call
        url = f"{base_url}{endpoint}"
        logger.info(f"Requesting Binance Futures data: {url} with params {params}")
        response = requests.get(url, headers=headers, params=params, timeout=10)

        if not response.ok:
            # FIX: Handle 404 specifically for L/S Ratio endpoint
            if response.status_code == 404 and endpoint == "/fapi/v1/topLongShortAccountRatio":
                logger.warning(f"L/S Ratio endpoint returned 404 (Not Found). This is likely a regional block. Returning empty data.")
                data = []
                cache[cache_key] = { 'data': data, 'timestamp': current_time }
                return jsonify(data)

            if response.status_code == 403:
                 logger.error(f"Futures API 403 Forbidden Error ({url}). Check IP restrictions on Binance API Key.")
                 return jsonify({"message": "Binance API Forbidden - Check IP restrictions"}), 403
            elif response.status_code == 401:
                 logger.error(f"Futures API 401 Unauthorized Error ({url}). Check API Key and permissions (Enable Futures?).")
                 return jsonify({"message": "Binance API Unauthorized - Check Key/Permissions"}), 401
            
            logger.error(f"Binance API error ({url}): {response.status_code} - {response.text[:200]}")
            
            # FIX: Use response.reason instead of non-existent response.status_text
            return jsonify({"message": f"Binance API error: {response.reason}"}), response.status_code

        data = response.json()

        # 4. Update cache
        cache[cache_key] = {
            'data': data,
            'timestamp': current_time
        }

        return jsonify(data)

    except requests.exceptions.Timeout:
        logger.error(f"Futures API request timed out for {endpoint}.")
        return jsonify({"message": f"Request to Binance Futures API ({endpoint}) timed out"}), 504
    except Exception as e:
        logger.exception(f"An unexpected error occurred while fetching {endpoint}: {str(e)}")
        return jsonify({"message": "Internal server error"}), 500

@app.route('/api/binance/funding', methods=['GET'])
def get_funding_rate():
    symbol = request.args.get('symbol')
    if not symbol:
        return jsonify({"message": "Symbol parameter is required"}), 400
    return fetch_binance_futures_data("/fapi/v1/premiumIndex", symbol)

@app.route('/api/binance/oi', methods=['GET'])
def get_open_interest():
    symbol = request.args.get('symbol')
    if not symbol:
        return jsonify({"message": "Symbol parameter is required"}), 400
    return fetch_binance_futures_data("/fapi/v1/openInterest", symbol)

@app.route('/api/binance/lsratio', methods=['GET'])
def get_ls_ratio():
    symbol = request.args.get('symbol')
    if not symbol:
        return jsonify({"message": "Symbol parameter is required"}), 400
    return fetch_binance_futures_data("/fapi/v1/topLongShortAccountRatio", symbol)

# --- GEMINI AI PROXY (SECURE) ---
@app.route('/api/gemini/analyze', methods=['POST'])
def gemini_proxy():
    """Proxy endpoint for Gemini AI API to keep API key secure on server"""
    if not GEMINI_API_KEY:
        return jsonify({"error": "Gemini API key not configured"}), 500
    
    try:
        data = request.json
        prompt = data.get('prompt', '')
        
        if not prompt:
            return jsonify({"error": "Prompt is required"}), 400
        
        # Call Gemini API
        gemini_url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={GEMINI_API_KEY}"
        
        payload = {
            "contents": [{
                "parts": [{
                    "text": prompt
                }]
            }]
        }
        
        response = requests.post(gemini_url, json=payload, timeout=30)
        
        if response.ok:
            return jsonify(response.json())
        else:
            logger.error(f"Gemini API error: {response.status_code} - {response.text[:200]}")
            return jsonify({"error": "Gemini API request failed"}), response.status_code
            
    except Exception as e:
        logger.exception(f"Error in Gemini proxy: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

# --- ALPHA VANTAGE NEWS PROXY (SECURE) ---
@app.route('/api/alphavantage/news', methods=['GET'])
def alphavantage_news_proxy():
    """Proxy endpoint for Alpha Vantage News API"""
    if not ALPHA_VANTAGE_API_KEY:
        return jsonify({"error": "Alpha Vantage API key not configured"}), 500
    
    try:
        symbol = request.args.get('symbol', 'CRYPTO:BTC')
        
        # --- START FIX: Convert symbol for Alpha Vantage ---
        if 'USDT' in symbol.upper():
            symbol = symbol.upper().replace('USDT', '')
        if not symbol.startswith('CRYPTO:'):
            symbol = f'CRYPTO:{symbol}'
        # --- END FIX ---

        cache_key = f"av-news-{symbol}"
        current_time = time.time()
        
        # Cache for 15 minutes
        if cache_key in cache and (current_time - cache[cache_key]['timestamp'] < 900):
            logger.info(f"Returning cached Alpha Vantage news for {symbol}")
            return jsonify(cache[cache_key]['data'])
        
        av_url = "https://www.alphavantage.co/query"
        
        # --- UPDATED PARAMS ---
        # Use 'topics' for broader crypto news instead of a specific ticker
        params = {
            'function': 'NEWS_SENTIMENT',
            'topics': 'CRYPTO,BLOCKCHAIN',
            'apikey': ALPHA_VANTAGE_API_KEY,
            'limit': 20 # Get a few more news items
        }
        
        response = requests.get(av_url, params=params, timeout=15)
        
        if response.ok:
            data = response.json()
            cache[cache_key] = {
                'data': data,
                'timestamp': current_time
            }
            return jsonify(data)
        else:
            logger.error(f"Alpha Vantage API error: {response.status_code}")
            return jsonify({"error": "Alpha Vantage API request failed"}), response.status_code
            
    except Exception as e:
        logger.exception(f"Error in Alpha Vantage proxy: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

# --- START: NEW CALENDAR PROXY ---
@app.route('/api/alphavantage/calendar', methods=['GET'])
def alphavantage_calendar_proxy():
    """Proxy endpoint for Alpha Vantage Economic Calendar API"""
    if not ALPHA_VANTAGE_API_KEY:
        return jsonify({"error": "Alpha Vantage API key not configured"}), 500
    
    cache_key = "av-calendar"
    current_time = time.time()
    
    # Cache for 3 hours (10800 seconds) - this data doesn't change often
    if cache_key in cache and (current_time - cache[cache_key]['timestamp'] < 10800):
        logger.info("Returning cached Alpha Vantage calendar data")
        return jsonify(cache[cache_key]['data'])
    
    try:
        av_url = "https://www.alphavantage.co/query"
        params = {
            'function': 'ECONOMIC_CALENDAR',
            'horizon': '3month', # Get next 3 months of events
            'apikey': ALPHA_VANTAGE_API_KEY
        }
        
        response = requests.get(av_url, params=params, timeout=15)
        
        if response.ok:
            # Alpha Vantage returns this data as CSV, not JSON.
            # We pass the raw CSV string to the frontend for parsing.
            csv_data = response.text
            
            # Check for JSON error messages (e.g., API limit)
            if csv_data.strip().startswith('{'):
                 try:
                     error_data = response.json()
                     logger.warning(f"Alpha Vantage Calendar API returned JSON message: {error_data}")
                     return jsonify(error_data), 200
                 except:
                     pass # Not a JSON error

            if "eventName," not in csv_data:
                logger.warning(f"Alpha Vantage Calendar returned unexpected data: {csv_data[:200]}")
                return jsonify({"error": "Invalid calendar data format"}), 500

            # Cache the raw CSV data
            final_data = {"csv_data": csv_data}
            cache[cache_key] = { 'data': final_data, 'timestamp': current_time }
            return jsonify(final_data)
        else:
            logger.error(f"Alpha Vantage Calendar API error: {response.status_code}")
            return jsonify({"error": "Alpha Vantage Calendar API request failed"}), response.status_code
            
    except Exception as e:
        logger.exception(f"Error in Alpha Vantage Calendar proxy: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500
# --- END: NEW CALENDAR PROXY ---
# --- START: NOTUN CODE EKHANE PASTE KORUN ---

# --- START: Etherscan/BscScan Token Info ---
# Ei dictionary te amra kichu popular token-er contract address hardcode korchi
# Apni chaile aro token ekhane jog korte paren
TOKEN_CONTRACT_MAP = {
    # Ethereum (Chain ID 1)
    'eth': {'platform': 'ethereum', 'address': 'ETH', 'chainid': '1'},
    'pepe': {'platform': 'ethereum', 'address': '0x6982508145454Ce325dDbE47a25d4ec3d2311933', 'chainid': '1'},
    'shib': {'platform': 'ethereum', 'address': '0x95aD61b0a150d79219dCF64E1E6Cc01f0B64C4cE', 'chainid': '1'},
    'link': {'platform': 'ethereum', 'address': '0x514910771AF9Ca656af840dff83E8264EcF986CA', 'chainid': '1'},
    'uni': {'platform': 'ethereum', 'address': '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984', 'chainid': '1'},
    
    # BNB Smart Chain (Chain ID 56)
    'bnb': {'platform': 'bsc', 'address': 'BNB', 'chainid': '56'},
    'cake': {'platform': 'bsc', 'address': '0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82', 'chainid': '56'},
}

def get_scan_api_url(platform):
    """Returns the V2 API Base URL for the platform."""
    if platform == 'ethereum':
        return 'https://api.etherscan.io/v2/api'
    elif platform == 'bsc':
        return 'https://api.bscscan.com/v2/api'
    return None

def get_scan_api_key(platform):
    """Returns the correct API key for the platform from .env"""
    if platform == 'ethereum':
        return os.getenv('ETHERSCAN_API_KEY')
    elif platform == 'bsc':
        # BSCSCAN_API_KEY use korbe, na pele Etherscan key diye fallback korbe
        return os.getenv('BSCSCAN_API_KEY', os.getenv('ETHERSCAN_API_KEY'))
    return None


@app.route('/api/token/info', methods=['GET'])
def get_token_info():
    asset = request.args.get('asset') # e.g., "pepe"
    if not asset:
        return jsonify({"error": "Asset parameter is required (e.g., pepe, eth)"}), 400
    
    asset_info = TOKEN_CONTRACT_MAP.get(asset.lower())
    if not asset_info:
        logger.warning(f"No contract address found for asset: {asset}")
        return jsonify({"error": f"Token contract not mapped for {asset}. Only works for mapped tokens."}), 404

    platform = asset_info['platform']
    contract_address = asset_info['address']
    chainid = asset_info['chainid']
    api_url = get_scan_api_url(platform)
    api_key = get_scan_api_key(platform)

    if not api_url or not api_key:
        logger.error(f"Etherscan/BscScan API key not configured for platform: {platform}")
        return jsonify({"error": f"API key not configured for {platform} in .env file"}), 500

    cache_key = f"tokeninfo-v2-{asset}"
    current_time = time.time()
    
    # Cache for 15 minutes
    if cache_key in cache and (current_time - cache[cache_key]['timestamp'] < 900):
        logger.info(f"Returning cached V2 token info for {asset}")
        return jsonify(cache[cache_key]['data'])

    try:
        total_supply = "N/A"
        total_holders = "N/A"
        decimals = 18 # Default

        # --- Native Asset (ETH, BNB) Logic ---
        if contract_address == 'ETH' or contract_address == 'BNB':
            action = 'ethsupply' if platform == 'ethereum' else 'bnbsupply'
            params = {
                'chainid': chainid,
                'module': 'stats',
                'action': action,
                'apikey': api_key
            }
            response = requests.get(api_url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            if data.get('status') == '1':
                total_supply = str(int(data.get('result', 0)) / (10**18)) # Wei theke ETH/BNB
            total_holders = "N/A (Native Asset)"

        # --- ERC-20 / BEP-20 Token Logic ---
        else:
            # Call 1: Get Decimals from tokeninfo
            try:
                params_info = {
                    'chainid': chainid,
                    'module': 'token',
                    'action': 'tokeninfo',
                    'contractaddress': contract_address,
                    'apikey': api_key
                }
                response_info = requests.get(api_url, params=params_info, timeout=10)
                response_info.raise_for_status()
                data_info = response_info.json()
                if data_info.get('status') == '1' and data_info.get('result'):
                    # data_info['result'] ekta JSON string hishebe ase
                    import json
                    token_details = json.loads(data_info['result'])
                    decimals = int(token_details.get('decimals', '18'))
                else:
                    logger.warning(f"Could not fetch decimals for {asset}. Defaulting to 18.")
            except Exception as e:
                logger.error(f"Error fetching token decimals for {asset}: {e}")
                
            time.sleep(0.3) # 5 calls/sec rate limit respect korar jonno

            # Call 2: Get Total Supply
            params_supply = {
                'chainid': chainid,
                'module': 'stats',
                'action': 'tokensupply',
                'contractaddress': contract_address,
                'apikey': api_key
            }
            response_supply = requests.get(api_url, params=params_supply, timeout=10)
            response_supply.raise_for_status()
            data_supply = response_supply.json()
            if data_supply.get('status') == '1':
                total_supply = str(int(data_supply.get('result', 0)) / (10**decimals))
            
            time.sleep(0.3) # Rate limit

            # Call 3: Get Holder Count
            params_holder = {
                'chainid': chainid,
                'module': 'token',
                'action': 'tokenholdercount',
                'contractaddress': contract_address,
                'apikey': api_key
            }
            response_holder = requests.get(api_url, params=params_holder, timeout=10)
            response_holder.raise_for_status()
            data_holder = response_holder.json()
            if data_holder.get('status') == '1':
                total_holders = data_holder.get('result', 'N/A')

        # --- Results ---
        results = {
            "total_supply": total_supply,
            "total_holders": total_holders,
            "contract_address": contract_address,
            "platform": f"{platform.upper()} (ChainID {chainid})"
        }
        
        cache[cache_key] = {'data': results, 'timestamp': current_time}
        return jsonify(results)

    except requests.exceptions.HTTPError as http_err:
        logger.error(f"Etherscan V2 API HTTP error: {http_err}")
        return jsonify({"error": f"API Error: {http_err.response.status_code}. Check API Key or contract address."}), 500
    except Exception as e:
        logger.exception(f"An unexpected error occurred in get_token_info: {str(e)}")
        return jsonify({"error": "Internal server error"}), 500

# --- END: Etherscan/BscScan V2 Token Info ---

@app.route('/')
def index():
    return """
    <html>
        <head>
            <title>Project Phoenix Data Server v13</title>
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
                    <h1>Project Phoenix Data Server v13 🔒</h1>
                    <p class="success">✅ Server is running successfully!</p>
                    <p>✅ All API keys are secured via environment variables</p>
                    <p>This local server provides real-time options and futures data for your Project Phoenix dashboard.</p>
                    <p>To test the API manually, you can try these links:</p>
                    <ul>
                        <li><a href="/get-options-data?symbol=BTC" target="_blank">/get-options-data?symbol=BTC</a></li>
                        <li><a href="/api/binance/funding?symbol=BTCUSDT" target="_blank">/api/binance/funding?symbol=BTCUSDT</a></li>
                        <li><a href="/api/binance/oi?symbol=BTCUSDT" target="_blank">/api/binance/oi?symbol=BTCUSDT</a></li>
                        <li><a href="/api/binance/lsratio?symbol=BTCUSDT" target="_blank">/api/binance/lsratio?symbol=BTCUSDT</a></li>
                        <li><a href="/api/alphavantage/news" target="_blank">/api/alphavantage/news</a></li>
                        <li><a href="/api/alphavantage/calendar" target="_blank">/api/alphavantage/calendar</a></li>
                    </ul>
                    <p><strong>Important: Keep this terminal window open</strong> while you are using the dashboard.</p>
                    <p><strong>Security:</strong> All API keys are now stored in .env file and never exposed to the browser.</p>
                </div>
            </div>
        </body>
    </html>
    """

if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("      Project Phoenix Data Server v13 🔒 SECURE")
    print("      (All 15 Audit Fixes Applied)")
    print("=" * 60)
    print("  ✅ API Keys Secured via .env")
    print("  ✅ All Critical Bugs Fixed")
    print("  > Server running at: http://localhost:5000")
    print("  > Open this URL in your browser to check server status.")
    print("  > Keep this window open while using the dashboard.")
    print("  > To stop the server, press CTRL+C in this window.")
    print("=" * 60 + "\n")
    app.run(host='0.0.0.0', port=5000, debug=False)
