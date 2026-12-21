# swile-transactions-exporter

## Overview
This script is designed to extract your Swile transactions directly in your browser, with no data sent to external servers. It works by intercepting network requests to Swile’s internal APIs, capturing transactions as they are loaded, and then exporting them as a CSV file (and optionally a raw JSON file).

## Instructions
1. Open the Swile web app in your browser (e.g., [https://team.swile.co](https://team.swile.co)).
2. Log in to your account.
3. Open the browser's developer console (press `F12` or right-click and select "Inspect").
4. Copy the provided script in the console
5. Reload the page
6. Type the command swileScroll()
7. Wait until the program is displaying: "✅ Terminé : xx transactions. Tape swileExport()"
8. Type the command swileExport() to download the resulted file

## Disclaimer

This script was created by me with the help of Claude. I will improve it as much as possible but at the moment it's a V0
