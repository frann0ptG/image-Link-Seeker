# Product Image Automation Parser

## Overview
This utility is designed to automate routine business processes related to e-commerce and data management. Specifically, it streamlines the population of product catalogs with visual assets. 

If you are migrating a business to a new platform or managing a large inventory, this tool eliminates the manual overhead of searching for image URLs for each individual item.

## Key Features
* **Batch Processing**: Accepts `.xlsx` spreadsheets as input for high-volume data handling.
* **Automated Retrieval**: Programmatically identifies and extracts image URLs based on product identifiers/names.
* **Refined Output**: Generates a new Excel file containing the original data appended with the discovered image links.
* **Error Logging**: Includes a failure-detection mechanism that flags entries where an automated match could not be established for manual auditing.

## Tech Stack
* **Runtime**: Node.js
* **Language**: JavaScript
* **Data Format**: XLSX (Excel)

## How It Works
1.  Upload your source `.xlsx` file containing the list of product names.
2.  Initialize the parser to begin the scraping/search sequence.
3.  Upon completion, download the processed file with all successfully mapped image URLs.