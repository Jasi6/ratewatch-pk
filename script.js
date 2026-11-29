// ==========================================
// RateWatch PK - Live Financial Data
// ==========================================

const USD_PKR_API =
    "https://api.frankfurter.dev/v2/rate/usd/pkr";

const GOLD_API =
    "https://xaus.com/api/v1/spot?currency=USD&unit=oz&compact=1";


// ------------------------------------------
// Find the cards already present in index.html
// ------------------------------------------

const rateElements = document.querySelectorAll(".rate");
const updatedElements = document.querySelectorAll(".updated");

const goldRateElement = rateElements[0];
const usdRateElement = rateElements[1];
const fedRateElement = rateElements[2];

const goldUpdatedElement = updatedElements[0];
const usdUpdatedElement = updatedElements[1];
const fedUpdatedElement = updatedElements[2];


// ------------------------------------------
// USD → PKR
// ------------------------------------------

async function loadUSD() {

    try {

        const response = await fetch(USD_PKR_API);

        if (!response.ok) {
            throw new Error("USD API error");
        }

        const data = await response.json();

        const usdPkr = data.rate;

        usdRateElement.textContent =
            "Rs. " + usdPkr.toFixed(2);

        usdUpdatedElement.textContent =
            "Updated: " + data.date;

        return usdPkr;

    } catch (error) {

        console.error("USD/PKR error:", error);

        usdRateElement.textContent =
            "Unavailable";

        usdUpdatedElement.textContent =
            "Unable to load rate";

        return null;
    }
}


// ------------------------------------------
// GOLD
// ------------------------------------------

async function loadGold(usdPkr) {

    try {

        if (!usdPkr) {
            throw new Error("USD/PKR unavailable");
        }

        const response = await fetch(GOLD_API);

        if (!response.ok) {
            throw new Error("Gold API error");
        }

        const data = await response.json();

        // Gold price in USD per troy ounce
        const goldUsdPerOunce = data.spot_usd_oz;

        // 1 troy ounce = 31.1034768 grams
        const gramsPerOunce = 31.1034768;

        // 1 Pakistani tola = 11.6638125 grams
        const gramsPerTola = 11.6638125;

        // Convert USD/oz → PKR/oz
        const goldPkrPerOunce =
            goldUsdPerOunce * usdPkr;

        // Convert ounce → tola
        const goldPkrPerTola =
            goldPkrPerOunce *
            (gramsPerTola / gramsPerOunce);

        goldRateElement.textContent =
            "Rs. " +
            Math.round(goldPkrPerTola).toLocaleString();

        goldUpdatedElement.textContent =
            "International spot-derived rate";

    } catch (error) {

        console.error("Gold error:", error);

        goldRateElement.textContent =
            "Unavailable";

        goldUpdatedElement.textContent =
            "Unable to load gold price";
    }
}


// ------------------------------------------
// US FEDERAL FUNDS RATE
// ------------------------------------------

async function loadFedRate() {

    try {

        /*
         * FRED's DFF series represents the
         * daily effective federal funds rate.
         */

        const response = await fetch(
            "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DFF"
        );

        if (!response.ok) {
            throw new Error("Fed API error");
        }

        const csv = await response.text();

        const lines = csv.trim().split("\n");

        // Last valid observation
        for (let i = lines.length - 1; i > 0; i--) {

            const parts = lines[i].split(",");

            const date = parts[0];
            const value = parts[1];

            if (value && value !== ".") {

                fedRateElement.textContent =
                    value + "%";

                fedUpdatedElement.textContent =
                    "Effective Federal Funds Rate • " +
                    date;

                return;
            }
        }

        throw new Error("No Fed rate found");

    } catch (error) {

        console.error("Fed rate error:", error);

        fedRateElement.textContent =
            "Unavailable";

        fedUpdatedElement.textContent =
            "Unable to load Fed rate";
    }
}


// ------------------------------------------
// START
// ------------------------------------------

async function updateRates() {

    const usdPkr = await loadUSD();

    await loadGold(usdPkr);

    await loadFedRate();
}


// Initial load
updateRates();


// Refresh every 5 minutes
setInterval(updateRates, 5 * 60 * 1000);
