// ==========================================
// RateWatch PK
// Live Gold, USD/PKR and US Interest Rate
// ==========================================

async function loadRates() {

    // -----------------------------
    // USD -> PKR
    // -----------------------------
    try {

        const response = await fetch(
            "https://api.frankfurter.dev/v1/latest?base=USD&symbols=PKR"
        );

        const data = await response.json();

        const usdRate = data.rates.PKR;

        document.getElementById("usd-rate").textContent =
            "Rs. " + usdRate.toFixed(2);

        document.getElementById("usd-update").textContent =
            "Updated: " + data.date;

    } catch (error) {

        console.error("USD/PKR error:", error);

        document.getElementById("usd-rate").textContent =
            "Unavailable";

        document.getElementById("usd-update").textContent =
            "Unable to load USD/PKR";
    }


    // -----------------------------
    // GOLD
    // -----------------------------
    try {

        const response = await fetch(
            "https://api.gold-api.com/price/XAU"
        );

        const data = await response.json();

        const goldUSD = Number(data.price);

        // 1 troy ounce = 31.1034768 grams
        // 1 Pakistani tola = 11.6638038 grams

        const goldPerTolaUSD =
            (goldUSD / 31.1034768) * 11.6638038;


        // Get USD/PKR
        const fxResponse = await fetch(
            "https://api.frankfurter.dev/v1/latest?base=USD&symbols=PKR"
        );

        const fxData = await fxResponse.json();

        const usdPkr = fxData.rates.PKR;

        const goldPKR =
            goldPerTolaUSD * usdPkr;


        document.getElementById("gold-rate").textContent =
            "Rs. " + Math.round(goldPKR).toLocaleString();

        document.getElementById("gold-update").textContent =
            "International spot-derived rate";

    } catch (error) {

        console.error("Gold error:", error);

        document.getElementById("gold-rate").textContent =
            "Unavailable";

        document.getElementById("gold-update").textContent =
            "Unable to load gold rate";
    }


    // -----------------------------
    // US INTEREST RATE
    // -----------------------------
    try {

        const response = await fetch(
            "https://markets.newyorkfed.org/api/rates/unsecured/effr/last/1.json"
        );

        const data = await response.json();

        const rate =
            data.refRates[0].percentRate;

        const date =
            data.refRates[0].effectiveDate;


        document.getElementById("interest-rate").textContent =
            rate.toFixed(2) + "%";

        document.getElementById("interest-update").textContent =
            "Effective Federal Funds Rate • " + date;

    } catch (error) {

        console.error("Interest rate error:", error);

        document.getElementById("interest-rate").textContent =
            "Unavailable";

        document.getElementById("interest-update").textContent =
            "Unable to load Fed rate";
    }
}


// Load rates when page opens
loadRates();


// Refresh every 30 minutes
setInterval(loadRates, 30 * 60 * 1000);
