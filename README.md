# 🔥 California Wildfire Explorer

[![App check](../../actions/workflows/check.yml/badge.svg)](../../actions/workflows/check.yml)

ESPM 157 | Module 4: Applications

## Team Members

Sophia Barbosa

## Published Application

🌐 App: https://sopbarbo935.github.io/california-wildfire-app/

## Project Overview

This application builds on my final project about California wildfires from 2000 to 2024. I wanted to turn my previous wildfire analysis into an interactive website that allows users to explore the data themselves.

## Research Question

How have the frequency and recorded acreage of large California wildfires changed between 2000 and 2024?

## Application Features

- Select a starting and ending year.
- Adjust the minimum wildfire size.
- View the number of recorded wildfires.
- View total recorded wildfire acreage.
- Explore an interactive annual acreage chart.
- View individual wildfire records.
- Reset filters to their original settings.

## Data Source

The application uses historical California fire perimeter records from CAL FIRE through an ArcGIS REST API.

The analysis includes recorded fires of at least 5,000 acres between 2000 and 2024. Recorded acreage may include overlapping fire perimeters and does not necessarily represent unique land burned.

## Technologies

- HTML
- CSS
- JavaScript
- Observable Plot 0.6.17
- ArcGIS REST API
- GitHub Pages
- GitHub Actions
- Pytest and Playwright

The application runs directly in the user's browser without requiring a separate application server.

## Testing

Eight automated browser tests check chart rendering, year filtering, acreage filtering, reset functionality, empty results, mobile layout, keyboard accessibility, and failed data loading.

All eight tests passed locally.

## Running the Application

To preview the application:

```bash
make serve
```

To install dependencies and run tests:

```bash
pip install -r requirements.txt
python -m playwright install --with-deps --only-shell chromium
make test
```

## AI Disclosure

I used ChatGPT to assist with developing the HTML, CSS, JavaScript, automated tests, debugging, and project documentation. I ran the application, checked the interactive controls, compared results against a Python data query, and ran the automated tests.

## Project Documentation

- [Design document](design.md)
- [Assignment rubric](rubric.md)
- [AI disclosure](DISCLOSURE.md)

## Original Final Project

- Repository: https://github.com/sopbarbo935/espm157-final-project
- Website: https://sopbarbo935.github.io/espm157-final-project/

## Course Website

https://espm-157.carlboettiger.info/
