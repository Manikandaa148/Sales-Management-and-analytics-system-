# Baking Analytics Dashboard

A premium, interactive dashboard for managing baking data and analyzing performance, built with React, Vite, and Tailwind-inspired CSS.

## Features

- **Interactive Dashboard**: PowerBI-style analytics with KPI cards, charts, and slicers.
- **Data Management (CRUD)**: Easily add, edit, and delete baking records.
- **Dynamic Schema**: Add new columns (e.g., 'Customer Name', 'Special Requests') on the fly.
- **Premium UI**: Glassmorphism design with smooth animations and transitions.
- **Local Persistence**: Data is saved automatically to your browser's Local Storage.

## How to Run

1.  Open a terminal in this folder.
2.  Install dependencies (if not done):
    ```bash
    npm install
    ```
3.  Start the application:
    ```bash
    npm run dev
    ```
4.  Open the link shown (usually `http://localhost:5173`) in your browser.

## Customization

- **Styles**: Edit `src/index.css` to change colors or glass effects.
- **Components**: 
    - `src/App.jsx`: Contains the main logic, Dashboard, and DataEntry components.

## Data

The app starts with sample data. Any changes you make are saved to your browser. To reset, clear your browser's Local Storage for the site.
