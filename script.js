// ========================================
// RateWatch PK
// Live Gold, USD/PKR and US Interest Rate
// ========================================

async function loadRates() {

    // ==========================
    // USD → PKR
    // ==========================
    try {
        const usdResponse = await fetch(
            "https://api.frankfurter.app/latest?from=USD&to=PKR"
        );

        const usdData = await usdResponse.json();
        const usdRate = usdData.rates.PKR;

        document.getElementById("usd-rate").textContent =
            "Rs. " + usdRate.toFixed(2);

        document.getElementById("usd-update").textContent =
            "Updated: " + new Date().toLocaleDateString();

    } catch (error) {

        console.error("USD error:", error);

        document.getElementById("usd-rate").textContent =
            "Unavailable";

        document.getElementById("usd-update").textContent =
            "Unable to load USD rate";
    }


    // ==========================
    // GOLD
    // ==========================
    try {

        const goldResponse = await fetch(
            "https://api.gold-api.com/price/XAU"
        );

        const goldData = await goldResponse.json();

        const goldUSD = goldData.price;

        // 1 troy ounce = 31.1034768 grams
        // 1 Pakistani tola = 11.6638038 grams

        const goldPerTolaUSD =
            (goldUSD / 31.1034768) * 11.6638038;


        // Get USD → PKR
        const usdResponse = await fetch(
            "https://api.frankfurter.app/latest?from=USD&to=PKR"
        );

        const usdData = await usdResponse.json();

        const usdRate = usdData.rates.PKR;

        const goldPKR =
            goldPerTolaUSD * usdRate;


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


    // ==========================
    // US INTEREST RATE
    // ==========================
    try {

        const response = await fetch(
            "https://api.stlouisfed.org/fred/series/observations?series_id=FEDFUNDS&file_type=json&api_key=abcdefghijklmnopqrstuvwxyz123456"
        );

        const data = await response.json();

        if (
            data &&
            data.observations &&
            data.observations.length > 0
        ) {

            const observations = data.observations;

            const latest =
                observations[observations.length - 1];

            document.getElementById("fed-rate").textContent =
                latest.value + "%";

            document.getElementById("fed-update").textContent =
                "Federal Funds Rate";

        } else {

            throw new Error("No Fed data");
        }

    } catch (error) {

        console.error("Fed rate error:", error);

        document.getElementById("fed-rate").textContent =
            "Unavailable";

        document.getElementById("fed-update").textContent =
            "Federal Funds Rate";
    }
}


// Load rates when page opens
loadRates();
