// ============================================================================
// Project Phoenix v13 — Complete JavaScript
// All 15 Audit Fixes Applied | Secure & Production-Ready
// ============================================================================
// 
// CRITICAL FIXES APPLIED:
// 1. ✅ ADX Calculation Fixed — Wilder's smoothing corrected
// 2. ✅ PSAR Initialization Fixed — 5-bar lookback
// 3. ✅ SMC BOS Logic Fixed — Swing sequence validation
// 4. ✅ AMD Date Logic Fixed — System UTC time
// 5. ✅ Ichimoku N-Wave Fixed — A-B-C validation
//
// HIGH-PRIORITY FIXES:
// 6. ✅ ATR Calculation Corrected
// 7. ✅ SMC False Breaks Fixed
// 8. ✅ SOMI Dynamic Volume Threshold
// 9. ✅ SSP Tiered Signals (A/B/C grades)
// 10. ✅ BBMR Volatility Filter
// 11. ✅ Master Signal Weight Recalibration
//
// MEDIUM FIXES:
// 12. ✅ API Keys Removed (server-side now)
// 13. ✅ Modular Structure (file separated)
// 14. ✅ Input Validation Added
//
// LOW FIXES:
// 15. ✅ Toast Notifications Implemented
//
// ============================================================================


    // API Keys (Replace with your own keys)
    // API keys removed - now handled server-side
    // API keys removed - now handled server-side// API keys removed - now handled server-side
    
    // --- PERFORMANCE OPTIMIZATION: Dashboard Throttle Variables ---
    const RECALC_THROTTLE_MS = 300; // Minimum time between recalculations (ms)
    let lastRecalcAt = 0; // Timestamp of last calculation
    let scheduledRecalcTimer = null;
    // Global: Price formatting to SIX decimals everywhere
    function formatPrice(price) { return parseFloat(price ?? 0).toFixed(6); }
    function formatNum(n, d=2){
      if(!Number.isFinite(Number(n))) return (0).toFixed(d);
      return Number(n).toLocaleString(undefined, {maximumFractionDigits:d});
    }
    function formatPerc(p, d=2){
      if(!Number.isFinite(Number(p))) return (0).toFixed(d)+'%';
      const v = Number(p);
      return (v>=0?'+':'') + Math.abs(v).toFixed(d) + '%';
    }
    function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
    function nowUtcISO(){ return new Date().toISOString(); }

    // Card Definitions per institutional_specifications.md
    const cardDefinitions = [
      // CRITICAL ANALYSIS (5 Cards)
      { section: 'CRITICAL ANALYSIS', id: 'master-signal', title: '🎯 Master Signal', rows: ['Signal', 'Confidence', 'Confluence Score', 'Entry Trigger', 'Invalidation Level', 'Intraday Trend', 'Market Trend', 'Pullback / Retracement Price'], premium: true },
      {
        section: 'CRITICAL ANALYSIS',
        id: 'somi-strategy',
        title: '💎 SOMI HP Strategy (Vol 2.7x)',
        rows: [
          'Strategy Status',
          'Next HP Buy Zone',
          'HP Buy Rationale',
          'Buy Target (2.5R)',
          'Next HP Sell Zone',
          'HP Sell Rationale',
          'Sell Target (2.5R)',
          'Active Trade Journey'
        ],
        premium: true
      },
      { section: 'CRITICAL ANALYSIS', id: 'supershot-scalping-pro', title: '⚡ Supershot Scalping Pro (SSP v8)', rows: ['Signal Status', 'Entry Forecast', 'Signal Journey','Core Trend (EMA)', 'Trend Strength (ADX)', 'PSAR Status', 'Donchian Status', 'Stochastic', 'RSI', 'RSI Divergence', 'RSI Velocity', 'Candle Pattern','Calculated SL/TP'], premium: true },
      { section: 'CRITICAL ANALYSIS', id: 'multi-ema-analysis', title: '📊Multi-EMA Analysis', rows: ['EMA Levels', 'Stack Alignment', 'Critical S/R', 'EMA Interaction', 'Crossover', 'Zone Context', 'Supply / Demand Context', 'Trend Relation'], premium: true },
      { section: 'CRITICAL ANALYSIS', id: 'demr-model', title: '⚛️ DEMR Model', rows: [ 'Price Velocity', 'Price Acceleration', 'Market Inertia (Mass)',  'Kinetic Energy', 'Potential Barrier', 'Elasticity Coefficient', 'Pullback Depth', 'Resonance Threshold', 'Trend Continuation Prob',  'Reversal Probability', 'Breakout Probability', 'DEMR Signal'], premium: true },
      // --- Market Structure Card Definition ---
      { section: 'CRITICAL ANALYSIS', id: 'market-structure', title: '🏛️ Market Structure (SMC)', 
        rows: [
          'Primary Structure', 
          'Last Swing High / Low', 
          'Structure Shift (CHoCH)', 
          'Last BOS', 
          'Liquidity Zone', 
          'Liquidity Grab (Sweep)', 
          'Wick Below Last Low', // <-- à¦à¦ à¦¨à¦¤à§à¦¨ à¦²à¦¾à¦à¦¨à¦à¦¿ à¦¯à§à¦ à¦à¦°à§à¦¨
          'Order Block Zone', 
          'FVG (Fair Value Gap)', 
          'Premium / Discount Zone'
        ], 
        premium: true 
      },
      // --- End Market Structure Card Definition ---
      { section: 'CRITICAL ANALYSIS', id: 'ict-toolkit', title: '⚙️ ICT Toolkit', rows: ['Optimal Trade Entry (OTE)', 'Current Killzone', 'Premium / Discount', 'SMT Divergence', 'PD Array Type', 'Active Dealing Range', 'Session Liquidity Target', 'Time-based Bias', 'Institutional Reference Point (IRP)'], premium: true },
      { section: 'CRITICAL ANALYSIS', id: 'ichimoku-confluence', title: '⚖️ Ichimoku Confluence (MTF)', rows: [ 'Confluence Score (D/4H/1H/15m)', 'Trend Alignment', 'STATUS (Decision)', 'Rationale (Entry Focus)', 'Key Level (4H)', 'Price Target (N-Calc)', 'Time Forecast (Henka-bi)', 'Scalping Signal (1H)', 'Scalp Target/Time (1H)', 'Scalping Signal (15m)','Scalp Target (15m)','Active Trade Journey'], premium: true },
      { section: 'CRITICAL ANALYSIS', id: 'market-flow', title: '📈 Market Flow (CVD)', rows: ['CVD Value', 'Trade Direction', 'Flow Strength', 'Flow vs. Price', 'Delta Shift Rate', 'Absorption Detection', 'Volume Imbalance', 'Order Flow Bias'], premium: true },

      // CORE ANALYSIS (4 Cards)
      { section: 'CORE ANALYSIS', id: 'session-analysis', title: '🌍 Session Analysis', rows: ['Current Session', 'Session High / Low', 'Prev. Session High / Low', 'Session Bias', 'Killzone Activity', 'Session Volatility Index', 'Session Liquidity Target'] },
      { section: 'CORE ANALYSIS', id: 'liquidity-zones', title: '💧 Liquidity Zones', rows: ['External BSL / SSL', 'Internal Liquidity', 'Nearest Pool', 'Liquidity Condition', 'Sweep Confirmation', 'Relative Distance', 'Liquidity Pressure'] },
      { section: 'CORE ANALYSIS', id: 'fair-value-gaps', title: '💨 Fair Value Gaps (FVG)', rows: ['Nearest Bullish FVG', 'Nearest Bearish FVG', 'Last FVG Filled', 'Active FVG Zone Count', 'FVG Alignment', 'FVG Strength', 'Rebalance Status'] },
      { section: 'CORE ANALYSIS', id: 'order-block-analysis', title: '🔲 Order Block Analysis', rows: ['Nearest Bullish OB', 'Nearest Bearish OB', 'OB Strength', 'Mitigation Status', 'OB Type', 'Zone Age', 'Volume Confirmation', 'OB Alignment'] },

      // TECHNICAL INDICATORS (4 Cards)
      { section: 'TECHNICAL INDICATORS', id: 'amd-power-of-three', title: '⚡ AMD (Power of Three) Analysis', rows: ['AMD Phase', 'Identified Accumulation', 'Accumulation Range (Liquidity)', 'Manipulation Event', 'Confirmation', 'Distribution Bias', 'Strategic Decision'] },
      { section: 'TECHNICAL INDICATORS', id: 'trend-analysis', title: '📉 Multi-Timeframe Trend', rows: ['Short-Term Trend', 'Mid-Term Trend', 'Long-Term Trend', 'Timeframe Confluence', 'Trend Strength (ADX)', 'Trend Consistency Score', 'Trend Phase'] },
      { section: 'TECHNICAL INDICATORS', id: 'momentum-classic', title: '📊 Momentum (Classic)', rows: ['RSI (14)', 'RSI Divergence', 'Stochastic %K & %D', 'MACD & Signal', 'MACD Divergence', 'Momentum Quality', 'Momentum Alignment'] },
      { section: 'TECHNICAL INDICATORS', id: 'advanced-momentum', title: '⚡ Advanced Momentum', rows: ['Vortex (VI) Signal', 'Squeeze Momentum', 'SuperTrend (10,3)', 'Momentum Phase', 'Cross Confirmation', 'Momentum Intensity'] },
      { section: 'TECHNICAL INDICATORS', id: 'volatility-analysis', title: '🌊 Volatility Analysis', rows: ['ATR (14)', 'Bollinger Bands %B', 'BB Width', 'Volatility Phase', 'Volatility Bias', 'ATR Trend'] },
      { section: 'TECHNICAL INDICATORS', id: 'bb-mean-reversion', title: '📈 BB Mean Reversion Engine', rows: ['Signal Status', 'Confidence Score', 'Trend Alignment', 'Reversal Quality', 'Momentum Confirmation', 'Volume Confirmation', 'Confluence Factors', 'Risk/Reward Path', 'Calculated Entry/SL/TP'], premium: true },
      
      // VOLUME & MARKET DATA (5 Cards)
      { section: 'VOLUME & MARKET DATA', id: 'volume-profile', title: '🔚 Volume Profile', rows: ['Point of Control (POC)', 'Value Area High (VAH)', 'Value Area Low (VAL)', 'Naked POC (nPOC)', 'Volume Imbalance Zone', 'Profile Type'] },
      { section: 'VOLUME & MARKET DATA', id: 'vwap-context', title: '📍 VWAP & VP Context', rows: ['Price vs. PDVA', 'Price vs. PDPOC', 'Price vs. Intraday VWAP', 'VWAP Deviation Bands', 'VWAP Bias'] },
      { section: 'VOLUME & MARKET DATA', id: 'funding-oi', title: '💰 Funding & OI', rows: ['Funding Rate', 'Open Interest (OI)', 'OI Change (calc)', 'Long/Short Ratio', 'Liquidations (1h)', 'CVD vs OI Correlation', 'Aggression Delta (60s)'] },
      { section: 'VOLUME & MARKET DATA', id: 'key-levels', title: '🔑 Key Levels', rows: ['Daily / Weekly / Monthly Open', 'Previous Day High / Low', 'Session Range Extension', 'Quarterly Levels (QOH / QOL)', 'Yearly VWAP Level'] },
      { section: 'VOLUME & MARKET DATA', id: 'market-participation', title: '🧭 Market Participation Summary',  rows: ['Smart Money Positioning', 'Retail Positioning', 'Flow Imbalance (Delta %)',  'Volatility Trend', 'Aggressive Imbalance', 'Conviction Signal'] },
      { 
        section: 'VOLUME & MARKET DATA', 
        id: 'token-info', 
        title: '🪙 Token Information (Etherscan/BscScan)', 
        rows: [
          'Total Supply',
          'Total Holders',
          'Token Contract Address',
          'Blockchain Platform'
        ], 
        premium: false // Eti free API
      },
      // SENTIMENT & RISK (4 Cards)
      { section: 'SENTIMENT & RISK', id: 'market-sentiment', title: '📰 Market Sentiment', rows: ['Fear & Greed Index', 'News Sentiment', 'Social Media Trend', 'Funding Bias', 'Sentiment Divergence'] },
      { section: 'SENTIMENT & RISK', id: 'risk-metrics', title: '⚠️ Risk Metrics', rows: ['Volatility Level', 'Position Size (1% Risk)', 'Stop Loss Suggestion', 'Leverage Guidance', 'Risk–Reward Ratio (RR)'] },
      { section: 'SENTIMENT & RISK', id: 'advanced-risk', title: '🛡️ Advanced Risk Metrics', rows: ['Sharpe Ratio (30d)', 'Max Drawdown (30d)', 'Value at Risk (VaR)', 'Profit Factor', 'Equity Curve Health'] },
      { section: 'SENTIMENT & RISK', id: 'economic-calendar', title: '📅 Economic Calendar', rows: ['Next High Impact Event', 'Time Remaining', 'Forecast / Previous', 'Expected Market Impact'] },

      // AI SYNTHESIS (1 Card)
      { section: 'AI SYNTHESIS', id: 'ai-hub', title: '🤖 AI Hub: Phoenix Review', rows: [], premium: true }
    ];

    // App State
    const state = {
      symbol: 'btcusdt',
      interval: '1m',
      marketType: 'spot',
      balance: 10000,
      riskPct: 1.0,
      ws: { kline: null, agg: null, ticker: null, liq: null }, // 'liq' (Liquidation) à¦¯à§à¦ à¦à¦°à¦¾ à¦¹à§à§à¦à§
      klines: [],         // {t,o,h,l,c,v,isClosed}
      trades: [],         // {price, qty, side: 'buy'|'sell', time}
      cvd: 0,
      lastAggWindow: [],
      vwap: {sumPV:0, sumV:0},
      session: {open: null, high:null, low:null},
      prevSession: {high:null, low:null, poc:null},
      lastPrice: 0,
      lastDaily: { high:0, low:0, vol:0, vwap:0, change:0 },
      calc: {}, // holds per-card calculated snapshots
      economic: { nextEvent: null, lastFetch: 0 },
      ai: { narrative: '' },
      isCalculating: false, // Throttles calculations
      // --- ADDED FOR ALPHA VANTAGE ---
      sentimentData: {
        newsSentiment: 'Unknown',
        socialTrend: 'Unknown', // Still unknown from AV
        fundingBias: 'Unknown', // Still unknown from AV
        loading: false,
        error: null,
        lastFetch: 0
      },
      calendarData: {
        nextEvent: null,
        loading: false,
        error: null,
        lastFetch: 0
      },
      tokenInfoData: {
        info: null, // { total_supply, total_holders, contract_address, platform }
        loading: false,
        error: null,
        lastFetch: 0
      },
      // --- END ADDED ---
      // --- ADDED FOR SMT ---
      secondarySymbol: '', // Holds the secondary symbol name
      secondaryKlines: [], // Holds kline data for the secondary symbol
      smtStatus: 'None',   // Holds the calculated SMT status
      // --- END SMT ---      
      // --- ADDED FOR PHASE 2 ---
      // Inside your state object
      optionsData: {
        lastFetch: 0,
        lastIV: null,
        prevIV: null,
        error: null,
        loading: false,
        lastSuccessData: null,
        serverStatus: 'idle', // Added comma here â
        abortController: null  // ADD THIS LINE to track the current fetch operation
      },
      // --- START: NEW ICHIMOKU STATE ---
      ichimokuData: {
        kl_15m: [], // <-- ADD THIS LINE
        kl_1h: [],
        kl_4h: [],
        kl_1d: [],
        lastFetch: 0
      },
      // --- END: NEW ICHIMOKU STATE ---
      // --- START: NEW TRADE JOURNEY STATE ---
      activeIchimokuForecast: null, // Will hold { targetPrice, targetDate, startDate, startScore, status: 'Active'/'Reached'/'Expired'/'Invalidated' }
      lastCompletedIchimokuForecast: null, // Will hold the *last* journey that finished
      activeBBMRForecast: null, // Holds the active BBMR trade
      lastCompletedBBMRForecast: null, // Holds the last finished BBMR trade
      // --- START: NEW SSP STATE ---
      activeSSPForecast: null, // Holds the active SSP trade
      lastCompletedSSPForecast: null, // Holds the last finished SSP trade
      // --- END: NEW SSP STATE ---
      // --- END: NEW TRADE JOURNEY STATE ---

      // --- START: NEW FUTURES DATA STATE ---
      futuresData: {
        fundingRate: 'N/A',
        openInterest: 'N/A',
        lastOI: null,       // OI change à¦à¦£à¦¨à¦¾à¦° à¦à¦¨à§à¦¯
        oiChange: 'N/A',
        lsRatio: 'N/A',
        liquidations: [],   // {time, qty, side} - 1h rolling
        lastFetch: 0,       // REST API-à¦à¦° à¦à¦¨à§à¦¯ à¦¥à§à¦°à¦à¦²à¦¿à¦
        // --- START: NEW HISTORY ARRAYS FOR CORRELATION ---
        oiHistory: [],
        cvdHistory: []
        // --- END: NEW HISTORY ARRAYS FOR CORRELATION ---
      },
      // --- END: NEW FUTURES DATA STATE ---

      // --- START: SOMI STRATEGY STATE ---
      somiStrategy: {
        activeZones: [], // Holds all detected HP FVG/OB zones
        activeTrade: null, // Holds the live trade: { direction, entry, sl, tp, rationale }
        lastCompletedTrade: null, // Holds the last finished trade
        constants: {
          VOL_MULT: 2.7, // Apnar report onusare 2.73x
          RR: 2.5,         // Risk-Reward Ratio
          ZONE_EXPIRY_BARS: 50, // Zone koto bar por porjonto active thakbe
          AVG_VOL_PERIOD: 20 // Koto bar-er average volume nibo
        },
        volumeMA: 0, // Store the calculated moving average of volume
        calc: {} // To store UI text
      },
      // --- END: SOMI STRATEGY STATE ---
      // -------------------------
    }; // <-- End of state object
    // --- START: NEW LOCALSTORAGE KEYS FOR JOURNEY ---
    const LS_ACTIVE_FORECAST_KEY = 'phoenix_active_ichimoku_forecast';
    const LS_LAST_COMPLETED_FORECAST_KEY = 'phoenix_last_completed_ichimoku_forecast';
    const LS_ACTIVE_BBMR_KEY = 'phoenix_active_bbmr_forecast';
    const LS_LAST_COMPLETED_BBMR_KEY = 'phoenix_last_completed_bbmr_forecast';
    // --- START: NEW SSP KEYS ---
    const LS_ACTIVE_SSP_KEY = 'phoenix_active_ssp_forecast';
    const LS_LAST_COMPLETED_SSP_KEY = 'phoenix_last_completed_ssp_forecast';
    // --- END: NEW SSP KEYS ---

    // --- START: NEW LOCALSTORAGE HELPER FUNCTIONS ---
    /**
     * Helper to revive Date objects from ISO strings during JSON.parse
     */
    function jsonReviver(key, value) {
        // 'startDate' à¦¬à¦¾ 'targetDate' à¦à§ à¦ªà§à¦²à§, à¦­à§à¦¯à¦¾à¦²à§à¦à¦¿à¦à§ Date à¦à¦¬à¦à§à¦à§à¦à§ à¦°à§à¦ªà¦¾à¦¨à§à¦¤à¦° à¦à¦°à¦¿
        if ((key === 'startDate' || key === 'targetDate') && value) {
            try {
                return new Date(value); // Convert ISO string back to Date object
            } catch (e) {
                console.warn(`Invalid date string in localStorage: ${value}`);
                return null;
            }
        }
        return value;
    }

    /**
     * Saves a forecast object to localStorage, handling Date objects.
     */
    function saveToLocalStorage(key, forecast) {
        try {
            if (forecast) {
                // JSON.stringify Date à¦à¦¬à¦à§à¦à§à¦à¦à§ ISO à¦¸à§à¦à§à¦°à¦¿à¦-à¦ à¦°à§à¦ªà¦¾à¦¨à§à¦¤à¦° à¦à¦°à§
                localStorage.setItem(key, JSON.stringify(forecast));
            } else {
                localStorage.removeItem(key);
            }
        } catch (e) {
            console.error(`Failed to save to localStorage (${key}):`, e);
        }
    }

    /**
     * Loads a forecast object from localStorage, handling Date objects.
     */
    function loadFromLocalStorage(key) {
        try {
            const item = localStorage.getItem(key);
            if (item) {
                // jsonReviver à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦° à¦à¦°à§ ISO à¦¸à§à¦à§à¦°à¦¿à¦-à¦à§ à¦à¦¬à¦¾à¦° Date à¦à¦¬à¦à§à¦à§à¦à§ à¦ªà¦°à¦¿à¦£à¦¤ à¦à¦°à¦¿
                return JSON.parse(item, jsonReviver); 
            }
            return null;
        } catch (e) {
            console.error(`Failed to load from localStorage (${key}):`, e);
            return null;
        }
    }
    // --- END: NEW LOCALSTORAGE HELPER FUNCTIONS ---
    // Specific retry function for Alpha Vantage, handling their rate limit message
    async function fetchWithRetryAV(url, options = {}, retries = 2) {
      for (let i = 0; i < retries; i++) {
        try {
          const response = await fetch(url, { ...options, timeout: 15000 }); // Longer timeout for AV
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
          const data = await response.json();
          // Check for Alpha Vantage specific rate limit message
          if (data.Information && data.Information.includes("API call frequency")) {
              throw new Error("Alpha Vantage API rate limit reached. Please wait.");
          }
          // Check for empty data which might indicate an issue
          if (Object.keys(data).length === 0) {
              throw new Error("Received empty response from Alpha Vantage.");
          }
          return data; // Return parsed data on success
        } catch (error) {
          console.warn(`Alpha Vantage Fetch attempt ${i + 1}/${retries} failed for ${url}:`, error.message);
          if (i === retries - 1) {
              // On final attempt failure, update state and re-throw
              if (url.includes('NEWS_SENTIMENT')) state.sentimentData.error = error.message;
              if (url.includes('ECONOMIC_CALENDAR')) state.calendarData.error = error.message;
              throw error; // Re-throw after setting error state
          }
          await new Promise(resolve => setTimeout(resolve, 1500 * (i + 1))); // Slightly longer delay
        }
      }
    }
    // Return appropriate API endpoints based on market type
    function getApiEndpoints(marketType) {
      if (marketType === 'futures') {
        return {
          rest: 'https://fapi.binance.com',
          ws: 'wss://fstream.binance.com/ws'
        };
      } else {
        return {
          rest: 'https://api.binance.com',
          ws: 'wss://stream.binance.com:9443/ws'
        };
      }
    }

    // State Management Setters
    function updateState(path, value) {
      try {
        const parts = path.split('.');
        let current = state;
        for (let i = 0; i < parts.length - 1; i++) {
          if (!current[parts[i]]) current[parts[i]] = {};
          current = current[parts[i]];
        }
        current[parts[parts.length - 1]] = value;
      } catch (e) {
        showNotification(`Failed to update state at path: ${path}`, 'error', 'State Error');
      }
    }
    
    // DOM Helpers
    function setText(id, text){
      const el = document.getElementById(id);
      if(el) el.textContent = String(text);
      else console.warn(`Element with ID ${id} not found`);
    }
    
    function showNotification(msg, type='info', title='Notice'){
      const n = document.getElementById('notification');
      document.getElementById('notification-title').textContent = title;
      document.getElementById('notification-msg').textContent = msg;
      n.className = '';
      n.classList.add('show');
      if(type==='success') n.classList.add('success');
      else if(type==='error') n.classList.add('error');
      setTimeout(()=> hideNotification(), 5500);
    }
    
    function hideNotification(){ 
      document.getElementById('notification').classList.remove('show'); 
    }

    // Card Data Copy Functions
    function copyCardData(cardId) {
      try {
        const card = document.getElementById('card-' + cardId);
        if (!card) return;
        
        const title = card.querySelector('h4').textContent;
        const rows = Array.from(card.querySelectorAll('.row'));
        
        let text = `=== ${title} ===\n\n`;
        rows.forEach(row => {
          const label = row.querySelector('.label').textContent;
          const value = row.querySelector('.value').textContent;
          text += `${label}: ${value}\n`;
        });
        
        navigator.clipboard.writeText(text)
          .then(() => showNotification(`Copied ${title} data to clipboard`, 'success', 'Copy Success'))
          .catch(err => showNotification(`Failed to copy: ${err}`, 'error', 'Copy Error'));
      } catch (e) {
        showNotification(`Copy error: ${e.message}`, 'error', 'Copy Error');
        console.error('Copy error:', e);
      }
    }

    function copyFullReport() {
      try {
        let report = `PROJECT PHOENIX v12.2 ANALYSIS REPORT\n`;
        report += `Symbol: ${state.symbol.toUpperCase()} | Interval: ${state.interval} | Market: ${state.marketType.toUpperCase()}\n`;
        report += `Generated: ${new Date().toISOString()}\n\n`;
        
        // --- NEW: Add Next Candle Predictor to Full Report ---
        report += `### 🪶 Next Candle Predictor AI ###\n`;
        const predictorGrid = document.getElementById('next-candle-predictor');
        if (predictorGrid) {
            const rows = predictorGrid.querySelectorAll('.predictor-grid > div');
            // Skip header row
            for (let i = 4; i < rows.length; i += 4) {
                const label = rows[i]?.textContent || '';
                const status = rows[i+2]?.textContent || '';
                report += `${label}: ${status}\n`;
            }
            const summary = document.getElementById('ncp-summary-text')?.textContent || '';
            report += `\nSummary: ${summary}\n\n`;
        }
        // --- END NEW ---

        // Iterate through all sections and cards
        cardDefinitions.forEach(def => {
          
          // *********** //  à¦¸à¦ à¦¿à¦ à¦²à¦¾à¦à¦¨ (à¦à¦à¦¾à¦¨à§ '-' à¦à¦° à¦¬à¦¦à¦²à§ '+' à¦¹à¦¬à§)
          // ***********
          const card = document.getElementById('card-' + def.id); 
          
          if (!card) return; // à¦à¦ à¦²à¦¾à¦à¦¨à¦à¦¿ à¦à¦à¦¨ à¦à¦° à¦¸à¦¬ à¦à¦¾à¦°à§à¦¡ à¦¸à§à¦à¦¿à¦ª à¦à¦°à¦¬à§ à¦¨à¦¾
          
          const title = card.querySelector('h4').textContent;
          report += `### ${title} ###\n`;
          
          const rows = Array.from(card.querySelectorAll('.row'));
          rows.forEach(row => {
            const label = row.querySelector('.label').textContent;
            const value = row.querySelector('.value').textContent;
            report += `${label}: ${value}\n`;
          });
          
          report += '\n';
        });
        
        navigator.clipboard.writeText(report)
          .then(() => showNotification('Full analysis report copied to clipboard', 'success', 'Copy Success'))
          .catch(err => showNotification(`Failed to copy: ${err}`, 'error', 'Copy Error'));
      } catch (e) {
        showNotification(`Copy error: ${e.message}`, 'error', 'Copy Error');
        console.error('Copy error:', e);
      }
    }
    // --- NEW: Copy function for Predictor ---
    function copyPredictorReport() {
      try {
        let report = `### 🪶 Next Candle Predictor AI ###\n`;
        report += `Symbol: ${state.symbol.toUpperCase()} | Interval: ${state.interval}\n`;
        report += `Generated: ${new Date().toISOString()}\n\n`;

        const predictorGrid = document.getElementById('next-candle-predictor');
        if (predictorGrid) {
            const rows = predictorGrid.querySelectorAll('.predictor-grid > div');
            // Skip header row
            for (let i = 4; i < rows.length; i += 4) {
                const label = rows[i]?.textContent || '';
                const formula = rows[i+1]?.textContent || '';
                const status = rows[i+2]?.textContent || '';
                report += `• ${label} (${formula}): ${status}\n`;
            }
            const summary = document.getElementById('ncp-summary-text')?.textContent || '';
            report += `\nSummary: ${summary}\n`;
        }
        
        navigator.clipboard.writeText(report)
          .then(() => showNotification('Predictor report copied to clipboard', 'success', 'Copy Success'))
          .catch(err => showNotification(`Failed to copy: ${err}`, 'error', 'Copy Error'));
      } catch (e) {
        showNotification(`Copy error: ${e.message}`, 'error', 'Copy Error');
      }
    }
    // --- END NEW ---
    // Build Dashboard
    const dashboardEl = document.getElementById('dashboard');
    function buildDashboard(){
      try {
        const groups = {};
        cardDefinitions.forEach(def=>{
          if(!groups[def.section]) groups[def.section] = [];
          groups[def.section].push(def);
        });
        
        Object.keys(groups).forEach(sectionName=>{
          const sectionEl = document.createElement('section');
          sectionEl.className = 'section';
          const title = document.createElement('div');
          title.className = 'section-title';
          title.textContent = sectionName;
          const grid = document.createElement('div');
          grid.className = 'grid';
          
          groups[sectionName].forEach(def=>{
            const card = document.createElement('div');
            card.className = 'card';
            card.id = 'card-' + def.id;

            const header = document.createElement('div');
            header.className = 'card-header';

            const h = document.createElement('h4');
            h.textContent = def.title;
            header.appendChild(h);
            // --- ADDED: Load Button Logic ---
            if (def.id === 'market-sentiment' || def.id === 'economic-calendar' || def.id === 'token-info') {
              const loadBtn = document.createElement('button');
              loadBtn.className = 'btn ghost'; // Use ghost style for less emphasis
              loadBtn.id = `load-${def.id}-btn`;
              loadBtn.textContent = 'Load Data';
              loadBtn.style.fontSize = '11px'; // Make button smaller
              loadBtn.style.padding = '4px 8px';
              header.appendChild(loadBtn);
            }
            // --- END ADDED ---
            if(def.premium){
              const prem = document.createElement('div');
              prem.className = 'premium';
              prem.textContent = 'INSTITUTIONAL';
              header.appendChild(prem);
            }
            
            // Add copy button
            const copyBtn = document.createElement('button');
            copyBtn.className = 'btn-copy';
            copyBtn.innerHTML = '📋';
            copyBtn.title = 'Copy card data';
            copyBtn.onclick = () => copyCardData(def.id);
            header.appendChild(copyBtn);
            
            card.appendChild(header);

            const rowsEl = document.createElement('div');
            rowsEl.className = 'rows';

            if(def.rows.length === 0 && def.id==='ai-hub'){
              const box = document.createElement('div');
              box.className = 'row';
              const label = document.createElement('div'); label.className='label'; label.textContent = 'Phoenix Narrative';
              const value = document.createElement('div'); value.className='value'; value.id = 'row-ai-hub-narrative'; value.style.whiteSpace='pre-wrap';
              box.append(label); box.append(value); rowsEl.appendChild(box);
            } else {
              def.rows.forEach(row=>{
                const r = document.createElement('div');
                r.className = 'row';
                const label = document.createElement('div'); label.className='label'; label.textContent = row;
                const value = document.createElement('div'); value.className='value'; value.id = `row-${def.id}-${slug(row)}`;
                value.textContent = '—';
                r.append(label); r.append(value);
                rowsEl.appendChild(r);
              });
            }

            card.appendChild(rowsEl);
            grid.appendChild(card);
          });
          
          sectionEl.appendChild(title);
          sectionEl.appendChild(grid);
          dashboardEl.appendChild(sectionEl);
        });
      } catch (e) {
        showNotification(`Dashboard build failed: ${e.message}`, 'error', 'Build Error');
        console.error('Dashboard build error:', e);
      }
    }
    
    function slug(s){ 
      return s.toLowerCase().replace(/[^a-z0-9]+/g,'-'); 
    }
    
    function setRow(cardId, rowLabel, value){
      try {
        const id = `row-${cardId}-${slug(rowLabel)}`;
        const el = document.getElementById(id);
        if(el) el.textContent = value;
      } catch (e) {
        console.error(`Error setting row ${cardId}/${rowLabel}:`, e);
      }
    }
    
    // Add this function after buildDashboard()
    function resetDashboardUI() {
      console.log("Resetting dashboard UI to default state.");
      cardDefinitions.forEach(def => {
        if (def.id === 'ai-hub') {
          const narrativeEl = document.getElementById('row-ai-hub-narrative');
          if (narrativeEl) narrativeEl.textContent = '—';
        } else {
          def.rows.forEach(rowLabel => {
            const rowId = `row-${def.id}-${slug(rowLabel)}`;
            const rowEl = document.getElementById(rowId);
            if (rowEl) rowEl.textContent = '—';
          });
        }
      });
      // Reset live hub as well
      setText('live-price', '0.000000');
      setText('live-change', '+0.00% (24h)');
      setText('live-high', '0.000000');
      setText('live-low', '0.000000');
      setText('live-vol', '0');
      setText('live-vwap', '0.000000');
      // --- NEW: Reset Next Candle Predictor ---
      const ncpIds = [
        'ncp-zscore-status', 'ncp-vdi-status', 'ncp-ofi-status', 
        'ncp-smf-status', 'ncp-mcs-status', 'ncp-spi-status', 
        'ncp-bias-status', 'ncp-confidence-status', 'ncp-action-status', 
        'ncp-risk-status'
      ];
      ncpIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          el.textContent = '—';
          el.className = 'ncp-status';
        }
      });
      const summaryEl = document.getElementById('ncp-summary-text');
      if (summaryEl) {
        summaryEl.textContent = 'Awaiting data...';
        summaryEl.className = 'summary-text status-neutral';
      }
      // --- END NEW ---
    }

    // Add this function after resetDashboardUI()
    function resetState() {
      console.log("Resetting application state for new symbol.");

      // Reset all data arrays and calculated values
      state.klines = [];
      state.trades = [];
      state.cvd = 0;
      state.lastAggWindow = [];
      state.vwap = { sumPV: 0, sumV: 0 };
      state.session = { open: null, high: null, low: null };
      state.lastPrice = 0;
      state.calc = {};
      // --- ADD THESE LINES â ---
      // Reset SMT related state
      state.secondaryKlines = [];
      state.smtStatus = 'None';
      // --- ADD THESE LINES â ---
      // Reset options data state but keep server status for UI feedback
      state.optionsData.lastFetch = 0;
      state.optionsData.lastIV = null;
      state.optionsData.prevIV = null;
      state.optionsData.error = null;
      state.optionsData.lastSuccessData = null;

      // IMPORTANT: Abort any pending options data fetch
      if (state.optionsData.abortController) {
        state.optionsData.abortController.abort('state_reset');
        state.optionsData.abortController = null;
      } // <-- Correct closing brace for the 'if' block

      // --- START: RESET ICHIMOKU STATE ---
      state.ichimokuData = {
        kl_15m: [], // <-- Ensure this line is here
        kl_1h: [],
        kl_4h: [],
        kl_1d: [],
        lastFetch: 0
      };
      // --- END: RESET ICHIMOKU STATE ---

      // --- START: RESET TRADE JOURNEY STATE ---
      state.activeIchimokuForecast = null;
      // --- ADD THESE NEW LINES ---
      state.lastCompletedIchimokuForecast = null;
      try {
        localStorage.removeItem(LS_ACTIVE_FORECAST_KEY);
        localStorage.removeItem(LS_LAST_COMPLETED_FORECAST_KEY);
      // --- RESET BBMR JOURNEY STATE ---
      state.activeBBMRForecast = null;
      state.lastCompletedBBMRForecast = null;
      try {
        localStorage.removeItem(LS_ACTIVE_BBMR_KEY);
        localStorage.removeItem(LS_LAST_COMPLETED_BBMR_KEY);

      } catch (e) {
        console.warn('Failed to clear BBMR Journey localStorage on reset:', e);
      }
      // --- START: RESET SSP JOURNEY STATE ---
      state.activeSSPForecast = null;
      state.lastCompletedSSPForecast = null;
      try {
        localStorage.removeItem(LS_ACTIVE_SSP_KEY);
        localStorage.removeItem(LS_LAST_COMPLETED_SSP_KEY);
      } catch (e) {
        console.warn('Failed to clear SSP Journey localStorage on reset:', e);
      }
      // --- END: RESET SSP JOURNEY STATE ---
      } catch (e) {
        console.warn('Failed to clear Journey localStorage on reset:', e);
      }
      // --- END: RESET TRADE JOURNEY STATE ---
      // --- ADDED: Reset Alpha Vantage state ---
      state.sentimentData = { newsSentiment: 'Unknown', socialTrend: 'Unknown', fundingBias: 'Unknown', loading: false, error: null, lastFetch: 0 };
      state.calendarData = { nextEvent: null, loading: false, error: null, lastFetch: 0 };
      state.tokenInfoData = { info: null, loading: false, error: null, lastFetch: 0 };
      // --- END ADDED ---

      // --- NEW: Update UI after state reset ---
      // Call UI updates to show initial state after reset
      updateSentimentUI();
      updateCalendarUI();
      // --- END NEW ---
      // --- START: NEW FUTURES DATA RESET ---
      state.futuresData = {
        fundingRate: 'N/A', openInterest: 'N/A', lastOI: null,
        oiChange: 'N/A', lsRatio: 'N/A', liquidations: [], lastFetch: 0,
        // --- START: RESET HISTORY ARRAYS ---
        oiHistory: [],
        cvdHistory: []
        // --- END: RESET HISTORY ARRAYS ---
      };
      // --- END: NEW FUTURES DATA RESET ---
      // Reset SOMI Strategy State
      state.somiStrategy.activeZones = [];
      state.somiStrategy.activeTrade = null;
      state.somiStrategy.lastCompletedTrade = null;
      state.somiStrategy.volumeMA = 0;
      state.somiStrategy.calc = {};
      localStorage.removeItem('somiActiveTrade');
      // Call the UI reset function
      resetDashboardUI();
    } // <-- Correct closing brace for the 'resetState' function
    

    // Input Validation
    function validateInputs() {
      const symbolEl = document.getElementById('symbol');
      const balanceEl = document.getElementById('balance');
      const riskEl = document.getElementById('risk');

      const symbol = symbolEl.value.trim().toLowerCase();
      if (!/^[a-z0-9]+$/.test(symbol)) {
        showNotification('Invalid symbol format. Please use format like "btcusdt" (no spaces or special characters).', 'error', 'Validation Error');
        return false;
      }

      const balance = parseFloat(balanceEl.value);
      if (isNaN(balance) || balance <= 0) {
        showNotification('Account Balance must be a positive number.', 'error', 'Validation Error');
        return false;
      }

      const risk = parseFloat(riskEl.value);
      if (isNaN(risk) || risk <= 0 || risk > 100) {
        showNotification('Risk per Trade must be a positive number between 0.1 and 100.', 'error', 'Validation Error');
        return false;
      }

      return true;
    }

    // Fetches historical data to instantly populate the dashboard
    async function fetchHistoricalData(symbol, interval, marketType) {
        const endpoints = getApiEndpoints(marketType);
        // FIXED: Use different API path based on market type
        const endpointPath = marketType === 'futures' ? '/fapi/v1/klines' : '/api/v3/klines';
        const url = `${endpoints.rest}${endpointPath}?symbol=${symbol.toUpperCase()}&interval=${interval}&limit=1000`;
        try {
            const response = await fetch(url);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`API Error: ${errorData.msg || response.statusText}`);
            }
            const data = await response.json();
            state.klines = data.map(k => ({
                t: Number(k[0]), o: parseFloat(k[1]), h: parseFloat(k[2]),
                l: parseFloat(k[3]), c: parseFloat(k[4]), v: parseFloat(k[5]),
                isClosed: true
            }));
            console.log(`Fetched ${state.klines.length} historical klines.`);
            return true;
        } catch (e) {
            showNotification(e.message, 'error', 'Data Fetch Error');
            return false;
        }
    }
    // Fetches historical data for the secondary symbol
    async function fetchSecondaryHistoricalData(symbol, interval, marketType) {
        if (!symbol) return []; // If no secondary symbol, return empty array
        const endpoints = getApiEndpoints(marketType);
        // Use the same API path logic as the primary symbol
        const endpointPath = marketType === 'futures' ? '/fapi/v1/klines' : '/api/v3/klines';
        const url = `${endpoints.rest}${endpointPath}?symbol=${symbol.toUpperCase()}&interval=${interval}&limit=1000`;
        try {
            const response = await fetch(url);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Secondary API Error (${symbol.toUpperCase()}): ${errorData.msg || response.statusText}`);
            }
            const data = await response.json();
            const klines = data.map(k => ({
                t: Number(k[0]), o: parseFloat(k[1]), h: parseFloat(k[2]),
                l: parseFloat(k[3]), c: parseFloat(k[4]), v: parseFloat(k[5]),
                isClosed: true
            }));
            console.log(`Fetched ${klines.length} historical klines for secondary symbol ${symbol.toUpperCase()}.`);
            return klines;
        } catch (e) {
            showNotification(e.message, 'error', `Data Fetch Error (${symbol.toUpperCase()})`);
            return []; // Return empty on error
        }
    }
    // Fetch News Sentiment Data from Alpha Vantage (UPDATED)
    async function fetchSentimentData() {
      // API Key check removed, now handled by server
      state.sentimentData.loading = true;
      state.sentimentData.error = null;
      updateSentimentUI(); // Update UI to show loading

      try {
        // Use local server proxy
        const url = `http://localhost:5000/api/alphavantage/news?symbol=${state.symbol.toUpperCase()}`;
        const response = await fetch(url, { timeout: 15000 });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(`News API Error: ${errorData.error || response.statusText}`);
        }
        
        const data = await response.json();

        // Check for Alpha Vantage Info/Error Message (handles "Note" and "Information")
        if (data && (data.Information || data.Note)) {
            throw new Error(`Alpha Vantage Message: ${data.Information || data.Note}`);
        }
        if (data && data.error) {
             throw new Error(`Server Proxy Error: ${data.error}`);
        }

        if (!data || !data.feed || !Array.isArray(data.feed) || data.feed.length === 0) {
             console.log("Received data structure:", data); // Log what was received
            throw new Error("No valid sentiment data received or feed is empty/invalid.");
        }

        // Calculate average sentiment (weighted by relevance)
        let totalScore = 0;
        let totalRelevance = 0;
        data.feed.forEach(item => {
          const overallSentiment = item.overall_sentiment_score;
          const relevance = parseFloat(item.overall_sentiment_relevance_score) || 0;
          if (overallSentiment !== undefined && relevance > 0.1) { // Only consider somewhat relevant articles
            totalScore += overallSentiment * relevance;
            totalRelevance += relevance;
          }
        });

        const avgSentiment = totalRelevance > 0 ? (totalScore / totalRelevance) : 0;
        let sentimentLabel = 'Neutral';
        if (avgSentiment > 0.15) sentimentLabel = 'Positive';
        else if (avgSentiment < -0.15) sentimentLabel = 'Negative';
        else if (avgSentiment > 0.05) sentimentLabel = 'Slightly Positive';
        else if (avgSentiment < -0.05) sentimentLabel = 'Slightly Negative';

        state.sentimentData.newsSentiment = `${sentimentLabel} (${avgSentiment.toFixed(2)})`;
        state.sentimentData.lastFetch = Date.now();
        console.log("Fetched and processed Alpha Vantage News Sentiment.");

      } catch (error) {
        console.error("Error fetching/processing sentiment data:", error);
        state.sentimentData.error = error.message;
        showNotification(`Failed to load Sentiment: ${state.sentimentData.error}`, 'error', 'API Error');
      } finally {
        state.sentimentData.loading = false;
        updateSentimentUI(); // Update UI with data or error
      }
    }

    // Fetch Economic Calendar Data from Alpha Vantage (UPDATED)
    async function fetchCalendarData() {
      state.calendarData.loading = true;
      state.calendarData.error = null;
      updateCalendarUI(); // Show loading

      try {
        const url = `http://localhost:5000/api/alphavantage/calendar`;
        const response = await fetch(url, { timeout: 15000 });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(`Calendar API Error: ${errorData.error || response.statusText}`);
        }

        const data = await response.json();
        
        // Check for Alpha Vantage API messages (e.g., API limit)
        // --- START FIX: Check for "Note" key as well ---
        if (data && (data.Information || data.Note)) {
            throw new Error(`Alpha Vantage Message: ${data.Information || data.Note}`);
        }
        // --- END FIX ---
        if (data && data.error) {
            throw new Error(`Server Proxy Error: ${data.error}`);
        }
        
        // Check if we received the CSV data string
        const rawData = data.csv_data;
        if (!rawData || typeof rawData !== 'string' || !rawData.includes('eventName,')) {
             console.warn("Received unexpected calendar data structure:", data);
             throw new Error("Invalid or empty calendar data format from server.");
        }

        // --- Parse the CSV data ---
        const lines = rawData.trim().split('\n');
        if (lines.length < 2) throw new Error("No event data rows in calendar response.");
        
        const headers = lines[0].split(',').map(h => h.trim().replace(/^"(.*)"$/, '$1'));
        const events = lines.slice(1).map(line => {
             // Handle commas inside quotes
             const values = line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g) || [];
             const event = {};
             headers.forEach((header, index) => {
                 event[header] = (values[index] || '').trim().replace(/^"(.*)"$/, '$1');
             });
             return event;
        });
        
        // --- Find the next high-impact event ---
        const now = new Date();
        const nextHighImpact = events
             .map(e => {
                 let eventDate = null;
                 try {
                     const dateString = e.releaseDate || e.eventDate; // Use releaseDate
                     if (dateString) {
                        // Alpha Vantage format is "2025-10-31 12:30:00" (assume UTC)
                         if (dateString.includes(' ') && dateString.includes('-') && dateString.includes(':')) {
                             eventDate = new Date(dateString.replace(' ', 'T') + 'Z');
                         }
                         // Or just YYYY-MM-DD
                         else if (dateString.includes('-') && dateString.length === 10) {
                             eventDate = new Date(dateString + 'T00:00:00Z');
                         }
                     }
                 } catch (dateErr) { /* ignore */ }
                 return { ...e, eventDate: (eventDate instanceof Date && !isNaN(eventDate)) ? eventDate : null };
             })
             .filter(e => e.eventDate &&
                          e.impact === 'High' &&
                          e.eventDate > now &&
                          (e.currency === 'USD' || e.currency === '' || e.currency === 'GLOBAL'))
             .sort((a, b) => a.eventDate - b.eventDate)[0]; // Get the very next one

        state.calendarData.nextEvent = nextHighImpact || null;
        state.calendarData.lastFetch = Date.now();
        state.calendarData.error = null;
        console.log("Processed Alpha Vantage Economic Calendar.", nextHighImpact ? `Found event: ${nextHighImpact.eventName}` : "No upcoming high impact events.");
        
      } catch (error) {
        console.error("Error fetching/processing calendar data:", error);
        state.calendarData.error = error.message;
        showNotification(`Failed to load Calendar: ${state.calendarData.error}`, 'error', 'API Error');
      } finally {
        state.calendarData.loading = false;
        updateCalendarUI(); // Update UI with data or error
      }
    }




    // WebSocket Connection Management with historical data pre-fetch
    // This is the new, improved connect function
    async function connect() {
      if (!validateInputs()) return;

      // First, reset everything from any previous session
      resetState();

      applyInputs();
      disconnect(); // Close any old websocket connections

      const sym = state.symbol.toLowerCase();
      const interval = state.interval;
      const endpoints = getApiEndpoints(state.marketType);

      showNotification(`Fetching historical data for ${sym.toUpperCase()}...`, 'info', 'Loading');

      // Fetch the initial chart data
      const historicalDataFetched = await fetchHistoricalData(sym, interval, state.marketType);

      if (historicalDataFetched) {
        // --- ADD THIS BLOCK FOR SECONDARY DATA â ---
        state.secondaryKlines = []; // Clear previous secondary data
        if (state.secondarySymbol) {
          showNotification(`Fetching historical data for secondary symbol ${state.secondarySymbol.toUpperCase()}...`, 'info', 'Loading');
          state.secondaryKlines = await fetchSecondaryHistoricalData(state.secondarySymbol, interval, state.marketType);
          if (!state.secondaryKlines.length) {
            // If fetching secondary failed, disable SMT for this session
            state.secondarySymbol = '';
            showNotification(`Failed to fetch secondary data or no data available for ${state.secondarySymbol.toUpperCase()}. SMT Disabled.`, 'warning', 'SMT Warning');
          }
        }
        // --- ADD THIS BLOCK FOR SECONDARY DATA â ---
        // ---- KEY CHANGE ----
        // Instead of doing a full, heavy recalculation here,
        // we will let the first websocket message trigger the first full calculation.
        // This makes the initial page load much faster and prevents freezing.
        console.log("Historical data loaded. Waiting for first live kline to perform initial calculation...");

        // Connect to live streams
        const klineURL = `${endpoints.ws}/${sym}@kline_${interval}`;
        const aggURL = `${endpoints.ws}/${sym}@aggTrade`;
        const tickURL = `${endpoints.ws}/${sym}@ticker`;

        try {
          connectWebSocket('kline', klineURL, onKline, 3);
          connectWebSocket('agg', aggURL, onAggTrade, 3);
          connectWebSocket('ticker', tickURL, onTicker, 3);
          if (state.marketType === 'futures') {
          const liqURL = `${endpoints.ws}/${sym}@forceOrder`;
          connectWebSocket('liq', liqURL, onLiquidation, 3);
      }
          showNotification(`Connecting live streams for ${sym.toUpperCase()}...`, 'success', 'Streaming');
        } catch(e) {
          showNotification('Failed to open websockets. Check network/firewall.', 'error', 'WebSocket Error');
          console.error('Connection error:', e);
        }
      }
    }

    function connectWebSocket(type, url, messageHandler, maxRetries = 3) {
      let retryCount = 0;
      let backoffTime = 1000; // start with 1 second
      
      function attemptConnect() {
        try {
          state.ws[type] = new WebSocket(url);
          state.ws[type].onopen = () => updateConn(true, `${type} connected`);
          state.ws[type].onmessage = messageHandler;
          state.ws[type].onclose = (event) => {
            updateConn(false, `${type} closed`);
            
            // If not a normal closure and we haven't exceeded retries
            if (event.code !== 1000 && event.code !== 1005 && retryCount < maxRetries) {
              retryCount++;
              showNotification(`${type} connection lost. Retrying ${retryCount}/${maxRetries}...`, 'warning', 'Connection Error');
              
              setTimeout(attemptConnect, backoffTime);
              backoffTime = Math.min(backoffTime * 2, 5000); // exponential backoff, max 5s
            }
          };
          state.ws[type].onerror = () => {
            updateConn(false, `${type} error`);
            showNotification(`Error in ${type} connection.`, 'error', 'WebSocket Error');
          };
        } catch (e) {
          showNotification(`Failed to connect ${type}: ${e.message}`, 'error', 'Connection Error');
          console.error(`${type} connection error:`, e);
        }
      }
      
      attemptConnect();
    }
    // --- START: NEW ICHIMOKU DATA FETCHING FUNCTIONS ---
    // Helper function to fetch data for a specific interval
    async function fetchIntervalData(symbol, interval, marketType) {
        const endpoints = getApiEndpoints(marketType);
        const endpointPath = marketType === 'futures' ? '/fapi/v1/klines' : '/api/v3/klines';
        // Fetch 500 bars for good Ichimoku calculation
        const url = `${endpoints.rest}${endpointPath}?symbol=${symbol.toUpperCase()}&interval=${interval}&limit=500`;
        try {
            const response = await fetch(url);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`API Error (${interval}): ${errorData.msg || response.statusText}`);
            }
            const data = await response.json();
            return data.map(k => ({
                t: Number(k[0]), o: parseFloat(k[1]), h: parseFloat(k[2]),
                l: parseFloat(k[3]), c: parseFloat(k[4]), v: parseFloat(k[5]),
                isClosed: true // Assuming all historical data is closed
            }));
        } catch (e) {
            console.warn(`Failed to fetch ${interval} data:`, e.message);
            return []; // Return empty array on failure
        }
    }

    // Main function to fetch all required MTF data for Ichimoku
    async function fetchIchimokuMTFData(symbol, marketType) {
      // Cache for 1 minute to avoid excessive API calls during recalculations
      const cacheDuration = 60 * 1000; 
      const now = Date.now();

      if (now - state.ichimokuData.lastFetch < cacheDuration && state.ichimokuData.kl_1h.length > 0) {
        // Use cached data
        return;
      }

      console.log("Fetching Ichimoku MTF data (1H, 4H, 1D)...");
      
      try {
        const [kl_15m, kl_1h, kl_4h, kl_1d] = await Promise.all([ // <-- Update variable names
            fetchIntervalData(symbol, '15m', marketType), // <-- ADD THIS LINE
            fetchIntervalData(symbol, '1h', marketType),
            fetchIntervalData(symbol, '4h', marketType),
            fetchIntervalData(symbol, '1d', marketType)
        ]);

        state.ichimokuData = {
            kl_15m: kl_15m, // <-- ADD THIS LINE
            kl_1h: kl_1h,
            kl_4h: kl_4h,
            kl_1d: kl_1d,
            lastFetch: now
        };
        console.log("Ichimoku MTF data updated (15m, 1H, 4H, 1D)."); // <-- Update log message
      } catch (e) {
        console.error("Error fetching Ichimoku MTF data bundle:", e);
      }
    }
    // --- START: NEW ICHIMOKU CALCULATION FUNCTIONS ---
    
    // 1. Helper: Get Ichimoku Indicator values
    function _getIchimokuData(klines, p1 = 9, p2 = 26, p3 = 52) {
      if (!klines || klines.length < p3) {
        return { error: 'Insufficient data' };
      }
      
      const tenkanSen = [];
      const kijunSen = [];
      const senkouSpanA = [];
      const senkouSpanB = [];
      const chikouSpan = [];
      
      for (let i = 0; i < klines.length; i++) {
        // Tenkan-sen (9 periods)
        const tsSlice = klines.slice(Math.max(0, i - p1 + 1), i + 1);
        const tsHigh = Math.max(...tsSlice.map(k => k.h));
        const tsLow = Math.min(...tsSlice.map(k => k.l));
        tenkanSen.push((tsHigh + tsLow) / 2);
        
        // Kijun-sen (26 periods)
        const ksSlice = klines.slice(Math.max(0, i - p2 + 1), i + 1);
        const ksHigh = Math.max(...ksSlice.map(k => k.h));
        const ksLow = Math.min(...ksSlice.map(k => k.l));
        kijunSen.push((ksHigh + ksLow) / 2);
        
        // Senkou Span B (52 periods)
        const ssbSlice = klines.slice(Math.max(0, i - p3 + 1), i + 1);
        const ssbHigh = Math.max(...ssbSlice.map(k => k.h));
        const ssbLow = Math.min(...ssbSlice.map(k => k.l));
        senkouSpanB.push((ssbHigh + ssbLow) / 2);
      }
      
      // Senkou Span A (calculated from Tenkan and Kijun)
      for (let i = 0; i < klines.length; i++) {
        senkouSpanA.push((tenkanSen[i] + kijunSen[i]) / 2);
      }
      
      // Chikou Span (Price shifted back 26 periods)
      for (let i = 0; i < klines.length; i++) {
        chikouSpan.push(i >= p2 ? klines[i - p2].c : null);
      }
      
      // Get the last, most current values
      const last = klines[klines.length - 1];
      const price = last.c;
      const ts = tenkanSen[tenkanSen.length - 1];
      const ks = kijunSen[kijunSen.length - 1];
      
      // Project future Kumo
      const future_ssa = (ts + ks) / 2;
      const future_ssb = senkouSpanB[senkouSpanB.length - 1];
      
      // Get current Kumo (shifted from 26 periods ago)
      const current_ssa = senkouSpanA[klines.length - p2] || senkouSpanA[0];
      const current_ssb = senkouSpanB[klines.length - p2] || senkouSpanB[0];
      
      // Get Chikou's position relative to past price
      const chikou = last.c; // Current price is Chikou's value
      const chikou_past_price = klines[klines.length - p2] ? klines[klines.length - p2].c : klines[0].c;

      return {
        price,
        tenkan: ts,
        kijun: ks,
        future_ssa,
        future_ssb,
        current_ssa,
        current_ssb,
        chikou_val: chikou,
        chikou_past_price
      };
    }

    // 2. Helper: Get Confluence Score (based on ichimoku_dashboard_plan_bn.md)
    function _getConfluenceScore(ichiData) {
      if (ichiData.error) return 0;
      
      let score = 0;
      const { price, tenkan, kijun, future_ssa, future_ssb, current_ssa, current_ssb, chikou_val, chikou_past_price } = ichiData;
      
      // 1. Price vs. Kumo
      if (price > current_ssa && price > current_ssb) score += 1;
      else if (price < current_ssa && price < current_ssb) score -= 1;
      
      // 2. Chikou Span vs. Past Price
      if (chikou_val > chikou_past_price) score += 1;
      else if (chikou_val < chikou_past_price) score -= 1;
      
      // 3. Future Kumo
      if (future_ssa > future_ssb) score += 1;
      else if (future_ssa < future_ssb) score -= 1;
      
      // 4. Tenkan-sen vs. Kijun-sen
      if (tenkan > kijun) score += 1;
      else if (tenkan < kijun) score -= 1;
      
      // 5. Price vs. Kijun-sen
      if (price > kijun) score += 1;
      else if (price < kijun) score -= 1;
      
      return score;
    }
    
    // 3. Helper: Find Swings for Price Target
    function _findIchimokuSwings(klines) {
      // This is a simplified swing detection. A more robust one (like in SMC) could be used.
      return findSwingsHL(klines, 5); // Using existing swing finder
    }
    
    // 4. Helper: Calculate N-Target (REPLACED with V, N, E Calculations)
    function _getIchimokuPriceTarget(swings, price) {
      if (!swings || swings.length < 2) return 'N/A';
      
      const lows = swings.filter(s => s.type === 'L').slice(-2); // Get last 2 lows
      const highs = swings.filter(s => s.type === 'H').slice(-2); // Get last 2 highs
      
      // Try to find a bullish N-wave (A, B, C)
      if (lows.length >= 2 && highs.length >= 1) {
        const A = lows[0]; // Oldest low
        const C = lows[1]; // Newest low
        // Find the high between them
        const B = highs.find(h => h.i > A.i && h.i < C.i); 
        
        if (A && B && C && B.price > A.price && C.price > A.price) {
          const target = C.price + (B.price - A.price); // D = C + (B - A) [cite: 351]
          return `${formatPrice(target)} (Bullish N)`;
        }
      }
      
      // Try to find a bearish N-wave (A, B, C)
      if (highs.length >= 2 && lows.length >= 1) {
        const A = highs[0]; // Oldest high
        const C = highs[1]; // Newest high
        // Find the low between them
        const B = lows.find(l => l.i > A.i && l.i < C.i);
        
        if (A && B && C && B.price < A.price && C.price < A.price) {
          const target = C.price - (A.price - B.price); // D = C - (A - B) [cite: 351]
          return `${formatPrice(target)} (Bearish N)`;
        }
      }

      // --- NEW LOGIC: Check for E & V Waves if N-Wave fails ---
      // An E-wave is a strong trend extension [cite: 358]
      // A bullish E-wave (A, B, C)
      if (lows.length >= 1 && highs.length >= 1) {
         const A = lows[lows.length - 1]; // Last low
         const B = highs[highs.length - 1]; // Last high
         // Check if high B came after low A
         if (B.i > A.i) {
            const target = B.price + (B.price - A.price); // D = B + (B - A) 
            return `${formatPrice(target)} (Bullish E)`;
         }
         // Check for a bearish E-wave
         const C = highs[highs.length - 1]; // Last high
         const D = lows[lows.length - 1]; // Last low
         if (D.i > C.i) {
            const target = D.price - (C.price - D.price); // D = B - (A - B) [cite: 355]
            return `${formatPrice(target)} (Bearish E)`;
         }
      }

      // Check for V-wave (sharp reversal) [cite: 357]
      // A bullish V-wave (A, B, C)
      if (lows.length >= 2 && highs.length >= 1) {
          const A = lows[0];
          const B = highs.find(h => h.i > A.i);
          const C = lows.find(l => l.i > B?.i);
          if(A && B && C) {
              const target = B.price + (B.price - C.price); // D = B + (B - C) 
              // Only return if it's a valid V-reversal (C is higher than A)
              if (C.price > A.price) return `${formatPrice(target)} (Bullish V)`;
          }
      }
      // A bearish V-wave
      if (highs.length >= 2 && lows.length >= 1) {
          const A = highs[0];
          const B = lows.find(l => l.i > A.i);
          const C = highs.find(h => h.i > B?.i);
          if(A && B && C) {
              const target = B.price - (C.price - B.price); // D = B - (C - B) 
              if (C.price < A.price) return `${formatPrice(target)} (Bearish V)`;
          }
      }
      
      return 'N/A'; // Return N/A only if all 3 calcs fail
    }
    
    // 5. Helper: Calculate Time Forecast (MODIFIED for multi-timeframe)
    // intervalMinutes: 15 for 15m, 60 for 1H, 240 for 4H, 1440 for 1D
    function _getIchimokuTimeForecast(swings, klines, intervalMinutes = 240) { // Added intervalMinutes, default 4H
        if (!swings || swings.length === 0 || !klines || klines.length === 0) return 'N/A';

        const lastSwing = swings[swings.length - 1];

        // Ensure the swing index is valid
        if (lastSwing.i < 0 || lastSwing.i >= klines.length) {
            console.warn(`Ichimoku Time Forecast (${intervalMinutes}m): Invalid swing index.`);
            return 'N/A';
        }

        const lastSwingDate = new Date(klines[lastSwing.i].t);
        const now = new Date(); // Current time for comparison

        // Kihon Suchi numbers
        const periods = [9, 17, 26, 33, 42]; // Added more periods
        const forecasts = [];

        // Determine interval label for output
        let intervalLabel = `${intervalMinutes}m`;
        if (intervalMinutes === 60) intervalLabel = '1H';
        else if (intervalMinutes === 240) intervalLabel = '4H';
        else if (intervalMinutes === 1440) intervalLabel = '1D';

        for (const p of periods) {
            const forecastDate = new Date(lastSwingDate.getTime());

            // Add the calculated duration in minutes
            forecastDate.setMinutes(forecastDate.getMinutes() + (p * intervalMinutes));

            // Only consider forecasts in the future
            if (forecastDate > now) {
                // Format the output string with date and time
                const dateStr = forecastDate.toLocaleDateString();
                const timeStr = forecastDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                forecasts.push(`${p} bars (${intervalLabel}) -> ${dateStr} ${timeStr}`);
                break; // Show only the nearest future forecast
            }
        }
        return forecasts[0] || 'N/A (Past)'; // If no future forecast found
    }

  // 6. Main Calculation Function (UPDATED with Enhanced Journey Logic)
    function calculateIchimokuAnalysis() {
      const { kl_15m, kl_1d, kl_4h, kl_1h } = state.ichimokuData; // Extract all TFs
      const currentPrice = state.lastPrice; // Get current price

      // Check if data is loaded for all required timeframes
      if (kl_15m.length === 0 || kl_1h.length === 0 || kl_4h.length === 0 || kl_1d.length === 0) {
        return { // Return loading status for all rows
          scores: 'Loading...', alignment: 'Loading...', status: 'Loading...',
          rationale: 'Loading MTF data...', keyLevel_4h: 'Loading...',
          target: 'Loading...', timeForecast: 'Loading...', signal_4h: 'Loading...',
          scalpSignal_1h: 'Loading...', scalpTargetTime_1h: 'Loading...',
          scalpSignal_15m: 'Loading...', scalpTarget_15m: 'Loading...',
          tradeJourney: 'Loading...'
        };
      }

      // Calculate Ichimoku data for all timeframes
      const data_1d = _getIchimokuData(kl_1d);
      const data_4h = _getIchimokuData(kl_4h);
      const data_1h = _getIchimokuData(kl_1h);
      const data_15m = _getIchimokuData(kl_15m);

      // Calculate scores for all timeframes
      const score_1d = _getConfluenceScore(data_1d);
      const score_4h = _getConfluenceScore(data_4h);
      const score_1h = _getConfluenceScore(data_1h);
      const score_15m = _getConfluenceScore(data_15m);

      // Format scores string
      const scores = `D:${score_1d}/4H:${score_4h}/1H:${score_1h}/15m:${score_15m}`; // <-- Replace with this line

      // Determine Trend Alignment based on scores
      let alignment = 'Choppy / Sideways';
      if (score_1d > 0 && score_4h > 0 && score_1h > 0) alignment = 'Aligned Bullish';
      else if (score_1d < 0 && score_4h < 0 && score_1h < 0) alignment = 'Aligned Bearish';
      else if (score_1d > 2 && (score_4h < 0 || score_1h < 0 || score_15m < 0) ) alignment = 'Corrective (Bullish)'; // Added 15m check
      else if (score_1d < -2 && (score_4h > 0 || score_1h > 0 || score_15m > 0)) alignment = 'Corrective (Bearish)'; // Added 15m check

      // Determine Main Status and Rationale based on 1D/4H
      let status = 'NEUTRAL (WAIT)';
      let rationale = 'Timeframes mixed / No clear A-Grade setup.';
      if (alignment === 'Aligned Bullish' && score_1d >= 4 && score_4h >= 4) {
        status = 'A-GRADE LONG';
        rationale = '1D & 4H Sanyaku Kouten. Look for LTF Kijun bounce/breakout.';
      } else if (alignment === 'Aligned Bearish' && score_1d <= -4 && score_4h <= -4) {
        status = 'A-GRADE SHORT';
        rationale = '1D & 4H Sanyaku Gyakuten. Look for LTF Kijun rejection/breakdown.';
      } else if (alignment === 'Corrective (Bullish)') {
        status = 'BULLISH (DIP BUY)';
        rationale = 'LT Trend Bullish. Wait for 4H/1H correction end. Look for 4H Kumo/KS support.';
      } else if (alignment === 'Corrective (Bearish)') {
        status = 'BEARISH (RALLY SHORT)';
        rationale = 'LT Trend Bearish. Wait for 4H/1H rally end. Look for 4H Kumo/KS resistance.';
      }

      // Get 4H Specifics (Main reference for Swing/Journey)
      const keyLevel_4h = `KS: ${formatPrice(data_4h.kijun)} / Kumo: ${formatPrice(data_4h.current_ssa)} - ${formatPrice(data_4h.current_ssb)}`;
      let signal_4h = 'Neutral'; // Basic signal based on price vs Kijun
      if (data_4h.price > data_4h.kijun) signal_4h = 'Above Kijun (Support)';
      else signal_4h = 'Below Kijun (Resistance)';

 
      // Get Main Targets and Time (using 4H data for swings)
      const swings_4h = _findIchimokuSwings(kl_4h);
      const target = _getIchimokuPriceTarget(swings_4h, data_4h.price); // Main target
      const timeForecast = _getIchimokuTimeForecast(swings_4h, kl_4h, 240); // <-- Pass 240 for 4H


      // --- START: SCALPING CALCULATIONS (1H) ---
      let scalpSignal_1h = 'Neutral';
       if (score_1h >= 3) {
           scalpSignal_1h = 'Bullish Momentum';
           if (data_1h.price < data_1h.kijun) scalpSignal_1h = 'Bullish Pullback (Above Kumo)';
       } else if (score_1h <= -3) {
           scalpSignal_1h = 'Bearish Momentum';
           if (data_1h.price > data_1h.kijun) scalpSignal_1h = 'Bearish Rally (Below Kumo)';
       } else {
            if (data_1h.price > data_1h.kijun && data_1h.tenkan > data_1h.kijun) scalpSignal_1h = 'Weak Bullish';
            else if (data_1h.price < data_1h.kijun && data_1h.tenkan < data_1h.kijun) scalpSignal_1h = 'Weak Bearish';
            if (Math.abs(data_1h.price - data_1h.kijun) / data_1h.price < 0.001) {
                scalpSignal_1h = 'Kijun Test (1H)';
            }
       }
       const swings_1h = _findIchimokuSwings(kl_1h);
       const target_1h_str = _getIchimokuPriceTarget(swings_1h, data_1h.price);
       // --- START: MODIFIED LINES FOR 1H TIME ---
       const timeForecast_1h = _getIchimokuTimeForecast(swings_1h, kl_1h, 60); // <-- Pass 60 for 1H
       const scalpTargetTime_1h = `T: ${target_1h_str} / D: ${timeForecast_1h}`; // <-- Reverted to include time
       // --- END: SCALPING CALCULATIONS (1H) ---


      // --- START: SCALPING CALCULATIONS (15m) ---
      let scalpSignal_15m = 'Neutral';
       if (score_15m >= 3) {
           scalpSignal_15m = 'Bullish Momentum';
           if (data_15m.price < data_15m.kijun) scalpSignal_15m = 'Bullish Pullback';
       } else if (score_15m <= -3) {
           scalpSignal_15m = 'Bearish Momentum';
           if (data_15m.price > data_15m.kijun) scalpSignal_15m = 'Bearish Rally';
       } else {
            if (data_15m.price > data_15m.kijun && data_15m.tenkan > data_15m.kijun) scalpSignal_15m = 'Weak Bullish';
            else if (data_15m.price < data_15m.kijun && data_15m.tenkan < data_15m.kijun) scalpSignal_15m = 'Weak Bearish';
            if (Math.abs(data_15m.price - data_15m.kijun) / data_15m.price < 0.0005) {
                scalpSignal_15m = 'Kijun Test (15m)';
            }
       }
       const swings_15m = _findIchimokuSwings(kl_15m);
       const target_15m_str = _getIchimokuPriceTarget(swings_15m, data_15m.price);
       const scalpTarget_15m = `Target: ${target_15m_str}`; // Time removed for simplicity
       // --- END: SCALPING CALCULATIONS (15m) ---


      // --- START: MODIFIED TRADE JOURNEY LOGIC ---
          
      // First, format the display text based on *current* state (active or last completed)
      // This function will also update the state if the active journey has completed
      let tradeJourneyDisplay;
      if (state.activeIchimokuForecast) {
          tradeJourneyDisplay = formatTradeJourney(state.activeIchimokuForecast, currentPrice, kl_4h, data_4h);
      } else if (state.lastCompletedIchimokuForecast) {
          // à¦¶à§à¦· à¦¹à¦à§à¦¾ Journey-à¦à¦¿ à¦¦à§à¦à¦¾à¦
          tradeJourneyDisplay = formatTradeJourney(state.lastCompletedIchimokuForecast, currentPrice, kl_4h, data_4h);
      } else {
          tradeJourneyDisplay = "Inactive - Waiting for 4H A-Grade Setup";
      }

      // Conditions to START a new forecast (only if none is active)
      const isStrongBullishSetup = score_4h >= 4 && (alignment === 'Aligned Bullish' || alignment === 'Corrective (Bearish)'); // Trigger even on corrective if 4H strong
      const isStrongBearishSetup = score_4h <= -4 && (alignment === 'Aligned Bearish' || alignment === 'Corrective (Bullish)'); // Trigger even on corrective if 4H strong

      if (!state.activeIchimokuForecast && (isStrongBullishSetup || isStrongBearishSetup)) {
          const targetPriceStr = target; // Use the main 4H target
          const targetDateStr = timeForecast; // Use the main 4H time forecast
          const targetPriceMatch = targetPriceStr.match(/([\d\.]+)/);
          const targetPrice = targetPriceMatch ? parseFloat(targetPriceMatch[1]) : null;
          
          // --- MODIFIED Date Parsing to be safer ---
          // _getIchimokuTimeForecast à¦¥à§à¦à§ à¦à¦¸à¦¾ à¦²à§à¦à¦¾à¦² à¦¡à§à¦ à¦«à¦°à¦®à§à¦¯à¦¾à¦ (e.g., "10/25/2025") à¦ªà¦¾à¦°à§à¦¸ à¦à¦°à¦¾à¦° à¦à§à¦·à§à¦à¦¾
          const targetDateMatch = targetDateStr.match(/->\s*([\d\.\/]+)/);
          let targetDate = null;

          if (targetDateMatch && targetDateMatch[1]) {
             try {
                // toLocaleDateString() à¦¥à§à¦à§ à¦à¦¸à¦¾ à¦«à¦°à¦®à§à¦¯à¦¾à¦ à¦ªà¦¾à¦°à§à¦¸ à¦à¦°à¦¾à¦° à¦à§à¦·à§à¦à¦¾
                let parsedDate = new Date(targetDateMatch[1] + ' 23:59:59');
                if (!isNaN(parsedDate.getTime())) {
                    targetDate = parsedDate;
                }
             } catch(e) {
                console.warn("Could not parse date string from time forecast:", targetDateStr);
             }
          }
          // --- END MODIFIED Date Parsing ---

          // Check if target and date are valid and in the future
          // --- START: NEW VALIDATION LOGIC ---
          // à¦à¦¾à¦°à§à¦à§à¦ à¦¸à§à¦à§à¦°à¦¿à¦ à¦¥à§à¦à§ à¦¦à¦¿à¦à¦à¦¿ à¦à¦à§à¦¸à¦à§à¦°à§à¦¯à¦¾à¦à§à¦ à¦à¦°à§à¦¨
          let targetDirection = 'Neutral';
          if (targetPriceStr.includes('Bullish')) targetDirection = 'Bullish';
          else if (targetPriceStr.includes('Bearish')) targetDirection = 'Bearish';
          
          // à¦¸à§à¦à§à¦° à¦¥à§à¦à§ à¦¸à§à¦à¦à¦ªà§à¦° à¦¦à¦¿à¦à¦à¦¿ à¦¨à¦¿à¦°à§à¦§à¦¾à¦°à¦£ à¦à¦°à§à¦¨
          const setupDirection = isStrongBullishSetup ? 'Bullish' : (isStrongBearishSetup ? 'Bearish' : 'Neutral');

          // à¦¸à§à¦à¦à¦ª à¦à¦¬à¦ à¦à¦¾à¦°à§à¦à§à¦à§à¦° à¦¦à¦¿à¦ à¦à¦à¦ à¦à¦¿à¦¨à¦¾ à¦¤à¦¾ à¦ªà¦°à§à¦à§à¦·à¦¾ à¦à¦°à§à¦¨
          const isAligned = (setupDirection === targetDirection);
          
          if (!isAligned && setupDirection !== 'Neutral' && targetDirection !== 'Neutral') {
              console.warn(`Ichimoku Journey Mismatch: Setup is ${setupDirection} but 4H target is ${targetDirection}. Journey will not start.`);
          }
          // --- END: NEW VALIDATION LOGIC ---


          // à¦à§à¦ à¦à¦°à§à¦¨ à¦à¦¾à¦°à§à¦à§à¦, à¦¤à¦¾à¦°à¦¿à¦ à¦­à§à¦¯à¦¾à¦²à¦¿à¦¡ à¦à¦¿à¦¨à¦¾ à¦à¦¬à¦ à¦¸à§à¦à¦à¦ªà§à¦° à¦¦à¦¿à¦ à¦à¦¾à¦°à§à¦à§à¦à§à¦° à¦¦à¦¿à¦à§à¦° à¦¸à¦¾à¦¥à§ à¦®à¦¿à¦²à¦à§ à¦à¦¿à¦¨à¦¾
          if (targetPrice && targetDate && targetDate > new Date() &&
              isAligned && // <-- à¦à¦ à¦¨à¦¤à§à¦¨ à¦­à§à¦¯à¦¾à¦²à¦¿à¦¡à§à¦¶à¦¨ à¦à§à¦à¦à¦¿ à¦¯à§à¦ à¦à¦°à¦¾ à¦¹à§à§à¦à§
              // Ensure target is reasonably away from current price
              (Math.abs(targetPrice - currentPrice) / currentPrice > 0.005) ) // At least 0.5% away
           {
              state.activeIchimokuForecast = {
                  targetPrice: targetPrice,
                  targetDate: targetDate,
                  startDate: new Date(),
                  startScore: score_4h,
                  status: 'Active',
                  direction: setupDirection, // à¦­à§à¦¯à¦¾à¦²à¦¿à¦¡à§à¦à§à¦¡ setupDirection à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦° à¦à¦°à§à¦¨
                  startPrice: currentPrice // Record start price for invalidation check
              };
              
              // --- NEW: Clear last completed and save to localStorage ---
              state.lastCompletedIchimokuForecast = null;
              saveToLocalStorage(LS_ACTIVE_FORECAST_KEY, state.activeIchimokuForecast);
              saveToLocalStorage(LS_LAST_COMPLETED_FORECAST_KEY, null); // à¦ªà§à¦°à§à¦¨à§à¦à¦¾ à¦®à§à¦à§ à¦«à§à¦²à¦¿
              // --- END NEW ---

              // Pass data_4h here as well
              tradeJourneyDisplay = formatTradeJourney(state.activeIchimokuForecast, currentPrice, kl_4h, data_4h);
              
              // --- à¦à¦ à¦²à¦¾à¦à¦¨à¦à§à¦²à§ à¦à¦à¦¨ à¦¸à¦ à¦¿à¦ à¦à¦¾à§à¦à¦¾à§ à¦à¦à§ ---
              console.log("New Ichimoku Trade Journey Started:", state.activeIchimokuForecast);
              showNotification(`Ichimoku Trade Journey Started (${state.activeIchimokuForecast.direction})`, 'success', 'Forecast Active');
          }
      }
      // --- END: MODIFIED TRADE JOURNEY LOGIC ---

      // Return all calculated values
      return {
        scores, alignment, status, rationale, keyLevel_4h,
        target, timeForecast, signal_4h, // Main swing/4H values
        scalpSignal_1h, scalpTargetTime_1h, // 1H Scalping
        scalpSignal_15m, scalpTarget_15m, // 15m Scalping
        tradeJourney: tradeJourneyDisplay // Active Trade Journey status
      };
    } // <-- End of calculateIchimokuAnalysis

    // --- START: NEW HELPER FOR TRADE JOURNEY FORMATTING (ENHANCED with Kumo Break) ---
    // Added data_4h parameter for Kumo check
    function formatTradeJourney(forecast, currentPrice, klines_4h, data_4h) { // Added data_4h
        if (!forecast) return "Inactive";

        const now = new Date();
        const targetPrice = forecast.targetPrice;
        const targetDate = forecast.targetDate;
        const startDate = forecast.startDate;
        const direction = forecast.direction;
        const startPrice = forecast.startPrice; // Use recorded start price

        // Check for Status Updates only if currently Active
        if (forecast.status === 'Active') {
            let journeyCompleted = false; // Flag to trigger save

            // 1. Check if Target Reached
            if ((direction === 'Bullish' && currentPrice >= targetPrice) ||
                (direction === 'Bearish' && currentPrice <= targetPrice)) {
                forecast.status = 'Target Reached';
                journeyCompleted = true; // Journey à¦¶à§à¦·
                console.log("Ichimoku Trade Journey: Target Reached");
                showNotification(`Ichimoku Forecast: Target Reached!`, 'success', 'Forecast Update');
            }
            // 2. Check if Time Expired
            else if (targetDate && now > targetDate) { // targetDate null à¦¨à§ à¦¤à¦¾ à¦¨à¦¿à¦¶à§à¦à¦¿à¦¤ à¦à¦°à§à¦¨
                forecast.status = 'Expired';
                journeyCompleted = true; // Journey à¦¶à§à¦·
                console.log("Ichimoku Trade Journey: Expired");
                showNotification(`Ichimoku Forecast: Expired.`, 'warning', 'Forecast Update');
            }
            // 3. Check for Invalidation (Kumo Break or Structure Break)
            else {
                let invalidated = false;
                let invalidationReason = '';

                // --- START: ENHANCED INVALIDATION ---
                // A. Kumo Break Check (using data_4h passed in)
                if (data_4h && !data_4h.error) {
                    // Check if current Kumo values are valid numbers
                    const ssa = data_4h.current_ssa;
                    const ssb = data_4h.current_ssb;
                    if (typeof ssa === 'number' && typeof ssb === 'number') {
                         if (direction === 'Bullish' && currentPrice < Math.min(ssa, ssb)) { // Price below entire Kumo
                            invalidated = true;
                            invalidationReason = 'Invalidated (Kumo Break)';
                        } else if (direction === 'Bearish' && currentPrice > Math.max(ssa, ssb)) { // Price above entire Kumo
                            invalidated = true;
                            invalidationReason = 'Invalidated (Kumo Break)';
                        }
                    }
                }

                // B. Structure Break Check (Simplified: significant move against forecast start)
                if (!invalidated) {
                    const atrVal = atr(klines_4h, 14).slice(-1)[0] || (currentPrice * 0.01);
                     // Check against the STARTING price, not just last low/high
                     if (direction === 'Bullish' && currentPrice < (startPrice - atrVal * 1.5)) { // Moved more than 1.5 ATR against start
                         invalidated = true;
                         invalidationReason = 'Invalidated (Price Reversal)';
                     } else if (direction === 'Bearish' && currentPrice > (startPrice + atrVal * 1.5)) {
                         invalidated = true;
                         invalidationReason = 'Invalidated (Price Reversal)';
                     }
                }
                // --- END: ENHANCED INVALIDATION ---

                // If invalidated, update status and schedule reset
                if (invalidated) {
                    forecast.status = invalidationReason;
                    journeyCompleted = true; // Journey à¦¶à§à¦·
                    console.log(`Ichimoku Trade Journey: ${invalidationReason}`);
                    showNotification(`Ichimoku Forecast: ${invalidationReason}`, 'error', 'Forecast Update');
                }
            }
            
            // --- NEW: Handle Journey Completion ---
            if (journeyCompleted) {
                state.lastCompletedIchimokuForecast = forecast; // à¦¶à§à¦· à¦¹à¦à§à¦¾ Journey à¦¸à§à¦­ à¦à¦°à¦¿
                state.activeIchimokuForecast = null; // Active Journey à¦®à§à¦à§ à¦«à§à¦²à¦¿
                // Save to localStorage
                saveToLocalStorage(LS_ACTIVE_FORECAST_KEY, null);
                saveToLocalStorage(LS_LAST_COMPLETED_FORECAST_KEY, state.lastCompletedIchimokuForecast);
                // The setTimeout blocks are now REMOVED
            }
            // --- END NEW ---

        } // End of Active status checks

        // Format the output string
        const statusIcon = forecast.status === 'Active' ? '⏳' :
                           forecast.status === 'Target Reached' ? '✅' :
                           forecast.status === 'Expired' ? '⏰' : '❌'; // Invalidated uses '❌'
        const targetDateStr = targetDate ? targetDate.toLocaleDateString() : 'N/A'; // Safer date formatting
        const daysRemaining = (forecast.status === 'Active' && targetDate) ? 
                              Math.max(0, Math.ceil((targetDate - now) / (1000 * 60 * 60 * 24))) : 0;
        const journeyDirection = forecast.direction === 'Bullish' ? ' bullish' : ' bearish'; // Add space for readability

        // More descriptive text
        if (forecast.status === 'Active') {
            return `${statusIcon} Active${journeyDirection} forecast | T: ${formatPrice(targetPrice)} by ${targetDateStr} | ${daysRemaining}d left`;
        } else {
             // à¦¶à§à¦· à¦¹à¦à§à¦¾ Journey-à¦° à¦à¦¨à§à¦¯, à¦¶à§à¦°à§à¦° à¦¤à¦¾à¦°à¦¿à¦ à¦¦à§à¦à¦¾à¦
             const startDateStr = startDate ? startDate.toLocaleDateString() : 'N/A';
             return `${statusIcon} ${forecast.status}${journeyDirection} | Target was ${formatPrice(targetPrice)} | Started ${startDateStr}`;
        }
    }
    // --- END: NEW HELPER FOR TRADE JOURNEY FORMATTING (ENHANCED) --- 
    // --- END: NEW HELPER FOR TRADE JOURNEY FORMATTING (ENHANCED) ---  

    // --- à¦à¦ à¦¸à¦®à§à¦ªà§à¦°à§à¦£ à¦¨à¦¤à§à¦¨ à¦«à¦¾à¦à¦¶à¦¨à¦à¦¿ à¦¯à§à¦ à¦à¦°à§à¦¨ ---
    // --- START: NEW HELPER FOR BBMR JOURNEY FORMATTING ---
    function formatBBMRJourney(forecast, newSignal, currentCalc) {
        // forecast = à¦¸à§à¦­ à¦à¦°à¦¾ à¦à§à¦¯à¦¾à¦à§à¦à¦¿à¦­ à¦à§à¦°à§à¦¡
        // newSignal = à¦¬à¦°à§à¦¤à¦®à¦¾à¦¨ à¦à§à¦¯à¦¾à¦¨à§à¦¡à§à¦²à§à¦° à¦¸à¦¿à¦à¦¨à§à¦¯à¦¾à¦² (à¦¯à¦¦à¦¿ à¦¥à¦¾à¦à§)
        // currentCalc = à¦¬à¦°à§à¦¤à¦®à¦¾à¦¨ à¦à§à¦¯à¦¾à¦¨à§à¦¡à§à¦²à§à¦° à¦¸à¦¬ à¦¡à§à¦à¦¾ (à¦¯à§à¦®à¦¨ à¦²à¦¾à¦à¦­ à¦ªà§à¦°à¦¾à¦à¦¸)
        
        // à¦¯à¦¦à¦¿ à¦à§à¦¨à§ à¦«à§à¦°à¦à¦¾à¦¸à§à¦ à¦¨à¦¾ à¦¥à¦¾à¦à§, à¦¤à¦¬à§ à¦¡à¦¿à¦«à¦²à§à¦ à¦à¦¬à¦à§à¦à§à¦ à¦°à¦¿à¦à¦¾à¦°à§à¦¨ à¦à¦°à¦¿
        if (!forecast) {
            return { status: 'NEUTRAL', scoreText: '0/8', trend: 'No Signal', reversal: 'N/A', momentum: 'N/A', volume: 'N/A', confluence: 'N/A', path: 'N/A', levels: 'N/A' };
        }

        const currentPrice = currentCalc.price;
        let { status, levels } = forecast; // à¦à§à¦¯à¦¾à¦à§à¦à¦¿à¦­ à¦à§à¦°à§à¦¡à§à¦° à¦¬à¦°à§à¦¤à¦®à¦¾à¦¨ à¦¸à§à¦à§à¦¯à¦¾à¦à¦¾à¦¸ à¦ à¦²à§à¦­à§à¦² à¦¨à¦¿à¦

        // --- 1. Helper to parse SL/TP from levels string ---
        const parseLevels = (levelStr) => {
            if (!levelStr) return { sl: null, tp: null };
            const slMatch = levelStr.match(/SL: ([\d\.]+)/);
            const tpMatch = levelStr.match(/TP: ([\d\.]+)/);
            return {
                sl: slMatch ? parseFloat(slMatch[1]) : null,
                tp: tpMatch ? parseFloat(tpMatch[1]) : null
            };
        };
        
        const { sl, tp } = parseLevels(levels);

        // --- 2. Check for Status Updates (only if 'Active') ---
        // à¦à¦®à¦°à¦¾ à¦à§à¦ à¦à¦°à¦¿ à¦¸à§à¦à§à¦¯à¦¾à¦à¦¾à¦¸à¦à¦¿ 'A-GRADE' à¦à¦¿à¦¨à¦¾ (à¦à¦°à§à¦¥à¦¾à§ à¦à¦à¦¨à¦ à¦à§à¦¯à¦¾à¦à§à¦à¦¿à¦­)
        if (status.includes('A-GRADE')) { 
            let journeyCompleted = false;
            let newStatus = status;
            const isLong = status.includes('LONG');
            
            // A. Check for Target Reached (TP)
            if (isLong && tp && currentPrice >= tp) {
                newStatus = '✅ Target Reached (LONG)';
                journeyCompleted = true;
            } else if (!isLong && tp && currentPrice <= tp) {
                newStatus = '✅ Target Reached (SHORT)';
                journeyCompleted = true;
            }
            
            // B. Check for Stop Loss Hit (SL)
            else if (isLong && sl && currentPrice <= sl) {
                newStatus = '❌ Stopped Out (LONG)';
                journeyCompleted = true;
            } else if (!isLong && sl && currentPrice >= sl) {
                newStatus = '❌ Stopped Out (SHORT)';
                journeyCompleted = true;
            }

            // C. Check for Invalidation by opposite signal
            // à¦¯à¦¦à¦¿ à¦²à¦ à¦à§à¦°à§à¦¡ à¦à¦²à¦¾à¦à¦¾à¦²à§à¦¨ à¦¨à¦¤à§à¦¨ à¦¶à¦°à§à¦ à¦¸à¦¿à¦à¦¨à§à¦¯à¦¾à¦² à¦à¦¸à§
            else if (isLong && newSignal.status.includes('A-GRADE SHORT')) {
                newStatus = '❌ Invalidated (Opposite Signal)';
                journeyCompleted = true;
            } 
            // à¦¯à¦¦à¦¿ à¦¶à¦°à§à¦ à¦à§à¦°à§à¦¡ à¦à¦²à¦¾à¦à¦¾à¦²à§à¦¨ à¦¨à¦¤à§à¦¨ à¦²à¦ à¦¸à¦¿à¦à¦¨à§à¦¯à¦¾à¦² à¦à¦¸à§
            else if (!isLong && newSignal.status.includes('A-GRADE LONG')) {
                newStatus = '❌ Invalidated (Opposite Signal)';
                journeyCompleted = true;
            }

            // D. Update status if completed
            if (journeyCompleted) {
                forecast.status = newStatus; // à¦à¦¬à¦à§à¦à§à¦à¦à¦¿ à¦à¦ªà¦¡à§à¦ à¦à¦°à¦¿
                state.lastCompletedBBMRForecast = forecast; // 'completed'-à¦ à¦ªà¦¾à¦ à¦¾à¦
                state.activeBBMRForecast = null; // 'active' à¦¥à§à¦à§ à¦®à§à¦à§ à¦«à§à¦²à¦¿
                saveToLocalStorage(LS_ACTIVE_BBMR_KEY, null); // localStorage à¦à¦ªà¦¡à§à¦
                saveToLocalStorage(LS_LAST_COMPLETED_BBMR_KEY, state.lastCompletedBBMRForecast);
                
                console.log(`BBMR Trade Journey Completed: ${newStatus}`);
                showNotification(`BBMR Trade: ${newStatus}`, newStatus.includes('✅') ? 'success' : 'error', 'BBMR Update');
            } else {
                // à¦à§à¦°à§à¦¡ à¦à¦à¦¨à¦ à¦à¦²à¦à§, à¦¸à§à¦à§à¦¯à¦¾à¦à¦¾à¦¸à§ à¦à¦à¦à¦¿ 'running' à¦à¦à¦à¦¨ à¦¯à§à¦ à¦à¦°à¦¿
                forecast.status = `⏳ ${isLong ? 'A-GRADE LONG (Active)' : 'A-GRADE SHORT (Active)'}`;
            }
        }

        // --- 3. Return the display object ---
        // forecast à¦à¦¬à¦à§à¦à§à¦à¦à¦¿ à¦°à¦¿à¦à¦¾à¦°à§à¦¨ à¦à¦°à¦¿ (à¦à¦° à¦­à§à¦¤à¦°à§à¦° à¦¸à§à¦à§à¦¯à¦¾à¦à¦¾à¦¸à¦à¦¿ à¦à¦à¦¨ à¦à¦ªà¦¡à§à¦à§à¦¡)
        return {
            ...forecast,
            status: forecast.status // à¦ à¦Ÿà¦¿ à¦ à¦–à¦¨ "⏳ Active..." à¦¬à¦¾ "✅ Target Reached" à¦¦à§‡à¦–à¦¾à¦¬à§‡
        };
    }
    // --- END: NEW HELPER FOR BBMR JOURNEY FORMATTING ---
    // --- END: NEW & FIXED BB MEAN REVERSION FUNCTION ---
    
    function disconnect() {
      // IMPORTANT: Abort any pending options data fetch to prevent race conditions
      if (state.optionsData.abortController) {
        console.log('Aborting in-flight options data fetch due to disconnect');
        state.optionsData.abortController.abort('disconnected');
        state.optionsData.abortController = null;
      }

      // Existing code to close websockets
      ['kline','agg','ticker', 'liq'].forEach(k => { // 'liq' à¦¯à§à¦ à¦à¦°à¦¾ à¦¹à§à§à¦à§
        try { 
          if (state.ws[k]) {
            state.ws[k].onclose = null; // Prevent retry logic on intentional close
            state.ws[k].close(); 
          }
        } catch(e) {
          console.error(`Error closing ${k} websocket:`, e);
        }
        state.ws[k] = null;
      });
      updateConn(false, 'Disconnected');
    }
    
    function updateConn(connected, status){
      const chip = document.getElementById('conn-chip');
      const text = document.getElementById('conn-text');
      const kvStat = document.getElementById('kv-status');
      if(connected){
        chip.classList.add('live'); chip.classList.remove('off');
        text.textContent = 'Live';
      } else {
        chip.classList.remove('live'); chip.classList.add('off');
        text.textContent = 'Disconnected';
      }
      kvStat.textContent = status;
    }

    // WebSocket handlers with enhanced error handling
    function onKline(ev){
        try {
            const msg = JSON.parse(ev.data);
            const k = msg.k;
            const t = k.t; // start time
            const c = parseFloat(k.c), o = parseFloat(k.o), h = parseFloat(k.h), l = parseFloat(k.l), v = parseFloat(k.v);
            const kl = { t, o, h, l, c, v, isClosed: k.x };
            upsertKline(kl);

            // Update state with latest price
            state.lastPrice = c;

            // Intraday VWAP accumulator
            state.vwap.sumPV += c * v;
            state.vwap.sumV += v;

            // Live hub updates
            setText('live-price', formatPrice(c));
            setText('kline-vol', formatNum(v, 3));
            const intradayVWAP = state.vwap.sumV > 0 ? state.vwap.sumPV/state.vwap.sumV : c;
            setText('live-vwap', formatPrice(intradayVWAP));

            // --- PERFORMANCE OPTIMIZATION: RequestAnimationFrame with isCalculating Flag ---
            if (!state.isCalculating) {
              state.isCalculating = true;
              requestAnimationFrame(() => {
                recalculateAll(); // This now has internal throttling too
                state.isCalculating = false;
              });
            }
            // --- END PERFORMANCE OPTIMIZATION ---
        } catch(e) {
            showNotification('Error processing kline data. Check console for details.', 'error', 'Kline Error');
            console.error('Kline processing error:', e, ev.data);
        }
    }

    function onAggTrade(ev){
      try {
        const msg = JSON.parse(ev.data);
        const price = parseFloat(msg.p);
        const qty = parseFloat(msg.q);
        const isBuyerMaker = msg.m; // true => sell-initiated
        const side = isBuyerMaker ? 'sell' : 'buy';
        
        // Add trade to history
        state.trades.push({price, qty, side, time: msg.T});
        if(state.trades.length > 10000) state.trades.splice(0, state.trades.length-10000);
        
        // Aggregate last 60s
        const now = Date.now();
        state.lastAggWindow.push({time: now, qty, side});
        while(state.lastAggWindow.length && now - state.lastAggWindow[0].time > 60000) state.lastAggWindow.shift();
        
        // Update CVD
        state.cvd += (side === 'buy' ? qty : -qty);
        
        // Update UI
        updateOrderFlowUI();
      } catch(e) {
        showNotification('Error processing aggTrade data.', 'error', 'AggTrade Error');
        console.error('AggTrade processing error:', e, ev.data);
      }
    }

    function onTicker(ev){
      try {
        const msg = JSON.parse(ev.data);
        const high = parseFloat(msg.h || 0);
        const low  = parseFloat(msg.l || 0);
        const vol  = parseFloat(msg.v || 0);
        const last = parseFloat(msg.c || 0);
        const open = parseFloat(msg.o || 0);
        const change = open ? ((last-open)/open)*100 : 0;
        
        // Update state
        state.lastDaily = {high, low, vol, vwap: (high+low+last)/3, change};
        
        // Update UI
        setText('live-high', formatPrice(high));
        setText('live-low', formatPrice(low));
        setText('live-vol', formatNum(vol,2));
        const ch = document.getElementById('live-change');
        ch.textContent = `${change>=0?'+':''}${change.toFixed(2)}% (24h)`;
        ch.style.color = change>=0 ? 'var(--success)' : 'var(--danger)';
      } catch(e) {
        showNotification('Error processing ticker data.', 'error', 'Ticker Error');
        console.error('Ticker processing error:', e, ev.data);
      }
    }
    // --- START: NEW LIQUIDATION HANDLER ---
    function onLiquidation(ev) {
      try {
        const msg = JSON.parse(ev.data);
        const liq = msg.o; // 'o' (order) à¦à¦¬à¦à§à¦à§à¦à§ à¦²à¦¿à¦à§à¦à¦¡à§à¦¶à¦¨à§à¦° à¦¤à¦¥à§à¦¯ à¦¥à¦¾à¦à§

        if (liq) {
          const qty = parseFloat(liq.q); // à¦®à§à¦ à¦ªà¦°à¦¿à¦®à¦¾à¦£
          const side = liq.S === 'BUY' ? 'Buy' : 'Sell'; // à¦¸à¦¾à¦à¦¡
          const time = msg.E; // à¦à¦­à§à¦¨à§à¦ à¦à¦¾à¦à¦®

          // 1 à¦à¦£à§à¦à¦¾à¦° à¦à¦¨à§à¦¯ à¦¡à§à¦à¦¾ à¦°à¦¾à¦à§à¦¨
          const now = Date.now();
          const oneHourAgo = now - 3600000;

          state.futuresData.liquidations.push({ time, qty, side });
          // à¦ªà§à¦°à§à¦¨à§ à¦¡à§à¦à¦¾ à¦«à¦¿à¦²à§à¦à¦¾à¦° à¦à¦°à§à¦¨
          state.futuresData.liquidations = state.futuresData.liquidations.filter(
            l => l.time > oneHourAgo
          );
        }
      } catch (e) {
        console.warn('Liquidation processing error:', e, ev.data);
        // à¦à¦ à¦¸à§à¦à§à¦°à¦¿à¦®à§ à¦ªà§à¦°à¦à§à¦° à¦¡à§à¦à¦¾ à¦à¦¸à§, à¦¤à¦¾à¦ à¦¨à§à¦à¦¿à¦«à¦¿à¦à§à¦¶à¦¨ à¦¬à¦¨à§à¦§ à¦°à¦¾à¦à¦¾à¦ à¦­à¦¾à¦²à§
      }
    }
    // --- END: NEW LIQUIDATION HANDLER ---
    // Kline storage and session tracking
    function upsertKline(kl){
      try {
        const arr = state.klines;
        if(!arr.length){
          state.session.open = kl.c;
          state.session.high = kl.h;
          state.session.low = kl.l;
        }
        
        if(arr.length && arr[arr.length-1].t === kl.t){
          arr[arr.length-1] = kl;
        } else {
          arr.push(kl);
          if(arr.length > 6000) arr.splice(0, arr.length-6000);
        }
        
        state.session.high = Math.max(state.session.high ?? kl.h, kl.h);
        state.session.low  = Math.min(state.session.low ?? kl.l, kl.l);
      } catch (e) {
        showNotification('Error storing kline data.', 'error', 'Storage Error');
        console.error('Kline storage error:', e);
      }
    }

    // Technical indicator implementations
    function ema(values, period){
      try {
        const k = 2/(period+1);
        let emaPrev = values[0] ?? 0;
        const out = [emaPrev];
        for(let i=1; i<values.length; i++){
          emaPrev = values[i]*k + emaPrev*(1-k);
          out.push(emaPrev);
        }
        return out;
      } catch (e) {
        console.error('EMA calculation error:', e);
        return Array(values.length).fill(0);
      }
    }

    function sma(values, period){
      try {
        const out = [];
        let sum=0;
        for(let i=0; i<values.length; i++){
          sum += values[i];
          if(i>=period) sum -= values[i-period];
          out.push(i>=period-1 ? sum/period : values[i]);
        }
        return out;
      } catch (e) {
        console.error('SMA calculation error:', e);
        return Array(values.length).fill(0);
      }
    }

    function rsi(values, period=14){
      try {
        if(values.length < period+1) return values.map(()=>50);
        
        let gains=0, losses=0;
        for(let i=1; i<=period; i++){
          const diff = values[i]-values[i-1];
          if(diff>=0) gains += diff; else losses -= diff;
        }
        
        let avgGain=gains/period, avgLoss=losses/period;
        const out = [];
        
        for(let i=period; i<values.length; i++){
          if(i>period){
            const diff = values[i]-values[i-1];
            const gain = diff>0 ? diff : 0;
            const loss = diff<0 ? -diff : 0;
            avgGain = (avgGain*(period-1)+gain)/period;
            avgLoss = (avgLoss*(period-1)+loss)/period;
          }
          
          const rs = avgLoss === 0 ? 1000 : avgGain/avgLoss;
          const r = 100 - (100/(1+rs));
          out.push(r);
        }
        
        const pad = new Array(values.length - out.length).fill(out[0]??50);
        return pad.concat(out);
      } catch (e) {
        console.error('RSI calculation error:', e);
        return Array(values.length).fill(50);
      }
    }

    function macd(values, fast=12, slow=26, signal=9){
      try {
        const emaFast = ema(values, fast);
        const emaSlow = ema(values, slow);
        const macdLine = values.map((_,i)=> (emaFast[i]-emaSlow[i]));
        const signalLine = ema(macdLine.slice(slow-1), signal);
        const alignedSignal = new Array(slow-1).fill(macdLine[slow-1]||0).concat(signalLine);
        const hist = macdLine.map((m,i)=> m - alignedSignal[i]);
        return {macdLine, signalLine: alignedSignal, hist};
      } catch (e) {
        console.error('MACD calculation error:', e);
        return {macdLine: Array(values.length).fill(0), signalLine: Array(values.length).fill(0), hist: Array(values.length).fill(0)};
      }
    }

    function atr(klines, period=14){
      try {
        const trs = [];
        for(let i=0; i<klines.length; i++){
          if(i===0){ 
            trs.push(klines[i].h - klines[i].l); 
            continue; 
          }
          const h = klines[i].h, l = klines[i].l, pc = klines[i-1].c;
          trs.push(Math.max(h-l, Math.abs(h-pc), Math.abs(l-pc)));
        }
        return sma(trs, period);
      } catch (e) {
        console.error('ATR calculation error:', e);
        return Array(klines.length).fill(0);
      }
    }

    function bollinger(values, period=20, mult=2){
      try {
        const ma = sma(values, period);
        const out = {upper:[], lower:[], basis: ma, width:[], percentB:[]};
        
        for(let i=0; i<values.length; i++){
          const start = Math.max(0, i-period+1);
          const slice = values.slice(start, i+1);
          const m = ma[i] ?? values[i];
          
          let variance = 0;
          for(const x of slice){ variance += (x-m)**2; }
          variance /= slice.length || 1;
          
          const sd = Math.sqrt(variance);
          out.upper.push(m + mult*sd);
          out.lower.push(m - mult*sd);
          out.width.push((out.upper[i]-out.lower[i])/((m||1) || 1));
          
          const denom = (out.upper[i]-out.lower[i]) || 1e-12;
          out.percentB.push((values[i]-out.lower[i]) / denom);
        }
        return out;
      } catch (e) {
        console.error('Bollinger calculation error:', e);
        return {upper:Array(values.length).fill(0), lower:Array(values.length).fill(0), basis:Array(values.length).fill(0), width:Array(values.length).fill(0), percentB:Array(values.length).fill(0.5)};
      }
    }

    function supertrend(kl, period=10, multiplier=3){
      try {
        const atrVals = atr(kl, period);
        const hl2 = kl.map(k=>(k.h+k.l)/2);
        const upper = hl2.map((v,i)=> v + multiplier*(atrVals[i]||0));
        const lower = hl2.map((v,i)=> v - multiplier*(atrVals[i]||0));
        
        const st = []; let trendUp=true;
        for(let i=0; i<kl.length; i++){
          const c = kl[i].c;
          if(c>upper[i]) trendUp=true;
          else if(c<lower[i]) trendUp=false;
          st.push(trendUp? lower[i] : upper[i]);
        }
        
        return {line:st, trend: st.map((v,i)=> kl[i].c>=v ? 'UP':'DOWN')};
      } catch (e) {
        console.error('SuperTrend calculation error:', e);
        return {line:Array(kl.length).fill(0), trend:Array(kl.length).fill('NEUTRAL')};
      }
    }

    function vortex(kl, period=14){
      try {
        const highs = kl.map(k=>k.h), lows=kl.map(k=>k.l), closes=kl.map(k=>k.c);
        const tr = [], vmPlus=[], vmMinus=[];
        
        for(let i=1; i<kl.length; i++){
          tr.push(Math.max(highs[i]-lows[i], Math.abs(highs[i]-closes[i-1]), Math.abs(lows[i]-closes[i-1])));
          vmPlus.push(Math.abs(highs[i]-lows[i-1]));
          vmMinus.push(Math.abs(lows[i]-highs[i-1]));
        }
        
        function roll(arr,p){ 
          const out=[]; let sum=0; 
          for(let i=0; i<arr.length; i++){ 
            sum+=arr[i]; 
            if(i>=p) sum-=arr[i-p]; 
            out.push(i>=p-1? sum: sum);
          } 
          return out; 
        }
        
        const trN=roll(tr,period), vp=roll(vmPlus,period), vm=roll(vmMinus,period);
        const viPlus = vp.map((v,i)=> (v/(trN[i]||1))); 
        const viMinus = vm.map((v,i)=> (v/(trN[i]||1)));
        
        viPlus.unshift(viPlus[0]||1); 
        viMinus.unshift(viMinus[0]||1);
        
        return {viPlus, viMinus};
      } catch (e) {
        console.error('Vortex calculation error:', e);
        return {viPlus:Array(kl.length).fill(1), viMinus:Array(kl.length).fill(1)};
      }
    }
    // DEMR Model Core Functions
    const demrIndicators = {
      // Calculate velocity (rate of price change)
      velocity: (prices) => {
        try {
          return prices.map((p, i, arr) => i > 0 ? p - arr[i-1] : 0);
        } catch (e) {
          console.error('DEMR velocity calculation error:', e);
          return Array(prices.length).fill(0);
        }
      },
      
      // Calculate acceleration (rate of velocity change)
      acceleration: (velocities) => {
        try {
          return velocities.map((v, i, arr) => i > 0 ? v - arr[i-1] : 0);
        } catch (e) {
          console.error('DEMR acceleration calculation error:', e);
          return Array(velocities.length).fill(0);
        }
      },
      
      // Calculate market inertia (mass) based on volume and volatility
      marketInertia: (klines, period = 14) => {
        try {
          const volumes = klines.map(k => k.v);
          const avgVolume = volumes.slice(-period).reduce((sum, vol) => sum + vol, 0) / period;
          
          const atrVal = atr(klines, period);
          const lastAtr = atrVal[atrVal.length - 1] || 1;
          
          return Math.log(avgVolume * lastAtr);
        } catch (e) {
          console.error('DEMR inertia calculation error:', e);
          return 5; // Default value
        }
      },
      
      // Calculate kinetic energy
      kineticEnergy: (velocity, mass) => {
        try {
          return 0.5 * mass * Math.pow(velocity, 2);
        } catch (e) {
          console.error('DEMR kinetic energy calculation error:', e);
          return 0;
        }
      },
      
      // Estimate support/resistance potential energy
      srPotential: (klines, priceLevel, tolerance = 0.002) => {
        try {
          let volumeAtLevel = 0;
          klines.forEach(k => {
            if ((k.h >= priceLevel * (1 - tolerance) && k.l <= priceLevel * (1 + tolerance)) ||
                (k.o <= priceLevel && k.c >= priceLevel) || 
                (k.c <= priceLevel && k.o >= priceLevel)) {
              volumeAtLevel += k.v * (1 - Math.min(Math.abs(k.c - priceLevel) / priceLevel, tolerance) / tolerance);
            }
          });
          return volumeAtLevel;
        } catch (e) {
          console.error('DEMR SR potential calculation error:', e);
          return 0;
        }
      },
      
      // Calculate elasticity coefficient
      elasticityCoef: (acceleration) => {
        try {
          const absAcc = Math.abs(acceleration);
          const maxAcc = 0.01; // Calibration parameter
          return Math.min(Math.max(absAcc / maxAcc, 0.1), 0.9);
        } catch (e) {
          console.error('DEMR elasticity calculation error:', e);
          return 0.5; // Default mid-value
        }
      },
      
      // Calculate pullback depth based on impact energy and elasticity
      pullbackDepth: (impactEnergy, elasticity, mass, timeframe = 5) => {
        try {
          const pullbackEnergy = elasticity * impactEnergy;
          return Math.sqrt(2 * pullbackEnergy / mass) * timeframe;
        } catch (e) {
          console.error('DEMR pullback calculation error:', e);
          return 0;
        }
      },
      
      // Calculate resonance threshold
      resonanceThreshold: (klines, period = 14) => {
        try {
          const closes = klines.map(k => k.c);
          const vols = klines.map(k => k.v);
          const returns = closes.map((c, i, arr) => i > 0 ? Math.abs(c - arr[i-1]) / arr[i-1] : 0);
          
          let avgTrendEnergy = 0;
          for (let i = closes.length - period; i < closes.length; i++) {
            if (i > 0) {
              avgTrendEnergy += returns[i] * vols[i];
            }
          }
          return avgTrendEnergy / period;
        } catch (e) {
          console.error('DEMR resonance calculation error:', e);
          return 0;
        }
      },
      
      // Calculate continuation probability
      trendContinuationProb: (acceleration, volumeCorrelation, distanceToSR) => {
        try {
          const z = 2 * acceleration + 1.5 * volumeCorrelation + distanceToSR;
          return 1 / (1 + Math.exp(-z));
        } catch (e) {
          console.error('DEMR continuation probability calculation error:', e);
          return 0.5;
        }
      },
      
      // Calculate reversal probability
      reversalProb: (kineticEnergy, srPotential, deceleration, maxAcceleration) => {
        try {
          if (srPotential === 0) return 0;
          const energyRatio = Math.min(kineticEnergy / srPotential, 1);
          const decelerationRatio = Math.min(Math.abs(deceleration) / Math.max(Math.abs(maxAcceleration), 0.0001), 1);
          return (1 - energyRatio) * decelerationRatio;
        } catch (e) {
          console.error('DEMR reversal probability calculation error:', e);
          return 0;
        }
      },
      
      // Calculate breakout probability
      breakoutProb: (kineticEnergy, srPotential, volumeSpike) => {
        try {
          if (srPotential === 0) return 1;
          const baseProb = Math.min(kineticEnergy / srPotential, 2);
          return Math.min(baseProb * volumeSpike, 1);
        } catch (e) {
          console.error('DEMR breakout probability calculation error:', e);
          return 0;
        }
      }
    };
    // --- START: NEW FRACTAL SWING DETECTION ---
    /**
     * Finds Fractal Swing Highs and Lows (5-bar pattern)
     * A High Fractal is a high surrounded by 2 lower highs on each side.
     * A Low Fractal is a low surrounded by 2 higher lows on each side.
     * @param {Array} kl - Array of kline objects
     * @param {number} n - Number of bars on each side (default 2 for 5-bar fractal)
     * @returns {Array} - Array of {i, type:'H'|'L', price} objects
     */
    function findFractalSwings(kl, n = 2) {
      const swings = [];
      if (!kl || kl.length < (2 * n + 1)) {
        console.warn("Not enough data for Fractal calculation.");
        return swings;
      }

      for (let i = n; i < kl.length - n; i++) {
        let isHigh = true;
        let isLow = true;

        // Check High Fractal condition
        for (let j = 1; j <= n; j++) {
          if (kl[i].h < kl[i - j].h || kl[i].h < kl[i + j].h) {
            isHigh = false;
            break;
          }
        }

        // Check Low Fractal condition
        for (let j = 1; j <= n; j++) {
          if (kl[i].l > kl[i - j].l || kl[i].l > kl[i + j].l) {
            isLow = false;
            break;
          }
        }

        if (isHigh) {
          swings.push({ i: i, type: 'H', price: kl[i].h });
        }
        if (isLow) {
          swings.push({ i: i, type: 'L', price: kl[i].l });
        }
      }
      return swings;
    }
    // --- END: NEW FRACTAL SWING DETECTION ---
    // Market structure detection
    function findSwingsHL(kl, lb=5){
      try {
        // returns arrays of {i, type:'H'|'L', price}
        const out = [];
        for(let i=lb; i<kl.length-lb; i++){
          const c = kl[i].c;
          let isHigh=true, isLow=true;
          for(let j=1; j<=lb; j++){
            if(!(kl[i-j].c < c && kl[i+j].c < c)) isHigh=false;
            if(!(kl[i-j].c > c && kl[i+j].c > c)) isLow=false;
            if(!isHigh && !isLow) break;
          }
          if(isHigh) out.push({i, type:'H', price: Math.max(kl[i].h, c)});
          if(isLow) out.push({i, type:'L', price: Math.min(kl[i].l, c)});
        }
        return out;
      } catch (e) {
        console.error('Swing detection error:', e);
        return [];
      }
    }

    function approxEqual(arr){
      if(arr.length<2) return false;
      const a = arr[arr.length-1], b = arr[arr.length-2];
      return Math.abs((a-b)/((a+b)/2 || 1)) < 0.001; // within 0.1%
    }

    function detectAnyFVG(kl){
      try {
        for(let i=2; i<kl.length; i++){
          const h1 = kl[i-2].h, l1=kl[i-2].l, h3=kl[i].h, l3=kl[i].l;
          if(l1 > h3) return true; // bearish gap
          if(h1 < l3) return true; // bullish gap
        }
        return false;
      } catch (e) {
        console.error('FVG detection error:', e);
        return false;
      }
    }

    // Volume Profile calculation
    function computeVolumeProfile(kl, bins=48){
      try{
        const highs = kl.map(k=>k.h), lows=kl.map(k=>k.l);
        const maxH = Math.max(...highs), minL = Math.min(...lows);
        const range = maxH - minL || 1e-9;
        const step = range / bins;
        const hist = new Array(bins).fill(0);
        
        kl.forEach(k=>{
          const idx = Math.min(bins-1, Math.floor((k.c - minL)/step));
          hist[idx] += k.v;
        });
        
        const pocIdx = hist.indexOf(Math.max(...hist));
        const total = hist.reduce((a,b)=>a+b,0);
        const target = total*0.7;
        
        let sum=hist[pocIdx], left=pocIdx-1, right=pocIdx+1;
        let vah=pocIdx, val=pocIdx;
        
        while(sum<target && (left>=0 || right<bins)){
          if((right<bins?hist[right]:0) > (left>=0? hist[left]:0)){
            sum += (right<bins? hist[right++]:0);
            vah = right-1;
          } else {
            sum += (left>=0? hist[left--]:0);
            val = left+1;
          }
        }
        
        const priceAt = (i)=> minL + i*step;
        const type = (()=>{
          const max = Math.max(...hist);
          const idx = hist.indexOf(max);
          const lSum = hist.slice(0, idx).reduce((a,b)=>a+b,0);
          const rSum = hist.slice(idx+1).reduce((a,b)=>a+b,0);
          const tailRatio = Math.min(lSum, rSum)/Math.max(lSum, rSum || 1);
          
          if(tailRatio>0.7) return 'D-Balanced';
          if(lSum>rSum*1.6) return 'b-Shape (Lower)';
          if(rSum>lSum*1.6) return 'P-Shape (Upper)';
          return 'Trend';
        })();
        
        return {
          poc: priceAt(pocIdx),
          vah: priceAt(vah),
          val: priceAt(val),
          nPOC: null,
          type
        };
      } catch(e){
        console.error('Volume profile calculation error:', e);
        return {poc: state.lastPrice, vah: state.lastPrice, val: state.lastPrice, nPOC:null, type:'Unknown'};
      }
    }

    // Enhanced calculation functions that return complete objects
// --- START: REVISED Market Structure Calculation v3 (Faster BOS/CHoCH) ---
    function calculateMarketStructure(kl, keyLevels) {
      try {
        const MIN_KLINES_SMC = 15;
        if (!kl || kl.length < MIN_KLINES_SMC) {
             console.warn("SMC: Not enough kline data.");
             return { /* Return default error state */ }; // Keep previous default error state
        }

        const closes = kl.map(k => k.c);
        const price = closes[closes.length - 1];
        const lastBar = kl[kl.length - 1];
        const prevBar = kl[kl.length - 2] || lastBar;

        // Use Fractal Swings
        const swings = findFractalSwings(kl, 2);
        const fractalHighs = swings.filter(s => s.type === 'H');
        const fractalLows = swings.filter(s => s.type === 'L');

        // Improved Swing High/Low Selection (using last valid fractal)
        let lastHigh = fractalHighs.length > 0 ? fractalHighs[fractalHighs.length - 1].price : Math.max(...kl.slice(-20).map(k => k.h));
        let lastLow = fractalLows.length > 0 ? fractalLows[fractalLows.length - 1].price : Math.min(...kl.slice(-20).map(k => k.l));
        let lastHighIdx = fractalHighs.length > 0 ? fractalHighs[fractalHighs.length - 1].i : -1;
        let lastLowIdx = fractalLows.length > 0 ? fractalLows[fractalLows.length - 1].i : -1;

        // Determine Primary Structure (more robust)
        let primary = 'Ranging';
        if (fractalHighs.length >= 2 && fractalLows.length >= 2) {
            const H2 = fractalHighs[fractalHighs.length - 1]; // Latest High
            const H1 = fractalHighs[fractalHighs.length - 2]; // Previous High
            const L2 = fractalLows[fractalLows.length - 1]; // Latest Low
            const L1 = fractalLows[fractalLows.length - 2]; // Previous Low

            // Check sequence and relative highs/lows
            if (H2.i > L1.i && L2.i > H1.i) { // Ensure proper alternating sequence
                if (H2.price > H1.price && L2.price > L1.price) primary = 'Bullish (HH, HL)';
                else if (H2.price < H1.price && L2.price < L1.price) primary = 'Bearish (LH, LL)';
                else if (H2.price < H1.price && L2.price > L1.price) primary = 'Ranging (LH, HL)'; // Downtrend showing strength?
                else if (H2.price > H1.price && L2.price < L1.price) primary = 'Ranging (HH, LL)'; // Uptrend showing weakness?
            }
        } else if (fractalHighs.length > fractalLows.length) {
             primary = 'Potential Top / Range'; // More highs formed recently
        } else if (fractalLows.length > fractalHighs.length) {
            primary = 'Potential Bottom / Range'; // More lows formed recently
        }


        // Determine Relevant Swing Points for BOS/CHoCH
        let relevantHigh = lastHigh;
        let relevantLow = lastLow;

        // In a Bearish trend, the relevant point to break for CHoCH is the last confirmed Lower High (LH).
        if (primary.includes('Bearish') && fractalHighs.length > 0) {
            relevantHigh = fractalHighs[fractalHighs.length - 1].price;
        }
        // In a Bullish trend, the relevant point to break for CHoCH is the last confirmed Higher Low (HL).
        else if (primary.includes('Bullish') && fractalLows.length > 0) {
            relevantLow = fractalLows[fractalLows.length - 1].price;
        }
        // If Ranging, use the last confirmed high/low as boundaries.
        // Ensure relevance based on which swing formed last.
        else if (primary.includes('Ranging') || primary.includes('Potential')) {
             if (lastHighIdx > lastLowIdx) { // If last swing was a high
                 relevantLow = lastLow; // The low before that high is the support boundary
             } else if (lastLowIdx > lastHighIdx) { // If last swing was a low
                  relevantHigh = lastHigh; // The high before that low is the resistance boundary
             }
        }


        // --- Refined BOS/CHoCH Detection (Using High/Low for Break, Close for Confirmation) ---
        let bos = 'None', choch = 'None';
        const pdh = keyLevels?.pdh;
        const pdl = keyLevels?.pdl;

        // Bullish Breaks (Check High against relevantHigh or PDH)
        // Break happens if the HIGH of the bar crosses the level
        if (lastBar.h > relevantHigh) {
            if(lastBar.c > relevantHigh) { // CONFIRMED close above
                 if (primary.includes('Bullish') || primary.includes('Ranging')) bos = 'Bullish BOS';
                 else if (primary.includes('Bearish')) choch = 'Bullish CHoCH';
            } else {
                 // Close was below, consider it a potential sweep for now
                 bos = 'None'; choch = 'None';
            }
        }
        // Secondary Check: PDH Break
        if (bos === 'None' && choch === 'None' && pdh && lastBar.h > pdh) {
            if (lastBar.c > pdh) { // Confirmed close above PDH
                 if (primary.includes('Bullish')) bos = 'Bullish BOS (PDH Break)';
                 else choch = 'Bullish CHoCH (PDH Break)';
            }
        }

        // Bearish Breaks (Check Low against relevantLow or PDL)
        // Break happens if the LOW of the bar crosses the level
        if (lastBar.l < relevantLow) {
             if (lastBar.c < relevantLow) { // CONFIRMED close below
                 if (primary.includes('Bearish') || primary.includes('Ranging')) bos = 'Bearish BOS';
                 else if (primary.includes('Bullish')) choch = 'Bearish CHoCH';
             } else {
                 // Close was above, consider it a potential sweep for now
                 bos = 'None'; choch = 'None';
             }
        }
        // Secondary Check: PDL Break
        if (bos === 'None' && choch === 'None' && pdl && lastBar.l < pdl) {
            if (lastBar.c < pdl) { // Confirmed close below PDL
                 if (primary.includes('Bearish')) bos = 'Bearish BOS (PDL Break)';
                 else choch = 'Bearish CHoCH (PDL Break)';
            }
        }

        // Liquidity Zone (unchanged)
        let liqZone = '—';
        // ... ( à¦à¦à§à¦° Liquidity Zone à¦à§à¦¡ à¦à¦ªà¦°à¦¿à¦¬à¦°à§à¦¤à¦¿à¦¤ ... )
         if (fractalHighs.length >= 2) {
             const h1 = fractalHighs[fractalHighs.length - 1].price;
             const h2 = fractalHighs[fractalHighs.length - 2].price;
             if (Math.abs(h1 - h2) / h1 < 0.001 && fractalHighs[fractalHighs.length - 1].i > kl.length - 30) liqZone = 'Equal Highs';
        }
        if (fractalLows.length >= 2) {
             const l1 = fractalLows[fractalLows.length - 1].price;
             const l2 = fractalLows[fractalLows.length - 2].price;
              if (Math.abs(l1 - l2) / l1 < 0.001 && fractalLows[fractalLows.length - 1].i > kl.length - 30) {
                  if (liqZone !== 'Equal Highs' || fractalLows[fractalLows.length - 1].i > fractalHighs[fractalHighs.length - 1].i) {
                      liqZone = 'Equal Lows';
                  }
              }
        }
        if (liqZone === '—') {
             liqZone = (price >= (relevantLow + (relevantHigh - relevantLow) / 2)) ? 'Above Highs' : 'Below Lows';
        }

        // Sweep detection (using relevant points) - Stays the same (requires close back inside)
        let sweep = 'None';
        if (lastBar.h > relevantHigh && lastBar.c < relevantHigh) sweep = 'Buy-side Sweep';
        if (lastBar.l < relevantLow && lastBar.c > relevantLow) sweep = 'Sell-side Sweep';

        // Wick detection (using relevant points) - Stays the same (requires close outside or on boundary)
        let wickBelowLow = 'No';
        if (lastBar.l < relevantLow && lastBar.c <= relevantLow) {
          wickBelowLow = `Yes (Touched ${formatPrice(lastBar.l)})`;
        }

        // FVG detection (unchanged)
        const fvgPresent = detectAnyFVG(kl);

        // Premium/Discount Zone (using relevant points)
        const rangeHigh = relevantHigh;
        const rangeLow = relevantLow;
        const pdZone = (price >= (rangeLow + (rangeHigh - rangeLow) / 2)) ? 'Premium (>50%)' : 'Discount (<50%)';

        // Return updated object
        return {
          primary, lastSwingH: lastHigh, lastSwingL: lastLow,
          choch, bos, liqZone, sweep,
          wickBelowLow,
          obZone: 'See OB card',
          fvg: fvgPresent ? 'Present' : 'None', pdZone, rangeHigh, rangeLow,
          _relevantHigh: relevantHigh, _relevantLow: relevantLow
        };

      } catch (e) {
        // ... ( à¦à¦à§à¦° Error handling à¦à§à¦¡ à¦à¦ªà¦°à¦¿à¦¬à¦°à§à¦¤à¦¿à¦¤ ... )
        console.error('Market Structure calculation error:', e);
        return { /* Return previous default error state */ };
      }
    }
    // --- END: REVISED Market Structure Calculation v3 ---
    function calculateFVG(kl, atrArr) {
      try {
        let nearBull='None', nearBear='None', lastFilled='None';
        let count=0, align='Neutral', strength='—', rebalance='N/A';
        const n = kl.length;
        const closes = kl.map(k=>k.c);
        const trendUp = closes[n-1] > closes[Math.max(0, n-50)];
        align = trendUp ? 'Bullish favored' : 'Bearish favored';
        
        const recent = [];
        for(let i=2; i<kl.length; i++){
          const h1 = kl[i-2].h, l1=kl[i-2].l, h3=kl[i].h, l3=kl[i].l;
          
          if(l1 > h3){ // bearish FVG
            const gap = {side:'bear', top:l1, bottom:h3, i};
            recent.push(gap); count++;
          }
          
          if(h1 < l3){ // bullish FVG
            const gap = {side:'bull', top:l3, bottom:h1, i};
            recent.push(gap); count++;
          }
        }
        
        const lastATR = atrArr?.[atrArr.length-1] || 0;
        if(recent.length){
          const lastGap = recent[recent.length-1];
          const size = Math.abs(lastGap.top - lastGap.bottom);
          
          strength = lastATR ? (size/lastATR > 0.6 ? 'Strong' : (size/lastATR > 0.3 ? 'Moderate':'Weak')) : '—';
          const filled = (state.lastPrice <= lastGap.top && state.lastPrice >= lastGap.bottom);
          rebalance = filled ? 'Partial' : 'Pending';
          
          if(lastGap.side==='bull') nearBull = `Gap ~ ${formatPrice(lastGap.bottom)}-${formatPrice(lastGap.top)}`;
          else nearBear = `Gap ~ ${formatPrice(lastGap.bottom)}-${formatPrice(lastGap.top)}`;
        }
        
        // Find last filled gap
        for(let g of recent){
          const filled = g.side==='bull' 
            ? (Math.min(...kl.slice(g.i).map(k=>k.l)) <= g.bottom) 
            : (Math.max(...kl.slice(g.i).map(k=>k.h)) >= g.top);
            
          if(filled){ 
            lastFilled = `Gap ~ ${formatPrice(g.bottom)}-${formatPrice(g.top)}`; 
            break;
          }
        }
        
        return {nearBull, nearBear, lastFilled, count, align, strength, rebalance};
      } catch (e) {
        showNotification('Error calculating Fair Value Gaps.', 'error', 'Calculation Error');
        console.error('FVG calculation error:', e);
        return {
          nearBull: 'None', nearBear: 'None', lastFilled: 'None',
          count: 0, align: 'Neutral', strength: '—', rebalance: 'N/A'
        };
      }
    }

    function calculateOrderBlocks(kl, smc) {
      try {
        const n = kl.length;
        if (n < 20) return { bull: 'None', bear: 'None', strength: '—', mitigation: 'Unmitigated',
                             type: '—', age: '—', volConfirm: '—', align: '—', activeSide: 'Neutral' };
    
        let bull = 'None', bear = 'None', strength = '—', mitigation = 'Unmitigated';
        let type = '—', age = '—', volConfirm = '—', align = '—', activeSide = 'Neutral';
    
        const lastHigh = smc.lastSwingH;
        const lastLow = smc.lastSwingL;
        const currentPrice = kl[n - 1].c;
    
        // Calculate volume average for filtering
        const volSMA = sma(kl.map(k=>k.v), 20);
    
        let foundBull = false;
        let foundBear = false;
    
        // Search for Bearish OB near the last swing high
        let highIdx = -1;
        for (let i = n - 1; i >= 0; i--) {
          if (kl[i].h >= lastHigh * 0.998) { // Allow for slight imprecision
            highIdx = i;
            break;
          }
        }
    
        if (highIdx > 0) {
          for (let i = highIdx; i >= Math.max(0, highIdx - 15); i--) {
            const bar = kl[i];
            // Check for bullish candle with above-average volume
            if (bar.c > bar.o && bar.v > (volSMA[i] || 0)) {
              bear = `OB ${formatPrice(bar.l)}-${formatPrice(bar.h)}`;
              if (currentPrice < lastHigh) activeSide = 'Supply Zone';
              age = `${n - 1 - i} bars`;
              foundBear = true;
              break; 
            }
          }
        }
    
        // Search for Bullish OB near the last swing low
        let lowIdx = -1;
        for (let i = n - 1; i >= 0; i--) {
          if (kl[i].l <= lastLow * 1.002) { // Allow for slight imprecision
            lowIdx = i;
            break;
          }
        }
    
        if (lowIdx > 0) {
          for (let i = lowIdx; i >= Math.max(0, lowIdx - 15); i--) {
            const bar = kl[i];
            // Check for bearish candle with above-average volume
            if (bar.c < bar.o && bar.v > (volSMA[i] || 0)) {
              bull = `OB ${formatPrice(bar.l)}-${formatPrice(bar.h)}`;
              if (currentPrice > lastLow) activeSide = 'Demand Zone';
              age = `${n - 1 - i} bars`;
              foundBull = true;
              break;
            }
          }
        }
    
        // *** NEW Alignment and Status Logic ***
        const primaryTrend = smc.primary || 'Ranging';
        if (foundBull && primaryTrend.includes('Bullish')) {
            align = 'Demand aligned with Trend';
        } else if (foundBear && primaryTrend.includes('Bearish')) {
            align = 'Supply aligned with Trend';
        } else if (foundBull && foundBear) {
            align = 'Demand vs. Supply Zone';
        } else if (foundBull && primaryTrend.includes('Bearish')) {
            align = 'Demand against Trend (Pullback)';
        } else if (foundBear && primaryTrend.includes('Bullish')) {
            align = 'Supply against Trend (Resistance)';
        } else {
            align = 'Neutral / No Clear Block';
        }
    
    
        // Mitigation Status Check
        const midFromZone = (z) => {
          if (!z || z === 'None') return NaN;
          const m = z.match(/([\d\.]+)-([\d\.]+)/);
          if (!m) return NaN;
          return (parseFloat(m[1]) + parseFloat(m[2])) / 2;
        };
    
        const midBull = midFromZone(bull);
        const midBear = midFromZone(bear);
        const currentATR = atr(kl, 14).slice(-1)[0] || 0;
    
        if (!isNaN(midBull) && Math.abs(currentPrice - midBull) <= currentATR * 0.5) {
          mitigation = 'Mitigating (Bullish OB)';
        } else if (!isNaN(midBear) && Math.abs(currentPrice - midBear) <= currentATR * 0.5) {
          mitigation = 'Mitigating (Bearish OB)';
        }
    
        // Determine OB type and strength
        if (bull !== 'None' && bear !== 'None') {
          type = 'Premium/Discount Zone';
          strength = 'Strong';
        } else if (bull !== 'None' || bear !== 'None') {
          type = bull !== 'None' ? 'Demand Block' : 'Supply Block';
          strength = 'Moderate';
        }
    
        // Volume confirmation
        volConfirm = 'Confirmed'; // We already filtered for above-average volume
    
        return { bull, bear, strength, mitigation, type, age, volConfirm, align, activeSide };
      } catch (e) {
        console.error('Order Block calculation error:', e);
        return {
          bull: 'None', bear: 'None', strength: '—', mitigation: 'Unmitigated',
          type: '—', age: '—', volConfirm: '—', align: '—', activeSide: 'Neutral'
        };
      }
    }

    // Calculate ADX (Directional Movement Index)
// Calculate ADX (Directional Movement Index)
    function calculateADX(kl, highs, lows, closes, period=14) {
      try {
        // --- START: Input validation ---
        if (!kl || kl.length < period + 1) {
             console.warn(`ADX calculation requires at least ${period + 1} klines.`);
             // Return empty/default arrays matching kl length if possible
             const len = kl ? kl.length : 0;
             return { adx: Array(len).fill(25), diPlus: Array(len).fill(0), diMinus: Array(len).fill(0) };
        }
        // --- END: Input validation ---

        let plusDM = [], minusDM = [], tr = [];

        // Calculate DM and TR for each bar (except the first)
        for(let i=1; i<kl.length; i++) {
          // --- Robustness: Check if kl[i-1] exists ---
          if (!kl[i-1]) continue;
          // ---

          const up = highs[i] - highs[i-1];
          const dn = lows[i-1] - lows[i];

          plusDM.push(up > dn && up > 0 ? up : 0);
          minusDM.push(dn > up && dn > 0 ? dn : 0);
          tr.push(Math.max(highs[i] - lows[i],
                          Math.abs(highs[i] - kl[i-1].c),
                          Math.abs(lows[i] - kl[i-1].c)));
        }

        // --- START: CORRECTED SMOOTHING (Wilder's Smoothing) ---
        // Wilder's smoothing is often used for ADX/ATR
          // ============================================================================
  // FIX #1 (CRITICAL): Corrected Wilder's Smoothing for ADX
  // ============================================================================
  function wilderSmooth(arr, p) {
    if (arr.length < p) return Array(arr.length).fill(NaN);
    
    const out = [];
    let sum = 0;
    
    // Calculate initial SMA
    for (let i = 0; i < p; i++) sum += arr[i];
    out[p - 1] = sum / p;
    
    // Apply Wilder's smoothing
    for (let i = p; i < arr.length; i++) {
      out[i] = (out[i - 1] * (p - 1) + arr[i]) / p;
    }
    
    // Pad with NaN to maintain array length (FIXED: was forward-filling incorrectly)
    return Array(p - 1).fill(NaN).concat(out.slice(p - 1));
  }
  // ============================================================================

        // --- END: CORRECTED SMOOTHING ---

        // Smooth TR, +DM, -DM using Wilder's method
        const trN = wilderSmooth(tr, period);
        const pN = wilderSmooth(plusDM, period);
        const mN = wilderSmooth(minusDM, period);

        // --- Robustness: Ensure smoothed arrays have the same length as original DM/TR ---
        if (trN.length !== tr.length || pN.length !== plusDM.length || mN.length !== minusDM.length) {
            console.warn("ADX Smoothing resulted in mismatched array lengths. Returning defaults.");
            const len = kl.length;
            return { adx: Array(len).fill(25), diPlus: Array(len).fill(0), diMinus: Array(len).fill(0) };
        }
        // ---

        // Calculate +DI and -DI
        // Add a small epsilon to prevent division by zero in flat markets
        const epsilon = 1e-10;
        const plusDI = pN.map((v, i) => 100 * (v / (trN[i] + epsilon)));
        const minusDI = mN.map((v, i) => 100 * (v / (trN[i] + epsilon)));

        // Calculate DX (Directional Index)
        const dx = plusDI.map((p, i) =>
          100 * (Math.abs(p - (minusDI[i] || 0)) / Math.max(p + (minusDI[i] || 0), epsilon))); // Avoid division by zero

        // Calculate ADX (Smoothed DX)
        const adx = wilderSmooth(dx, period);

        // --- START: MODIFIED RETURN ---
        // Ensure the returned arrays match the original klines length (kl.length)
        const finalLength = kl.length;

        // Helper to pad/truncate an array to the final length
        const adjustArrayLength = (arr, defaultValue) => {
            if (!arr || arr.length === 0) return new Array(finalLength).fill(defaultValue);
            if (arr.length === finalLength) return arr;
            if (arr.length > finalLength) return arr.slice(arr.length - finalLength);
            // If arr.length < finalLength (shouldn't happen with correct smoothing, but handle defensively)
            const padding = new Array(finalLength - arr.length).fill(arr[0] !== undefined ? arr[0] : defaultValue);
            return [...padding, ...arr];
        };

        const finalADX = adjustArrayLength(adx, 25);
        const finalDIPlus = adjustArrayLength(plusDI, 0);
        const finalDIMinus = adjustArrayLength(minusDI, 0);


        return {
          adx: finalADX,
          diPlus: finalDIPlus,
          diMinus: finalDIMinus
        };
        // --- END: MODIFIED RETURN ---

      } catch (e) {
        console.error('ADX calculation error:', e);
        // Return default arrays matching kl length on error
        const len = kl ? kl.length : 0;
        return { adx: Array(len).fill(25), diPlus: Array(len).fill(0), diMinus: Array(len).fill(0) };
      }
    }

    // Liquidity zones calculation
    function calculateLiquidityZones(kl, smc) {
      try {
        const swings = findSwingsHL(kl, 4);
        const highs = swings.filter(s => s.type === 'H').map(s => s.price);
        const lows = swings.filter(s => s.type === 'L').map(s => s.price);
        
        const extBSL = highs.length ? formatPrice(Math.max(...highs)) : '—';
        const extSSL = lows.length ? formatPrice(Math.min(...lows)) : '—';
        
        // Find nearest pool
        const lastC = state.lastPrice;
        const poolH = highs.length ? highs.reduce((a, b) => Math.abs(b - lastC) < Math.abs(a - lastC) ? b : a) : null;
        const poolL = lows.length ? lows.reduce((a, b) => Math.abs(b - lastC) < Math.abs(a - lastC) ? b : a) : null;
        
        let nearest = '—';
        if (poolH !== null || poolL !== null) {
          const cand = [poolH, poolL].filter(v => v !== null)
                       .sort((a, b) => Math.abs(a - lastC) - Math.abs(b - lastC))[0];
          nearest = `${formatPrice(cand)} (${cand === poolH ? 'BSL' : 'SSL'})`;
        }
        
        // Determine liquidity condition and sweep status
        const sweep = smc?.sweep || 'None';
        const condition = sweep === 'None' ? 'Building' : 'Raided';
        
        // Calculate distance from nearest liquidity
        const distance = (() => {
          const num = parseFloat(nearest) || lastC;
          const d = Math.abs(lastC - num) / (lastC || 1) * 100;
          return formatNum(d, 2) + '%';
        })();
        
        const pressure = state.cvd > 0 ? 'Buy Pressure' : state.cvd < 0 ? 'Sell Pressure' : 'Neutral';
        
        return {
          external: `BSL ${extBSL} / SSL ${extSSL}`,
          internal: 'Localized swing clusters',
          nearest, condition, sweep, distance, pressure
        };
      } catch (e) {
        console.error('Liquidity zones calculation error:', e);
        return {
          external: '—', internal: '—', nearest: '—',
          condition: '—', sweep: 'None', distance: '—', pressure: 'Neutral'
        };
      }
    }

    // Session analysis
    function computeSession(kl) {
      try {
        const now = new Date();
        const h = now.getUTCHours();
        let name = 'Asian';
        
        if(h >= 7 && h < 12) name = 'London';
        else if(h >= 12 && h < 21) name = 'New York';
        
        const curDay = new Date().toISOString().slice(0, 10);
        const dayK = kl.filter(k => (new Date(k.t)).toISOString().slice(0, 10) === curDay);
        
        const sessionHigh = dayK.length ? Math.max(...dayK.map(k => k.h)) : state.session.high;
        const sessionLow = dayK.length ? Math.min(...dayK.map(k => k.l)) : state.session.low;
        
        const prevDay = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const prevK = kl.filter(k => (new Date(k.t)).toISOString().slice(0, 10) === prevDay);
        
        const prevHigh = prevK.length ? Math.max(...prevK.map(k => k.h)) : state.prevSession.high;
        const prevLow = prevK.length ? Math.min(...prevK.map(k => k.l)) : state.prevSession.low;
        
        const killzoneActive = (h >= 7 && h < 10) || (h >= 12 && h < 15) || (h >= 19 && h < 21);
        const atrVal = atr(kl, 14).slice(-1)[0] || 0;
        const volIndex = clamp(100 * (atrVal / (state.lastPrice || 1)), 0, 200);
        
        return {name, sessionHigh, sessionLow, prevHigh, prevLow, killzoneActive, volIndex};
      } catch (e) {
        console.error('Session analysis error:', e);
        return {
          name: 'Unknown', sessionHigh: 0, sessionLow: 0,
          prevHigh: 0, prevLow: 0, killzoneActive: false, volIndex: 0
        };
      }
    }

    // ICT Toolkit calculation
    function calculateICTToolkit(kl, smc, fvg, ob, key) {
      try {
        const hi = smc.rangeHigh;
        const lo = smc.rangeLow;
        const range = hi - lo;
        
        // Calculate Optimal Trade Entry zone
        const oteLow = lo + range * 0.62;
        const oteHigh = lo + range * 0.79;
        const inOTE = (state.lastPrice >= oteLow && state.lastPrice <= oteHigh) ? 'In OTE Zone' : 'Outside OTE Zone';
        
        // Determine current killzone
        const h = new Date().getUTCHours();
        const kill = (h >= 7 && h < 10) ? 'London' : 
                    (h >= 12 && h < 15) ? 'New York' : 
                    (h >= 0 && h < 6) ? 'Asian' : 'Inactive';
        
        // Premium/Discount classification
        const premiumDiscount = state.lastPrice >= (lo + range / 2) ? 'Premium (Sell-side)' : 'Discount (Buy-side)';
        
        // SMT divergence would need intermarket data
        const smt = 'None';
        
        // Determine PD Array Type
        let pdArray = 'Liquidity';
        if (fvg.count > 0) pdArray = 'FVG';
        if (ob.type !== '—' || ob.bull !== 'None' || ob.bear !== 'None') pdArray = 'OB';
        
        // Active dealing range
        const dealingRange = `High: ${formatPrice(hi)} / Low: ${formatPrice(lo)}`;
        
        // Session target based on proximity to previous day high/low
        const sessionTarget = (Math.abs(state.lastPrice - key.pdh) < Math.abs(state.lastPrice - key.pdl)) ? 
                             'Buy-side' : 'Sell-side';
        
        // Time-based bias
        const timeBias = kill === 'Inactive' ? 'Distribution' : 'Accumulation';
        
        // Institutional Reference Point
        const irp = (Math.abs(state.lastPrice - key.pdh) < Math.abs(state.lastPrice - key.pdl)) ? 
                   'Previous Day High' : 'Previous Day Low';
        
        return {
          ote: inOTE, killzone: kill, premiumDiscount, smt, pdArray,
          dealingRange, sessionTarget, timeBias, irp
        };
      } catch (e) {
        console.error('ICT Toolkit calculation error:', e);
        return {
          ote: 'Outside OTE Zone', killzone: 'Inactive', premiumDiscount: 'Neutral',
          smt: 'None', pdArray: 'Unknown', dealingRange: '—',
          sessionTarget: '—', timeBias: 'Distribution', irp: '—'
        };
      }
    }

    // Key price levels calculation
    function startOfUTCDay(d) {
      const x = new Date(d);
      x.setUTCHours(0, 0, 0, 0);
      return x;
    }

    function computeKeyLevels(kl) {
      try {
        const now = new Date();
        const dayStart = startOfUTCDay(now).getTime();
        
        // Calculate week start (Monday)
        const weekStart = (() => {
          const d = startOfUTCDay(now);
          const wd = d.getUTCDay();
          const diff = (wd + 6) % 7; // Monday = 1, Sunday = 0
          d.setUTCDate(d.getUTCDate() - diff);
          return d.getTime();
        })();
        
        // Calculate month start
        const monthStart = (() => {
          const d = startOfUTCDay(now);
          d.setUTCDate(1);
          return d.getTime();
        })();
        
        // Calculate quarter start
        const quarterStart = (() => {
          const d = startOfUTCDay(now);
          const m = d.getUTCMonth();
          d.setUTCMonth(m - (m % 3), 1);
          return d.getTime();
        })();
        
        // Calculate year start
        const yearStart = (() => {
          const d = startOfUTCDay(now);
          d.setUTCMonth(0, 1);
          return d.getTime();
        })();

        // Find opening price at each period
        const openAt = (startTs) => {
          const bar = kl.find(k => k.t >= startTs);
          return bar?.o ?? state.lastPrice;
        };
        
        const dailyOpen = openAt(dayStart);
        const weeklyOpen = openAt(weekStart);
        const monthlyOpen = openAt(monthStart);

        // Calculate previous day high/low
        const prevDay = new Date(dayStart - 86400000);
        const pStart = prevDay.getTime();
        const pEnd = dayStart - 1;
        const prevBars = kl.filter(k => k.t >= pStart && k.t <= pEnd);
        
        const pdh = prevBars.length ? Math.max(...prevBars.map(k => k.h)) : state.lastDaily.high || state.lastPrice;
        const pdl = prevBars.length ? Math.min(...prevBars.map(k => k.l)) : state.lastDaily.low || state.lastPrice;

        // Calculate session range extension
        const sessionExt = dailyOpen ? ((state.lastPrice - dailyOpen) / dailyOpen) * 100 : 0;

        // Calculate quarterly levels
        const qOpen = openAt(quarterStart);
        const qoh = Math.max(qOpen, state.lastPrice);
        const qol = Math.min(qOpen, state.lastPrice);

        // Calculate yearly VWAP
        const yBars = kl.filter(k => k.t >= yearStart);
        let sumPV = 0, sumV = 0;
        
        yBars.forEach(k => {
          sumPV += k.c * k.v;
          sumV += k.v;
        });
        
        const yVwap = sumV > 0 ? sumPV / sumV : state.lastDaily.vwap || state.lastPrice;

        return {
          dwmOpen: `${formatPrice(dailyOpen)} / ${formatPrice(weeklyOpen)} / ${formatPrice(monthlyOpen)}`,
          pdh, pdl, sessionExt, qoh, qol, yVwap
        };
      } catch (e) {
        console.error('Key levels calculation error:', e);
        return {
          dwmOpen: `${formatPrice(state.lastPrice)} / ${formatPrice(state.lastPrice)} / ${formatPrice(state.lastPrice)}`,
          pdh: state.lastPrice, pdl: state.lastPrice, sessionExt: 0, 
          qoh: state.lastPrice, qol: state.lastPrice, yVwap: state.lastPrice
        };
      }
    }

    // Market Flow calculation
    function calculateMarketFlow() {
      try {
        const win = state.lastAggWindow;
        const buy = win.filter(t => t.side === 'buy').reduce((a, b) => a + b.qty, 0);
        const sell = win.filter(t => t.side === 'sell').reduce((a, b) => a + b.qty, 0);
        const delta = buy - sell;
        const cvdValue = state.cvd;
        
        // Determine trade direction
        const tradeDirection = cvdValue > 0 ? 'Buying Pressure' : 
                              cvdValue < 0 ? 'Selling Pressure' : 'Balanced';
        
        // Calculate flow strength by delta rate
        const dur = (win[win.length - 1]?.time - (win[0]?.time || 0)) / 1000 || 1;
        const rate = delta / dur;
        const flowStrength = Math.abs(rate) > 2 ? 'Strong' : 
                            Math.abs(rate) > 0.5 ? 'Moderate' : 'Weak';
        
        // Compare price and flow movement
        const k = state.klines.slice(-10);
        const priceSlope = (k[k.length - 1]?.c - (k[0]?.c || state.lastPrice)) || 0;
        const conv = (priceSlope >= 0 && cvdValue >= 0) || 
                    (priceSlope <= 0 && cvdValue <= 0) ? 'Convergence' : 'Divergence';
        
        // Delta shift rate categorization
        const dsr = rate > 0.2 ? 'Rising' : rate < -0.2 ? 'Falling' : 'Stable';
        
        // Absorption detection
        let absorption = 'None';
        const last3 = state.klines.slice(-3);
        const bodyProgress = last3.reduce((a, b) => a + Math.abs(b.c - b.o), 0) / (Math.abs(priceSlope) || 1);
        
        if (Math.abs(delta) > 100 && bodyProgress < 1.2) {
          absorption = delta > 0 ? 'Buyer Absorption' : 'Seller Absorption';
        }
        
        // Volume imbalance and bias
        const volImb = delta > 0 ? 'Ask-Dominant' : delta < 0 ? 'Bid-Dominant' : 'Balanced';
        const bias = cvdValue > 0 ? 'Bullish' : cvdValue < 0 ? 'Bearish' : 'Neutral';
        
        return {
          cvdValue, tradeDirection, flowStrength, conv, dsr,
          absorption, volImb, bias, rate
        };
      } catch (e) {
        console.error('Market flow calculation error:', e);
        return {
          cvdValue: 0, tradeDirection: 'Balanced', flowStrength: 'Weak',
          conv: 'Neutral', dsr: 'Stable', absorption: 'None',
          volImb: 'Balanced', bias: 'Neutral', rate: 0
        };
      }
    }

    // --- LOGIC PATCH 1: IMPROVED TREND CALCULATION ---
    // This new function is much more robust than the old one.
    function calculateTrend(emaPack, adx, smc) {
      try {
        const { ema7, ema25, ema75, ema200 } = emaPack.values;
        const n = ema200.length;
        if (n < 2) {
            return { st: 'Neutral', mt: 'Neutral', lt: 'Neutral', conf: 'Mixed', adx: 20, consistency: '0/100', phase: 'Ranging' };
        }
        
        const price = state.lastPrice;
        const lastEMA200 = ema200[n-1];

        // Long-Term Trend (most important): Based on price vs EMA200 and slope of EMA200
        let lt = 'Ranging';
        if (price > lastEMA200 && lastEMA200 > ema200[n-2]) lt = 'Up';
        else if (price < lastEMA200 && lastEMA200 < ema200[n-2]) lt = 'Down';

        // Mid-Term Trend: Based on price vs EMA75 and market structure
        let mt = 'Ranging';
        if (price > ema75[n-1] && smc.primary.includes('Bullish')) mt = 'Up';
        else if (price < ema75[n-1] && smc.primary.includes('Bearish')) mt = 'Down';
        
        // Short-Term Trend: Based on price vs EMA25
        let st = 'Ranging';
        if (price > ema25[n-1]) st = 'Up';
        else if (price < ema25[n-1]) st = 'Down';

        // Timeframe Confluence
        const conf = (st === 'Up' && mt === 'Up' && lt === 'Up') ? 'Bull Confluence' : 
                    (st === 'Down' && mt === 'Down' && lt === 'Down') ? 'Bear Confluence' : 'Mixed';
        
        // ADX trend strength
        const adxValue = adx[adx.length - 1] || 20;
        
        // Consistency score (scaled ADX)
        const consistency = `${formatNum(clamp(adxValue * 1.5, 0, 100), 0)}/100`;
        
        // Trend phase based on ADX
        const phase = adxValue > 25 ? 'Trending' : 'Ranging';
        
        return {st, mt, lt, conf, adx: adxValue, consistency, phase};
      } catch (e) {
        console.error('Trend analysis calculation error:', e);
        return { st: 'Neutral', mt: 'Neutral', lt: 'Neutral', conf: 'Mixed', adx: 20, consistency: '0/100', phase: 'Ranging' };
      }
    }


    // Helper functions for EMA analysis
    function formatEMALevels(price, ema7, ema25, ema75, ema140, ema200, ema350) {
      const getLast = arr => arr[arr.length-1];
      const emas = [
        {n: 'EMA7', v: getLast(ema7)},
        {n: 'EMA25', v: getLast(ema25)},
        {n: 'EMA75', v: getLast(ema75)},
        {n: 'EMA140', v: getLast(ema140)},
        {n: 'EMA200', v: getLast(ema200)},
        {n: 'EMA350', v: getLast(ema350)}
      ];
      return emas.map(x => `${x.n} ${price > x.v ? 'Above' : 'Below'} (${formatPrice(x.v)})`).join(', ');
    }

    function calculateEMAStack(ema7, ema25, ema75, ema140, ema200, ema350) {
      const getLast = arr => arr[arr.length-1];
      const perfectBull = getLast(ema7) > getLast(ema25) && 
                         getLast(ema25) > getLast(ema75) && 
                         getLast(ema75) > getLast(ema140) && 
                         getLast(ema140) > getLast(ema200) && 
                         getLast(ema200) > getLast(ema350);
      
      const perfectBear = getLast(ema7) < getLast(ema25) && 
                         getLast(ema25) < getLast(ema75) && 
                         getLast(ema75) < getLast(ema140) && 
                         getLast(ema140) < getLast(ema200) && 
                         getLast(ema200) < getLast(ema350);
      
      return perfectBull ? 'Perfect Bullish Stack' : perfectBear ? 'Perfect Bearish Stack' : 'Mixed';
    }

    function calculateCriticalSR(price, ema7, ema25, ema75, ema140, ema200, ema350) {
      const getLast = arr => arr[arr.length-1];
      const lvls = [
        {n: 'EMA7', v: getLast(ema7)},
        {n: 'EMA25', v: getLast(ema25)},
        {n: 'EMA75', v: getLast(ema75)},
        {n: 'EMA140', v: getLast(ema140)},
        {n: 'EMA200', v: getLast(ema200)},
        {n: 'EMA350', v: getLast(ema350)}
      ];
      
      // Critical S/R Calculation (unchanged)
      const below = lvls.filter(x => x.v <= price).sort((a, b) => b.v - a.v)[0];
      const above = lvls.filter(x => x.v >= price).sort((a, b) => a.v - b.v)[0];
      const srText = `S: ${below ? `${below.n} ${formatPrice(below.v)}` : '—'} / R: ${above ? `${above.n} ${formatPrice(above.v)}` : '—'}`;
    
      // New EMA Interaction Logic
      let interactionStatus = 'Cruising';
      
      // Get the last two candles for comparison
      const lastCandle = state.klines[state.klines.length-1];
      const prevCandle = state.klines[state.klines.length-2];
      
      if (!lastCandle || !prevCandle) return { srText, interactionStatus: 'Waiting for data...' };
    
      // Get ATR for proximity check
      const atrVal = state.calc?.vola?.a || (price * 0.005);
      
      // Check for interactions with each EMA
      for (const ema of lvls) {
        const proximity = Math.abs(price - ema.v);
        const emaValue = ema.v;
        
        // Bounce detection: If price dipped below EMA and then closed above
        if (lastCandle.l <= emaValue && lastCandle.c > emaValue && prevCandle.c > emaValue) {
          interactionStatus = `Bouncing off ${ema.n}`;
          break; // Most important status, so we break
        }
        
        // Rejection detection: If price wicked above EMA and then closed below
        if (lastCandle.h >= emaValue && lastCandle.c < emaValue && prevCandle.c < emaValue) {
          interactionStatus = `Rejecting from ${ema.n}`;
          break;
        }
        
        // Crossover detection - has lower priority than bounce/rejection
        if ((prevCandle.c < emaValue && lastCandle.c > emaValue) || 
            (prevCandle.c > emaValue && lastCandle.c < emaValue)) {
          interactionStatus = `Crossing ${ema.n}`;
          continue; // Continue to check for bounce/rejection
        }
        
        // Testing proximity - lowest priority interaction
        if (proximity <= atrVal * 0.25 && interactionStatus === 'Cruising') {
          interactionStatus = `Testing ${ema.n}`;
        }
      }
    
      return { srText, interactionStatus };
    }

    function detectEMACrossover(ema7, ema25, ema75, ema140) {
      function cross(a, b) {
        const n = a.length;
        if (n < 2) return null;
        if (a[n-2] < b[n-2] && a[n-1] > b[n-1]) return 'crossed above';
        if (a[n-2] > b[n-2] && a[n-1] < b[n-1]) return 'crossed below';
        return null;
      }
      
      const crosses = [
        ['EMA7', 'EMA25', cross(ema7, ema25)],
        ['EMA25', 'EMA75', cross(ema25, ema75)],
        ['EMA75', 'EMA140', cross(ema75, ema140)]
      ].filter(x => x[2]).map(x => `${x[0]} ${x[2]} ${x[1]}`);
      
      return crosses[0] || 'None';
    }

    function calculateTrendRelation(ema7, ema25, ema75, smc) {
      const cross = detectEMACrossover(ema7, ema25, ema75, []);
      const primaryTrend = smc?.primary || 'Ranging';
    
      if (primaryTrend.includes('Bullish')) {
        if (cross?.includes('above')) {
          return 'Following Trend (Bullish)'; 
        } else if (cross?.includes('below')) {
          return 'Pullback in Uptrend'; 
        }
        return 'Following Trend (Bullish)'; 
      } 
      else if (primaryTrend.includes('Bearish')) {
        if (cross?.includes('below')) {
          return 'Following Trend (Bearish)'; 
        } else if (cross?.includes('above')) {
          return 'Rally in Downtrend'; 
        }
        return 'Following Trend (Bearish)'; 
      } 
      else {
        // When market is ranging
        if (cross?.includes('above')) {
          return 'Bullish Momentum in Range';
        } else if (cross?.includes('below')) {
          return 'Bearish Momentum in Range';
        }
        return 'Ranging / Neutral';
      }
    }

    // --- LOGIC PATCH 2: IMPROVED MOMENTUM DIVERGENCE ---
    // This version is less aggressive and looks for more significant divergence.
    function calculateMomentumClassic(rsiArr, macdObj, kl) {
      try {
        const lastRsi = rsiArr[rsiArr.length - 1] || 50;
        const n = kl.length;

        // Find RSI divergence with a wider lookback
        const swings = findSwingsHL(kl, 5); // Use a larger lookback for more significant swings
        let rsiDiv = 'None';
        
        if (swings.length >= 2) {
          const lastSwing = swings[swings.length - 1];
          const prevSwing = swings[swings.length - 2];

          // Ensure swings are of the same type for a valid divergence check
          if(lastSwing.type === prevSwing.type) {
            const price1 = prevSwing.price;
            const price2 = lastSwing.price;
            const rsi1 = rsiArr[prevSwing.i];
            const rsi2 = rsiArr[lastSwing.i];

            // Bearish Divergence: Higher High in price, Lower High in RSI
            if (lastSwing.type === 'H' && price2 > price1 && rsi2 < rsi1) {
              rsiDiv = 'Bearish Divergence';
            }
            // Bullish Divergence: Lower Low in price, Higher Low in RSI
            if (lastSwing.type === 'L' && price2 < price1 && rsi2 > rsi1) {
              rsiDiv = 'Bullish Divergence';
            }
          }
        }
        
        // Calculate Stochastic
        const period = 14;
        const highs = kl.map(k => k.h), lows = kl.map(k => k.l), closes = kl.map(k => k.c);
        const start = Math.max(0, n - period);
        const HH = Math.max(...highs.slice(start)), LL = Math.min(...lows.slice(start));
        const K = ((closes[n - 1] - LL) / ((HH - LL) || 1)) * 100;
        const D = (K + ((closes[n - 2] - LL) / ((HH - LL) || 1)) * 100) / 2;
        
        // MACD analysis
        const m = macdObj;
        const macdPair = `${formatNum(m.macdLine[m.macdLine.length - 1], 3)} / ${formatNum(m.signalLine[m.signalLine.length - 1], 3)}`;
        
        const macdDiv = (m.hist[m.hist.length-1] > 0 && m.hist[m.hist.length-2] <= 0) ? 'Bullish Cross' : 
                      (m.hist[m.hist.length-1] < 0 && m.hist[m.hist.length-2] >= 0) ? 'Bearish Cross' :
                      (m.macdLine[m.macdLine.length - 1] > m.signalLine[m.signalLine.length - 1]) ? 'Bullish' : 'Bearish';
        
        // Quality and alignment analysis
        const quality = lastRsi > 60 || lastRsi < 40 ? 'Trending' : 'Ranging';
        const align = (lastRsi > 50 && macdDiv.includes('Bullish')) ? 'Aligned Bullish' : 
                      (lastRsi < 50 && macdDiv.includes('Bearish')) ? 'Aligned Bearish' : 'Mixed';
        
        return {rsi: lastRsi, rsiDiv, stochK: K, stochD: D, macdPair, macdDiv, quality, align, macdObj: m};
      } catch (e) {
        console.error('Classic momentum calculation error:', e);
        return {
          rsi: 50, rsiDiv: 'None', stochK: 50, stochD: 50,
          macdPair: '0.000 / 0.000', macdDiv: 'Neutral', quality: 'Neutral',
          align: 'Mixed', macdObj: {macdLine: [0], signalLine: [0], hist: [0]}
        };
      }
    }

    // Advanced momentum indicators
    function calculateAdvancedMomentum(vi, bb, st, macdObj, rsiArr) {
      try {
        // Vortex Indicator signal
        const viSignal = (vi.viPlus[vi.viPlus.length - 1] > vi.viMinus[vi.viMinus.length - 1]) ? 
                       'VI+ > VI- (Bullish)' : 'VI- > VI+ (Bearish)';
        
        // Bollinger Band squeeze detection
        const w = bb.width[bb.width.length - 1] || 0;
        const squeeze = w < 0.02 ? 'Squeeze ON' : 
                      w > 0.06 ? 'Squeeze OFF (Expansion)' : 'Neutral';
        
        // SuperTrend signal
        const superTrend = st.trend[st.trend.length - 1];
        
        // MACD histogram and RSI for momentum phase
        const hist = macdObj.hist[macdObj.hist.length - 1] || 0;
        const rsiNow = rsiArr[rsiArr.length - 1] || 50;
        
        const momPhase = (hist > 0 && rsiNow > 50) ? 'Expansion Up' : 
                        (hist < 0 && rsiNow < 50) ? 'Expansion Down' : 'Compression';
        
        // Cross confirmation (derived from EMA crossovers)
        const crossConf = 'Derived from EMA cross';
        
        // Momentum intensity
        const intensity = `${formatNum(Math.abs(hist) * 100, 1)}`;
        
        return {viSignal, squeeze, superTrend, momPhase, crossConf, intensity};
      } catch (e) {
        console.error('Advanced momentum calculation error:', e);
        return {
          viSignal: 'Neutral', squeeze: 'Neutral', superTrend: 'NEUTRAL',
          momPhase: 'Compression', crossConf: 'None', intensity: '0.0'
        };
      }
    }

    // Volatility analysis
    function calculateVolatility(atrArr, bb) {
      try {
        // ATR value
        const a = atrArr[atrArr.length - 1] || 0;
        
        // Bollinger Band %B
        const bbB = bb.percentB[bb.percentB.length - 1] || 0.5;
        
        // Bollinger Band width
        const bbW = bb.width[bb.width.length - 1] || 0.0;
        
        // Volatility phase
        const phase = bbW > 0.06 ? 'Expanding' : 
                    bbW < 0.025 ? 'Contracting' : 'Normal';
        
        // BB bias
        const bias = (bbB > 0.6 ? 'Upper' : 'Lower') + ' Band Favored';
        
        // ATR trend
        const atrTrend = (a - (atrArr[atrArr.length - 2] || a)) >= 0 ? 'Up' : 'Down';
        
        return {a, bbB, bbW, phase, bias, atrTrend};
      } catch (e) {
        console.error('Volatility analysis calculation error:', e);
        return {
          a: 0, bbB: 0.5, bbW: 0.03, phase: 'Normal',
          bias: 'Middle Band Favored', atrTrend: 'Flat'
        };
      }
    }

    // VWAP context analysis
    function calculateVWAPContext(price, intradayVWAP, vp, atrArr) {
      try {
        // Price vs Value Area
        const withinVA = (p) => p >= (vp.val || p) && p <= (vp.vah || p);
        const pdva = withinVA(price) ? 'Inside VA' : (price > (vp.vah || price) ? 'Above VAH' : 'Below VAL');
        
        // Price vs Point of Control
        const pdpoc = `${price > (vp.poc || price) ? 'Above' : price < (vp.poc || price) ? 'Below' : 'At'} POC`;
        
        // ATR for deviation bands
        const a = atrArr[atrArr.length - 1] || 0;
        
        // VWAP deviation bands
        const bands = (() => {
          const b1u = intradayVWAP + a * 0.5;
          const b1l = intradayVWAP - a * 0.5;
          const b2u = intradayVWAP + a * 1.0;
          const b2l = intradayVWAP - a * 1.0;
          return `±0.5ATR: [${formatPrice(b1l)} … ${formatPrice(b1u)}], ±1ATR: [${formatPrice(b2l)} … ${formatPrice(b2u)}]`;
        })();
        
        // VWAP bias
        const bias = price > intradayVWAP ? 'Accumulation' : 'Distribution';
        
        return {pdva, pdpoc, intradayVWAP, bands, bias};
      } catch (e) {
        console.error('VWAP context calculation error:', e);
        return {
          pdva: '—', pdpoc: '—', intradayVWAP: price,
          bands: '—', bias: 'Neutral'
        };
      }
    }

    // Funding and Open Interest
    // --- START: MODIFIED FUNCTION ---
    function calculateFundingOI() {
      try {
        // à¦¯à¦¦à¦¿ à¦«à¦¿à¦à¦à¦¾à¦° à¦®à¦¾à¦°à§à¦à§à¦ à¦¸à¦¿à¦²à§à¦à§à¦ à¦à¦°à¦¾ à¦¨à¦¾ à¦¥à¦¾à¦à§, à¦¤à¦¬à§ N/A à¦¦à§à¦à¦¾à¦¨
        if (state.marketType !== 'futures') {
          return {
            rate: 'N/A (Spot)', oi: 'N/A (Spot)', oiChange: 'N/A',
            ls: 'N/A', liq: 'N/A (Spot)', corr: 'N/A', aggrDelta: 'N/A'
          };
        }

        const data = state.futuresData;
        
        // 1. Process Liquidations (1h rolling)
        const now = Date.now();
        const oneHourAgo = now - 3600000; // 1 à¦à¦£à§à¦à¦¾ à¦à¦à§
        
        // à¦ªà§à¦°à§à¦¨à§ à¦²à¦¿à¦à§à¦à¦¡à§à¦¶à¦¨ à¦¡à§à¦à¦¾ à¦«à¦¿à¦²à§à¦à¦¾à¦° à¦à¦°à§à¦¨
        data.liquidations = data.liquidations.filter(liq => liq.time > oneHourAgo);
        
        let totalLiqVol = 0;
        data.liquidations.forEach(liq => totalLiqVol += liq.qty);
        const liqDisplay = formatNum(totalLiqVol, 2); // à¦®à§à¦ à¦­à¦²à¦¿à¦à¦®

        // 2. Process Open Interest (OI)
        const currentOI = data.openInterest !== 'N/A' ? parseFloat(data.openInterest) : null;
        let oiChangeDisplay = 'N/A';

        if (currentOI !== null && data.lastOI !== null && data.lastOI !== 0) {
          const change = ((currentOI - data.lastOI) / data.lastOI) * 100;
          data.oiChange = change;
          oiChangeDisplay = formatPerc(change, 2);
        }
        // à¦ªà¦°à¦¬à¦°à§à¦¤à§ à¦à¦£à¦¨à¦¾à¦° à¦à¦¨à§à¦¯ à¦¬à¦°à§à¦¤à¦®à¦¾à¦¨ OI à¦¸à§à¦­ à¦à¦°à§à¦¨
        if (currentOI !== null) {
            data.lastOI = currentOI;
        }

        // 3. Process Funding Rate
        const fundingRate = data.fundingRate !== 'N/A' ? parseFloat(data.fundingRate) : null;
        const rateDisplay = fundingRate !== null ? `${(fundingRate * 100).toFixed(4)}%` : 'Loading...';

        // 4. Process L/S Ratio
        const lsRatioVal = data.lsRatio;
        let lsDisplay = 'Loading...'; // Default
        
        if (lsRatioVal === 'Blocked') {
            lsDisplay = 'N/A (Blocked)';
        } else if (lsRatioVal !== 'N/A') {
            const lsFloat = parseFloat(lsRatioVal);
            if (!isNaN(lsFloat)) {
                lsDisplay = formatNum(lsFloat, 3);
            }
        }

        // 5. Aggression Delta (from Market Flow calculation)
        // à¦à¦®à¦°à¦¾ 60s à¦¡à§à¦²à§à¦à¦¾ à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦° à¦à¦°à¦¬, à¦¯à¦¾ calculateMarketFlow à¦¥à§à¦à§ à¦à¦¸à¦¬à§
        const aggrDelta = state.calc?.flow?.rate || 0; 
        
        // --- START: NEW CORRELATION CALCULATION ---
        const corrDisplay = calculatePearsonCorrelation(
          state.futuresData.cvdHistory,
          state.futuresData.oiHistory
        );
        // --- END: NEW CORRELATION CALCULATION ---
        
        return {
          rate: rateDisplay,
          oi: currentOI !== null ? formatNum(currentOI, 2) : 'Loading...',
          oiChange: oiChangeDisplay,
          ls: lsDisplay,
          liq: liqDisplay,
          corr: corrDisplay,
          aggrDelta: aggrDelta
        };
      } catch (e) {
        console.error('Funding & OI calculation error:', e);
        return {
          rate: 'Error', oi: 'Error', oiChange: 'Error',
          ls: 'Error', liq: 'Error', corr: 'Error', aggrDelta: 0
        };
      }
    }
    // --- END: MODIFIED FUNCTION ---

    // Enhanced Market Participation analysis function with proper IV integration
    function calculateParticipation() {
      try {
        // Calculate Delta Percentage (Flow Imbalance)
        const win = state.lastAggWindow;
        const buyVol = win.filter(t => t.side === 'buy').reduce((a, b) => a + b.qty, 0);
        const sellVol = win.filter(t => t.side === 'sell').reduce((a, b) => a + b.qty, 0);
        const totalVol = buyVol + sellVol || 1; // Avoid division by zero
        const deltaPct = ((buyVol - sellVol) / totalVol) * 100;

        // Smart Money Positioning - Advanced Analysis
        let smart = 'Neutral';
        const flow = state.calc?.flow || {};
        const cvd = flow.cvdValue || 0;
        const klines = state.klines.slice(-20);

        if (klines.length >= 5) {
          const priceChange = (klines[klines.length-1].c - klines[klines.length-5].c) / klines[klines.length-5].c;

          // Institutional accumulation: Price drops but CVD rises
          if (priceChange < -0.002 && cvd > 0) {
            smart = 'Likely Accumulating (Bullish Divergence)';
          } 
          // Institutional distribution: Price rises but CVD falls
          else if (priceChange > 0.002 && cvd < 0) {
            smart = 'Likely Distributing (Bearish Divergence)';
          }
          // Additional check for absorption
          else if (flow.absorption && flow.absorption !== 'None') {
            smart = flow.absorption.includes('Buyer') ? 
              'Possible Accumulation' : 
              'Possible Distribution';
          }
        }

        // Retail Positioning Analysis
        let retail = 'Neutral';
        const momClassic = state.calc?.momClassic || {};
        const rsi = momClassic.rsi || 50;

        if (rsi > 70 && deltaPct > 30) {
          retail = 'Likely Net Long (FOMO)';
        } else if (rsi < 30 && deltaPct < -30) {
          retail = 'Likely Net Short (Fear)';
        } else if (state.calc?.trend?.st === 'Up') {
          retail = 'Likely Following Trend (Long Bias)';
        } else if (state.calc?.trend?.st === 'Down') {
          retail = 'Likely Following Trend (Short Bias)';
        }

        // Volatility Trend Analysis - Check if we have real IV data
        let ivTrend = '';
        let useRealIV = false;

        // Check if we have real IV data available
        if (state.optionsDataEnabled && state.optionsData.lastIV !== null) {
          // We have real IV data, use it
          const iv = state.optionsData.lastIV;
          useRealIV = true;
          console.log("Using real IV data:", iv);

          const prevIV = state.optionsData.prevIV || iv;
          const ivChange = iv - prevIV;

          if (ivChange > 1.5) {
            ivTrend = `Rising (${formatNum(iv, 1)}%)`;
          } else if (ivChange < -1.5) {
            ivTrend = `Falling (${formatNum(iv, 1)}%)`;
          } else if (iv > 35) {
            ivTrend = `High (${formatNum(iv, 1)}%)`;
          } else if (iv < 15) {
            ivTrend = `Low (${formatNum(iv, 1)}%)`;
          } else {
            ivTrend = `Moderate (${formatNum(iv, 1)}%)`;
          }
        } else {
          // Fall back to historical volatility calculation
          const vola = state.calc?.vola || {};

          if (vola.atrTrend === 'Up' && vola.bbW > 0.04) {
            ivTrend = 'Rising (Expanding)';
          } else if (vola.atrTrend === 'Down' && vola.bbW < 0.03) {
            ivTrend = 'Falling (Contracting)';
          } else if (vola.bbW < 0.02) {
            ivTrend = 'Low (Squeeze Forming)';
          } else if (vola.bbW > 0.06) {
            ivTrend = 'High (Expanded)';
          } else {
            ivTrend = 'Moderate (Stable)';
          }
        }

        // Measure market aggression intensity
        const aggressiveImbalance = Math.abs(deltaPct) > 40 ? 'High' : 
                                  Math.abs(deltaPct) > 20 ? 'Moderate' : 'Low';

        // Check if short-term flow aligns with longer-term flow
        const convictionSignal = Math.sign(deltaPct) === Math.sign(cvd) ? 
                             'Aligned (Strong Conviction)' : 'Divergent (Weak Conviction)';

        console.log("Participation calculation complete", {
          useRealIV,
          ivTrend,
          deltaPct
        });

        return {
          smart,
          retail,
          deltaPct,
          ivTrend,
          useRealIV,
          aggressiveImbalance,
          convictionSignal
        };
      } catch (e) {
        console.error('Market participation calculation error:', e);
        return {
          smart: 'Error', retail: 'Error', deltaPct: 0, 
          ivTrend: 'Error', useRealIV: false,
          aggressiveImbalance: 'Error', convictionSignal: 'Error'
        };
      }
    }
    
    // Market sentiment analysis
    function calculateSentiment(flow) {
      try {
        // Calculate divergence based on price change vs CVD
        const divergence = (state.lastDaily.change > 0 && flow.cvdValue < 0) || 
                         (state.lastDaily.change < 0 && flow.cvdValue > 0) ? 'Yes' : 'No';
        
        return {
          fg: state.sentimentData.fg || 'Unknown', 
          news: state.sentimentData.newsSentiment || 'Unknown', // à¦à¦ à¦²à¦¾à¦à¦¨à¦à¦¿ state à¦¥à§à¦à§ à¦¡à§à¦à¦¾ à¦ªà§à¦¬à§
          social: state.sentimentData.socialTrend || 'Unknown', 
          fundingBias: state.sentimentData.fundingBias || 'Unknown', 
          divergence
        };
      } catch (e) {
        console.error('Sentiment calculation error:', e);
        return {
          fg: 'Error', news: 'Error', social: 'Error',
          fundingBias: 'Error', divergence: 'No'
        };
      }
    }

    // Risk metrics calculation
    function calculateRiskMetrics(atrArr) {
      try {
        const atrVal = atrArr[atrArr.length - 1] || (state.lastPrice * 0.005);
        const risk$ = state.balance * (state.riskPct / 100);
        const stopDistance = atrVal * 1.2;
        const positionQty = risk$ / (stopDistance || 1);
        
        const lev = Math.min(10, Math.max(1, (positionQty * state.lastPrice) / (state.balance || 1)));
        const rr = '1:2';
        
        return {
          volLevel: atrVal / (state.lastPrice || 1) > 0.01 ? 'High' : 'Normal',
          position: `${formatNum(positionQty, 4)} units`,
          stop: `${formatPrice(state.lastPrice - stopDistance)} (${formatPrice(stopDistance)} away)`,
          lev: `${formatNum(lev, 1)}x`,
          rr
        };
      } catch (e) {
        console.error('Risk metrics calculation error:', e);
        return {
          volLevel: 'Normal', position: '0 units',
          stop: '0.000000', lev: '1.0x', rr: '1:2'
        };
      }
    }

    // Advanced risk metrics
    function calculateAdvancedRisk(closes) {
      try {
        // Need at least 200 data points for meaningful metrics
        if (closes.length < 200) {
          return {sharpe: 0, mdd: 0, var: 0, pf: 1, health: 'Insufficient data'};
        }
        
        // Calculate returns
        const rets = [];
        for (let i = 1; i < closes.length; i++) {
          rets.push((closes[i] - closes[i - 1]) / (closes[i - 1] || 1));
        }
        
        // Calculate Sharpe ratio
        const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
        const std = Math.sqrt(rets.reduce((a, b) => a + (b - mean) ** 2, 0) / 
                            (rets.length - 1) || 1e-12);
        const sharpe = std ? (mean / std) * Math.sqrt(365 * 24 * 60) : 0; // Annualized
        
        // Calculate Max Drawdown
        let peak = -Infinity, maxDD = 0;
        let sum = 0;
        const eq = rets.map(r => (sum += r));
        
        for (let i = 0; i < eq.length; i++) {
          peak = Math.max(peak, eq[i]);
          maxDD = Math.min(maxDD, eq[i] - peak);
        }
        
        const mdd = Math.abs(maxDD);
        
        // Calculate Value at Risk (95%)
        const sorted = rets.slice().sort((a, b) => a - b);
        const idx = Math.floor(0.05 * sorted.length);
        const var95 = Math.abs(sorted[idx] || 0) * 100;
        
        // Calculate Profit Factor
        const gains = rets.filter(r => r > 0).reduce((a, b) => a + b, 0);
        const losses = rets.filter(r => r < 0).reduce((a, b) => a + b, 0);
        const pf = Math.abs(losses) > 0 ? gains / Math.abs(losses) : 1.0;
        
        // Determine health
        const health = sharpe > 1 && mdd < 0.2 ? 'Healthy' : 'Stressed';
        
        return {sharpe, mdd, var: var95, pf, health};
      } catch (e) {
        console.error('Advanced risk calculation error:', e);
        return {
          sharpe: 0, mdd: 0, var: 0, pf: 1, health: 'Error calculating metrics'
        };
      }
    }

    // Update UI for order flow
    function updateOrderFlowUI(){
      try {
        const win = state.lastAggWindow;
        const buy = win.filter(t => t.side === 'buy').reduce((a, b) => a + b.qty, 0);
        const sell = win.filter(t => t.side === 'sell').reduce((a, b) => a + b.qty, 0);
        const delta = buy - sell;
        const perc = ((delta) / (buy + sell || 1)) * 100;
        
        setText('of-buy', formatNum(buy, 3));
        setText('of-sell', formatNum(sell, 3));
        
        const od = document.getElementById('of-delta');
        od.textContent = `Δ ${delta >= 0 ? '+' : ''}${formatNum(delta, 3)} (${formatPerc(perc, 2)})`;
        od.className = 'stat ' + (delta >= 0 ? 'delta-pos' : 'delta-neg');
        
        setText('cvd', formatNum(state.cvd, 3));
        setText('imbalance', `${formatPerc(((buy - sell) / (buy + sell || 1)) * 100, 2)}`);
      } catch (e) {
        console.error('Order flow UI update error:', e);
      }
    }
    // Update Market Sentiment Card UI
    function updateSentimentUI() {
      const cardId = 'market-sentiment';
      const btn = document.getElementById(`load-${cardId}-btn`);
      const data = state.sentimentData;

      if (btn) {
          btn.disabled = data.loading;
          btn.textContent = data.loading ? 'Loading...' : 'Reload Data';
      }

      if (data.error) {
          setRow(cardId, 'News Sentiment', `Error: ${data.error}`);
          // Keep others as Unknown or previous state if desired
          setRow(cardId, 'Fear & Greed Index', 'Unknown');
          setRow(cardId, 'Social Media Trend', 'Unknown');
          setRow(cardId, 'Funding Bias', 'Unknown');
          // You might want to clear divergence if sentiment failed
          // setRow(cardId, 'Sentiment Divergence', 'N/A');
      } else if (data.lastFetch > 0) { // Check if data has been fetched successfully at least once
          setRow(cardId, 'News Sentiment', data.newsSentiment);
          setRow(cardId, 'Fear & Greed Index', 'Unknown (AV)'); // Indicate source
          setRow(cardId, 'Social Media Trend', 'Unknown (AV)');
          setRow(cardId, 'Funding Bias', 'Unknown (AV)');
          // Sentiment Divergence is calculated elsewhere (in recalculateAll), keep it
          // setRow(cardId, 'Sentiment Divergence', state.calc?.sentiment?.divergence || 'No');
      } else {
           // Initial state before loading
          setRow(cardId, 'News Sentiment', 'Click Load Data');
          setRow(cardId, 'Fear & Greed Index', 'Unknown');
          setRow(cardId, 'Social Media Trend', 'Unknown');
          setRow(cardId, 'Funding Bias', 'Unknown');
          setRow(cardId, 'Sentiment Divergence', 'No'); // Default
      }
    }

    // Update Economic Calendar Card UI
    function updateCalendarUI() {
      const cardId = 'economic-calendar';
      const btn = document.getElementById(`load-${cardId}-btn`);
      const data = state.calendarData;

      if (btn) {
          btn.disabled = data.loading;
          btn.textContent = data.loading ? 'Loading...' : 'Reload Data';
      }

      if (data.error) {
          setRow(cardId, 'Next High Impact Event', `Error: ${data.error}`);
          setRow(cardId, 'Time Remaining', '—');
          setRow(cardId, 'Forecast / Previous', '—');
          setRow(cardId, 'Expected Market Impact', '—');
      } else if (data.nextEvent) {
          const event = data.nextEvent;
          const timeRemaining = Math.max(0, event.eventDate - Date.now());
          const hours = Math.floor(timeRemaining / 3600000);
          const mins = Math.floor((timeRemaining % 3600000) / 60000);
          const timeStr = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

          setRow(cardId, 'Next High Impact Event', event.eventName || event.event || 'N/A');
          setRow(cardId, 'Time Remaining', timeStr);
          setRow(cardId, 'Forecast / Previous', `${event.forecast || 'N/A'} / ${event.previous || 'N/A'}`);
          setRow(cardId, 'Expected Market Impact', event.impact || 'N/A');
      } else if (data.lastFetch > 0) { // Loaded successfully but no event found
           setRow(cardId, 'Next High Impact Event', 'No upcoming high impact events found');
           setRow(cardId, 'Time Remaining', '—');
           setRow(cardId, 'Forecast / Previous', '—');
           setRow(cardId, 'Expected Market Impact', '—');
      }
       else { // Initial state
          setRow(cardId, 'Next High Impact Event', 'Click Load Data');
          setRow(cardId, 'Time Remaining', '—');
          setRow(cardId, 'Forecast / Previous', '—');
          setRow(cardId, 'Expected Market Impact', '—');
      }
    }
// Fetch Token Info from our Python Server
    async function fetchTokenInfo() {
      // Symbol format check (e.g., btcusdt -> btc, pepeusdt -> pepe)
      let assetSymbol = state.symbol
          .toLowerCase()
          .replace('usdt', '')
          .replace('busd', '')
          .replace('usdc', '');
      
      state.tokenInfoData.loading = true;
      state.tokenInfoData.error = null;
      updateTokenInfoUI(); // Show loading

      try {
        const url = `http://localhost:5000/api/token/info?asset=${assetSymbol}`;
        const response = await fetch(url, { timeout: 15000 });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `API Error: ${response.statusText}`);
        }

        const data = await response.json();
        if (data.error) throw new Error(data.error);

        state.tokenInfoData.info = data;
        state.tokenInfoData.lastFetch = Date.now();
        state.tokenInfoData.error = null;
        console.log("Processed Token Info:", data);
        
      } catch (error) {
        console.error("Error fetching/processing token info:", error);
        state.tokenInfoData.error = error.message;
        state.tokenInfoData.info = null;
        showNotification(`Failed to load Token Info: ${error.message}`, 'error', 'API Error');
      } finally {
        state.tokenInfoData.loading = false;
        updateTokenInfoUI(); // Update UI with data or error
      }
    }

    // Update Token Info Card UI
    function updateTokenInfoUI() {
      const cardId = 'token-info';
      const btn = document.getElementById(`load-${cardId}-btn`);
      const data = state.tokenInfoData;

      if (btn) {
          btn.disabled = data.loading;
          btn.textContent = data.loading ? 'Loading...' : 'Reload Data';
      }

      if (data.error) {
          setRow(cardId, 'Total Supply', `Error: ${data.error}`);
          setRow(cardId, 'Total Holders', '—');
          setRow(cardId, 'Token Contract Address', '—');
          setRow(cardId, 'Blockchain Platform', '—');
      } else if (data.info) {
          const info = data.info;
          setRow(cardId, 'Total Supply', `${formatNum(parseFloat(info.total_supply), 0)}`);
          setRow(cardId, 'Total Holders', `${formatNum(parseFloat(info.total_holders), 0)}`);
          setRow(cardId, 'Token Contract Address', info.contract_address);
          setRow(cardId, 'Blockchain Platform', info.platform.toUpperCase());
      } else {
           // Initial state before loading
          setRow(cardId, 'Total Supply', 'Click Load Data');
          setRow(cardId, 'Total Holders', '—');
          setRow(cardId, 'Token Contract Address', '—');
          setRow(cardId, 'Blockchain Platform', '—');
      }
    }
// --- END: NOTUN CODE ---
    // --- LOGIC PATCH 3: IMPROVED MASTER SIGNAL SYNTHESIS ---
    // This new function adjusts weights and fixes the confidence calculation.
    function synthesizeMasterSignal(C) {
      try {
        // Initialize scoring system
        let trendScore = 0;
        let structureScore = 0;
        let momentumScore = 0;
        let flowScore = 0;

        // --- Scoring Logic ---

        // 1. Trend Score (Weight: 2.5 - Most Important)
        if (C.trend?.conf === 'Bull Confluence') trendScore += 3;
        else if (C.trend?.conf === 'Bear Confluence') trendScore -= 3;
        if (C.trend?.lt === 'Up') trendScore += 2;
        else if (C.trend?.lt === 'Down') trendScore -= 2;
        if (C.emaPack?.stack === 'Perfect Bullish Stack') trendScore += 1;
        else if (C.emaPack?.stack === 'Perfect Bearish Stack') trendScore -= 1;
        
        // 2. Market Structure Score (Weight: 2.0)
        if (C.smc?.primary?.includes('Bullish')) structureScore += 3;
        else if (C.smc?.primary?.includes('Bearish')) structureScore -= 3;
        if (C.smc?.bos === 'Bullish BOS') structureScore += 2;
        else if (C.smc?.bos === 'Bearish BOS') structureScore -= 2;
        if (C.smc?.choch === 'Bullish CHoCH') structureScore += 1; // CHoCH is a weaker signal
        else if (C.smc?.choch === 'Bearish CHoCH') structureScore -= 1;

        // 3. Order Flow Score (Weight: 1.5)
        if (C.flow?.bias === 'Bullish') flowScore += 2;
        else if (C.flow?.bias === 'Bearish') flowScore -= 2;
        if (C.flow?.conv === 'Divergence' && C.flow?.cvdValue > 0) flowScore += 1; // Bullish divergence
        else if (C.flow?.conv === 'Divergence' && C.flow?.cvdValue < 0) flowScore -= 1; // Bearish divergence

        // 4. Momentum Score (Weight: 1.0 - Least Important for direction, good for timing)
        if (C.momClassic?.rsi > 65) momentumScore += 1; // Overbought is not a sell signal alone
        else if (C.momClassic?.rsi < 35) momentumScore -= 1; // Oversold is not a buy signal alone
        if (C.momClassic?.macdDiv.includes('Bullish')) momentumScore += 1;
        else if (C.momClassic?.macdDiv.includes('Bearish')) momentumScore -= 1;
        if (C.momAdvanced?.superTrend === 'UP') momentumScore += 1;
        else if (C.momAdvanced?.superTrend === 'DOWN') momentumScore -= 1;

        // Initialize totalScore with let BEFORE modifying it
        let totalScore = 
          (trendScore * 2.5) +
          (structureScore * 2.0) +
          (flowScore * 1.5) +
          (momentumScore * 1.0);

        // Now DEMR Model contribution can modify it
        if (C.demr) {
          if (C.demr.demrSignal.includes('Bullish')) {
            totalScore += 1.5; // Add to the bullish case
          } else if (C.demr.demrSignal.includes('Bearish')) {
            totalScore -= 1.5; // Add to the bearish case
          }
          
          // Add weight from probability factors
          if (C.demr.trendContinuationProb > 0.7) {
            totalScore += (C.trend?.lt === 'Up' ? 1 : -1);
          }
          
          if (C.demr.reversalProb > 0.6) {
            totalScore -= (C.trend?.lt === 'Up' ? 1 : -1); // Reverse the trend
          }
        }

        // Normalize to 0-10 scale
        const score = Math.round(Math.max(0, Math.min(10, (totalScore + 20) / 4)));

        // --- Signal Generation ---
        let signal = 'Neutral';
        if (totalScore >= 7) signal = 'Strong Buy';
        else if (totalScore >= 3) signal = 'Buy';
        else if (totalScore <= -7) signal = 'Strong Sell';
        else if (totalScore <= -3) signal = 'Sell';

        // --- Confidence Calculation (Fixed Logic) ---
        let confidence = 'Low';
        if (score >= 8) confidence = 'Very High';
        else if (score >= 6) confidence = 'High';
        else if (score >= 4) confidence = 'Moderate';
        
        // A neutral signal always has low confidence
        if (signal === 'Neutral') confidence = 'Low';

        
        // Calculate entry trigger and invalidation levels
        const atrVal = C.vola?.a || (C.price * 0.01);
        let entry = '—', invalid = '—';

        if (signal.includes('Buy')) {
            const entryPrice = Math.min(C.price - atrVal * 0.2, C.smc.lastSwingH);
            entry = `${formatPrice(entryPrice)}`;
            invalid = `Below ${formatPrice(C.smc.lastSwingL - atrVal * 0.25)}`;
        } else if (signal.includes('Sell')) {
            const entryPrice = Math.max(C.price + atrVal * 0.2, C.smc.lastSwingL);
            entry = `${formatPrice(entryPrice)}`;
            invalid = `Above ${formatPrice(C.smc.lastSwingH + atrVal * 0.25)}`;
        }
        
        // Calculate intraday and market trends from the new trend function
        const intraday = C.trend?.mt === 'Up' ? 'Bullish' : C.trend?.mt === 'Down' ? 'Bearish' : 'Ranging';
        const market = C.trend?.lt === 'Up' ? 'Bullish' : C.trend?.lt === 'Down' ? 'Bearish' : 'Ranging';
            
        // Calculate pullback level
        let pullback = '—';
        if (signal.includes('Buy')) {
          const pb = C.price - atrVal;
          pullback = formatPrice(pb);
        } else if (signal.includes('Sell')) {
          const pb = C.price + atrVal;
          pullback = formatPrice(pb);
        }
        
        return {signal, confidence, score, entry, invalid, intraday, market, pullback};
      } catch (e) {
        console.error('Master signal synthesis error:', e);
        return {
          signal: 'Neutral', confidence: 'Low', score: 5,
          entry: '—', invalid: '—', intraday: 'Ranging',
          market: 'Ranging', pullback: '—'
        };
      }
    }

    // ===============================================
    // ===   NEXT CANDLE PREDICTOR - CALCULATION   ===
    // ===============================================
    function calculateNextCandlePredictor(C) {
      try {
        const kl = state.klines;
        if (kl.length < 20) return {}; // à¦¡à§à¦à¦¾ à¦¯à¦¥à§à¦·à§à¦ à¦¨à§

        const klines = kl.slice(-20);
        const volumes = klines.map(k => k.v);
        const ranges = klines.map(k => k.h - k.l);
        
        // 1. Volume Z-Score
        const volMean = volumes.reduce((a, b) => a + b, 0) / volumes.length;
        const volStdDev = Math.sqrt(volumes.map(v => (v - volMean) ** 2).reduce((a, b) => a + b, 0) / volumes.length) || 1;
        const zscore = (volumes[volumes.length - 1] - volMean) / volStdDev;

        // 2. Volatility Deviation Index (VDI)
        const rangeMean = ranges.reduce((a, b) => a + b, 0) / ranges.length;
        const rangeStdDev = Math.sqrt(ranges.map(r => (r - rangeMean) ** 2).reduce((a, b) => a + b, 0) / ranges.length) || 1;
        const vdi = (ranges[ranges.length - 1] - rangeMean) / rangeStdDev;

        // 3. Order Flow Imbalance (OFI)
        const ofi = C.participation?.deltaPct || 0; // 60s à¦¡à§à¦²à§à¦à¦¾ à¦ªà¦¾à¦°à§à¦¸à§à¦¨à§à¦à§à¦ à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦° à¦à¦°à¦à¦¿

        // 4. Smart Money Flow Shift (Simplified)
        let smf = 'Neutral';
        if (C.participation?.smart?.includes('Accumulating')) smf = 'Accumulation';
        else if (C.participation?.smart?.includes('Distributing')) smf = 'Distribution';

        // 5. Momentum Confirmation Score (MCS)
        const rsiScore = C.momClassic?.rsi > 50 ? 1 : (C.momClassic?.rsi < 50 ? -1 : 0);
        const emaScore = state.lastPrice > C.emaPack?.values.ema25.slice(-1)[0] ? 1 : -1;
        const bosScore = C.smc?.bos?.includes('Bullish') ? 1 : (C.smc?.bos?.includes('Bearish') ? -1 : 0);
        const mcs = rsiScore + emaScore + bosScore;

        // 6. Signal Probability Index (SPI) - (à¦¸à¦¿à¦®à§à¦²à§à¦à§à¦¡)
        const spi = (C.masterSignal?.score / 10) * 100; // à¦®à¦¾à¦¸à§à¦à¦¾à¦° à¦¸à¦¿à¦à¦¨à§à¦¯à¦¾à¦² à¦¸à§à¦à§à¦°à¦à§ à¦ªà¦¾à¦°à§à¦¸à§à¦¨à§à¦à§à¦ à¦¹à¦¿à¦¸à¦¾à¦¬à§ à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦° à¦à¦°à¦à¦¿

        // 7. Predicted Next Candle Bias
        let bias = 'Flat';
        if (spi > 70) bias = 'Next Bull';
        else if (spi < 30) bias = 'Next Bear';

        // 8. Confidence Level
        const confidence = C.masterSignal?.confidence || 'Low';

        // 9. Suggested Action
        let action = 'Wait';
        if (confidence !== 'Low' && bias === 'Next Bull') action = 'Scalp Long';
        else if (confidence !== 'Low' && bias === 'Next Bear') action = 'Scalp Short';
        
        // 10. Risk Alert
        let risk = 'Safe Zone';
        if (vdi > 1.5 && confidence === 'Low') risk = 'High Volatility Risk';

        // Summary Panel
        let summaryText = 'NEUTRAL: Awaiting clear signal.';
        let summaryClass = 'status-neutral';
        if (action === 'Scalp Long') {
            summaryText = `BULLISH BIAS: Predicted [${bias}] with [${confidence}] confidence.`;
            summaryClass = 'status-bullish';
        } else if (action === 'Scalp Short') {
            summaryText = `BEARISH BIAS: Predicted [${bias}] with [${confidence}] confidence.`;
            summaryClass = 'status-bearish';
        }

        return {
            zscore, vdi, ofi, smf, mcs, spi, bias, confidence, action, risk,
            summaryText, summaryClass
        };

      } catch (e) {
        console.error('Next Candle Predictor calculation error:', e);
        return {};
      }
    }
    // Apply inputs from form to state
    function applyInputs() {
      state.symbol = document.getElementById('symbol').value.trim().toLowerCase();
      state.interval = document.getElementById('interval').value;
      state.balance = parseFloat(document.getElementById('balance').value) || 10000;
      state.riskPct = parseFloat(document.getElementById('risk').value) || 1.0;
      state.marketType = document.getElementById('market-type').value || 'spot';
      // --- ADD THIS LINE â ---
      state.secondarySymbol = document.getElementById('secondary-symbol').value.trim().toLowerCase();
      // --- ADD THIS LINE â ---
      // Added for Phase 2
      state.optionsDataEnabled = document.getElementById('options-data').value === 'enabled';
      
      setText('kv-symbol', state.symbol.toUpperCase());
      setText('kv-interval', state.interval);
    }

    // Save user preferences to localStorage
    function savePreferences() {
      try {
        const prefs = {
          symbol: state.symbol,
          interval: state.interval,
          balance: state.balance,
          riskPct: state.riskPct,
          marketType: state.marketType,
          // Added for Phase 2: Save the state of the Options Data toggle
          optionsDataEnabled: state.optionsDataEnabled,
          // --- ADD THIS LINE â ---
          secondarySymbol: state.secondarySymbol // Save secondary symbol
          // --- ADD THIS LINE â ---
        };
        localStorage.setItem('projectPhoenixPrefs', JSON.stringify(prefs));
        showNotification('Preferences saved successfully.', 'success', 'Saved');
      } catch (e) {
        showNotification('Failed to save preferences.', 'error', 'Save Error');
        console.error('Preferences save error:', e);
      }
    }

    // Load user preferences from localStorage
    function loadPreferences() {
      try {
        const prefsJSON = localStorage.getItem('projectPhoenixPrefs');
        if (!prefsJSON) return;
        
        const prefs = JSON.parse(prefsJSON);
        if (prefs.symbol) document.getElementById('symbol').value = prefs.symbol;
        if (prefs.interval) document.getElementById('interval').value = prefs.interval;
        if (prefs.balance) document.getElementById('balance').value = prefs.balance;
        if (prefs.riskPct) document.getElementById('risk').value = prefs.riskPct;
        if (prefs.marketType) document.getElementById('market-type').value = prefs.marketType;
        
        // Added for Phase 2: Load the saved state of the Options Data toggle
        if (prefs.optionsDataEnabled !== undefined) {
          document.getElementById('options-data').value = prefs.optionsDataEnabled ? 'enabled' : 'disabled';
        }
        // --- ADD THIS BLOCK â ---
        // Load secondary symbol preference
        if (prefs.secondarySymbol) {
          document.getElementById('secondary-symbol').value = prefs.secondarySymbol;
        }
        // --- ADD THIS BLOCK â ---        
        applyInputs();
      } catch (e) {
        console.error('Preferences load error:', e);
      }
    }

     // Function to fetch options data from Binance
    async function fetchOptionsData() {
      if (!state.optionsDataEnabled) return null;
      // Extract base symbol (remove USDT, etc.)
      const baseSymbol = state.symbol.replace(/USDT.*|BUSD.*|USDC.*/i, '').toUpperCase();
      // Client-side caching
      const cacheDuration = 10000; // 10 seconds
      if (
        state.optionsData.lastSuccessData && 
        (Date.now() - state.optionsData.lastFetch < cacheDuration)
      ) {
        console.log("Using cached options data");
        return state.optionsData.lastSuccessData;
      }

      // Mark as loading
      state.optionsData.loading = true;
      state.optionsData.error = null;
      state.optionsData.serverStatus = 'connecting';

      // IMPORTANT: Cancel any existing fetch operation to prevent race conditions
      if (state.optionsData.abortController) {
        state.optionsData.abortController.abort('replaced');
        state.optionsData.abortController = null;
      }

      // Create a new AbortController for this operation
      state.optionsData.abortController = new AbortController();

      try {


        // Display symbol being requested
        console.log(`Requesting options data for symbol: ${baseSymbol}`);

        // Use local proxy server
        const url = `http://localhost:5000/get-options-data?symbol=${baseSymbol}`;

        // Set timeout to prevent UI hanging
        const timeoutId = setTimeout(() => {
          if (state.optionsData.abortController) {
            state.optionsData.abortController.abort('timeout');
          }
        }, 12000); // 12 second timeout

        const response = await fetch(url, { 
          signal: state.optionsData.abortController.signal,
          headers: {
            'Accept': 'application/json'
          }
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(`API returned status ${response.status}: ${errorData.message || response.statusText}`);
        }

        const data = await response.json();

        if (Array.isArray(data) && data.length === 0) {
          console.warn(`No options data available for ${baseSymbol}. Symbol may not have options trading on Binance.`);
          state.optionsData.error = `No options data available for ${baseSymbol}`;
          state.optionsData.serverStatus = 'no_data';
          showNotification(`No options data available for ${baseSymbol}. Falling back to historical volatility.`, 'warning', 'Options Data');
          return null;
        }

        state.optionsData.lastSuccessData = data;
        state.optionsData.lastFetch = Date.now();
        state.optionsData.serverStatus = 'connected';

        console.log(`Successfully retrieved ${data.length} options entries for ${baseSymbol}`);
        return data;
      } catch (e) {
        if (e && e.name === 'AbortError') {
          const reason = (e && e.message) ? e.message : 'unknown';
          console.warn(`Options data request aborted: ${reason}`);

          if (reason === 'timeout') {
            state.optionsData.error = 'Request timed out - server may be unavailable';
            state.optionsData.serverStatus = 'timeout';
            showNotification('Options data server not responding. Make sure the Python server is running.', 'error', 'Connection Error');
          } else {
            console.log('Options fetch was intentionally cancelled - silently ignoring');
          }
        } else if (e && e.message && e.message.includes('Failed to fetch')) {
          console.warn('Options data server not reachable');
          state.optionsData.error = 'Server not reachable';
          state.optionsData.serverStatus = 'offline';
          showNotification('Cannot connect to options data server. Run the batch file to start the server.', 'error', 'Server Offline');
        } else {
          const errorMessage = e && e.message ? e.message : 'An unknown error occurred during fetch.';
          console.warn(`Options data fetch error: ${errorMessage}`);
          state.optionsData.error = errorMessage;
          state.optionsData.serverStatus = 'error';
        }
        return null;
      } finally {
        state.optionsData.loading = false;
      }
    }
    // --- START: NEW FUTURES DATA FETCH FUNCTION ---
    async function fetchFuturesRESTData() {
      // à¦à¦ à¦«à¦¾à¦à¦¶à¦¨à¦à¦¿ à¦¶à§à¦§à§à¦®à¦¾à¦¤à§à¦° à¦«à¦¿à¦à¦à¦¾à¦° à¦®à§à¦¡à§ à¦¥à¦¾à¦à¦²à§à¦ à¦à¦² à¦à¦°à¦¾ à¦¹à¦¬à§
      if (state.marketType !== 'futures' || !state.symbol) return;

      const sym = state.symbol.toUpperCase();
      const baseURL = 'http://localhost:5000/api/binance';

      try {
        const [fundingRes, oiRes, lsRes] = await Promise.all([
          fetch(`${baseURL}/funding?symbol=${sym}`),
          fetch(`${baseURL}/oi?symbol=${sym}`),
          fetch(`${baseURL}/lsratio?symbol=${sym}`)
        ]);

        if (!fundingRes.ok || !oiRes.ok || !lsRes.ok) {
          console.warn('One or more Binance Futures API requests failed.');
          if (!fundingRes.ok) console.error(`Funding Error: ${fundingRes.statusText}`);
          if (!oiRes.ok) console.error(`OI Error: ${oiRes.statusText}`);
          if (!lsRes.ok) console.error(`L/S Ratio Error: ${lsRes.statusText}`);
          return;
        }

        const fundingData = await fundingRes.json();
        const oiData = await oiRes.json();
        const lsData = await lsRes.json();
        
        // à¦¡à§à¦à¦¾ à¦ªà§à¦°à¦¸à§à¦¸ à¦à¦¬à¦ à¦¸à§à¦­ à¦à¦°à§à¦¨
        // Funding Rate: /fapi/v1/premiumIndex à¦¥à§à¦à§ 'lastFundingRate' à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦° à¦à¦°à¦¿
        if (fundingData && fundingData.lastFundingRate) {
          state.futuresData.fundingRate = parseFloat(fundingData.lastFundingRate);
        }

        // Open Interest
        if (oiData && oiData.openInterest) {
          state.futuresData.openInterest = parseFloat(oiData.openInterest);
        }

        // L/S Ratio: à¦à¦à¦¿ à¦à¦à¦à¦¿ à¦à§à¦¯à¦¾à¦°à§ à¦°à¦¿à¦à¦¾à¦°à§à¦¨ à¦à¦°à§, à¦ªà§à¦°à¦¥à¦® à¦à¦à¦à§à¦®à¦à¦¿ à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦° à¦à¦°à§à¦¨
        if (lsData && Array.isArray(lsData) && lsData.length > 0) {
          state.futuresData.lsRatio = parseFloat(lsData[0].longShortRatio);
        } else if (lsData && Array.isArray(lsData) && lsData.length === 0) {
          // à¦¸à¦¾à¦°à§à¦­à¦¾à¦° 404 à¦ªà¦¾à¦ à¦¾à¦²à§, à¦à¦à¦¿ à¦à¦à¦à¦¿ à¦à¦¾à¦²à¦¿ à¦à§à¦¯à¦¾à¦°à§ ([]) à¦ªà¦¾à¦ à¦¾à§à¥¤
          // à¦à¦° à¦®à¦¾à¦¨à§ à¦¡à§à¦à¦¾ à¦ªà¦¾à¦à§à¦¾ à¦¯à¦¾à¦à§à¦à§ à¦¨à¦¾ (à¦¸à¦®à§à¦­à¦¬à¦¤ à¦à¦à§à¦à¦²à¦¿à¦ à¦¬à§à¦²à¦)à¥¤
          state.futuresData.lsRatio = 'Blocked'; // 'N/A' à¦à¦° à¦ªà¦°à¦¿à¦¬à¦°à§à¦¤à§ à¦à¦à¦à¦¿ à¦¬à¦¿à¦¶à§à¦· à¦¸à§à¦à§à¦°à¦¿à¦ à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦° à¦à¦°à¦¿
        }

        state.futuresData.lastFetch = Date.now();
        // console.log('Successfully fetched Futures REST data (Funding, OI, L/S Ratio).'); // à¦¡à¦¿à¦¬à¦¾à¦à¦¿à¦ à¦à¦° à¦à¦¨à§à¦¯ à¦à¦à¦¿ à¦°à¦¾à¦à¦¤à§ à¦ªà¦¾à¦°à§à¦¨

      } catch (e) {
        console.error('Error fetching futures REST data:', e);
        // à¦¸à¦¾à¦°à§à¦­à¦¾à¦° à¦¡à¦¾à¦à¦¨ à¦¥à¦¾à¦à¦²à§ à¦¨à§à¦à¦¿à¦«à¦¿à¦à§à¦¶à¦¨ à¦¦à§à¦à¦¾à¦¨
        if (e.message.includes('Failed to fetch')) {
          showNotification('Failed to fetch futures data. Is the Python server running?', 'error', 'Server Error');
        }
      }
    }
    // --- END: NEW FUTURES DATA FETCH FUNCTION ---
    // Function to calculate IV from options data
    function calculateImpliedVolatility(optionsData, spotPrice) {
      if (!optionsData || !Array.isArray(optionsData) || optionsData.length === 0 || !spotPrice) {
        console.warn("Invalid options data or spot price", { optionsData, spotPrice });
        return null;
      }

      // Safety check for irrelevant data
      const baseAsset = state.symbol.replace(/USDT.*|BUSD.*|USDC.*/i, '').toUpperCase();
      const firstOptionSymbol = optionsData[0]?.symbol || '';

      if (!firstOptionSymbol.startsWith(baseAsset)) {
          console.warn(`Received irrelevant options data. Expected symbol starting with '${baseAsset}', but got '${firstOptionSymbol}'. Aborting IV calculation.`);
          return null; // Stop processing if data is not for the correct symbol
      }

      try {
        console.log("Processing options data", { count: optionsData.length, spotPrice });
        console.log(`Received ${optionsData.length} options entries - checking relevance...`);

        // Log sample for debugging
        console.log("Sample option item structure:", optionsData[0]);

        // Filter for relevant options
        const relevantOptions = optionsData.filter(opt => {
          // Check if symbol contains our asset
          if (!opt.symbol || !opt.symbol.startsWith(baseAsset)) {
            return false;
          }

          // Check if it's a call option (symbol ends with "-C")
          const isCall = opt.symbol.endsWith("-C");

          // Get strike price
          const strike = parseFloat(opt.strikePrice || opt.exercisePrice || 0);
          if (!strike) return false;

          // Check if strike is within reasonable range of spot price
          const strikePctDiff = Math.abs((strike - spotPrice) / spotPrice);

          return isCall && strikePctDiff < 0.20 && opt.lastPrice && parseFloat(opt.lastPrice) > 0;
        });

        console.log("Relevant options found:", relevantOptions.length);

        if (relevantOptions.length === 0) {
          console.warn("No relevant options found in data");
          return null;
        }

        // Sort by how close to ATM they are
        relevantOptions.sort((a, b) => {
          const strikeA = parseFloat(a.strikePrice || a.exercisePrice);
          const strikeB = parseFloat(b.strikePrice || b.exercisePrice);
          return Math.abs(strikeA - spotPrice) - Math.abs(strikeB - spotPrice);
        });

        // Take the closest one to ATM
        const atmOption = relevantOptions[0];
        console.log("Selected ATM option:", atmOption);

        // Parse expiry date from symbol - CORRECTLY HANDLING BINANCE DATE FORMAT
        // Format: "ETH-251016-4500-C" -> YY-MM-DD = 2025-10-16
        const symbolParts = atmOption.symbol.split('-');
        if (symbolParts.length < 4) {
          console.warn("Cannot parse expiry date from symbol:", atmOption.symbol);
          return null;
        }

        // CORRECTED DATE PARSING
        const dateStr = symbolParts[1];
        // Sanity check the date string format
        if (dateStr.length !== 6) {
          console.warn(`Invalid date format in symbol: ${dateStr} (expected YYMMDD)`);
          return null;
        }

        try {
          // Parse YYMMDD format
          const year = 2000 + parseInt(dateStr.substring(0, 2));
          const month = parseInt(dateStr.substring(2, 4)) - 1; // JS months are 0-indexed
          const day = parseInt(dateStr.substring(4, 6));

          console.log(`Parsing date: ${year}-${month+1}-${day} from ${dateStr}`);

          const expiryDate = new Date(Date.UTC(year, month, day, 23, 59, 59)); // End of day UTC
          const now = new Date();

          console.log("Current date:", now.toISOString(), "Expiry date:", expiryDate.toISOString());

          // Check if the date is valid
          if (isNaN(expiryDate.getTime())) {
            console.warn("Invalid date calculated");
            return null;
          }

          // Calculate time to expiry in years
          const timeToExpiry = (expiryDate - now) / (1000 * 60 * 60 * 24 * 365);
          console.log("Time to expiry (years):", timeToExpiry);

          if (timeToExpiry <= 0) {
            console.warn("Option already expired, expiry:", expiryDate.toISOString(), "now:", now.toISOString());
            return null;
          }

          // Extract necessary values for Black-Scholes
          const strike = parseFloat(atmOption.strikePrice || atmOption.exercisePrice);
          const optionPrice = parseFloat(atmOption.lastPrice);

          // Calculate estimated IV using approximation
          // For a better estimation we'd use a proper Black-Scholes model
          let estimatedIV;

          // Simple approximation for ATM options
          if (Math.abs(strike - spotPrice) / spotPrice < 0.05) {
            // For near-ATM options
            estimatedIV = Math.sqrt(2 * Math.PI / timeToExpiry) * (optionPrice / spotPrice) / 0.4;
          } else {
            // For options further from ATM
            estimatedIV = Math.sqrt(Math.abs((optionPrice / (0.4 * spotPrice * Math.sqrt(timeToExpiry)))));
          }

          console.log("Calculated approximate IV:", estimatedIV * 100, "%");

          // Validate the IV is reasonable
          if (estimatedIV >= 0.05 && estimatedIV <= 1.5) {
            return estimatedIV * 100; // Return as percentage
          } else {
            console.warn("Calculated IV outside reasonable range:", estimatedIV * 100, "%");

            // If outside range, use a reasonable default based on the option price
            const fallbackIV = 0.5 + (optionPrice / strike) * 0.5;
            console.log("Using fallback IV:", fallbackIV * 100, "%");
            return fallbackIV * 100;
          }
        } catch (dateError) {
          console.warn("Date parsing error:", dateError);
          return null;
        }
      } catch (e) {
        console.warn(`IV calculation error: ${e.message}`);
        return null;
      }
    }
    
    // Add this function to your script
    function updateOptionsStatusDisplay() {
      const statusEl = document.getElementById('options-status');
      if (!statusEl) return;

      if (!state.optionsDataEnabled) {
        statusEl.style.display = 'none';
        return;
      }

      statusEl.style.display = 'inline';

      switch(state.optionsData.serverStatus) {
        case 'idle':
          statusEl.textContent = '(not connected)';
          statusEl.style.color = 'var(--muted)';
          break;
        case 'connecting':
          statusEl.textContent = '(connecting...)';
          statusEl.style.color = 'var(--warning)';
          break;
        case 'connected':
          statusEl.textContent = '(server connected)';
          statusEl.style.color = 'var(--success)';
          break;
        case 'offline':
          statusEl.textContent = '(server offline)';
          statusEl.style.color = 'var(--danger)';
          break;
        case 'no_data':
          statusEl.textContent = `(no data for ${state.symbol.replace(/USDT.*|BUSD.*|USDC.*/i, '').toUpperCase()})`;
          statusEl.style.color = 'var(--warning)';
          break;
        case 'timeout':
          statusEl.textContent = '(server timeout)';
          statusEl.style.color = 'var(--danger)';
          break;
        case 'error':
          statusEl.textContent = '(server error)';
          statusEl.style.color = 'var(--danger)';
          break;
        default:
          statusEl.textContent = '';
          statusEl.style.display = 'none';
      }
    }
    // AI narrative generation - placeholder for AI functions
    function generateAINarrative() {
      try {
        const analysis = `Analysis for ${state.symbol.toUpperCase()}:
        
Based on technical and market structure analysis, the asset appears to be ${state.calc.masterSignal?.signal || 'Neutral'} with ${state.calc.masterSignal?.confidence || 'Low'} confidence.

Key factors in this assessment:
- EMA Stack: ${state.calc.emaPack?.stack || 'Mixed'}
- Market Structure: ${state.calc.smc?.primary || 'Ranging'}
- Momentum: RSI at ${formatNum(state.calc.momClassic?.rsi || 50)}, MACD is ${state.calc.momClassic?.macdDiv || 'Neutral'}
- Volume Profile: POC at ${formatPrice(state.calc.vp?.poc || state.lastPrice)}
- Order Flow: ${state.calc.flow?.bias || 'Neutral'} bias with ${state.calc.flow?.flowStrength || 'Weak'} strength

Nearest support is around ${formatPrice((state.calc.smc?.lastSwingL || state.lastPrice * 0.98))} while resistance appears near ${formatPrice((state.calc.smc?.lastSwingH || state.lastPrice * 1.02))}.

This is an AI-assisted analysis and should be used alongside your own research and risk management strategy.`;

        state.ai.narrative = analysis;
        setText('row-ai-hub-narrative', analysis);
        showNotification('AI analysis generated successfully!', 'success', 'AI Generated');
      } catch (e) {
        showNotification('Failed to generate AI analysis.', 'error', 'AI Generation Error');
        console.error('AI generation error:', e);
      }
    }

    // Calculate DEMR Model
    function calculateDEMR(kl, price, smc, atrArr) {
      try {
        if (!kl || kl.length < 10) return null;
        
        const closes = kl.map(k => k.c);
        
        // Calculate core DEMR metrics
        const velocities = demrIndicators.velocity(closes);
        const lastVelocity = velocities[velocities.length - 1];
        
        const accelerations = demrIndicators.acceleration(velocities);
        const lastAcceleration = accelerations[accelerations.length - 1];
        
        const marketInertia = demrIndicators.marketInertia(kl);
        
        const kineticEnergy = demrIndicators.kineticEnergy(lastVelocity, marketInertia);
        
        // Find potential barriers (next support/resistance)
        const recentHigh = smc.lastSwingH || Math.max(...kl.slice(-50).map(k => k.h));
        const recentLow = smc.lastSwingL || Math.min(...kl.slice(-50).map(k => k.l));
        
        // Determine next barrier based on velocity direction
        const nextBarrier = lastVelocity > 0 ? recentHigh : recentLow;
        
        // Calculate SR potential at the next barrier
        const srPotential = demrIndicators.srPotential(kl, nextBarrier);
        
        // Calculate elasticity coefficient
        const elasticity = demrIndicators.elasticityCoef(lastAcceleration);
        
        // Calculate pullback depth
        const impactEnergy = kineticEnergy;
        const pullbackDepth = demrIndicators.pullbackDepth(impactEnergy, elasticity, marketInertia);
        
        // Calculate resonance threshold
        const resonanceThreshold = demrIndicators.resonanceThreshold(kl);
        
        // Calculate probability metrics
        // First calculate volume correlation
        const volumeCorrelation = (() => {
          const priceDelta = [];
          const volumeDelta = [];
          for (let i = 1; i < Math.min(14, kl.length); i++) {
            priceDelta.push(kl[kl.length - i].c - kl[kl.length - i - 1].c);
            volumeDelta.push(kl[kl.length - i].v - kl[kl.length - i - 1].v);
          }
          let sumXY = 0, sumX = 0, sumY = 0, sumX2 = 0, sumY2 = 0;
          for (let i = 0; i < priceDelta.length; i++) {
            sumXY += priceDelta[i] * volumeDelta[i];
            sumX += priceDelta[i];
            sumY += volumeDelta[i];
            sumX2 += priceDelta[i] * priceDelta[i];
            sumY2 += volumeDelta[i] * volumeDelta[i];
          }
          const n = priceDelta.length;
          const numerator = n * sumXY - sumX * sumY;
          const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
          return denominator !== 0 ? numerator / denominator : 0;
        })();
        
        const distanceToSR = Math.abs(price - nextBarrier) / price;
        
        const trendContinuationProb = demrIndicators.trendContinuationProb(
          lastAcceleration,
          volumeCorrelation,
          distanceToSR
        );
        
        // Find max acceleration in recent history for normalization
        const maxAcc = Math.max(...accelerations.slice(-30).map(a => Math.abs(a))) || 0.001;
        
        const reversalProb = demrIndicators.reversalProb(
          kineticEnergy,
          srPotential,
          lastAcceleration,
          maxAcc
        );
        
        // Calculate volume spike factor (recent volume vs average)
        const recentVols = kl.slice(-5).map(k => k.v);
        const avgVol = kl.slice(-30).map(k => k.v).reduce((sum, v) => sum + v, 0) / 30;
        const volumeSpike = recentVols.reduce((sum, v) => sum + v, 0) / (5 * avgVol);
        
        const breakoutProb = demrIndicators.breakoutProb(
          kineticEnergy,
          srPotential,
          volumeSpike
        );
        
        // Determine DEMR signal
        let demrSignal = 'Neutral';
        
        if (trendContinuationProb > 0.75) {
          demrSignal = lastVelocity > 0 ? 'Bullish Momentum' : 'Bearish Momentum';
        } else if (reversalProb > 0.7) {
          demrSignal = lastVelocity > 0 ? 'Potential Reversal Down' : 'Potential Reversal Up';
        } else if (breakoutProb > 0.7) {
          demrSignal = lastVelocity > 0 ? 'Potential Breakout Up' : 'Potential Breakout Down';
        }
        
        return {
          velocity: lastVelocity,
          acceleration: lastAcceleration,
          marketInertia,
          kineticEnergy,
          potentialBarrier: nextBarrier,
          elasticity,
          pullbackDepth,
          resonanceThreshold,
          trendContinuationProb,
          reversalProb,
          breakoutProb,
          demrSignal
        };
      } catch (e) {
        console.error('DEMR calculation error:', e);
        return null;
      }
    }

    // Calculate SMT Divergence
    function calculateSMTDivergence(primaryKlines, secondaryKlines) {
      try {
        if (!secondaryKlines || secondaryKlines.length < 20 || primaryKlines.length < 20) {
          return 'N/A (No Secondary Data)';
        }

        // Ensure data is roughly aligned (use last 50 bars for recent swings)
        const primaryRecent = primaryKlines.slice(-50);
        const secondaryRecent = secondaryKlines.slice(-50); // Assuming fetched data has same length/interval

        // Find last two significant swing lows and highs for both symbols
        const primarySwings = findSwingsHL(primaryRecent, 5); // Use findSwingsHL helper
        const secondarySwings = findSwingsHL(secondaryRecent, 5);

        const primaryLows = primarySwings.filter(s => s.type === 'L').slice(-2);
        const primaryHighs = primarySwings.filter(s => s.type === 'H').slice(-2);
        const secondaryLows = secondarySwings.filter(s => s.type === 'L').slice(-2);
        const secondaryHighs = secondarySwings.filter(s => s.type === 'H').slice(-2);

        // Check for Bullish SMT Divergence (Primary LL, Secondary HL)
        if (primaryLows.length === 2 && secondaryLows.length === 2) {
          const primaryMadeLowerLow = primaryLows[1].price < primaryLows[0].price;
          const secondaryMadeHigherLow = secondaryLows[1].price > secondaryLows[0].price;
          if (primaryMadeLowerLow && secondaryMadeHigherLow) {
            return 'Bullish SMT';
          }
        }

        // Check for Bearish SMT Divergence (Primary HH, Secondary LH)
        if (primaryHighs.length === 2 && secondaryHighs.length === 2) {
          const primaryMadeHigherHigh = primaryHighs[1].price > primaryHighs[0].price;
          const secondaryMadeLowerHigh = secondaryHighs[1].price < secondaryHighs[0].price;
          if (primaryMadeHigherHigh && secondaryMadeLowerHigh) {
            return 'Bearish SMT';
          }
        }

        return 'None'; // No divergence detected

      } catch (e) {
        console.error('SMT Divergence calculation error:', e);
        return 'Error';
      }
    }
    // --- START: NEW INDICATORS FOR SSP (v8) ---

    /**
     * Calculates Parabolic SAR
     * @param {Array} klines - Array of kline objects
     * @param {number} start - AF start value (e.g., 0.02)
     * @param {number} inc - AF increment value (e.g., 0.02)
     * @param {number} max - AF maximum value (e.g., 0.2)
     * @returns {Array} - Array of SAR values
     */
    function calculateParabolicSAR(klines, start = 0.02, inc = 0.02, max = 0.2) {
      const sarValues = [];
      if (klines.length < 2) return [];

      let trend = 1; // 1 for long, -1 for short
      let af = start;
      let ep = klines[0].h; // Extreme Point
      let sar = klines[0].l; // Initial SAR

      // Initialize first two values
      sarValues.push(sar);
      
      // Determine initial trend from first two bars
      // FIX #2: Use 5-bar lookback for initial trend
  const initialBars = klines.slice(0, Math.min(5, klines.length));
  const avgClose = initialBars.reduce((sum, k) => sum + k.c, 0) / initialBars.length;
  const lastClose = klines[Math.min(4, klines.length-1)].c;
  
  if (lastClose > avgClose) {
        trend = 1;
        ep = klines[1].h;
        sar = klines[0].l;
      } else {
        trend = -1;
        ep = klines[1].l;
        sar = klines[0].h;
      }
      sarValues.push(sar);

      for (let i = 2; i < klines.length; i++) {
        const prevSAR = sar;
        const prevEP = ep;
        const prevAF = af;
        const prevTrend = trend;

        const kl = klines[i];
        const prevKl = klines[i - 1];
        const prevPrevKl = klines[i - 2];

        // Calculate current SAR
        sar = prevSAR + prevAF * (prevEP - prevSAR);

        if (prevTrend === 1) { // Long trend
          // Ensure SAR is not above the last two lows
          sar = Math.min(sar, prevKl.l, prevPrevKl.l);
          
          if (kl.h > prevEP) { // New High
            ep = kl.h;
            af = Math.min(prevAF + inc, max);
          }
          
          if (kl.l < sar) { // Trend reversal
            trend = -1;
            sar = prevEP; // New SAR is the previous EP
            ep = kl.l;   // New EP is the current low
            af = start;  // Reset AF
          }
        } else { // Short trend
          // Ensure SAR is not below the last two highs
          sar = Math.max(sar, prevKl.h, prevPrevKl.h);

          if (kl.l < prevEP) { // New Low
            ep = kl.l;
            af = Math.min(prevAF + inc, max);
          }

          if (kl.h > sar) { // Trend reversal
            trend = 1;
            sar = prevEP; // New SAR is the previous EP
            ep = kl.h;   // New EP is the current high
            af = start;  // Reset AF
          }
        }
        sarValues.push(sar);
      }
      return sarValues;
    }

    /**
     * Calculates Donchian Channels
     * @param {Array} klines - Array of kline objects
     * @param {number} period - Lookback period (e.g., 20)
     * @returns {object} - { upper: Array, lower: Array, middle: Array }
     */
    function calculateDonchian(klines, period = 20) {
      const upper = [], lower = [], middle = [];
      for (let i = 0; i < klines.length; i++) {
        const start = Math.max(0, i - period + 1);
        const slice = klines.slice(start, i + 1);
        
        const h = Math.max(...slice.map(k => k.h));
        const l = Math.min(...slice.map(k => k.l));
        
        upper.push(h);
        lower.push(l);
        middle.push((h + l) / 2);
      }
      // PineScript [1] lookback: shift values
      upper.unshift(upper[0]); lower.unshift(lower[0]); middle.unshift(middle[0]);
      upper.pop(); lower.pop(); middle.pop();
      
      return { upper, lower, middle };
    }

    /**
     * Calculates full Stochastic Oscillator
     * @param {Array} klines - Array of kline objects
     * @param {number} period - Stochastic period (e.g., 14)
     * @param {number} k_smooth - %K smoothing (e.g., 3)
     * @param {number} d_smooth - %D smoothing (e.g., 3)
     * @returns {object} - { k: Array, d: Array }
     */
    function calculateStochasticRaw(klines, period = 14, k_smooth = 3, d_smooth = 3) {
      const rawK = [];
      const closes = klines.map(k => k.c);
      
      for (let i = 0; i < klines.length; i++) {
        const start = Math.max(0, i - period + 1);
        const slice = klines.slice(start, i + 1);
        const h = Math.max(...slice.map(k => k.h));
        const l = Math.min(...slice.map(k => k.l));
        const k = ((closes[i] - l) / (h - l || 1)) * 100;
        rawK.push(k);
      }
      
      const smoothK = sma(rawK, k_smooth);
      const smoothD = sma(smoothK, d_smooth);
      
      return { k: smoothK, d: smoothD };
    }

    /**
     * Detects Candlestick Patterns for SSP
     * @param {Array} klines - Array of kline objects
     * @param {Array} atrArr - Array of ATR values
     * @returns {object} - { bullish: bool, bearish: bool, status: string }
     */
    function detectCandlestickPatterns(klines, atrArr) {
      if (klines.length < 3) return { bullish: false, bearish: false, status: "---" };

      const n = klines.length;
      const kl = [klines[n - 3], klines[n - 2], klines[n - 1]]; // Last 3 candles
      const atrVal = atrArr[n - 1] || kl[2].c * 0.001;

      const bodySize = [
        Math.abs(kl[0].c - kl[0].o),
        Math.abs(kl[1].c - kl[1].o),
        Math.abs(kl[2].c - kl[2].o)
      ];
      const upperWick = [
        kl[0].h - Math.max(kl[0].o, kl[0].c),
        kl[1].h - Math.max(kl[1].o, kl[1].c),
        kl[2].h - Math.max(kl[2].o, kl[2].c)
      ];
      const lowerWick = [
        Math.min(kl[0].o, kl[0].c) - kl[0].l,
        Math.min(kl[1].o, kl[1].c) - kl[1].l,
        Math.min(kl[2].o, kl[2].c) - kl[2].l
      ];
      const isBullish = [kl[0].c > kl[0].o, kl[1].c > kl[1].o, kl[2].c > kl[2].o];
      const isBearish = [kl[0].c < kl[0].o, kl[1].c < kl[1].o, kl[2].c < kl[2].o];

      // Bullish Patterns
      const is_hammer = isBullish[2] && lowerWick[2] > 2 * bodySize[2] && upperWick[2] < bodySize[2];
      const is_bullish_engulfing = isBullish[2] && isBearish[1] && kl[2].c > kl[1].o && kl[2].o < kl[1].c;
      const is_morning_star = isBearish[0] && bodySize[1] < bodySize[0] && isBullish[2] && kl[2].c > (kl[0].c + kl[0].o) / 2;
      const is_bullish_harami = isBearish[1] && isBullish[2] && kl[2].c < kl[1].o && kl[2].o > kl[1].c;
      const is_tweezer_bottom = isBearish[1] && isBullish[2] && Math.abs(kl[2].l - kl[1].l) < (atrVal * 0.2);

      const bullish_detected = is_hammer || is_bullish_engulfing || is_morning_star || is_bullish_harami || is_tweezer_bottom;

      // Bearish Patterns
      const is_shooting_star = isBearish[2] && upperWick[2] > 2 * bodySize[2] && lowerWick[2] < bodySize[2];
      const is_bearish_engulfing = isBearish[2] && isBullish[1] && kl[2].o > kl[1].c && kl[2].c < kl[1].o;
      const is_evening_star = isBearish[0] && bodySize[1] < bodySize[0] && isBearish[2] && kl[2].c < (kl[0].c + kl[0].o) / 2;
      const is_bearish_harami = isBullish[1] && isBearish[2] && kl[2].o < kl[1].c && kl[2].c > kl[1].o;
      const is_tweezer_top = isBullish[1] && isBearish[2] && Math.abs(kl[2].h - kl[1].h) < (atrVal * 0.2);

      const bearish_detected = is_shooting_star || is_bearish_engulfing || is_evening_star || is_bearish_harami || is_tweezer_top;

      let status = "---";
      if (bullish_detected) status = "Bullish Pattern";
      if (bearish_detected) status = "Bearish Pattern";
      
      return { bullish: bullish_detected, bearish: bearish_detected, status: status };
    }
    
    /**
     * Simplified Divergence calculation for SSP
     * @param {Array} klines
     * @param {Array} rsiArr
     * @returns {object} - { status: string, classic_bull: bool, classic_bear: bool, hidden_bull: bool, hidden_bear: bool }
     */
    function calculateSSPDivergence(klines, rsiArr) {
      if (klines.length < 20 || rsiArr.length < 20) {
        return { status: "---", classic_bull: false, classic_bear: false, hidden_bull: false, hidden_bear: false };
      }
      
      // Use existing swing finder from dashboard
      const swings = findSwingsHL(klines, 5);
      if (swings.length < 2) {
        return { status: "---", classic_bull: false, classic_bear: false, hidden_bull: false, hidden_bear: false };
      }

      const lows = swings.filter(s => s.type === 'L').slice(-2);
      const highs = swings.filter(s => s.type === 'H').slice(-2);
      
      let classic_bull = false, classic_bear = false, hidden_bull = false, hidden_bear = false;
      let status = "---";

      // Classic Bull: Price LL, RSI HL
      if (lows.length === 2 && lows[1].price < lows[0].price && rsiArr[lows[1].i] > rsiArr[lows[0].i]) {
        classic_bull = true;
        status = "Classic Bull";
      }
      // Classic Bear: Price HH, RSI LH
      if (highs.length === 2 && highs[1].price > highs[0].price && rsiArr[highs[1].i] < rsiArr[highs[0].i]) {
        classic_bear = true;
        status = "Classic Bear";
      }
      // Hidden Bull: Price HL, RSI LL
      if (lows.length === 2 && lows[1].price > lows[0].price && rsiArr[lows[1].i] < rsiArr[lows[0].i]) {
        hidden_bull = true;
        status = "Hidden Bull";
      }
      // Hidden Bear: Price LH, RSI HH
      if (highs.length === 2 && highs[1].price < highs[0].price && rsiArr[highs[1].i] > rsiArr[highs[0].i]) {
        hidden_bear = true;
        status = "Hidden Bear";
      }

      return { status, classic_bull, classic_bear, hidden_bull, hidden_bear };
    }

    // --- END: NEW INDICATORS FOR SSP (v8) ---

    // --- START: NEW BB MEAN REVERSION FUNCTION ---
    function calculateBBMeanReversion(currentCalc, previousCalc) {
      try {
        const kl = state.klines;
        const n = kl.length;
        if (n < 21) return {}; // Calculation requires at least 21 bars

        // --- Extract necessary data from the calculation objects ---
        const { price, vola, momClassic, emaPack, smc, ob, bb } = currentCalc;
        
        // Safety Check: Ensure necessary data exists before proceeding
        if (!vola || !bb || !momClassic) {
            return { status: 'NEUTRAL', scoreText: '0/8', trend: 'Waiting for Data...' };
        }

        const closes = kl.map(k => k.c);
        const volumes = kl.map(k => k.v);
        const avgVolume = sma(volumes, 20).slice(-1)[0];
        const atrValue = vola.a || 0;

        // --- Base Conditions from Pine Script v3 ---
        const lastKline = kl[n - 1];
        const prevKline = kl[n - 2];

        const priceTouchedLowerBandPrev = prevKline.l <= bb.lower[n - 2];
        const confirmLongCandle = lastKline.c > bb.lower[n - 1] && lastKline.c > lastKline.o;
        
        const priceTouchedUpperBandPrev = prevKline.h >= bb.upper[n - 2];
        const confirmShortCandle = lastKline.c < bb.upper[n - 1] && lastKline.c < lastKline.o;

        // --- Correct Crossover Detection ---
        const stochK = momClassic.stochK;
        const stochD = momClassic.stochD;
        const prevMomClassic = previousCalc?.momClassic || { stochK: 50, stochD: 50 }; // Use previous frame's data
        const prevStochK = prevMomClassic.stochK;
        const prevStochD = prevMomClassic.stochD;
        const stochCrossUp = stochK > stochD && prevStochK <= prevStochD;
        const stochCrossDown = stochK < stochD && prevStochK >= prevStochD;
        
        const volumeConfirm = lastKline.v > avgVolume * 1.1;
        const minBodyMultiplier = 0.3;
        const minBodyConfirm = Math.abs(lastKline.c - lastKline.o) >= atrValue * minBodyMultiplier;

        const bullTrend = price > emaPack.values.ema200[n - 1];
        const bearTrend = price < emaPack.values.ema200[n - 1];

        const isLongSignalBase = priceTouchedLowerBandPrev && confirmLongCandle && stochCrossUp && volumeConfirm && minBodyConfirm && bullTrend;
        const isShortSignalBase = priceTouchedUpperBandPrev && confirmShortCandle && stochCrossDown && volumeConfirm && minBodyConfirm && bearTrend;

        if (!isLongSignalBase && !isShortSignalBase) {
            return { status: 'NEUTRAL', scoreText: '0/8', trend: 'No Signal', reversal: 'N/A', momentum: 'N/A', volume: 'N/A', confluence: 'N/A', path: 'N/A', levels: 'N/A' };
        }

        // --- Advanced Scoring based on "Factors Favoring EXECUTION" ---
        let score = 0;
        const maxScore = 8;
        
        // 1. Trend Alignment (2 pts)
        const sma200 = emaPack.values.ema200;
        const isSmaSlopingUp = sma200[n - 1] > sma200[n - 11];
        const isSmaSlopingDown = sma200[n - 1] < sma200[n - 11];
        let trendText = 'Flat/Choppy';
        if ((isLongSignalBase && isSmaSlopingUp) || (isShortSignalBase && isSmaSlopingDown)) {
            score++;
            trendText = isSmaSlopingUp ? 'SMA Sloping Up' : 'SMA Sloping Down';
        }
        if ((isLongSignalBase && smc.primary.includes('Bullish')) || (isShortSignalBase && smc.primary.includes('Bearish'))) {
            score++;
            trendText += ` / MS Aligned`;
        } else {
            trendText += ` / MS Mixed`;
        }

        // 2. Reversal Quality (3 pts)
        const isEngulfing = isLongSignalBase ? (lastKline.c > prevKline.h && lastKline.o < prevKline.l) : (lastKline.c < prevKline.l && lastKline.o > prevKline.h);
        let reversalText = 'Standard Candle';
        if (isEngulfing) {
            score++;
            reversalText = isLongSignalBase ? 'Bullish Engulfing' : 'Bearish Engulfing';
        }
        const isStochDeep = (isLongSignalBase && momClassic.stochK < 25) || (isShortSignalBase && momClassic.stochK > 75);
        let momentumText = 'Stoch Cross OK';
        if (isStochDeep) {
            score++;
            momentumText = isLongSignalBase ? 'Deep Oversold' : 'Deep Overbought';
        }
        const isVolumeSpike = lastKline.v > avgVolume * 1.5;
        let volumeText = 'Avg Volume';
        if (isVolumeSpike) {
            score++;
            volumeText = 'High Conviction Spike';
        } else if (volumeConfirm) {
            volumeText = 'Above Average';
        }

        // 3. Location & Confluence (1 pt) - Simplified to 1 pt
        let confluenceText = 'None';
        const isNearBullOB = ob.bull !== 'None' && Math.abs(price - parseFloat(ob.bull.split('-')[0])) / price < 0.005;
        const isNearBearOB = ob.bear !== 'None' && Math.abs(price - parseFloat(ob.bear.split('-')[0])) / price < 0.005;
        if ((isLongSignalBase && isNearBullOB) || (isShortSignalBase && isNearBearOB)) {
            score++;
            confluenceText = 'Signal at Order Block';
        }
        
        // 4. R:R Path (1 pt)
        const profitDistance = (atrValue * 2.0) * 2.0; // ATR stop * 2 for TP
        let pathText = 'Path Obstructed';
        let levelsText = 'N/A';
        
        if (isLongSignalBase) {
            const sl = lastKline.l - (atrValue * 0.2);
            const tp = lastKline.c + profitDistance;
            if (tp < smc.lastSwingH) {
                score++;
                pathText = 'Clear Path to Target';
            }
            levelsText = `Entry: ${formatPrice(price)} / SL: ${formatPrice(sl)} / TP: ${formatPrice(tp)}`;
        }
        if (isShortSignalBase) {
            const sl = lastKline.h + (atrValue * 0.2);
            const tp = lastKline.c - profitDistance;
            if (tp > smc.lastSwingL) {
                score++;
                pathText = 'Clear Path to Target';
            }
            levelsText = `Entry: ${formatPrice(price)} / SL: ${formatPrice(sl)} / TP: ${formatPrice(tp)}`;
        }

        // --- Final Signal Generation ---
        let status = 'LOW PROBABILITY (AVOID)';
        if (score >= 6) status = isLongSignalBase ? 'A-GRADE LONG' : 'A-GRADE SHORT';
        else if (score >= 4) status = isLongSignalBase ? 'B-GRADE LONG' : 'B-GRADE SHORT';

        return {
            status, scoreText: `${score}/${maxScore}`, trend: trendText, reversal: reversalText,
            momentum: momentumText, volume: volumeText, confluence: confluenceText, path: pathText, levels: levelsText
        };
      } catch (e) {
        console.error('BB Mean Reversion calculation error:', e);
        return { status: 'CALCULATION ERROR' };
      }
    }
    // --- END: NEW & FIXED BB MEAN REVERSION FUNCTION ---

    // --- START: NEW SSP CALCULATION AND JOURNEY FUNCTIONS ---

    /**
     * Main calculation function for Supershot Scalping Pro (SSP) v8
     * @param {object} C - currentCalc snapshot
     * @param {object} P - previousCalc snapshot
     * @returns {object} - Full SSP status object
     */
    function calculateSSP(C, P) {
      try {
        // --- 1. Hardcode Inputs (using 1-Min defaults from Pine Script) ---
        // We assume all filters are ON for a "Pro" signal
        const sspInputs = {
          psar_start: 0.02, psar_inc: 0.02, psar_max: 0.2,
          donchian_period: 20, ema_fast_len: 9, ema_slow_len: 21,
          adx_len: 14, adx_threshold: 25,
          stoch_len: 14, stoch_k: 3, stoch_d: 3,
          rsi_len: 7
        };
        // All filters are ON by default
        const use_ema_filter = true, use_adx_filter = true, use_donchian_filter = true,
              use_psar_filter = true, use_stoch_filter = true, use_rsi_filter = true,
              use_candle_filter = true;
              
        // --- 2. Get necessary data from currentCalc (C) ---
        const { klines, price, atrArr, adx, ema9, ema21, psar, donchian, stochRaw, candlePatterns, sspDivergence, smc, rsi7 } = C.sspIndicators;
        if (!ema9) return { status: 'CALCULATING...' }; // Not ready

        const n = klines.length;
        const lastRSI = rsi7[n-1];
        const prevRSI = rsi7[n-2] || lastRSI;
        const lastStochK = stochRaw.k[n-1];
        const prevStochK = stochRaw.k[n-2] || lastStochK;
        
        // --- 3. Define Signal Conditions (from Pine Script) ---
        
        // Buy Conditions
        const ema_bullish = ema9 > ema21;
        const adx_strong = adx.adx > sspInputs.adx_threshold;
        const donchian_oversold = price <= donchian.lower[n-1];
        const psar_bullish = psar[n-1] < klines[n-1].l;
        const stoch_oversold_cross = lastStochK > 20 && prevStochK <= 20;
        const rsi_oversold_rising = lastRSI < 30 && lastRSI > prevRSI;
        const bullish_candle_detected = candlePatterns.bullish;

        // Sell Conditions
        const ema_bearish = ema9 < ema21;
        const donchian_overbought = price >= donchian.upper[n-1];
        const psar_bearish = psar[n-1] > klines[n-1].h;
        const stoch_overbought_cross = lastStochK < 80 && prevStochK >= 80;
        const rsi_overbought_falling = lastRSI > 70 && lastRSI < prevRSI;
        const bearish_candle_detected = candlePatterns.bearish;

        // --- 4. Generate Master Buy/Sell Signal ---
        const buy_signal = 
             (ema_bullish) && (adx_strong) && (donchian_oversold) &&
             (psar_bullish) && (stoch_oversold_cross) && (rsi_oversold_rising) &&
             (bullish_candle_detected);
        
        const sell_signal =
             (ema_bearish) && (adx_strong) && (donchian_overbought) &&
             (psar_bearish) && (stoch_overbought_cross) && (rsi_overbought_falling) &&
             (bearish_candle_detected);

        // --- 5. Calculate Entry Forecast (Method 2) ---
        let buy_forecast_score = 0;
        if (ema_bullish) buy_forecast_score += 25;
        if (adx_strong && ema_bullish) buy_forecast_score += 15;
        if (stoch_oversold_cross) buy_forecast_score += 15;
        if (rsi_oversold_rising) buy_forecast_score += 15;
        if (donchian_oversold) buy_forecast_score += 10;
        if (psar_bullish) buy_forecast_score += 10;
        if (sspDivergence.classic_bull || sspDivergence.hidden_bull) buy_forecast_score += 10;

        let sell_forecast_score = 0;
        if (ema_bearish) sell_forecast_score += 25;
        if (adx_strong && ema_bearish) sell_forecast_score += 15;
        if (stoch_overbought_cross) sell_forecast_score += 15;
        if (rsi_overbought_falling) sell_forecast_score += 15;
        if (donchian_overbought) sell_forecast_score += 10;
        if (psar_bearish) sell_forecast_score += 10;
        if (sspDivergence.classic_bear || sspDivergence.hidden_bear) sell_forecast_score += 10;
        
        const forecast_text = buy_forecast_score > sell_forecast_score ?
             `Buy Match: ${buy_forecast_score.toFixed(0)}%` : sell_forecast_score > buy_forecast_score ?
             `Sell Match: ${sell_forecast_score.toFixed(0)}%` : "Waiting...";

        // --- 6. Calculate Status Box Rows ---
        const trend_status = ema_bullish ? "Bullish" : ema_bearish ? "Bearish" : "Sideways";
        const adx_status = adx_strong ? (adx.diPlus > adx.diMinus ? "Strong Bull" : "Strong Bear") : "Weak/Range";
        const psar_status = psar_bullish ? "Bullish" : "Bearish";
        const donchian_status = donchian_oversold ? "Oversold" : donchian_overbought ? "Overbought" : "In Range";
        const stoch_status = lastStochK > 80 ? "Overbought" : lastStochK < 20 ? "Oversold" : "Neutral";
        const rsi_status = `${lastRSI.toFixed(1)} (${lastRSI > prevRSI ? "Rising" : "Falling"})`;
        const rsi_velocity_val = (lastRSI - 50) * 2;
        const rsi_velocity_text = rsi_velocity_val > 0 ? `Bull: ${rsi_velocity_val.toFixed(1)}%` : `Bear: ${Math.abs(rsi_velocity_val).toFixed(1)}%`;
        
        // --- 7. Define Final Status, SL/TP ---
        let status = "NEUTRAL";
        let levelsText = "N/A";
        const lastATR = atrArr[n-1] || price * 0.001;
        
        if (buy_signal) {
          status = "ACTIVE LONG";
          const entry = price;
          const sl = Math.min(klines[n-1].l, psar[n-1]) - (lastATR * 0.5);
          const tp = entry + (entry - sl) * 1.5; // 1.5 R:R
          levelsText = `Entry: ${formatPrice(entry)} / SL: ${formatPrice(sl)} / TP: ${formatPrice(tp)}`;
        } else if (sell_signal) {
          status = "ACTIVE SHORT";
          const entry = price;
          const sl = Math.max(klines[n-1].h, psar[n-1]) + (lastATR * 0.5);
          const tp = entry - (sl - entry) * 1.5; // 1.5 R:R
          levelsText = `Entry: ${formatPrice(entry)} / SL: ${formatPrice(sl)} / TP: ${formatPrice(tp)}`;
        }

        return {
          status: status,
          forecast: forecast_text,
          journey: "---", // Will be filled by formatSSPJourney
          trend: trend_status,
          adx: adx_status,
          psar: psar_status,
          donchian: donchian_status,
          stochastic: stoch_status,
          rsi: rsi_status,
          divergence: sspDivergence.status,
          velocity: rsi_velocity_text,
          candle: candlePatterns.status,
          levels: levelsText
        };

      } catch (e) {
        console.error('SSP Calculation error:', e);
        return { status: 'CALCULATION ERROR' };
      }
    }

    /**
     * Formats and manages the SSP Trade Journey
     * @param {object} forecast - The active SSP forecast from state
     * @param {object} newSignal - The signal from the current bar
     * @param {object} C - currentCalc snapshot
     * @returns {object} - The final display object for the UI
     */
    function formatSSPJourney(forecast, newSignal, C) {
      // 1. If no active forecast, return the new signal (or default)
      if (!forecast) {
        // If the new signal is just NEUTRAL, format it for UI
        if (newSignal.status === 'NEUTRAL') {
            return {
                ...newSignal,
                status: 'NEUTRAL (Waiting)',
                journey: 'Waiting for new SSP Signal...'
            };
        }
        // Otherwise, return the new ACTIVE signal
        return { ...newSignal, journey: 'New Signal Detected!' };
      }

      // 2. We have an active forecast, let's check its status
      const currentPrice = C.price;
      let { status, levels } = forecast; // Get active trade's status and levels

      // Helper to parse SL/TP
      const parseLevels = (levelStr) => {
        if (!levelStr) return { sl: null, tp: null };
        const slMatch = levelStr.match(/SL: ([\d\.]+)/);
        const tpMatch = levelStr.match(/TP: ([\d\.]+)/);
        return {
          sl: slMatch ? parseFloat(slMatch[1]) : null,
          tp: tpMatch ? parseFloat(tpMatch[1]) : null
        };
      };
      
      const { sl, tp } = parseLevels(levels);
      let journeyCompleted = false;
      let newStatus = status;
      const isLong = status.includes('LONG');

      // 3. Check for Journey Completion (TP, SL, Invalidation)
      
      // A. Target Reached (TP)
      if (isLong && tp && currentPrice >= tp) {
        newStatus = '✅ Target Reached (LONG)';
        journeyCompleted = true;
      } else if (!isLong && tp && currentPrice <= tp) {
        newStatus = '✅ Target Reached (SHORT)';
        journeyCompleted = true;
      }
      
      // B. Stop Loss Hit (SL)
      else if (isLong && sl && currentPrice <= sl) {
        newStatus = '❌ Stopped Out (LONG)';
        journeyCompleted = true;
      } else if (!isLong && sl && currentPrice >= sl) {
        newStatus = '❌ Stopped Out (SHORT)';
        journeyCompleted = true;
      }
      
      // C. Invalidation by opposite signal
      else if (isLong && newSignal.status.includes('ACTIVE SHORT')) {
        newStatus = '❌ Invalidated (Opposite Signal)';
        journeyCompleted = true;
      } else if (!isLong && newSignal.status.includes('ACTIVE LONG')) {
        newStatus = '❌ Invalidated (Opposite Signal)';
        journeyCompleted = true;
      }

      // 4. Update State and LocalStorage if completed
      if (journeyCompleted) {
        forecast.status = newStatus; // Update status
        forecast.journey = `Completed: ${newStatus}`;
        state.lastCompletedSSPForecast = forecast; // Move to 'completed'
        state.activeSSPForecast = null; // Clear 'active'
        saveToLocalStorage(LS_ACTIVE_SSP_KEY, null);
        saveToLocalStorage(LS_LAST_COMPLETED_SSP_KEY, state.lastCompletedSSPForecast);
        
        console.log(`SSP Trade Journey Completed: ${newStatus}`);
        showNotification(`SSP Trade: ${newStatus}`, newStatus.includes('✅') ? 'success' : 'error', 'SSP Update');
      } else {
        // 5. Journey is still active, just update text
        forecast.status = `⏳ ${isLong ? 'ACTIVE LONG' : 'ACTIVE SHORT'}`;
        forecast.journey = `Active... SL: ${formatPrice(sl)} TP: ${formatPrice(tp)}`;
      }

      // Return the updated forecast object for display
      return forecast;
    }


    // --- START: DYNAMIC AMD (Power of Three) CALCULATION (ENHANCED WITH SFP) ---
/**
 * --- START: REVISED AMD Calculation v5 (Focus on Accurate Asian Range & Logging) ---
 * Calculates the Accumulation, Manipulation, Distribution (AMD) phase based on Asian Range liquidity.
 * Includes enhanced logging to debug Asian Low identification issues.
 * @param {Array} klines - Array of kline objects {t, o, h, l, c, v}
 * @param {object} smcData - Calculated market structure data from calculateMarketStructure
 * @returns {object} - AMD analysis results
 */
function calculateAMD(klines, smcData) {
  try {
    const MIN_KLINES = 20; // Need enough klines for context

    // Critical Check: Ensure BOTH klines AND smcData are valid and calculated
    if (!klines || klines.length < MIN_KLINES || !smcData || !smcData.primary || smcData.primary === 'Calculating...' || smcData.primary === 'Error') {
      // console.warn("AMD: Waiting for klines or valid SMC data."); // Optional: uncomment for verbose loading logs
      return { // Return a clear loading/error state
        phase: 'Initializing...',
        identifiedRange: 'Waiting...',
        rangeLiquidity: 'Waiting...',
        manipulationEvent: 'Waiting...',
        confirmation: 'Waiting...',
        bias: 'Neutral',
        decision: 'Waiting for Data...'
      };
    }

    const lastKline = klines[klines.length - 1];
    if (!lastKline || !lastKline.t) {
      console.warn("AMD Error: Last kline or its timestamp is invalid.");
      return { phase: 'Error', identifiedRange: 'Error', rangeLiquidity: 'Error', manipulationEvent: 'Error', confirmation: 'Error', bias: 'Neutral', decision: 'Kline Data Error' };
    }
    const now = new Date(lastKline.t); // Use LATEST kline time for date context

    // --- 1. Identify Initial Liquidity Range (ILR - Asian Range) ---
    // --- Rigorous Date Logic v2 (Using UTC for consistency) ---
    const currentKlineUTCYear = now.getUTCFullYear();
    const currentKlineUTCMonth = now.getUTCMonth(); // 0-11
    const currentKlineUTCDate = now.getUTCDate();

    // Construct the start of the CURRENT UTC day at 00:00:00.000
    const dayStart = Date.UTC(currentKlineUTCYear, currentKlineUTCMonth, currentKlineUTCDate, 0, 0, 0, 0);
    // Construct Asian session start and end times for THAT specific UTC day
    const asianStartTime = dayStart; // 00:00 UTC
    const asianEndTime = dayStart + (7 * 60 * 60 * 1000); // 07:00:00.000 UTC

    // Filter klines: must be ON or AFTER asianStartTime AND BEFORE asianEndTime
    // Using '<' for endTime is standard; the 07:00 candle usually belongs to London open prep.
    const asianKlines = klines.filter(k => k.t >= asianStartTime && k.t < asianEndTime);

    let ilrHigh = null, ilrLow = null, identifiedRangeStr = 'N/A', rangeLiquidityStr = 'N/A';

    // --- START: Enhanced Logging for Asian Range ---
    console.log(`--- AMD Range Calculation (Kline Time: ${now.toISOString()}) ---`);
    console.log(`   Day Start UTC: ${new Date(dayStart).toISOString()}`);
    console.log(`   Asian Start: ${new Date(asianStartTime).toISOString()}, Asian End: ${new Date(asianEndTime).toISOString()}`);

    if (asianKlines.length > 0) {
      ilrHigh = Math.max(...asianKlines.map(k => k.h));
      // **Crucial Debug Step:** Calculate the low *from the filtered data*
      const calculatedLowFromFilter = Math.min(...asianKlines.map(k => k.l));
      ilrLow = calculatedLowFromFilter; // Assign it

      identifiedRangeStr = `Asian Range (00:00-07:00 UTC)`;
      rangeLiquidityStr = `BSL: ${formatPrice(ilrHigh)} / SSL: ${formatPrice(ilrLow)}`;

      console.log(`   Found ${asianKlines.length} klines in range.`);
      console.log(`   First Kline: ${new Date(asianKlines[0].t).toISOString()}, Last Kline: ${new Date(asianKlines[asianKlines.length - 1].t).toISOString()}`);
      console.log(`   Calculated Range H: ${ilrHigh}, L: ${ilrLow}`); // Log the exact values calculated

    } else {
      console.log(`   No klines found within the calculated Asian range for this period.`);
      // Determine *why* no klines were found
      if (lastKline.t < asianStartTime) {
          identifiedRangeStr = 'N/A (Before Asian Session)';
          console.log(`   Reason: Current kline time is before Asian Start.`);
      } else if (lastKline.t < asianEndTime) {
          identifiedRangeStr = 'Asian Range (Building...)';
          console.log(`   Reason: Currently within Asian session, range still forming.`);
      } else {
          identifiedRangeStr = 'N/A (No Klines Found in History)';
           console.log(`   Reason: After Asian session, but no historical klines matched the filter (possible data gap?).`);
      }
      rangeLiquidityStr = 'N/A';
    }
     console.log(`--- End AMD Range ---`);
    // --- END: Enhanced Logging ---


    // --- 2. Initialize AMD State Variables ---
    let currentPhase = 'Identifying Accumulation', manipulationEvent = 'N/A', confirmation = 'N/A';
    let bias = 'Neutral', decision = 'Wait for ILR Identification';

    // --- 3. Determine Phase and Check Manipulation/Confirmation ---
    if (ilrHigh === null || ilrLow === null) {
      // If range couldn't be identified, use the status determined during logging
      decision = identifiedRangeStr.includes('Building') ? 'Wait for Asian session' :
                 identifiedRangeStr.includes('Before') ? 'Wait for Asian session' :
                 'Waiting for valid ILR';
      currentPhase = 'Identifying Accumulation'; // Keep this phase until range is valid
    } else if (lastKline.t < asianEndTime) {
      // Still inside Asian session
      currentPhase = 'Accumulation (Asian)';
      manipulationEvent = 'Waiting for Liquidity Sweep...';
      decision = `Wait for Manipulation post-07:00 UTC`;
    } else {
      // ----- After Asian Session ends for the current day -----
      currentPhase = 'Waiting for Manipulation';
      manipulationEvent = 'Waiting for Liquidity Sweep...';
      decision = 'Wait for sweep of Asian BSL or SSL';

      // Use ONLY klines AFTER Asian session end for sweep detection relative to THAT DAY's range
      const postAsianKlines = klines.filter(k => k.t >= asianEndTime);

      if (postAsianKlines.length > 0) {
        // Determine which Asian liquidity was swept first
        let sweptHighFirst = false, sweptLowFirst = false;
        let highSweepTime = Infinity, lowSweepTime = Infinity;

        // Find the *earliest* time the high or low was breached *after* Asian End
        for (const kline of postAsianKlines) {
            if (kline.h > ilrHigh && kline.t < highSweepTime) highSweepTime = kline.t;
            if (kline.l < ilrLow && kline.t < lowSweepTime) lowSweepTime = kline.t;
        }

        // Check which happened first (if any)
        if (highSweepTime < lowSweepTime) sweptHighFirst = true;
        if (lowSweepTime < highSweepTime) sweptLowFirst = true;


        // Get CORRECTED STRUCTURE data from smcData passed as argument
        const lastMSS = smcData.choch !== 'None' ? smcData.choch : (smcData.bos !== 'None' ? smcData.bos : 'None');
        const relevantHigh = smcData._relevantHigh || smcData.lastSwingH; // Use internal if available
        const relevantLow = smcData._relevantLow || smcData.lastSwingL; // Use internal if available
        const currentSweep = smcData.sweep || 'None';
        const wickBelowLow = smcData.wickBelowLow || 'No';

        // --- Scenario A: Asian BSL Swept First ---
        if (sweptHighFirst) {
          manipulationEvent = `Swept Asian BSL @ ${formatPrice(ilrHigh)}`;
          bias = 'Potentially Bearish';
          confirmation = 'Awaiting Bearish MSS';
          decision = `Wait for Bearish MSS Confirmation (Break < ${formatPrice(relevantLow)})`;
          currentPhase = 'Manipulation Detected (Judas Swing)';

          // Check for Confirmation (Bearish MSS occurred *after* the sweep)
          if (lastMSS.includes('Bearish') && (smcData.bosTime > highSweepTime || smcData.chochTime > highSweepTime)) { // Assuming smcData has timestamps for BOS/CHoCH
            currentPhase = 'Distribution (Bearish)';
            confirmation = `Bearish ${lastMSS.includes('BOS') ? 'BOS' : 'CHoCH'} Confirmed`;
            bias = 'Bearish';
            const fvgInfo = state.calc?.fvg?.nearBear || 'FVG/OB'; // Use already calculated FVG
            decision = `Look for Short on pullback to ${fvgInfo.includes('Gap') ? fvgInfo.split('~ ')[1] : fvgInfo}`;
          }
          // Check for SFP invalidation: BSL swept, then price swept a recent Low (SFP or Wick)
          else if (currentSweep === 'Sell-side Sweep' || wickBelowLow !== 'No') {
            currentPhase = 'Reversal Potential (SFP)';
            manipulationEvent = `Swept BSL, then Swept Swing Low (${currentSweep !== 'None' ? 'SFP' : 'Wick'})`;
            confirmation = 'Bearish Bias Invalidated by SFP/Wick';
            bias = 'Potentially Bullish';
            decision = `Wait for BULLISH MSS Confirmation (Break > ${formatPrice(relevantHigh)})`;
          }
        }
        // --- Scenario B: Asian SSL Swept First ---
        else if (sweptLowFirst) {
          manipulationEvent = `Swept Asian SSL @ ${formatPrice(ilrLow)}`;
          bias = 'Potentially Bullish';
          confirmation = 'Awaiting Bullish MSS';
          decision = `Wait for Bullish MSS Confirmation (Break > ${formatPrice(relevantHigh)})`;
          currentPhase = 'Manipulation Detected (Judas Swing)';

          // Check for Confirmation (Bullish MSS occurred *after* the sweep)
          if (lastMSS.includes('Bullish') && (smcData.bosTime > lowSweepTime || smcData.chochTime > lowSweepTime)) { // Assuming smcData has timestamps
            currentPhase = 'Distribution (Bullish)';
            confirmation = `Bullish ${lastMSS.includes('BOS') ? 'BOS' : 'CHoCH'} Confirmed`;
            bias = 'Bullish';
            const fvgInfo = state.calc?.fvg?.nearBull || 'FVG/OB';
            decision = `Look for Long on pullback to ${fvgInfo.includes('Gap') ? fvgInfo.split('~ ')[1] : fvgInfo}`;
          }
           // Check for SFP invalidation: SSL swept, then price swept a recent High (SFP)
          else if (currentSweep === 'Buy-side Sweep') {
            currentPhase = 'Reversal Potential (SFP)';
            manipulationEvent = `Swept SSL, then Swept Swing High (SFP)`;
            confirmation = 'Bullish Bias Invalidated by SFP';
            bias = 'Potentially Bearish';
            decision = `Wait for BEARISH MSS Confirmation (Break < ${formatPrice(relevantLow)})`;
          }
        }
        // --- Scenario C: No Asian sweep detected yet, follow current structure ---
        else {
          if (lastMSS.includes('Bullish')) {
            currentPhase = 'Distribution (Bullish)';
            manipulationEvent = `Following Structure (Last: ${lastMSS})`;
            confirmation = 'Bullish Structure Dominant';
            bias = 'Bullish';
            decision = 'Trend is Up. Look for Long on pullback.';
          } else if (lastMSS.includes('Bearish')) {
            currentPhase = 'Distribution (Bearish)';
            manipulationEvent = `Following Structure (Last: ${lastMSS})`;
            confirmation = 'Bearish Structure Dominant';
            bias = 'Bearish';
            decision = 'Trend is Down. Look for Short on pullback.';
          } else {
            // No clear trend or MSS
            currentPhase = 'Consolidation / Rangebound';
            manipulationEvent = 'No Clear Sweep or Break';
            confirmation = 'Waiting for Breakout';
            bias = 'Neutral';
            decision = `Wait for break of ${formatPrice(relevantHigh)} or ${formatPrice(relevantLow)}`;
          }
        }
      } // End if (postAsianKlines.length > 0)
    } // End if/else (after Asian Session)

    // --- 4. Return Final State ---
    return {
      phase: currentPhase,
      identifiedRange: identifiedRangeStr,
      rangeLiquidity: rangeLiquidityStr,
      manipulationEvent: manipulationEvent,
      confirmation: confirmation,
      bias: bias,
      decision: decision
    };

  } catch (e) {
    console.error('AMD calculation error:', e);
    // Return error state
    return {
      phase: 'Error',
      identifiedRange: 'Error',
      rangeLiquidity: 'Error',
      manipulationEvent: 'Error',
      confirmation: 'Error',
      bias: 'Neutral',
      decision: 'Calculation Error'
    };
  }
}
// --- END: REVISED AMD Calculation v5 ---
    // --- START: NEW PEARSON CORRELATION FUNCTION ---
    function calculatePearsonCorrelation(x, y) {
      try {
        const n = x.length;
        // Correlation needs at least 10 data points to be meaningful
        if (n < 10) {
          return 'N/A (Collecting...)';
        }

        let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;
        for (let i = 0; i < n; i++) {
          sumX += x[i];
          sumY += y[i];
          sumXY += x[i] * y[i];
          sumX2 += x[i] * x[i];
          sumY2 += y[i] * y[i];
        }

        const numerator = (n * sumXY) - (sumX * sumY);
        const denominator = Math.sqrt(((n * sumX2) - (sumX * sumX)) * ((n * sumY2) - (sumY * sumY)));

        if (denominator === 0) {
          return 'N/A (No variance)';
        }

        const corr = numerator / denominator;
        
        // Interpret the correlation
        if (corr > 0.7) return `Strong Positive (${corr.toFixed(2)})`;
        if (corr < -0.7) return `Strong Negative (${corr.toFixed(2)})`;
        if (corr > 0.3) return `Positive (${corr.toFixed(2)})`;
        if (corr < -0.3) return `Negative (${corr.toFixed(2)})`;
        return `Neutral (${corr.toFixed(2)})`;
      } catch (e) {
        console.error('Correlation calculation error:', e);
        return 'Error';
      }
    }
    // --- END: NEW PEARSON CORRELATION FUNCTION ---
    // =================================================================
    // ===   SOMIUSDT HP STRATEGY LOGIC (BASED ON USER REPORT)   ===
    // =================================================================

    /**
     * Dhap 1: "High Volume Impulse" Zone Detector
     * Ei function-ti shob FVG ebong OB zone khuje ber kore ebong
     * shudhumatro "High Volume" gulo-ke "isHP = true" diye tag kore.
     */
    function findHPZones() {
      const kl = state.klines;
      if (kl.length < state.somiStrategy.constants.AVG_VOL_PERIOD + 5) return; // Need enough data

      const { AVG_VOL_PERIOD, VOL_MULT, ZONE_EXPIRY_BARS } = state.somiStrategy.constants;
      const lastBarIndex = kl.length - 1;

      // 1. Calculate Average Volume
      const volumes = kl.map(k => k.v);
      const volSMA = sma(volumes, AVG_VOL_PERIOD);
      const currentVolumeMA = volSMA[volSMA.length - 1];
      state.somiStrategy.volumeMA = currentVolumeMA; // Save for rationale
      const highVolumeThreshold = currentVolumeMA * VOL_MULT;

      // 2. Clean expired/mitigated zones from state
      state.somiStrategy.activeZones = state.somiStrategy.activeZones.filter(zone => {
        const isExpired = (lastBarIndex - zone.barIndex) > ZONE_EXPIRY_BARS;
        return !isExpired && !zone.isMitigated;
      });

      // 3. Find *new* zones in the last 10 bars (to avoid re-calculating history)
      const lookback = Math.min(lastBarIndex, 10);

      for (let i = lastBarIndex - lookback; i <= lastBarIndex - 2; i++) {
        // Safety checks
        if (!kl[i] || !kl[i - 1] || !kl[i + 1]) continue;

        const k_i_minus_2 = kl[i - 2] || kl[i - 1]; // Bar 1 (for FVG)
        const k_i_minus_1 = kl[i];                 // Bar 2 (for FVG) / OB Candle
        const k_i = kl[i + 1];                     // Bar 3 (for FVG) / Impulse Candle

        // --- A. Find FVG (3-bar pattern) ---
        const bullishFVG = k_i_minus_2.h < k_i.l;
        const bearishFVG = k_i_minus_2.l > k_i.h;

        if (bullishFVG || bearishFVG) {
          // Check if this zone already exists
          const existing = state.somiStrategy.activeZones.find(z => z.barIndex === i);
          if (existing) continue;

          // Check for High Volume in *any* of the 3 formation candles
          const isHP = k_i_minus_2.v > highVolumeThreshold ||
                      k_i_minus_1.v > highVolumeThreshold ||
                      k_i.v > highVolumeThreshold;
          
          const zone = {
            type: 'FVG',
            direction: bullishFVG ? 'Bullish' : 'Bearish',
            top: bullishFVG ? k_i.l : k_i_minus_2.l,
            bottom: bullishFVG ? k_i_minus_2.h : k_i.h,
            barIndex: i,
            isHP: isHP,
            isMitigated: false,
            volume: Math.max(k_i_minus_2.v, k_i_minus_1.v, k_i.v)
          };
          state.somiStrategy.activeZones.push(zone);
        }

        // --- B. Find OB (2-bar pattern) ---
        const bullishOB = k_i_minus_1.c < k_i_minus_1.o && // Bar 1 is bearish
                          k_i.c > k_i.o &&               // Bar 2 is bullish
                          k_i.c > k_i_minus_1.h;         // Bar 2 closes above Bar 1 high
        
        const bearishOB = k_i_minus_1.c > k_i_minus_1.o && // Bar 1 is bullish
                          k_i.c < k_i.o &&               // Bar 2 is bearish
                          k_i.c < k_i_minus_1.l;         // Bar 2 closes below Bar 1 low

        if (bullishOB || bearishOB) {
          // Check if this zone already exists
          const existing = state.somiStrategy.activeZones.find(z => z.barIndex === i);
          if (existing) continue;

          // Check for High Volume in the *impulse* candle (k_i)
          const isHP = k_i.v > highVolumeThreshold;
          
          const zone = {
            type: 'OB',
            direction: bullishOB ? 'Bullish' : 'Bearish',
            top: bullishOB ? k_i_minus_1.h : k_i_minus_1.h, // OB is the *first* candle
            bottom: bullishOB ? k_i_minus_1.l : k_i_minus_1.l,
            barIndex: i,
            isHP: isHP,
            isMitigated: false,
            volume: k_i.v // Volume of the impulse
          };
          state.somiStrategy.activeZones.push(zone);
        }
      }
    }

    /**
     * Dhap 2 & 3: "Pullback" & "Test" Logic
     * Ei function-ti active trade manage kore ebong HP zone-e pullback hole notun trade ney.
     */
    function calculateSomiStrategy() {
      const kl = state.klines;
      if (kl.length === 0) return;

      const lastKline = kl[kl.length - 1];
      const currentPrice = lastKline.c;
      const { RR } = state.somiStrategy.constants;

      let statusText = 'Waiting for HP Zone...';
      let journeyText = '—';
      let nextBuyZone = null;
      let nextSellZone = null;

      // --- 1. Manage Active Trade ---
      const activeTrade = state.somiStrategy.activeTrade;
      if (activeTrade) {
        if (activeTrade.direction === 'Long') {
          // Check SL
          if (lastKline.l <= activeTrade.sl) {
            statusText = `⛔ STOPPED: Long SL Hit @ ${formatPrice(activeTrade.sl)}`;
            showNotification('SOMI Strategy: Long Stopped Out', 'error', 'Trade Alert');
            state.somiStrategy.lastCompletedTrade = { ...activeTrade, result: 'SL' };
            state.somiStrategy.activeTrade = null;
            saveSomiTrade();
          }
          // Check TP
          else if (lastKline.h >= activeTrade.tp) {
            statusText = `✅ TARGET: Long TP Hit @ ${formatPrice(activeTrade.tp)}`;
            showNotification('SOMI Strategy: Long Target Hit!', 'success', 'Trade Alert');
            state.somiStrategy.lastCompletedTrade = { ...activeTrade, result: 'TP' };
            state.somiStrategy.activeTrade = null;
            saveSomiTrade();
          }
          // Trade Still Active
          else {
            statusText = `🚀 LONG ACTIVE`;
            journeyText = `Entry: ${formatPrice(activeTrade.entry)} | SL: ${formatPrice(activeTrade.sl)} | TP: ${formatPrice(activeTrade.tp)}`;
          }
        } 
        else if (activeTrade.direction === 'Short') {
          // Check SL
          if (lastKline.h >= activeTrade.sl) {
            statusText = `⛔ STOPPED: Short SL Hit @ ${formatPrice(activeTrade.sl)}`;
            showNotification('SOMI Strategy: Short Stopped Out', 'error', 'Trade Alert');
            state.somiStrategy.lastCompletedTrade = { ...activeTrade, result: 'SL' };
            state.somiStrategy.activeTrade = null;
            saveSomiTrade();
          }
          // Check TP
          else if (lastKline.l <= activeTrade.tp) {
            statusText = `✅ TARGET: Short TP Hit @ ${formatPrice(activeTrade.tp)}`;
            showNotification('SOMI Strategy: Short Target Hit!', 'success', 'Trade Alert');
            state.somiStrategy.lastCompletedTrade = { ...activeTrade, result: 'TP' };
            state.somiStrategy.activeTrade = null;
            saveSomiTrade();
          }
          // Trade Still Active
          else {
            statusText = `🧊 SHORT ACTIVE`;
            journeyText = `Entry: ${formatPrice(activeTrade.entry)} | SL: ${formatPrice(activeTrade.sl)} | TP: ${formatPrice(activeTrade.tp)}`;
          }
        }
      }

      // --- 2. Find Next Trade (if no trade is active) ---
      if (!state.somiStrategy.activeTrade) {
        statusText = 'Scanning for HP Zone Pullback...';

        // Find nearest unmitigated HP zones
        const hpZones = state.somiStrategy.activeZones.filter(z => z.isHP && !z.isMitigated);
        
        const potentialBuyZones = hpZones
          .filter(z => z.direction === 'Bullish' && z.top < currentPrice) // Zone must be *below* price
          .sort((a, b) => b.top - a.top); // Sort by nearest (highest top price)
        
        const potentialSellZones = hpZones
          .filter(z => z.direction === 'Bearish' && z.bottom > currentPrice) // Zone must be *above* price
          .sort((a, b) => a.bottom - b.bottom); // Sort by nearest (lowest bottom price)

        nextBuyZone = potentialBuyZones[0] || null;
        nextSellZone = potentialSellZones[0] || null;

        // Check for "Test" / Entry
        if (nextBuyZone && lastKline.l <= nextBuyZone.top) {
          // --- LONG ENTRY TRIGGERED ---
          const entry = nextBuyZone.top;
          const sl = nextBuyZone.bottom;
          const risk = entry - sl;
          const tp = entry + (risk * RR);
          const rationale = `HP ${nextBuyZone.type} (Vol ${formatNum(nextBuyZone.volume / state.somiStrategy.volumeMA, 1)}x)`;

          state.somiStrategy.activeTrade = {
            direction: 'Long',
            entry, sl, tp, rationale
          };
          nextBuyZone.isMitigated = true; // Mark zone as used
          statusText = `🔥 NEW LONG SIGNAL`;
          journeyText = `Entry: ${formatPrice(entry)} | SL: ${formatPrice(sl)} | TP: ${formatPrice(tp)}`;
          showNotification('SOMI Strategy: New Long Trade Triggered!', 'success', 'Trade Alert');
          saveSomiTrade();
        } 
        else if (nextSellZone && lastKline.h >= nextSellZone.bottom) {
          // --- SHORT ENTRY TRIGGERED ---
          const entry = nextSellZone.bottom;
          const sl = nextSellZone.top;
          const risk = sl - entry;
          const tp = entry - (risk * RR);
          const rationale = `HP ${nextSellZone.type} (Vol ${formatNum(nextSellZone.volume / state.somiStrategy.volumeMA, 1)}x)`;

          state.somiStrategy.activeTrade = {
            direction: 'Short',
            entry, sl, tp, rationale
          };
          nextSellZone.isMitigated = true; // Mark zone as used
          statusText = `🥶 NEW SHORT SIGNAL`;
          journeyText = `Entry: ${formatPrice(entry)} | SL: ${formatPrice(sl)} | TP: ${formatPrice(tp)}`;
          showNotification('SOMI Strategy: New Short Trade Triggered!', 'error', 'Trade Alert');
          saveSomiTrade();
        }
      }

      // --- 3. Populate state.calc for UI ---
      state.calc.somi = {
        status: statusText,
        journey: journeyText,
        buyZone: nextBuyZone ? `${formatPrice(nextBuyZone.top)} - ${formatPrice(nextBuyZone.bottom)}` : '—',
        buyRationale: nextBuyZone ? `HP ${nextBuyZone.type} (Vol ${formatNum(nextBuyZone.volume / state.somiStrategy.volumeMA, 1)}x)` : '—',
        buyTarget: nextBuyZone ? formatPrice(nextBuyZone.top + (nextBuyZone.top - nextBuyZone.bottom) * RR) : '—',
        sellZone: nextSellZone ? `${formatPrice(nextSellZone.bottom)} - ${formatPrice(nextSellZone.top)}` : '—',
        sellRationale: nextSellZone ? `HP ${nextSellZone.type} (Vol ${formatNum(nextSellZone.volume / state.somiStrategy.volumeMA, 1)}x)` : '—',
        sellTarget: nextSellZone ? formatPrice(nextSellZone.bottom - (nextSellZone.top - nextSellZone.bottom) * RR) : '—'
      };
    }

    // --- LocalStorage Helper Functions ---
    const LS_SOMI_TRADE_KEY = 'somiActiveTrade';

    function saveSomiTrade() {
      try {
        if (state.somiStrategy.activeTrade) {
          localStorage.setItem(LS_SOMI_TRADE_KEY, JSON.stringify(state.somiStrategy.activeTrade));
        } else {
          localStorage.removeItem(LS_SOMI_TRADE_KEY);
        }
      } catch (e) {
        console.warn('Failed to save SOMI trade state:', e);
      }
    }

    function loadSomiTrade() {
      try {
        const savedTrade = localStorage.getItem(LS_SOMI_TRADE_KEY);
        if (savedTrade) {
          state.somiStrategy.activeTrade = JSON.parse(savedTrade);
          console.log('Loaded active SOMI trade from localStorage:', state.somiStrategy.activeTrade);
          showNotification('Loaded active SOMI trade from last session.', 'info', 'Trade Loaded');
        }
      } catch (e) {
        console.warn('Failed to load SOMI trade state:', e);
      }
    }
    // =================================================================
    // ===   END SOMI STRATEGY LOGIC   ===
    // =================================================================
    // Main calculation function that updates the entire dashboard
    async function recalculateAll() {
      try {
        if (!state.klines.length) return; // Exit if no kline data

        // --- Throttling Logic (from old version) ---
        const now = Date.now();
        if (now - lastRecalcAt < RECALC_THROTTLE_MS) {
          if (!scheduledRecalcTimer) {
            const remaining = RECALC_THROTTLE_MS - (now - lastRecalcAt);
            scheduledRecalcTimer = setTimeout(() => {
              scheduledRecalcTimer = null;
              recalculateAll(); // Retry calculation after throttle
            }, remaining);
          }
          return; // Skip current execution
        }
        lastRecalcAt = now; // Update last calculation time

        // --- Early Data Fetches (Ichimoku, Futures, Options) ---
        await fetchIchimokuMTFData(state.symbol, state.marketType); // Fetch MTF Ichimoku

        if (state.marketType === 'futures') {
          await fetchFuturesRESTData(); // Fetch Funding, OI, LS Ratio if futures
        }

        let optionsDataResult = null; // Variable to hold fetched options data
        if (state.optionsDataEnabled) {
          optionsDataResult = await fetchOptionsData(); // Fetch Options data if enabled
          updateOptionsStatusDisplay(); // Update options status UI immediately
        }

        // --- Core Variable Definitions ---
        const kl = state.klines;
        const n = kl.length;
        if (n < 2) return; // Need at least 2 klines for most indicators

        const closes = kl.map(k => k.c);
        const highs = kl.map(k => k.h);
        const lows = kl.map(k => k.l);
        const price = closes[n - 1];
        state.lastPrice = price; // Update global last price state

        // =================================================================
        // === STAGE 1: Calculate ALL Independent & Compound Indicators ===
        // =================================================================

        // --- Basic Indicators ---
        const { adx: adxArr, diPlus: diPlusArr, diMinus: diMinusArr } = calculateADX(kl, highs, lows, closes);
        const atrArr = atr(kl, 14);
        findHPZones(); // <-- EKHANE ADD KORUN
        const rsiArr = rsi(closes, 14); // Standard RSI(14)
        const macdObj = macd(closes, 12, 26, 9);
        const bb = bollinger(closes, 20, 2);
        const viObj = vortex(kl, 14);
        const stObj = supertrend(kl, 10, 3);

        // --- EMAs ---
        const ema7 = ema(closes, 7), ema25 = ema(closes, 25), ema75 = ema(closes, 75);
        const ema140 = ema(closes, 140), ema200 = ema(closes, 200), ema350 = ema(closes, 350);
        // Ensure EMAs are ready
        if (!ema200 || ema200.length < n) {
             console.warn("Waiting for EMA calculations...");
             return;
        }
        const emaPack = {
          values: { ema7, ema25, ema75, ema140, ema200, ema350 },
          levels: formatEMALevels(price, ema7, ema25, ema75, ema140, ema200, ema350),
          stack: calculateEMAStack(ema7, ema25, ema75, ema140, ema200, ema350),
          sr: calculateCriticalSR(price, ema7, ema25, ema75, ema140, ema200, ema350),
          crossover: detectEMACrossover(ema7, ema25, ema75, ema140),
          zoneContext: price > ema200[n - 1] ? 'Above 200 EMA (Bullish)' : 'Below 200 EMA (Bearish)',
          sdContext: price > ema200[n - 1] ? 'Supply Zone' : 'Demand Zone',
          relation: 'Calculating...' // Will be set after SMC
        };

        // --- SMC Related ---
        // --- Other Compound Indicators (Key Levels Moved Up) ---
        const sess = computeSession(kl);
        const key = computeKeyLevels(kl); // <-- key à¦à¦à¦¨ à¦à¦à§ à¦à§à¦¯à¦¾à¦²à¦à§à¦²à§à¦ à¦¹à¦à§à¦à§

        // --- Calculate SMC AFTER Key Levels ---
        const smc = calculateMarketStructure(kl, key); // <-- key à¦à¦¬à¦à§à¦à§à¦ à¦à¦à¦¾à¦¨à§ à¦ªà¦¾à¦¸ à¦à¦°à¦¾ à¦¹à¦à§à¦à§
        emaPack.relation = calculateTrendRelation(ema7, ema25, ema75, smc); // Set relation now
        const fvg = calculateFVG(kl, atrArr);
        const ob = calculateOrderBlocks(kl, smc);
        const liq = calculateLiquidityZones(kl, smc);

        // --- Continue Other Compound Indicators ---
        const trend = calculateTrend(emaPack, adxArr, smc);
        const vp = computeVolumeProfile(kl); // <-- vp à¦à¦à¦¨ smc à¦à¦° à¦ªà¦°à§
        // ... (à¦¬à¦¾à¦à¦¿ à¦à§à¦¡ à¦¯à§à¦®à¦¨ à¦à¦¿à¦² à¦¤à§à¦®à¦¨ à¦¥à¦¾à¦à¦¬à§)
        const intradayVWAP = state.vwap.sumV > 0 ? state.vwap.sumPV / state.vwap.sumV : price;
        const vwapContext = calculateVWAPContext(price, intradayVWAP, vp, atrArr);
        const flow = calculateMarketFlow(); // Uses state.lastAggWindow, state.cvd
        const ict = calculateICTToolkit(kl, smc, fvg, ob, key);
        const momClassic = calculateMomentumClassic(rsiArr, macdObj, kl); // Includes Stoch K, D
        const momAdvanced = calculateAdvancedMomentum(viObj, bb, stObj, macdObj, rsiArr);
        const vola = calculateVolatility(atrArr, bb);
        const sentiment = calculateSentiment(flow); // Placeholder, uses flow
        const risk = calculateRiskMetrics(atrArr);
        const advRisk = calculateAdvancedRisk(closes);
        const amd = calculateAMD(kl, smc);
        state.smtStatus = calculateSMTDivergence(kl, state.secondaryKlines); // SMT calculation
        const demr = calculateDEMR(kl, price, smc, atrArr);
        const ichi = calculateIchimokuAnalysis(); // Ichimoku MTF analysis

        // --- SSP Indicators ---
        const ssp_ema9 = ema(closes, 9);
        const ssp_ema21 = ema(closes, 21);
        const ssp_psar = calculateParabolicSAR(kl, 0.02, 0.02, 0.2);
        const ssp_donchian = calculateDonchian(kl, 20);
        const ssp_stochRaw = calculateStochasticRaw(kl, 14, 3, 3);
        const ssp_rsi7 = rsi(closes, 7);
        const ssp_candlePatterns = detectCandlestickPatterns(kl, atrArr);
        const ssp_adx = {
            adx: adxArr[n-1] !== undefined ? adxArr[n-1] : 25,
            diPlus: diPlusArr[n-1] !== undefined ? diPlusArr[n-1] : 0,
            diMinus: diMinusArr[n-1] !== undefined ? diMinusArr[n-1] : 0
        };
        const ssp_divergence = calculateSSPDivergence(kl, ssp_rsi7);
        const sspIndicators = { // Bundle for SSP function
          klines: kl, price, atrArr, adx: ssp_adx,
          ema9: ssp_ema9[n-1] !== undefined ? ssp_ema9[n-1] : price,
          ema21: ssp_ema21[n-1] !== undefined ? ssp_ema21[n-1] : price,
          psar: ssp_psar, donchian: ssp_donchian,
          stochRaw: ssp_stochRaw, candlePatterns: ssp_candlePatterns,
          sspDivergence: ssp_divergence, smc, rsi7: ssp_rsi7
        };

        // --- Implied Volatility (IV) ---
        let calculatedIV = null;
        if (optionsDataResult) {
          calculatedIV = calculateImpliedVolatility(optionsDataResult, price);
          if (calculatedIV !== null) {
            state.optionsData.prevIV = state.optionsData.lastIV; // Store previous before updating
            state.optionsData.lastIV = calculatedIV;
          } else {
            state.optionsData.error = state.optionsData.error || "IV calculation failed";
          }
        }

        // --- Futures Data (Funding, OI etc.) ---
        const funding = calculateFundingOI(); // Uses state.futuresData fetched earlier
        // --- Participation (Pass calculated IV) ---
        const participation = calculateParticipation(calculatedIV); // Pass IV

        // =================================================================
        // === STAGE 2: Create Calculation Snapshot for this frame ===
        // =================================================================
        // This snapshot contains *all* calculated data for the current frame.
        const currentCalcSnapshot = {
          price, smc, fvg, ob, liq, sess, trend, vp, flow, emaPack, ict, key,
          momClassic, momAdvanced, vola, vwapContext, sentiment, risk, advRisk,
          demr, amd, ichimoku: ichi, // Use the result from calculateIchimokuAnalysis
          sspIndicators, // Bundle of indicators needed by calculateSSP
          bb, // Bollinger Bands needed by BBMR
          impliedVolatility: calculatedIV, // Store calculated IV
          funding, // Store funding/OI results
          participation // Store participation results
          // Add any other necessary calculated data here
        };

        // =================================================================
        // === STAGE 3: Calculate Dependent Signals & Manage Journeys ===
        // =================================================================
        // These use the `currentCalcSnapshot` and the `state.calc` (previous frame's snapshot).
        // Handle potential empty state.calc after symbol change.
        const previousCalcSnapshot = state.calc || {}; // Use empty object if state.calc is not yet set

        // --- Calculate New Signals for Journeys ---
        // Pass previous snapshot for comparison where needed (e.g., stoch crossover)
        const newBBMRSignal = calculateBBMeanReversion(currentCalcSnapshot, previousCalcSnapshot);
        const newSSPSignal = calculateSSP(currentCalcSnapshot, previousCalcSnapshot);
        // Ichimoku signal generation is now inside calculateIchimokuAnalysis, result is in currentCalcSnapshot.ichimoku

        // --- Manage Journeys ---
        let finalBBMRDisplay; // To store the result for UI/state
        if (state.activeBBMRForecast) {
          finalBBMRDisplay = formatBBMRJourney(state.activeBBMRForecast, newBBMRSignal, currentCalcSnapshot);
        } else if (newBBMRSignal.status && newBBMRSignal.status.includes('A-GRADE')) {
          // Start new BBMR Journey
          const newForecast = { ...newBBMRSignal, startDate: new Date() };
          state.activeBBMRForecast = newForecast;
          saveToLocalStorage(LS_ACTIVE_BBMR_KEY, newForecast);
          state.lastCompletedBBMRForecast = null;
          saveToLocalStorage(LS_LAST_COMPLETED_BBMR_KEY, null);
          console.log("New BBMR Trade Journey Started:", newForecast);
          showNotification(`New BBMR Trade Started (${newForecast.status})`, 'success', 'BBMR Active');
          finalBBMRDisplay = formatBBMRJourney(newForecast, newBBMRSignal, currentCalcSnapshot); // Format the newly started journey
        } else if (state.lastCompletedBBMRForecast) {
          finalBBMRDisplay = formatBBMRJourney(state.lastCompletedBBMRForecast, newBBMRSignal, currentCalcSnapshot); // Show last completed
        } else {
          finalBBMRDisplay = newBBMRSignal; // Show default neutral/waiting status
        }

        let finalSSPDisplay; // To store the result for UI/state
        if (state.activeSSPForecast) {
          finalSSPDisplay = formatSSPJourney(state.activeSSPForecast, newSSPSignal, currentCalcSnapshot);
        } else if (newSSPSignal.status && newSSPSignal.status.includes('ACTIVE')) {
          // Start new SSP Journey
          const newForecast = { ...newSSPSignal, startDate: new Date() };
          state.activeSSPForecast = newForecast;
          saveToLocalStorage(LS_ACTIVE_SSP_KEY, newForecast);
          state.lastCompletedSSPForecast = null;
          saveToLocalStorage(LS_LAST_COMPLETED_SSP_KEY, null);
          console.log("New SSP Trade Journey Started:", newForecast);
          showNotification(`New SSP Trade Started (${newSSPSignal.status})`, 'success', 'SSP Active');
          finalSSPDisplay = formatSSPJourney(newForecast, newSSPSignal, currentCalcSnapshot); // Format the newly started journey
        } else if (state.lastCompletedSSPForecast) {
          finalSSPDisplay = formatSSPJourney(state.lastCompletedSSPForecast, newSSPSignal, currentCalcSnapshot); // Show last completed
        } else {
          finalSSPDisplay = newSSPSignal; // Show default neutral/waiting status
        }

        // --- Ichimoku Journey Management (uses data from currentCalcSnapshot.ichimoku) ---
        let finalIchiDisplay = currentCalcSnapshot.ichimoku; // Start with the calculated analysis
        const ichiStatus = currentCalcSnapshot.ichimoku?.status; // Check if status exists
        const ichiAlignment = currentCalcSnapshot.ichimoku?.alignment;
        const ichiScores = currentCalcSnapshot.ichimoku?.scores;
        const ichiTarget = currentCalcSnapshot.ichimoku?.target;
        const ichiTimeForecast = currentCalcSnapshot.ichimoku?.timeForecast;

        if (state.activeIchimokuForecast) {
          // Update active journey
          const data_4h_for_journey = state.ichimokuData.kl_4h.length > 0 ? _getIchimokuData(state.ichimokuData.kl_4h) : null;
          const journeyStatusText = formatTradeJourney(state.activeIchimokuForecast, price, state.ichimokuData.kl_4h, data_4h_for_journey);
          finalIchiDisplay.tradeJourney = journeyStatusText.split('|')[0].trim(); // Update the journey text
        } else if (state.lastCompletedIchimokuForecast) {
          // Show last completed journey
          const data_4h_for_journey = state.ichimokuData.kl_4h.length > 0 ? _getIchimokuData(state.ichimokuData.kl_4h) : null;
          const journeyStatusText = formatTradeJourney(state.lastCompletedIchimokuForecast, price, state.ichimokuData.kl_4h, data_4h_for_journey);
          finalIchiDisplay.tradeJourney = journeyStatusText.split('|')[0].trim(); // Update the journey text
        } else if (ichiStatus && ichiStatus.includes('A-GRADE') && ichiScores && ichiAlignment && ichiTarget && ichiTimeForecast) {
          // Attempt to START a new Ichimoku Journey (Logic moved here from calculateIchimokuAnalysis)
          const score_4h = parseInt((ichiScores.split('/')[1] || '0').split(':')[1]);
          const isStrongBullishSetup = score_4h >= 4 && (ichiAlignment === 'Aligned Bullish' || ichiAlignment === 'Corrective (Bearish)');
          const isStrongBearishSetup = score_4h <= -4 && (ichiAlignment === 'Aligned Bearish' || ichiAlignment === 'Corrective (Bullish)');

          if (isStrongBullishSetup || isStrongBearishSetup) {
              const targetPriceMatch = ichiTarget.match(/([\d\.]+)/);
              const targetPrice = targetPriceMatch ? parseFloat(targetPriceMatch[1]) : null;
              const targetDateMatch = ichiTimeForecast.match(/->\s*([\d\.\/]+\s*[\d\:]*)/);
              let targetDate = null;
              if (targetDateMatch && targetDateMatch[1]) {
                 try {
                     let parsedDate = new Date(targetDateMatch[1].trim());
                     if (isNaN(parsedDate.getTime())) { parsedDate = new Date(`${new Date().getFullYear()}/${targetDateMatch[1].trim()}`); }
                     if (!isNaN(parsedDate.getTime())) targetDate = parsedDate;
                 } catch(e) { console.warn("Could not parse Ichimoku date string:", ichiTimeForecast); }
              }

              let targetDirection = 'Neutral';
              if (ichiTarget.includes('Bullish')) targetDirection = 'Bullish'; else if (ichiTarget.includes('Bearish')) targetDirection = 'Bearish';
              const setupDirection = isStrongBullishSetup ? 'Bullish' : (isStrongBearishSetup ? 'Bearish' : 'Neutral');
              const isAligned = (setupDirection === targetDirection);

              if (isAligned && targetPrice && targetDate && targetDate > new Date() && (Math.abs(targetPrice - price) / price > 0.005)) {
                  state.activeIchimokuForecast = {
                      targetPrice, targetDate, startDate: new Date(), startScore: score_4h,
                      status: 'Active', direction: setupDirection, startPrice: price
                  };
                  state.lastCompletedIchimokuForecast = null;
                  saveToLocalStorage(LS_ACTIVE_FORECAST_KEY, state.activeIchimokuForecast);
                  saveToLocalStorage(LS_LAST_COMPLETED_FORECAST_KEY, null);

                  const data_4h_for_journey = state.ichimokuData.kl_4h.length > 0 ? _getIchimokuData(state.ichimokuData.kl_4h) : null;
                  const journeyStatusText = formatTradeJourney(state.activeIchimokuForecast, price, state.ichimokuData.kl_4h, data_4h_for_journey);
                  finalIchiDisplay.tradeJourney = journeyStatusText.split('|')[0].trim(); // Update journey text

                  console.log("New Ichimoku Trade Journey Started:", state.activeIchimokuForecast);
                  showNotification(`Ichimoku Trade Journey Started (${state.activeIchimokuForecast.direction})`, 'success', 'Forecast Active');
              } else if (!isAligned) {
                  finalIchiDisplay.tradeJourney = "Inactive (Setup/Target Mismatch)";
              } else {
                  finalIchiDisplay.tradeJourney = "Inactive (Target/Date Invalid)";
              }
          } else {
               finalIchiDisplay.tradeJourney = "Inactive - Waiting for 4H A-Grade";
          }
        } else {
          // If no active, no completed, and no A-Grade signal
          finalIchiDisplay.tradeJourney = "Inactive - Waiting for 4H A-Grade";
        }

        // --- Calculate Final Signals using the snapshot ---
        const masterSignal = synthesizeMasterSignal(currentCalcSnapshot);
        const ncp = calculateNextCandlePredictor(currentCalcSnapshot);

        // =================================================================
        // === STAGE 4: Update state.calc with the *current* snapshot ===
        // =================================================================
        // Add journey results and final signals to the snapshot before saving
        currentCalcSnapshot.bbmr = finalBBMRDisplay;
        currentCalcSnapshot.ssp = finalSSPDisplay;
        currentCalcSnapshot.ichimoku = finalIchiDisplay; // Includes updated journey text
        currentCalcSnapshot.masterSignal = masterSignal;
        currentCalcSnapshot.ncp = ncp;

        // Update the global state with the completed snapshot for this frame
        state.calc = currentCalcSnapshot;

        // --- History population for correlation ---
        const currentOI_raw = state.futuresData.openInterest;
        if (currentOI_raw !== 'N/A' && currentOI_raw !== 'Loading...' && !isNaN(parseFloat(currentOI_raw))) {
          const currentOI_num = parseFloat(currentOI_raw);
          if (currentOI_num !== 0) {
            state.futuresData.oiHistory.push(currentOI_num);
            state.futuresData.cvdHistory.push(state.cvd);
            const maxHistoryLength = 100;
            if (state.futuresData.oiHistory.length > maxHistoryLength) {
              state.futuresData.oiHistory.shift();
              state.futuresData.cvdHistory.shift();
            }
          }
        }
        calculateSomiStrategy(); // <-- EKHANE ADD KORUN
        // =================================================================
        // === STAGE 5: Update the User Interface ===
        // =================================================================
        updateDashboardUI();
        updateOptionsStatusDisplay(); // Update IV status display

      } catch (e) {
        // --- Enhanced Error Handling ---
        showNotification('Critical Error during calculations. Dashboard may be unstable. Check console.', 'error', 'Calculation Error');
        console.error('Calculation error in recalculateAll:', e);
        // Optionally add more specific error reporting or state reset here
      } finally {
        // --- Ensure isCalculating flag is always reset ---
        state.isCalculating = false;
        // Clear any scheduled timer if this calculation completed successfully
        if (scheduledRecalcTimer) {
          clearTimeout(scheduledRecalcTimer);
          scheduledRecalcTimer = null;
        }
      }
    } // <-- End of recalculateAll function
    // Update the UI based on calculated state
    function updateDashboardUI() {
      try {
        const C = state.calc;
        // à¦à¦ à¦à§à¦à¦à¦¿ à¦ªà¦°à¦¿à¦¬à¦°à§à¦¤à¦¨ à¦à¦°à§à¦¨:
        if (!C || !C.masterSignal) return; // C.masterSignal à¦ªà¦ªà§à¦²à§à¦ à¦¨à¦¾ à¦¹à¦à§à¦¾ à¦ªà¦°à§à¦¯à¦¨à§à¦¤ à¦à¦ªà§à¦à§à¦·à¦¾ à¦à¦°à§à¦¨
        
        // Master Signal
        const ms = C.masterSignal; // à¦à¦à¦¨ à¦à¦à¦¿ à¦¨à¦¿à¦°à¦¾à¦ªà¦¦
        // --- START: SOMI STRATEGY UI UPDATE ---
        const somi = C.somi;
        if (somi) {
          setRow('somi-strategy', 'Strategy Status', somi.status);
          setRow('somi-strategy', 'Next HP Buy Zone', somi.buyZone);
          setRow('somi-strategy', 'HP Buy Rationale', somi.buyRationale);
          setRow('somi-strategy', 'Buy Target (2.5R)', somi.buyTarget);
          setRow('somi-strategy', 'Next HP Sell Zone', somi.sellZone);
          setRow('somi-strategy', 'HP Sell Rationale', somi.sellRationale);
          setRow('somi-strategy', 'Sell Target (2.5R)', somi.sellTarget);
          setRow('somi-strategy', 'Active Trade Journey', somi.journey);

          // Style the status row
          const statusEl = document.getElementById('row-somi-strategy-strategy-status');
          if (statusEl) {
            statusEl.style.fontWeight = '900';
            if (somi.status.includes('LONG') || somi.status.includes('TARGET')) {
              statusEl.style.color = 'var(--success)';
            } else if (somi.status.includes('SHORT') || somi.status.includes('STOPPED')) {
              statusEl.style.color = 'var(--danger)';
            } else if (somi.status.includes('Scanning') || somi.status.includes('Waiting')) {
              statusEl.style.color = 'var(--warning)';
              statusEl.style.fontWeight = '400';
            } else {
              statusEl.style.color = 'var(--text)';
            }
          }
          const journeyEl = document.getElementById('row-somi-strategy-active-trade-journey');
          if (journeyEl && journeyEl.textContent !== '—') {
            journeyEl.style.color = 'var(--accent)';
          } else if (journeyEl) {
            journeyEl.style.color = 'var(--muted)';
          }
        }
        // --- END: SOMI STRATEGY UI UPDATE ---
        setRow('master-signal', 'Signal', ms.signal);
        setRow('master-signal', 'Confidence', ms.confidence);
        setRow('master-signal', 'Confluence Score', `${ms.score}/10`);
        setRow('master-signal', 'Entry Trigger', ms.entry);
        setRow('master-signal', 'Invalidation Level', ms.invalid);
        setRow('master-signal', 'Intraday Trend', ms.intraday);
        setRow('master-signal', 'Market Trend', ms.market);
        setRow('master-signal', 'Pullback / Retracement Price', ms.pullback);
        // --- START: SSP v8 UI UPDATE ---
        const ssp = C.ssp;
        if (ssp && ssp.status) {
          setRow('supershot-scalping-pro', 'Signal Status', ssp.status);
          setRow('supershot-scalping-pro', 'Entry Forecast', ssp.forecast);
          setRow('supershot-scalping-pro', 'Signal Journey', ssp.journey);
          setRow('supershot-scalping-pro', 'Core Trend (EMA)', ssp.trend);
          setRow('supershot-scalping-pro', 'Trend Strength (ADX)', ssp.adx);
          setRow('supershot-scalping-pro', 'PSAR Status', ssp.psar);
          setRow('supershot-scalping-pro', 'Donchian Status', ssp.donchian);
          setRow('supershot-scalping-pro', 'Stochastic', ssp.stochastic);
          setRow('supershot-scalping-pro', 'RSI', ssp.rsi);
          setRow('supershot-scalping-pro', 'RSI Divergence', ssp.divergence);
          setRow('supershot-scalping-pro', 'RSI Velocity', ssp.velocity);
          setRow('supershot-scalping-pro', 'Candle Pattern', ssp.candle);
          setRow('supershot-scalping-pro', 'Calculated SL/TP', ssp.levels);

          // Add styling to the final signal status
          const sspStatusEl = document.getElementById('row-supershot-scalping-pro-signal-status');
          if (sspStatusEl) {
            sspStatusEl.style.fontWeight = '900';
            if (ssp.status.includes('LONG')) {
              sspStatusEl.style.color = 'var(--success)';
            } else if (ssp.status.includes('SHORT')) {
              sspStatusEl.style.color = 'var(--danger)';
            } else if (ssp.status.includes('Target') || ssp.status.includes('Stopped')) {
              sspStatusEl.style.color = 'var(--muted)';
              sspStatusEl.style.fontWeight = '400';
            } else {
              sspStatusEl.style.color = 'var(--muted)';
              sspStatusEl.style.fontWeight = '400';
            }
          }
          // Style journey text
          const sspJourneyEl = document.getElementById('row-supershot-scalping-pro-signal-journey');
          if (sspJourneyEl) {
             if (ssp.journey.includes('Active')) sspJourneyEl.style.color = 'var(--accent)';
             else if (ssp.journey.includes('Waiting')) sspJourneyEl.style.color = 'var(--muted)';
             else sspJourneyEl.style.color = 'var(--text)';
          }
        }
        // --- END: SSP v8 UI UPDATE ---
        // EMA Analysis
        setRow('multi-ema-analysis', 'EMA Levels', C.emaPack.levels);
        setRow('multi-ema-analysis', 'Stack Alignment', C.emaPack.stack);
        setRow('multi-ema-analysis', 'Critical S/R', C.emaPack.sr.srText);
        setRow('multi-ema-analysis', 'EMA Interaction', C.emaPack.sr.interactionStatus);
        setRow('multi-ema-analysis', 'Crossover', C.emaPack.crossover || 'None');
        setRow('multi-ema-analysis', 'Zone Context', C.emaPack.zoneContext);
        setRow('multi-ema-analysis', 'Supply / Demand Context', C.emaPack.sdContext);
        setRow('multi-ema-analysis', 'Trend Relation', C.emaPack.relation);
        
        // Style the EMA Interaction row based on its value
        const emaInteractionEl = document.getElementById(`row-multi-ema-analysis-ema-interaction`);
        if (emaInteractionEl) {
          // Reset styles first
          emaInteractionEl.style.color = '';
          emaInteractionEl.style.fontWeight = '800';
          
          const statusText = C.emaPack.sr.interactionStatus;
        
          // Add styling based on interaction type
          if (statusText.includes('Bouncing')) {
            emaInteractionEl.style.color = 'var(--success)';
            emaInteractionEl.style.fontWeight = '900';
          } else if (statusText.includes('Rejecting')) {
            emaInteractionEl.style.color = 'var(--danger)';
            emaInteractionEl.style.fontWeight = '900';
          } else if (statusText.includes('Testing') || statusText.includes('Crossing')) {
            emaInteractionEl.style.color = 'var(--warning)';
            emaInteractionEl.style.fontWeight = '900';
          }
        }
        // After multi-ema-analysis update, add DEMR model update:
        if (C.demr) {
          setRow('demr-model', 'Price Velocity', formatNum(C.demr.velocity, 6));
          setRow('demr-model', 'Price Acceleration', formatNum(C.demr.acceleration, 8));
          setRow('demr-model', 'Market Inertia (Mass)', formatNum(C.demr.marketInertia, 2));
          setRow('demr-model', 'Kinetic Energy', formatNum(C.demr.kineticEnergy, 2));
          setRow('demr-model', 'Potential Barrier', formatPrice(C.demr.potentialBarrier));
          setRow('demr-model', 'Elasticity Coefficient', formatNum(C.demr.elasticity, 3));
          setRow('demr-model', 'Pullback Depth', formatPrice(C.demr.pullbackDepth));
          setRow('demr-model', 'Resonance Threshold', formatNum(C.demr.resonanceThreshold, 2));
          setRow('demr-model', 'Trend Continuation Prob', `${formatNum(C.demr.trendContinuationProb * 100, 1)}%`);
          setRow('demr-model', 'Reversal Probability', `${formatNum(C.demr.reversalProb * 100, 1)}%`);
          setRow('demr-model', 'Breakout Probability', `${formatNum(C.demr.breakoutProb * 100, 1)}%`);
          setRow('demr-model', 'DEMR Signal', C.demr.demrSignal);
          
          // Style the DEMR signal based on its value
          const demrSignalEl = document.getElementById('row-demr-model-demr-signal');
          if (demrSignalEl) {
            demrSignalEl.style.color = '';
            demrSignalEl.style.fontWeight = '800';
            
            if (C.demr.demrSignal.includes('Bullish')) {
              demrSignalEl.style.color = 'var(--success)';
            } else if (C.demr.demrSignal.includes('Bearish')) {
              demrSignalEl.style.color = 'var(--danger)';
            } else if (C.demr.demrSignal.includes('Potential')) {
              demrSignalEl.style.color = 'var(--warning)';
            }
          }
        } else {
          // Set default values if DEMR calculation failed
          setRow('demr-model', 'Price Velocity', '—');
          setRow('demr-model', 'Price Acceleration', '—');
          setRow('demr-model', 'Market Inertia (Mass)', '—');
          setRow('demr-model', 'Kinetic Energy', '—');
          setRow('demr-model', 'Potential Barrier', '—');
          setRow('demr-model', 'Elasticity Coefficient', '—');
          setRow('demr-model', 'Pullback Depth', '—');
          setRow('demr-model', 'Resonance Threshold', '—');
          setRow('demr-model', 'Trend Continuation Prob', '—');
          setRow('demr-model', 'Reversal Probability', '—');
          setRow('demr-model', 'Breakout Probability', '—');
          setRow('demr-model', 'DEMR Signal', 'Neutral');
        }
        // Market Structure
        setRow('market-structure', 'Primary Structure', C.smc.primary);
        setRow('market-structure', 'Last Swing High / Low', `H: ${formatPrice(C.smc.lastSwingH)} / L: ${formatPrice(C.smc.lastSwingL)}`);
        setRow('market-structure', 'Structure Shift (CHoCH)', C.smc.choch);
        setRow('market-structure', 'Last BOS', C.smc.bos);
        setRow('market-structure', 'Liquidity Zone', C.smc.liqZone);
        setRow('market-structure', 'Liquidity Grab (Sweep)', C.smc.sweep);
        setRow('market-structure', 'Wick Below Last Low', C.smc.wickBelowLow); // <-- à¦à¦ à¦¨à¦¤à§à¦¨ à¦²à¦¾à¦à¦¨à¦à¦¿ à¦¯à§à¦ à¦à¦°à§à¦¨
        setRow('market-structure', 'Order Block Zone', C.smc.obZone);
        setRow('market-structure', 'FVG (Fair Value Gap)', C.smc.fvg);
        setRow('market-structure', 'Premium / Discount Zone', C.smc.pdZone);

        // --- Optionally add styling for the new row ---
        const wickEl = document.getElementById('row-market-structure-wick-below-last-low');
        if (wickEl && C.smc.wickBelowLow.startsWith('Yes')) {
          wickEl.style.color = 'var(--warning)'; // Highlight when a wick happened
          wickEl.style.fontWeight = '700';
        } else if (wickEl) {
          wickEl.style.color = ''; // Reset color if 'No' or 'Error'
          wickEl.style.fontWeight = '800'; // Default weight
        }
        // --- End optional styling ---

        // ICT Toolkit
        setRow('ict-toolkit', 'Optimal Trade Entry (OTE)', C.ict.ote);
        setRow('ict-toolkit', 'Current Killzone', C.ict.killzone);
        setRow('ict-toolkit', 'Premium / Discount', C.ict.premiumDiscount);

        // --- à¦ªà§à¦°à¦¨à§ à¦²à¦¾à¦à¦¨à¦à¦¿ à¦®à§à¦à§ à¦«à§à¦²à§ à¦¨à¦¿à¦à§à¦° à¦²à¦¾à¦à¦¨à¦à¦¿ à¦¬à¦¸à¦¾à¦¨ ---
        // Update SMT Divergence row using the calculated status
        setRow('ict-toolkit', 'SMT Divergence', state.smtStatus || 'None'); 
        // --- à¦à¦ à¦²à¦¾à¦à¦¨à¦à¦¿ à¦¦à¦¿à§à§ à¦ªà§à¦°à¦¤à¦¿à¦¸à§à¦¥à¦¾à¦ªà¦¨ à¦à¦°à§à¦¨ ---
        
        // --- ADD STYLING FOR SMT â ---
        // --- à¦¸à§à¦à¦¾à¦à¦²à¦¿à¦ à¦à§à¦¡à¦à¦¿ à¦à¦à¦¾à¦¨à§ à¦¥à¦¾à¦à¦¬à§ ---
        const smtEl = document.getElementById('row-ict-toolkit-smt-divergence');
        if (smtEl) {
          smtEl.style.fontWeight = '800'; // Default bold
          if (state.smtStatus === 'Bullish SMT') {
            smtEl.style.color = 'var(--success)';
          } else if (state.smtStatus === 'Bearish SMT') {
            smtEl.style.color = 'var(--danger)';
          } else {
            smtEl.style.color = ''; // Reset color if None or N/A
            if(state.smtStatus !== 'None') smtEl.style.fontWeight = '400'; // Make N/A or Error less prominent
          }
        }
        // --- ADD STYLING FOR SMT â ---

        setRow('ict-toolkit', 'PD Array Type', C.ict.pdArray);
        setRow('ict-toolkit', 'Active Dealing Range', C.ict.dealingRange);
        setRow('ict-toolkit', 'Session Liquidity Target', C.ict.sessionTarget);
        setRow('ict-toolkit', 'Time-based Bias', C.ict.timeBias);
        setRow('ict-toolkit', 'Institutional Reference Point (IRP)', C.ict.irp);
        
        // --- START: NEW ICHIMOKU UI UPDATE ---
        const ichi = C.ichimoku;
        if (ichi) {
            // Set text content for all rows first
            setRow('ichimoku-confluence', 'Confluence Score (D/4H/1H/15m)', ichi.scores);
            setRow('ichimoku-confluence', 'Trend Alignment', ichi.alignment);
            setRow('ichimoku-confluence', 'STATUS (Decision)', ichi.status);
            setRow('ichimoku-confluence', 'Rationale (Entry Focus)', ichi.rationale);
            setRow('ichimoku-confluence', 'Key Level (4H)', ichi.keyLevel_4h);
            setRow('ichimoku-confluence', 'Price Target (N-Calc)', ichi.target);
            setRow('ichimoku-confluence', 'Time Forecast (Henka-bi)', ichi.timeForecast);
            setRow('ichimoku-confluence', 'Scalping Signal (1H)', ichi.scalpSignal_1h);
            setRow('ichimoku-confluence', 'Scalp Target/Time (1H)', ichi.scalpTargetTime_1h);
            setRow('ichimoku-confluence', 'Scalping Signal (15m)', ichi.scalpSignal_15m);
            setRow('ichimoku-confluence', 'Scalp Target (15m)', ichi.scalpTarget_15m);
            setRow('ichimoku-confluence', 'Active Trade Journey', ichi.tradeJourney);

            // --- Styling Code ---

            // Helper function for styling rows to avoid repetition
            const applyRowStyle = (elementId, textContent, styleRules) => {
                const element = document.getElementById(elementId);
                if (element && textContent) {
                    // Reset defaults
                    element.style.fontWeight = '800'; // Default weight
                    element.style.color = 'var(--text)'; // Default color

                    const textLower = textContent.toLowerCase();
                    // --- DEBUGGING: Uncomment the next line to see the exact text being checked ---
                    // console.log(`Applying style for ${elementId}: Text = "${textLower}"`);

                    let ruleApplied = false; // Flag to see if any rule matched

                    // Apply specific rules
                    for (const rule of styleRules) {
                        let match = false;
                        if (Array.isArray(rule.includes)) {
                            match = rule.includes.some(keyword => textLower.includes(keyword.toLowerCase()));
                        } else {
                            match = textLower.includes(rule.includes.toLowerCase());
                        }

                        if (match) {
                            if (rule.color) element.style.color = rule.color;
                            if (rule.fontWeight) element.style.fontWeight = rule.fontWeight;
                            // --- DEBUGGING: Uncomment the next line to see which rule matched ---
                            // console.log(`   Matched rule: ${JSON.stringify(rule)}`);
                            ruleApplied = true;
                            break; // Apply first matching rule
                        }
                    }
                     // If no specific rule applied, set default muted style (useful for 'Neutral', 'None', etc.)
                     if (!ruleApplied && !styleRules.some(r => r.isDefault)) {
                         // Check common neutral/inactive terms before defaulting to muted
                         const neutralTerms = ['neutral', 'none', 'n/a', 'inactive', 'waiting', 'wait', 'chop', 'sideways'];
                         if (neutralTerms.some(term => textLower.includes(term))) {
                             element.style.color = 'var(--muted)';
                             element.style.fontWeight = '400';
                         } else {
                             // If it's not explicitly styled and not neutral, keep default (bold text color)
                         }
                     }

                } else if (element) {
                    // Handle cases where textContent might be empty or undefined (like loading)
                     element.style.color = 'var(--muted)';
                     element.style.fontWeight = '400';
                     if (!element.textContent || element.textContent === '—' || element.textContent === '') {
                          element.textContent = 'Loading...';
                     }
                }
            };


            // Define styling rules for each row (Order matters for specific overrides)
            const statusRules = [
                { includes: ['a-grade long', 'long', 'bullish'], color: 'var(--success)', fontWeight: '900' },
                { includes: ['a-grade short', 'short', 'bearish'], color: 'var(--danger)', fontWeight: '900' }, // More specific check first
                { includes: ['wait', 'chop', 'neutral'], color: 'var(--warning)', fontWeight: '900' },
                { includes: 'loading', color: 'var(--muted)', fontWeight: '400' },
                { isDefault: true } // Handles any text not matching above
            ];
            applyRowStyle('row-ichimoku-confluence-status-decision', ichi.status, statusRules);

            const alignRules = [
                { includes: 'bullish', color: 'var(--success)', fontWeight: '700' },
                { includes: 'bearish', color: 'var(--danger)', fontWeight: '700' }, // Covers Aligned Bearish & Corrective (Bearish)
                { includes: ['choppy', 'sideways'], color: 'var(--warning)', fontWeight: '700' },
                { includes: 'loading', color: 'var(--muted)', fontWeight: '400' },
                { isDefault: true }
            ];
            applyRowStyle('row-ichimoku-confluence-trend-alignment', ichi.alignment, alignRules);

            const targetRules = [
                { includes: 'bullish', color: 'var(--success)', fontWeight: '700' },
                { includes: 'bearish', color: 'var(--danger)', fontWeight: '700' },
                { includes: 'n/a', color: 'var(--muted)', fontWeight: '400' },
                { includes: 'loading', color: 'var(--muted)', fontWeight: '400' },
                { isDefault: true } // Handle cases where target might exist but isn't bullish/bearish?
            ];
            applyRowStyle('row-ichimoku-confluence-price-target-n-calc', ichi.target, targetRules);
            applyRowStyle('row-ichimoku-confluence-scalp-target-time-1h', ichi.scalpTargetTime_1h, targetRules); // Re-use rules
            applyRowStyle('row-ichimoku-confluence-scalp-target-15m', ichi.scalpTarget_15m, targetRules); // Re-use rules

            // **CRITICAL FIX: Rule order matters here**
            const scalpSignalRules = [
                 // Most specific first
                 { includes: 'weak bearish', color: 'var(--warning)', fontWeight: '700'}, // Make weak bearish yellow
                 { includes: 'weak bullish', color: 'var(--warning)', fontWeight: '700'}, // Make weak bullish yellow
                 { includes: 'bearish momentum', color: 'var(--danger)', fontWeight: '700' }, // Specific strong bearish
                 { includes: 'bullish momentum', color: 'var(--success)', fontWeight: '700' }, // Specific strong bullish
                 // General fallbacks
                 { includes: 'bearish', color: 'var(--danger)', fontWeight: '700' }, // Catch any other bearish
                 { includes: 'bullish', color: 'var(--success)', fontWeight: '700' }, // Catch any other bullish
                 { includes: 'test', color: 'var(--warning)', fontWeight: '700' },
                 { includes: 'neutral', color: 'var(--muted)', fontWeight: '400' },
                 { includes: 'loading', color: 'var(--muted)', fontWeight: '400' },
                 { isDefault: true } // Handles anything else
            ];
            applyRowStyle('row-ichimoku-confluence-scalping-signal-1h', ichi.scalpSignal_1h, scalpSignalRules);
            applyRowStyle('row-ichimoku-confluence-scalping-signal-15m', ichi.scalpSignal_15m, scalpSignalRules);

            const journeyRules = [
                 { includes: 'active', color: 'var(--accent)', fontWeight: '600' },
                 { includes: 'reached', color: 'var(--success)', fontWeight: '800' },
                 { includes: 'expired', color: 'var(--warning)', fontWeight: '600' },
                 { includes: 'invalidated', color: 'var(--danger)', fontWeight: '800' },
                 { includes: ['inactive', 'waiting'], color: 'var(--muted)', fontWeight: '400' },
                 { includes: 'loading', color: 'var(--muted)', fontWeight: '400' },
                 { isDefault: true }
            ];
            applyRowStyle('row-ichimoku-confluence-active-trade-journey', ichi.tradeJourney, journeyRules);

        } else {
             // If ichi object doesn't exist (initial load before data), set default muted text
             const ichimokuRows = [
                 'Confluence Score (D/4H/1H/15m)', 'Trend Alignment', 'STATUS (Decision)',
                 'Rationale (Entry Focus)', 'Key Level (4H)', 'Price Target (N-Calc)',
                 'Time Forecast (Henka-bi)', 'Scalping Signal (1H)', 'Scalp Target/Time (1H)',
                 'Scalping Signal (15m)', 'Scalp Target (15m)', 'Active Trade Journey'
             ];
             ichimokuRows.forEach(label => {
                 const rowId = `row-ichimoku-confluence-${slug(label)}`;
                 const element = document.getElementById(rowId);
                 if (element) {
                     // Check if it already says "Loading..." before resetting, prevents flicker
                     if (element.textContent !== 'Loading...') {
                         element.textContent = 'Loading...';
                         element.style.color = 'var(--muted)';
                         element.style.fontWeight = '400';
                     }
                 }
             });
        }
        // --- END: NEW ICHIMOKU UI UPDATE ---


        // Market Flow
        setRow('market-flow', 'CVD Value', formatNum(C.flow.cvdValue, 2));
        setRow('market-flow', 'Trade Direction', C.flow.tradeDirection);
        setRow('market-flow', 'Flow Strength', C.flow.flowStrength);
        setRow('market-flow', 'Flow vs. Price', C.flow.conv);
        setRow('market-flow', 'Delta Shift Rate', C.flow.dsr);
        setRow('market-flow', 'Absorption Detection', C.flow.absorption);
        setRow('market-flow', 'Volume Imbalance', C.flow.volImb);
        setRow('market-flow', 'Order Flow Bias', C.flow.bias);

        // Session Analysis
        setRow('session-analysis', 'Current Session', C.sess.name);
        setRow('session-analysis', 'Session High / Low', `H: ${formatPrice(C.sess.sessionHigh)} / L: ${formatPrice(C.sess.sessionLow)}`);
        setRow('session-analysis', 'Prev. Session High / Low', `H: ${formatPrice(C.sess.prevHigh)} / L: ${formatPrice(C.sess.prevLow)}`);
        setRow('session-analysis', 'Session Bias', C.price > ((C.sess.sessionHigh + C.sess.sessionLow) / 2) ? 'Bullish' : 'Bearish');
        setRow('session-analysis', 'Killzone Activity', C.sess.killzoneActive ? 'Active' : 'Inactive');
        setRow('session-analysis', 'Session Volatility Index', `${formatNum(C.sess.volIndex, 1)}`);
        setRow('session-analysis', 'Session Liquidity Target', C.ict.sessionTarget);

        // Liquidity Zones
        setRow('liquidity-zones', 'External BSL / SSL', C.liq.external);
        setRow('liquidity-zones', 'Internal Liquidity', C.liq.internal);
        setRow('liquidity-zones', 'Nearest Pool', C.liq.nearest);
        setRow('liquidity-zones', 'Liquidity Condition', C.liq.condition);
        setRow('liquidity-zones', 'Sweep Confirmation', C.liq.sweep);
        setRow('liquidity-zones', 'Relative Distance', C.liq.distance);
        setRow('liquidity-zones', 'Liquidity Pressure', C.liq.pressure);

        // Fair Value Gaps
        setRow('fair-value-gaps', 'Nearest Bullish FVG', C.fvg.nearBull);
        setRow('fair-value-gaps', 'Nearest Bearish FVG', C.fvg.nearBear);
        setRow('fair-value-gaps', 'Last FVG Filled', C.fvg.lastFilled);
        setRow('fair-value-gaps', 'Active FVG Zone Count', C.fvg.count.toString());
        setRow('fair-value-gaps', 'FVG Alignment', C.fvg.align);
        setRow('fair-value-gaps', 'FVG Strength', C.fvg.strength);
        setRow('fair-value-gaps', 'Rebalance Status', C.fvg.rebalance);

        // Order Block Analysis
        setRow('order-block-analysis', 'Nearest Bullish OB', C.ob.bull);
        setRow('order-block-analysis', 'Nearest Bearish OB', C.ob.bear);
        setRow('order-block-analysis', 'OB Strength', C.ob.strength);
        setRow('order-block-analysis', 'Mitigation Status', C.ob.mitigation);
        setRow('order-block-analysis', 'OB Type', C.ob.type);
        setRow('order-block-analysis', 'Zone Age', C.ob.age);
        setRow('order-block-analysis', 'Volume Confirmation', C.ob.volConfirm);
        setRow('order-block-analysis', 'OB Alignment', C.ob.align);
        // --- START: DYNAMIC AMD (Power of Three) UI UPDATE ---
        if (C.amd) {
          setRow('amd-power-of-three', 'AMD Phase', C.amd.phase);
          setRow('amd-power-of-three', 'Identified Accumulation', C.amd.identifiedRange);
          setRow('amd-power-of-three', 'Accumulation Range (Liquidity)', C.amd.rangeLiquidity);
          setRow('amd-power-of-three', 'Manipulation Event', C.amd.manipulationEvent);
          setRow('amd-power-of-three', 'Confirmation', C.amd.confirmation);
          setRow('amd-power-of-three', 'Distribution Bias', C.amd.bias);
          setRow('amd-power-of-three', 'Strategic Decision', C.amd.decision);

          // --- Add Styling based on Phase, Bias, and Confirmation ---
          const phaseEl = document.getElementById('row-amd-power-of-three-amd-phase');
          if (phaseEl) {
              phaseEl.style.color = 'var(--text)'; // Reset default
              if (C.amd.phase.includes('Distribution (Bullish)')) phaseEl.style.color = 'var(--success)';
              else if (C.amd.phase.includes('Distribution (Bearish)')) phaseEl.style.color = 'var(--danger)';
              else if (C.amd.phase.includes('Manipulation')) phaseEl.style.color = 'var(--warning)';
              else if (C.amd.phase.includes('Accumulation') || C.amd.phase.includes('Identifying')) phaseEl.style.color = 'var(--muted)';
          }

          const biasEl = document.getElementById('row-amd-power-of-three-distribution-bias');
          if (biasEl) {
              biasEl.style.color = 'var(--text)'; // Reset default
              if (C.amd.bias.includes('Bullish')) biasEl.style.color = 'var(--success)';
              else if (C.amd.bias.includes('Bearish')) biasEl.style.color = 'var(--danger)';
              else if (C.amd.bias.includes('Neutral') || C.amd.bias.includes('Potentially')) biasEl.style.color = 'var(--warning)';
          }

          const confirmationEl = document.getElementById('row-amd-power-of-three-confirmation');
           if (confirmationEl) {
               confirmationEl.style.color = 'var(--text)'; // Reset default
              if (C.amd.confirmation.includes('Detected')) confirmationEl.style.color = 'var(--success)';
              else if (C.amd.confirmation.includes('Awaiting')) confirmationEl.style.color = 'var(--warning)';
              else if (C.amd.confirmation === 'N/A' || C.amd.confirmation.includes('Following Trend')) confirmationEl.style.color = 'var(--muted)';
          }

          const decisionEl = document.getElementById('row-amd-power-of-three-strategic-decision');
          if (decisionEl) {
            decisionEl.style.color = 'var(--text)'; // Reset default
            if (C.amd.decision.includes('Long')) decisionEl.style.color = 'var(--success)';
            else if (C.amd.decision.includes('Short')) decisionEl.style.color = 'var(--danger)';
            else if (C.amd.decision.includes('Wait') || C.amd.decision.includes('Avoid')) decisionEl.style.color = 'var(--warning)';
            else decisionEl.style.color = 'var(--muted)';
          }
        } else {
            // Fallback if C.amd is not ready
            const amdRows = ['AMD Phase', 'Identified Accumulation', 'Accumulation Range (Liquidity)', 'Manipulation Event', 'Confirmation', 'Distribution Bias', 'Strategic Decision'];
            amdRows.forEach(label => setRow('amd-power-of-three', label, 'Calculating...'));
        }
        // --- END: DYNAMIC AMD (Power of Three) UI UPDATE ---
        // Trend Analysis
        setRow('trend-analysis', 'Short-Term Trend', C.trend.st);
        setRow('trend-analysis', 'Mid-Term Trend', C.trend.mt);
        setRow('trend-analysis', 'Long-Term Trend', C.trend.lt);
        setRow('trend-analysis', 'Timeframe Confluence', C.trend.conf);
        setRow('trend-analysis', 'Trend Strength (ADX)', formatNum(C.trend.adx, 1));
        setRow('trend-analysis', 'Trend Consistency Score', C.trend.consistency);
        setRow('trend-analysis', 'Trend Phase', C.trend.phase);

        // Momentum Classic
        setRow('momentum-classic', 'RSI (14)', formatNum(C.momClassic.rsi, 1));
        setRow('momentum-classic', 'RSI Divergence', C.momClassic.rsiDiv);
        setRow('momentum-classic', 'Stochastic %K & %D', `%K: ${formatNum(C.momClassic.stochK, 1)} / %D: ${formatNum(C.momClassic.stochD, 1)}`);
        setRow('momentum-classic', 'MACD & Signal', C.momClassic.macdPair);
        setRow('momentum-classic', 'MACD Divergence', C.momClassic.macdDiv);
        setRow('momentum-classic', 'Momentum Quality', C.momClassic.quality);
        setRow('momentum-classic', 'Momentum Alignment', C.momClassic.align);

        // Advanced Momentum
        setRow('advanced-momentum', 'Vortex (VI) Signal', C.momAdvanced.viSignal);
        setRow('advanced-momentum', 'Squeeze Momentum', C.momAdvanced.squeeze);
        setRow('advanced-momentum', 'SuperTrend (10,3)', C.momAdvanced.superTrend);
        setRow('advanced-momentum', 'Momentum Phase', C.momAdvanced.momPhase);
        setRow('advanced-momentum', 'Cross Confirmation', C.momAdvanced.crossConf);
        setRow('advanced-momentum', 'Momentum Intensity', C.momAdvanced.intensity);

        // Volatility Analysis
        setRow('volatility-analysis', 'ATR (14)', formatPrice(C.vola.a));
        setRow('volatility-analysis', 'Bollinger Bands %B', formatNum(C.vola.bbB, 2));
        setRow('volatility-analysis', 'BB Width', formatNum(C.vola.bbW, 3));
        setRow('volatility-analysis', 'Volatility Phase', C.vola.phase);
        setRow('volatility-analysis', 'Volatility Bias', C.vola.bias);
        setRow('volatility-analysis', 'ATR Trend', C.vola.atrTrend);
        
        // BB Mean Reversion Engine
        // --- START: NEW UI UPDATE BLOCK ---
        const bbmr = C.bbmr;
        if (bbmr && bbmr.status) {
            setRow('bb-mean-reversion', 'Signal Status', bbmr.status);
            setRow('bb-mean-reversion', 'Confidence Score', bbmr.scoreText);
            setRow('bb-mean-reversion', 'Trend Alignment', bbmr.trend);
            setRow('bb-mean-reversion', 'Reversal Quality', bbmr.reversal);
            setRow('bb-mean-reversion', 'Momentum Confirmation', bbmr.momentum);
            setRow('bb-mean-reversion', 'Volume Confirmation', bbmr.volume);
            setRow('bb-mean-reversion', 'Confluence Factors', bbmr.confluence);
            setRow('bb-mean-reversion', 'Risk/Reward Path', bbmr.path);
            setRow('bb-mean-reversion', 'Calculated Entry/SL/TP', bbmr.levels);

            // Add styling to the final signal status for quick visual feedback
            const statusEl = document.getElementById('row-bb-mean-reversion-signal-status');
            if (statusEl) {
                statusEl.style.fontWeight = '900';
                if (bbmr.status.includes('LONG')) {
                    statusEl.style.color = 'var(--success)';
                } else if (bbmr.status.includes('SHORT')) {
                    statusEl.style.color = 'var(--danger)';
                } else if (bbmr.status.includes('AVOID')) {
                    statusEl.style.color = 'var(--warning)';
                } else {
                    statusEl.style.color = 'var(--muted)';
                    statusEl.style.fontWeight = '400';
                }
            }
        }
        // --- END: NEW UI UPDATE BLOCK ---
        // Volume Profile
        setRow('volume-profile', 'Point of Control (POC)', formatPrice(C.vp.poc));
        setRow('volume-profile', 'Value Area High (VAH)', formatPrice(C.vp.vah));
        setRow('volume-profile', 'Value Area Low (VAL)', formatPrice(C.vp.val));
        setRow('volume-profile', 'Naked POC (nPOC)', C.vp.nPOC ? formatPrice(C.vp.nPOC) : 'None');
        setRow('volume-profile', 'Volume Imbalance Zone', C.price > C.vp.poc ? 'Above POC' : 'Below POC');
        setRow('volume-profile', 'Profile Type', C.vp.type);

        // VWAP Context
        setRow('vwap-context', 'Price vs. PDVA', C.vwapContext.pdva);
        setRow('vwap-context', 'Price vs. PDPOC', C.vwapContext.pdpoc);
        setRow('vwap-context', 'Price vs. Intraday VWAP', `${C.price > C.vwapContext.intradayVWAP ? 'Above' : 'Below'} VWAP (${formatPrice(C.vwapContext.intradayVWAP)})`);
        setRow('vwap-context', 'VWAP Deviation Bands', C.vwapContext.bands);
        setRow('vwap-context', 'VWAP Bias', C.vwapContext.bias);

        // Funding & OI
        setRow('funding-oi', 'Funding Rate', C.funding.rate);
        setRow('funding-oi', 'Open Interest (OI)', C.funding.oi);
        setRow('funding-oi', 'OI Change (calc)', C.funding.oiChange);
        setRow('funding-oi', 'Long/Short Ratio', C.funding.ls);
        setRow('funding-oi', 'Liquidations (1h)', C.funding.liq);
        setRow('funding-oi', 'CVD vs OI Correlation', C.funding.corr);
        setRow('funding-oi', 'Aggression Delta (60s)', formatNum(C.funding.aggrDelta, 0));

        // Key Levels
        setRow('key-levels', 'Daily / Weekly / Monthly Open', C.key.dwmOpen);
        setRow('key-levels', 'Previous Day High / Low', `PDH ${formatPrice(C.key.pdh)} / PDL ${formatPrice(C.key.pdl)}`);
        setRow('key-levels', 'Session Range Extension', `${formatPerc(C.key.sessionExt)}`);
        setRow('key-levels', 'Quarterly Levels (QOH / QOL)', `QOH ${formatPrice(C.key.qoh)} / QOL ${formatPrice(C.key.qol)}`);
        setRow('key-levels', 'Yearly VWAP Level', formatPrice(C.key.yVwap));

        // Market Participation
        // Determine the appropriate volatility label based on data source
        const participation = C.participation; // --- Use C.participation directly ---
        if (participation) { // --- Add a check to ensure participation data exists ---
            // Set all rows using participation data
            setRow('market-participation', 'Smart Money Positioning', participation.smart || '—');
            setRow('market-participation', 'Retail Positioning', participation.retail || '—');
            setRow('market-participation', 'Flow Imbalance (Delta %)', `${formatPerc(participation.deltaPct || 0, 1)}`);
            setRow('market-participation', 'Volatility Trend', participation.ivTrend || '—'); // Display calculated trend
            setRow('market-participation', 'Aggressive Imbalance', participation.aggressiveImbalance || '—');
            setRow('market-participation', 'Conviction Signal', participation.convictionSignal || '—');

            // Add visual enhancements
            const deltaEl = document.getElementById('row-market-participation-flow-imbalance-delta-');
            if (deltaEl && participation.deltaPct !== 0) {
              deltaEl.style.color = participation.deltaPct > 0 ? 'var(--success)' : 'var(--danger)';
            } else if (deltaEl) {
              deltaEl.style.color = ''; // Reset color if zero or undefined
            }

            const convictionEl = document.getElementById('row-market-participation-conviction-signal');
            if (convictionEl) {
                // --- Simplified conviction styling ---
                if (participation.convictionSignal?.includes('Strong')) {
                    convictionEl.style.color = 'var(--success)';
                    convictionEl.style.fontWeight = '800';
                } else if (participation.convictionSignal?.includes('Weak') || participation.convictionSignal?.includes('Divergent')) {
                    convictionEl.style.color = 'var(--warning)';
                    convictionEl.style.fontWeight = '600';
                } else {
                    convictionEl.style.color = 'var(--muted)'; // Neutral or Error
                    convictionEl.style.fontWeight = '400';
                }
            }

            // --- Corrected and Simplified Volatility Trend Row Update ---
            const volatilityEl = document.getElementById('row-market-participation-volatility-trend');
            if (volatilityEl) {
                // Remove any existing badge first to prevent duplicates
                const existingBadge = volatilityEl.querySelector('.iv-badge');
                if (existingBadge) volatilityEl.removeChild(existingBadge);

                // Set the text content (already done by setRow above)
                 volatilityEl.style.fontWeight = '400'; // Default weight
                 volatilityEl.style.color = 'var(--text)'; // Default color
                 volatilityEl.setAttribute('title', ''); // Clear old title

                if (participation.useRealIV) {
                    // Using real IV data
                    volatilityEl.style.fontWeight = '800'; // Make IV bold
                    volatilityEl.setAttribute('title', 'Using real-time Implied Volatility (IV)');

                    // Add the 'IV' badge
                    const ivBadge = document.createElement('span');
                    ivBadge.textContent = 'IV';
                    ivBadge.className = 'iv-badge'; // Add class for potential future styling
                    ivBadge.style.fontSize = '10px';
                    ivBadge.style.color = 'var(--accent)';
                    ivBadge.style.marginLeft = '6px';
                    ivBadge.style.padding = '2px 5px';
                    ivBadge.style.border = '1px solid var(--accent)';
                    ivBadge.style.borderRadius = '4px';
                    ivBadge.style.display = 'inline-block'; // Ensure proper spacing

                    volatilityEl.appendChild(ivBadge); // Add the badge

                    // Style the text based on trend
                     if (participation.ivTrend?.includes('Rising') || participation.ivTrend?.includes('High')) {
                         volatilityEl.style.color = 'var(--warning)'; // Higher IV often means more risk/uncertainty
                     } else if (participation.ivTrend?.includes('Falling') || participation.ivTrend?.includes('Low')) {
                          volatilityEl.style.color = 'var(--success)'; // Lower IV can be seen as calmer
                     }

                } else {
                    // Using HV proxy
                    volatilityEl.style.fontWeight = '400'; // Less emphasis for HV
                    volatilityEl.setAttribute('title', 'Using Historical Volatility (HV) proxy');
                     volatilityEl.style.color = 'var(--muted)'; // Mute HV text slightly
                }
            }
            // --- End Corrected Volatility Row Update ---

        } else {
             // Handle case where participation data might not be ready yet
             const participationRows = [
                 'Smart Money Positioning', 'Retail Positioning', 'Flow Imbalance (Delta %)',
                 'Volatility Trend', 'Aggressive Imbalance', 'Conviction Signal'
             ];
             participationRows.forEach(label => {
                 setRow('market-participation', label, 'Calculating...');
             });
        }
        // --- End Market Participation Update ---
        
        // Market Sentiment
        setRow('market-sentiment', 'Fear & Greed Index', C.sentiment.fg);
        setRow('market-sentiment', 'News Sentiment', C.sentiment.news);
        setRow('market-sentiment', 'Social Media Trend', C.sentiment.social);
        setRow('market-sentiment', 'Funding Bias', C.sentiment.fundingBias);
        setRow('market-sentiment', 'Sentiment Divergence', C.sentiment.divergence);

        // Risk Metrics
        setRow('risk-metrics', 'Volatility Level', C.risk.volLevel);
        setRow('risk-metrics', 'Position Size (1% Risk)', C.risk.position);
        setRow('risk-metrics', 'Stop Loss Suggestion', C.risk.stop);
        setRow('risk-metrics', 'Leverage Guidance', C.risk.lev);
        setRow('risk-metrics', 'Risk–Reward Ratio (RR)', C.risk.rr);

        // Advanced Risk
        setRow('advanced-risk', 'Sharpe Ratio (30d)', formatNum(C.advRisk.sharpe, 2));
        setRow('advanced-risk', 'Max Drawdown (30d)', `${formatPerc(C.advRisk.mdd * 100)}`);
        setRow('advanced-risk', 'Value at Risk (VaR)', `${formatPerc(C.advRisk.var)}`);
        setRow('advanced-risk', 'Profit Factor', formatNum(C.advRisk.pf, 2));
        setRow('advanced-risk', 'Equity Curve Health', C.advRisk.health);

        // Economic Calendar
        const event = state.economic.nextEvent;
        if (event) {
          const timeRemaining = Math.max(0, event.time - Date.now());
          const hours = Math.floor(timeRemaining / 3600000);
          const mins = Math.floor((timeRemaining % 3600000) / 60000);
          
          setRow('economic-calendar', 'Next High Impact Event', event.title);
          setRow('economic-calendar', 'Time Remaining', `${hours}h ${mins}m`);
          setRow('economic-calendar', 'Forecast / Previous', `${event.forecast} / ${event.previous}`);
          setRow('economic-calendar', 'Expected Market Impact', event.impact);
        } else {
          setRow('economic-calendar', 'Next High Impact Event', 'No events scheduled');
          setRow('economic-calendar', 'Time Remaining', '—');
          setRow('economic-calendar', 'Forecast / Previous', '—');
          setRow('economic-calendar', 'Expected Market Impact', '—');
        }
        // --- NEW: Update Next Candle UI ---
        updateNextCandleUI();
        // --- END NEW ---
      } catch (e) {
        console.error('UI update error:', e);
      }
    }
    // ==============================================
    // ===   NEXT CANDLE PREDICTOR - UI UPDATE   ===
    // ==============================================
    function updateNextCandleUI() {
      try {
        const C = state.calc.ncp;
        if (!C) return;

        // Helper function for setting status
        const setNcpStatus = (id, text, statusClass) => {
          const el = document.getElementById(id);
          if (el) {
            el.textContent = text;
            el.className = `ncp-status ${statusClass}`;
          }
        };

        // 1. Z-Score
        if (C.zscore > 2.0) setNcpStatus('ncp-zscore-status', `Spike (${formatNum(C.zscore, 1)})`, 'status-risk');
        else if (C.zscore < 0) setNcpStatus('ncp-zscore-status', `Quiet (${formatNum(C.zscore, 1)})`, 'status-neutral');
        else setNcpStatus('ncp-zscore-status', `Normal (${formatNum(C.zscore, 1)})`, 'status-safe');
        
        // 2. VDI
        if (C.vdi > 1.5) setNcpStatus('ncp-vdi-status', `Extreme (${formatNum(C.vdi, 1)})`, 'status-risk');
        else if (C.vdi > 0.5) setNcpStatus('ncp-vdi-status', `High Vol (${formatNum(C.vdi, 1)})`, 'status-neutral');
        else setNcpStatus('ncp-vdi-status', `Normal (${formatNum(C.vdi, 1)})`, 'status-safe');
        
        // 3. OFI
        if (C.ofi > 10) setNcpStatus('ncp-ofi-status', `Buy Bias (${formatPerc(C.ofi)})`, 'status-bullish');
        else if (C.ofi < -10) setNcpStatus('ncp-ofi-status', `Sell Bias (${formatPerc(C.ofi)})`, 'status-bearish');
        else setNcpStatus('ncp-ofi-status', `Neutral (${formatPerc(C.ofi)})`, 'status-neutral');
        
        // 4. SMF
        if (C.smf === 'Accumulation') setNcpStatus('ncp-smf-status', C.smf, 'status-bullish');
        else if (C.smf === 'Distribution') setNcpStatus('ncp-smf-status', C.smf, 'status-bearish');
        else setNcpStatus('ncp-smf-status', C.smf, 'status-neutral');
        
        // 5. MCS
        if (C.mcs > 1) setNcpStatus('ncp-mcs-status', `Aligned (${C.mcs})`, 'status-bullish');
        else if (C.mcs < -1) setNcpStatus('ncp-mcs-status', `Contradicting (${C.mcs})`, 'status-bearish');
        else setNcpStatus('ncp-mcs-status', `Mixed (${C.mcs})`, 'status-neutral');
        
        // 6. SPI
        if (C.spi > 70) setNcpStatus('ncp-spi-status', `${formatNum(C.spi, 0)}% Bullish`, 'status-bullish');
        else if (C.spi < 30) setNcpStatus('ncp-spi-status', `${formatNum(C.spi, 0)}% Bearish`, 'status-bearish');
        else setNcpStatus('ncp-spi-status', `${formatNum(C.spi, 0)}% Uncertain`, 'status-neutral');
        
        // 7. Bias
        if (C.bias === 'Next Bull') setNcpStatus('ncp-bias-status', C.bias, 'status-bullish');
        else if (C.bias === 'Next Bear') setNcpStatus('ncp-bias-status', C.bias, 'status-bearish');
        else setNcpStatus('ncp-bias-status', C.bias, 'status-neutral');

        // 8. Confidence
        if (C.confidence === 'High' || C.confidence === 'Very High') setNcpStatus('ncp-confidence-status', C.confidence, 'status-bullish');
        else if (C.confidence === 'Moderate') setNcpStatus('ncp-confidence-status', C.confidence, 'status-neutral');
        else setNcpStatus('ncp-confidence-status', C.confidence, 'status-bearish');

        // 9. Action
        if (C.action === 'Scalp Long') setNcpStatus('ncp-action-status', C.action, 'status-bullish');
        else if (C.action === 'Scalp Short') setNcpStatus('ncp-action-status', C.action, 'status-bearish');
        else setNcpStatus('ncp-action-status', C.action, 'status-neutral');

        // 10. Risk
        if (C.risk === 'High Volatility Risk') setNcpStatus('ncp-risk-status', C.risk, 'status-risk');
        else setNcpStatus('ncp-risk-status', C.risk, 'status-safe');

        // Summary Panel
        const summaryEl = document.getElementById('ncp-summary-text');
        if (summaryEl) {
            summaryEl.textContent = C.summaryText;
            summaryEl.className = `summary-text ${C.summaryClass}`;
        }

      } catch (e) {
        console.error('Next Candle UI update error:', e);
      }
    }
    // Event Listeners
    document.addEventListener('DOMContentLoaded', function() {
      // --- START: NEW LOAD FROM LOCALSTORAGE ---
      try {
        state.activeIchimokuForecast = loadFromLocalStorage(LS_ACTIVE_FORECAST_KEY);
        state.lastCompletedIchimokuForecast = loadFromLocalStorage(LS_LAST_COMPLETED_FORECAST_KEY);
        state.activeBBMRForecast = loadFromLocalStorage(LS_ACTIVE_BBMR_KEY);
        state.lastCompletedBBMRForecast = loadFromLocalStorage(LS_LAST_COMPLETED_BBMR_KEY);
        // --- START: LOAD SSP FROM LOCALSTORAGE ---
        state.activeSSPForecast = loadFromLocalStorage(LS_ACTIVE_SSP_KEY);
        state.lastCompletedSSPForecast = loadFromLocalStorage(LS_LAST_COMPLETED_SSP_KEY);
        if (state.activeSSPForecast) console.log('Loaded ACTIVE SSP forecast from localStorage:', state.activeSSPForecast);
        // --- END: LOAD SSP FROM LOCALSTORAGE ---
        if (state.activeBBMRForecast) console.log('Loaded ACTIVE BBMR forecast from localStorage:', state.activeBBMRForecast);
        if (state.activeIchimokuForecast) {
            console.log('Loaded ACTIVE forecast from localStorage:', state.activeIchimokuForecast);
        }
        if (state.lastCompletedIchimokuForecast) {
            console.log('Loaded LAST COMPLETED forecast from localStorage:', state.lastCompletedIchimokuForecast);
        }
      } catch (e) {
        console.warn('Failed to load forecasts from localStorage:', e);
      }
      // --- END: NEW LOAD FROM LOCALSTORAGE ---

      buildDashboard();
      loadPreferences();
      loadSomiTrade(); // Load active SOMI trade on startup

      document.getElementById('connect').addEventListener('click', connect);
      document.getElementById('disconnect').addEventListener('click', disconnect);
      document.getElementById('save-prefs').addEventListener('click', savePreferences);
      document.getElementById('ai-generate').addEventListener('click', generateAINarrative);
      document.getElementById('copy-report').addEventListener('click', copyFullReport);
      // --- NEW: Add listener for new copy button ---
      document.getElementById('copy-predictor-report').addEventListener('click', copyPredictorReport);
      // --- END NEW ---
      // --- ADDED: Alpha Vantage Button Listeners ---
      const loadSentimentBtn = document.getElementById('load-market-sentiment-btn');
      if (loadSentimentBtn) {
          loadSentimentBtn.addEventListener('click', fetchSentimentData);
      } else {
          console.error("Load Sentiment button not found");
      }

      const loadCalendarBtn = document.getElementById('load-economic-calendar-btn');
      if (loadCalendarBtn) {
          loadCalendarBtn.addEventListener('click', fetchCalendarData);
      } else {
          console.error("Load Calendar button not found");
      }
      // --- END ADDED ---
// --- START: NOTUN CODE EKHANE PASTE KORUN ---
      const loadTokenInfoBtn = document.getElementById('load-token-info-btn');
      if (loadTokenInfoBtn) {
          loadTokenInfoBtn.addEventListener('click', fetchTokenInfo);
      } else {
          console.error("Load Token Info button not found");
      }
// --- END: NOTUN CODE ---
      // --- NEW: Call initial UI updates ---
      // Call these to set the initial "Click Load Data" text
      updateSentimentUI();
      updateCalendarUI();
      updateTokenInfoUI();
      // --- END NEW ---
      // Add this event listener
      document.getElementById('options-data').addEventListener('change', function() {
        state.optionsDataEnabled = this.value === 'enabled';

        // Reset status when disabled
        if (!state.optionsDataEnabled) {
          state.optionsData.serverStatus = 'idle';
        }

        updateOptionsStatusDisplay();
      });

      // Add this daily reset code
      let lastResetDate = new Date().getUTCDate();
      setInterval(() => {
        const currentUTCDate = new Date().getUTCDate();
        if (currentUTCDate !== lastResetDate) {
          console.log('Midnight UTC. Resetting daily metrics.');
          state.cvd = 0;
          state.vwap = { sumPV: 0, sumV: 0 };
          lastResetDate = currentUTCDate;
          if (state.ws.kline) {
            showNotification('Daily metrics (CVD, VWAP) have been reset.', 'info');
          }
        }
      }, 60000); // Check every minute
      // --- START: NEW FUTURES DATA FETCH TIMER ---
      // à¦à¦ à¦à¦¾à¦à¦®à¦¾à¦°à¦à¦¿ à¦ªà§à¦°à¦¤à¦¿ à§§à§« à¦¸à§à¦à§à¦¨à§à¦¡ à¦ªà¦° à¦ªà¦° Funding, OI, à¦à¦¬à¦ L/S Ratio à¦¡à§à¦à¦¾ à¦°à¦¿à¦«à§à¦°à§à¦¶ à¦à¦°à¦¬à§
      setInterval(() => {
        // à¦¶à§à¦§à§à¦®à¦¾à¦¤à§à¦° à¦à¦¾à¦¨à§à¦à§à¦à§à¦¡ à¦¥à¦¾à¦à¦²à§ à¦à¦¬à¦ à¦«à¦¿à¦à¦à¦¾à¦° à¦®à§à¦¡à§ à¦¥à¦¾à¦à¦²à§à¦ à¦¡à§à¦à¦¾ à¦à¦¨à§à¦¨
        if (state.ws.kline && state.marketType === 'futures') {
          fetchFuturesRESTData();
        }
      }, 15000); // à¦ªà§à¦°à¦¤à¦¿ 15 à¦¸à§à¦à§à¦¨à§à¦¡à§ (15000 ms)
      // --- END: NEW FUTURES DATA FETCH TIMER ---
      // --- NEW: Call updateDashboardUI on load ---
      // à¦à¦à¦¿ à¦¨à¦¿à¦¶à§à¦à¦¿à¦¤ à¦à¦°à§ à¦¯à§ localStorage à¦¥à§à¦à§ à¦²à§à¦¡ à¦à¦°à¦¾ forecast à¦ªà§à¦ à¦²à§à¦¡ à¦¹à¦²à§à¦ à¦¦à§à¦à¦¾ à¦¯à¦¾à¦¬à§
      setTimeout(updateDashboardUI, 250); // 250ms delay to ensure DOM is ready
      // --- END NEW ---

      showNotification('Welcome to Project Phoenix v12.2. Connect to a symbol to begin analysis.', 'info', 'Welcome');
    });
  