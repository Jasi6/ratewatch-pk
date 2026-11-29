// ==========================================
// RateWatch PK
// Live Gold, USD/PKR and US Interest Rate
// ==========================================

async function loadRates() {

    // --------------------------------------
    // USD → PKR
    // --------------------------------------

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


    // --------------------------------------
    // GOLD
    // --------------------------------------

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


        // Get current USD/PKR
        const usdResponse = await fetch(
            "https://api.frankfurter.app/latest?from=USD&to=PKR"
        );

        const usdData = await usdResponse.json();

        const usdPKR = usdData.rates.PKR;


        const goldPKR =
            goldPerTolaUSD * usdPKR;


        document.getElementById("gold-rate").textContent =
            "Rs. " + Math.round(goldPKR).toLocaleString();

    } catch (error) {

        console.error("Gold error:", error);

        document.getElementById("gold-rate").textContent =
            "Unavailable";
    }


    // --------------------------------------
    // US FEDERAL FUNDS RATE
    // --------------------------------------

    try {

        /*
         The Federal Reserve H.15 data is publicly
         available as XML.

         We use a public proxy to read the XML
         because browsers/GitHub Pages cannot
         directly access the Federal Reserve XML
         because of browser CORS restrictions.
        */

        const fedURL =
            "https://api.allorigins.win/raw?url=" +
            encodeURIComponent(
                "https://www.federalreserve.gov/datadownload/Output.aspx?rel=H15&filetype=xml&series=H15/RIFSPFF_N.D"
            );


        const fedResponse = await fetch(fedURL);

        const fedXML = await fedResponse.text();


        // Find the most recent value
        const values = [
            ...fedXML.matchAll(
                /OBS_VALUE[^>]*>(.*?)<\/OBS_VALUE>/g
            )
        ];


        if (values.length > 0) {

            const latestRate =
                values[values.length - 1][1];

            document.getElementById("fed-rate").textContent =
                latestRate + "%";

            document.getElementById("fed-update").textContent =
                "Federal Funds Effective Rate";

        } else {

            throw new Error("Fed rate not found");

        }

    } catch (error) {

        console.error("Fed rate error:", error);

        document.getElementById("fed-rate").textContent =
            "Unavailable";

        document.getElementById("fed-update").textContent =
            "Unable to load Fed rate";
    }

}


// --------------------------------------
// LOAD DATA
// --------------------------------------

loadRates();


// --------------------------------------
// REFRESH EVERY 10 MINUTES
// --------------------------------------

setInterval(loadRates, 10 * 60 * 1000);
