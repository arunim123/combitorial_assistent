# Combinatorial Invention Assistant

This application helps you generate new invention ideas by combining concepts from different lists. It uses Google's Gemini AI to create unique and interesting descriptions for your combined ideas.

The UI is designed to be minimal and calm, allowing you to focus on creativity. It's built with a Node.js/Express backend and a React/Vite frontend, styled with Tailwind CSS.

## 🚀 How to Run on Replit

This project is configured to run out-of-the-box on Replit.

1.  **Fork the Repl:** Click the "Fork" button to create your own copy of this project.

2.  **Add your API Key:**
    *   In the left sidebar, go to **Tools** > **Secrets**.
    *   Click **Add new secret**.
    *   For the **Key**, enter `GEMINI_API_KEY`.
    *   For the **Value**, paste your API key from [Google AI Studio](https://aistudio.google.com/app/apikey).
    *   Click **Add new secret**.

3.  **Run the Project:**
    *   Click the big "Run" button at the top.
    *   Replit will automatically install all dependencies for both the backend and frontend, and then start both servers. The frontend will be available in the webview panel.

## ⚙️ How It Works

*   **Backend (`/backend`):** A Node.js server using Express. It exposes two main endpoints (`/api/generate` and `/api/generate/batch`) that handle the logic of building prompts, calling the Google Generative Language API, and providing a fallback generator if the API is unavailable.
*   **Frontend (`/frontend`):** A React single-page application built with Vite. It communicates with the backend to generate ideas and provides a user-friendly interface for managing lists and viewing results. Tailwind CSS is used for styling.
*   **`.replit` & `run.sh`:** These files configure Replit to install dependencies for both services and run them concurrently with a single command.

## 🧪 Testing the API

Once the server is running, you can test the endpoints directly using `curl`.

**Test Single Generation:**
```bash
curl -X POST http://localhost:4000/api/generate \
-H "Content-Type: application/json" \
-d '{"selectedIdeas":["AI healthcare","AR glasses"],"style":"hybrid"}'
```

**Test Batch Generation (Pairs):**
```bash
curl -X POST http://localhost:4000/api/generate/batch \
-H "Content-Type: application/json" \
-d '{"ideas":["renewable energy","smart grids","blockchain"],"k":2,"style":"software"}'
```

## 🛠️ Developer Notes

### Listing Available Models

You can check which models are available for your API key with the following `curl` command. Replace `YOUR_API_KEY` with your actual key.

```bash
curl "https://generativelanguage.googleapis.com/v1beta/models?key=YOUR_API_KEY"
```

### API Key Security

*   **Never** paste your API key directly into the code. Always use Replit Secrets.
*   Regularly rotate your API keys by deleting old ones and generating new ones in Google AI Studio. This limits the damage if a key is ever exposed.

### Troubleshooting API Errors (403/404)

If you receive `403 Forbidden` or `404 Not Found` errors from the Google API, check the following:

1.  **API Enabled:** Ensure the "Generative Language API" is enabled in your Google Cloud Platform project.
2.  **Billing & Quota:** Verify that your GCP project has billing enabled and that you haven't exceeded your API usage quota.
3.  **Correct Model Name:** Use the `curl` command above to list available models. The default `gemini-flash-lite-latest` may not be available for all keys or regions. You can update the model in `backend/.env.example` and set the `MODEL` secret in Replit if needed.

### Extending with a Database

The current version stores all lists and saved inventions in memory, meaning they will be lost when the server restarts. To add persistence:

1.  **Choose a Database:**
    *   **Replit DB:** A simple key-value store built into Replit. Easy to set up.
    *   **SQLite:** A file-based SQL database. You can use a library like `sqlite3`.
    *   **PostgreSQL/MongoDB:** More powerful databases that you can connect to from Replit.

2.  **Modify the Backend:**
    *   In `backend/server_rest.js`, replace the in-memory objects (`lists`, `savedInventions`) with database calls.
    *   You would add endpoints like `GET /api/lists`, `POST /api/lists`, `GET /api/inventions`, etc., to manage state from the database.
    *   The frontend would then need to be updated to fetch initial state from these new endpoints when the application loads.