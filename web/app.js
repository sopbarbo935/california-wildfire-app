
const SOURCE =
    "https://services2.arcgis.com/Uq9r85Potqm3MfRV/ArcGIS/rest/services/biosds396_fpu/FeatureServer/0/query";

const $ = id => document.getElementById(id);

const startYear = $("start-year");
const endYear = $("end-year");
const minAcres = $("min-acres");
const status = $("status");

let fires = [];
let ready = false;
let Plot;
let missing = 0;

const format = value =>
    value.toLocaleString("en-US", {
        maximumFractionDigits: 2
    });

// Populate the year dropdowns.
for (let year = 2000; year <= 2024; year++) {
    startYear.add(new Option(year, year));
    endYear.add(new Option(year, year));
}

startYear.value = "2000";
endYear.value = "2024";

// Enable or disable controls during loading.
function enableControls(enabled) {
    for (const control of [
        startYear, endYear, minAcres, $("reset")
    ]) {
        control.disabled = !enabled;
    }
}

// Retrieve actual wildfire records.
async function fetchYear(year) {
    const params = new URLSearchParams({
        where: `YEAR_ = ${year} AND GIS_ACRES >= 5000`,
        outFields: "YEAR_,GIS_ACRES,FIRE_NAME",
        returnGeometry: "false",
        f: "json"
    });

    const response = await fetch(
        `${SOURCE}?${params}`,
        { signal: AbortSignal.timeout(60000) }
    );

    if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
    }

    const data = await response.json();

    if (data.error || !Array.isArray(data.features)) {
        throw new Error(`Invalid data for ${year}`);
    }

    if (data.exceededTransferLimit) {
        throw new Error(`Incomplete records for ${year}`);
    }

    return data.features.map(feature => feature.attributes);
}

// Load the original source directly in the browser.
async function loadData() {
    ready = false;
    fires = [];
    missing = 0;

    enableControls(false);
    $("retry").hidden = true;
    $("fire-count").textContent = "—";
    $("total-acres").textContent = "—";
    $("chart").replaceChildren();
    $("fire-table").replaceChildren();

    status.textContent = "Loading wildfire data...";

    try {
        Plot = await import(
            "https://esm.sh/@observablehq/plot@0.6.17?bundle"
        );

        const years = Array.from(
            { length: 25 },
            (_, i) => 2000 + i
        );

        let records = [];

        // Load five years at a time.
        for (let i = 0; i < years.length; i += 5) {
            const batch = years.slice(i, i + 5);

            const results = await Promise.all(
                batch.map(fetchYear)
            );

            records.push(...results.flat());

            status.textContent =
                `Loading data: ${Math.min(i + 5, 25)} of 25 years...`;
        }

        for (const record of records) {
            if (
                !record ||
                record.YEAR_ == null ||
                record.GIS_ACRES == null ||
                record.GIS_ACRES === "" ||
                !Number.isFinite(Number(record.YEAR_)) ||
                !Number.isFinite(Number(record.GIS_ACRES))
            ) {
                missing++;
                continue;
            }

            const year = Number(record.YEAR_);
            const acres = Number(record.GIS_ACRES);

            if (
                !Number.isInteger(year) ||
                year < 2000 ||
                year > 2024 ||
                acres < 5000
            ) {
                missing++;
                continue;
            }

            fires.push({
                year,
                acres,
                name: String(record.FIRE_NAME || "").trim()
                    || "Unknown fire name"
            });
        }

        ready = true;
        enableControls(true);
        update();

    } catch (error) {
        console.error(error);

        ready = false;
        fires = [];
        enableControls(false);

        status.textContent =
            "Unable to load wildfire data. Please try again. " +
            "No substitute data are displayed.";

        $("fire-count").textContent = "—";
        $("total-acres").textContent = "—";
        $("chart").replaceChildren();
        $("fire-table").replaceChildren();
        $("retry").hidden = false;
    }
}

