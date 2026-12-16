# California Wildfire Explorer — Application Design

## Project Purpose

This application builds on my final project exploring California wildfires from 2000 to 2024. The goal is to help users understand how the frequency and recorded acreage of large wildfires have changed over time.

## Interaction Design

Users can interact with the application through three main controls:

- Start year dropdown
- End year dropdown
- Minimum fire size slider

When a user changes a filter, the application updates the total number of fire records, total recorded acreage, annual acreage chart, and wildfire table. A reset button returns the application to its original settings.

## Application State

The application stores wildfire records in JavaScript. The selected years and minimum acreage determine which records are displayed. Changing these values triggers an update to the visualizations and summary statistics.

## Client-Side Architecture

The application runs directly in the user's browser using HTML, CSS, and JavaScript. It retrieves historical wildfire data from an ArcGIS REST API.

This approach allows the application to be hosted through GitHub Pages without requiring a separate application server. However, an internet connection is required to retrieve the external data and visualization library.

## Dependencies

- Observable Plot 0.6.17: Creates the interactive data visualization.
- esm.sh: Provides the Observable Plot JavaScript module.
- ArcGIS REST API: Provides historical wildfire records.
- pytest: Runs automated tests.
- pytest-playwright: Tests the application in a browser.

Observable Plot is pinned to version 0.6.17. The Python testing dependencies are currently unpinned in requirements.txt.

## Data and Accuracy

The application focuses on recorded California wildfires of at least 5,000 acres between 2000 and 2024.

An independent Python query was used to verify the results for 2000. Both the application and Python query returned eight fire records totaling 183,771.19 acres.

The dataset may contain incomplete records or overlapping fire perimeters. Therefore, recorded acreage should not be interpreted as an exact measurement of unique land burned.

## Accessibility and Usability

The application includes labeled controls, keyboard navigation, readable text, responsive styling, and status messages. It also provides feedback when data cannot be loaded or when filters return no results.

## Testing

Eight automated browser tests check:

- Chart rendering
- Year filtering
- Acreage filtering
- Reset functionality
- Empty results
- Mobile screen compatibility
- Keyboard controls
- Failed data loading

All eight tests passed locally. One nonfatal pytest deprecation warning was reported.

## Deployment

The application is designed for deployment through GitHub Pages. GitHub Actions provides automated testing and website publishing.
## Software and Data Licensing

I selected the MIT License for my application code because
it allows others to reuse, modify, and distribute the software.

The CAL FIRE historical fire perimeter dataset is publicly
available under a Creative Commons Attribution license.
The application credits CAL FIRE as the original data source.

The application filters and summarizes the original records.
It retrieves data directly from the public ArcGIS API rather
than hosting a separate copy of the dataset.

The MIT License applies to my application code, not the
original wildfire dataset.

Data licensing and metadata:
https://data.ca.gov/@cal-fire/california-fire-perimeters-all

https://filelib.wildlife.ca.gov/public/BDB/GIS/BIOS/metadata/DS0396.html