// Update all results when a filter changes.
function update() {
    $("acre-value").textContent =
        format(Number(minAcres.value));

    if (!ready) return;

    const first = Number(startYear.value);
    const last = Number(endYear.value);
    const minimum = Number(minAcres.value);

    const filtered = fires.filter(fire =>
        fire.year >= first &&
        fire.year <= last &&
        fire.acres >= minimum
    );

    const total = filtered.reduce(
        (sum, fire) => sum + fire.acres, 0
    );

    $("fire-count").textContent = format(filtered.length);
    $("total-acres").textContent = format(total);

    const description =
        `${first}–${last}, minimum ${format(minimum)} acres.`;

    status.textContent = filtered.length
        ? `Showing ${format(filtered.length)} fire records: ${description}`
        : `No matching wildfire records: ${description}`;

    if (missing > 0) {
        status.textContent +=
            ` ${missing} invalid or incomplete records excluded.`;
    }

    drawChart(filtered, first, last);
    drawTable(filtered);
}

// Create the annual acreage chart.
function drawChart(filtered, first, last) {
    const container = $("chart");
    container.replaceChildren();

    if (filtered.length === 0) {
        container.textContent =
            "No matching records. Try changing the filters.";
        return;
    }

    const annual = [];

    for (let year = first; year <= last; year++) {
        const records = filtered.filter(f => f.year === year);

        annual.push({
            year: String(year),
            acres: records.reduce(
                (sum, f) => sum + f.acres, 0
            )
        });
    }

    const width = Math.max(
        280, Math.floor(container.clientWidth)
    );

    const chart = Plot.plot({
        width,
        height: 350,
        marginLeft: 85,
        marginBottom: 65,

    x: {
    type: "band",
    label: "Year",
    tickRotate: -60,
            ticks: annual
                .filter((d, i) =>
                    i % (width < 600 ? 5 : 2) === 0
                    || i === annual.length - 1
                )
                .map(d => d.year)
        },

        y: {
            label: "Recorded acreage (acres)",
            grid: true,
            tickFormat: "~s"
        },

        marks: [
            Plot.barY(annual, {
                x: "year",
                y: "acres",
                fill: "#a54a24",
                title: d =>
                    `${d.year}: ${format(d.acres)} acres`
            }),
            Plot.ruleY([0])
        ]
    });

    chart.setAttribute("role", "img");
    chart.setAttribute(
        "aria-label",
        "Bar chart of annual recorded wildfire acreage"
    );

    container.append(chart);

    // Text alternative for the chart.
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = "View annual acreage as text";
    details.append(summary);

    const list = document.createElement("ul");

    for (const row of annual) {
        const item = document.createElement("li");
        item.textContent =
            `${row.year}: ${format(row.acres)} acres`;
        list.append(item);
    }

    details.append(list);
    container.append(details);
}

// Create the wildfire records table.
function drawTable(filtered) {
    const table = $("fire-table");
    table.replaceChildren();

    if (filtered.length === 0) {
        const row = table.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 3;
        cell.textContent = "No matching wildfire records.";
        return;
    }

    const sorted = [...filtered].sort(
        (a, b) => b.year - a.year || b.acres - a.acres
    );

    for (const fire of sorted) {
        const row = table.insertRow();

        row.insertCell().textContent = fire.name;
        row.insertCell().textContent = fire.year;
        row.insertCell().textContent = format(fire.acres);
    }
}

// Respond to changes in the year controls.
startYear.addEventListener("change", () => {
    if (Number(startYear.value) > Number(endYear.value)) {
        endYear.value = startYear.value;
    }

    update();
});

endYear.addEventListener("change", () => {
    if (Number(endYear.value) < Number(startYear.value)) {
        startYear.value = endYear.value;
    }

    update();
});

minAcres.addEventListener("input", update);

// Reset all filters.
$("reset").addEventListener("click", () => {
    startYear.value = "2000";
    endYear.value = "2024";
    minAcres.value = "5000";
    update();
});

$("retry").addEventListener("click", loadData);

// Redraw the chart when the screen size changes.
let resizeTimer;

window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(update, 200);
});

// Start the application.
loadData();
