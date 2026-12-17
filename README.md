# RETRACE AI • DeccanBites

A local hackathon prototype for deciding how many promotional orders a cloud kitchen can accept. The 15 incidents describe a fictional Hyderabad restaurant. They are synthetic and do not establish real savings.

## Windows quick start

Use Python 3.12 or 3.13 and a recent Node 24 installation. Start in the folder containing backend and frontend. Keep your existing credentials in backend/.env. See backend/.env.example for names. Never put provider keys in React or in Git. Use a dedicated hackathon memory bank.

```powershell
Set-Location backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe verify.py
.\venv\Scripts\python.exe verify_integration.py
.\venv\Scripts\python.exe evaluate.py
```

The first two tests use temporary databases. The integration test simulates external providers and deliberately triggers a failed advice request. A warning about ValueError during that check is expected. The evaluation checks primary capacity bottlenecks only. TEST-006 concerns wastage and falls outside the capacity formula.

### Live memory

The following calls use your own provider quota. Confirm that the bank ID points to your intended demo bank. For a new bank only, add --create-bank to the seed command. Omit that flag for an existing bank. The script writes the 15 incidents locally and submits them to Hindsight. It reuses document IDs and skips duplicate SQLite inserts. Repeating the script still sends requests. Allow indexing time before checking recall.

```powershell
.\venv\Scripts\python.exe seed_data.py
.\venv\Scripts\python.exe check_live.py
.\venv\Scripts\python.exe -m uvicorn main:app --reload
```

The smoke test sends one scenario twice, with and without retrieval. Add --all for ten paired scenarios. Match counts are literal reference ID overlap only. Review summaries against evidence. No test prompts are seeded. A failed request or empty retrieval is reported separately. /health checks configuration and SQLite, not cloud connectivity. Check your bank ID, endpoint, key, model and available quota if needed.

For offline exploration set $env:RETRACE_OFFLINE="1" in PowerShell before starting the server. Remove with Remove-Item Env:RETRACE_OFFLINE and restart to reconnect. Offline capacity calculations and storage work without AI. A saved record can be retried from Business Memory.

### Second terminal from the project root

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run build
npm.cmd run lint
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open http://127.0.0.1:5173 and http://127.0.0.1:8000/docs. The backend accepts the local Vite port. The UI defaults to http://127.0.0.1:8000. Change VITE_API_URL only if needed.

## Demo and verification

1. In Decision Pre-Mortem analyze the default example. Demand 1,200, kitchen 800, delivery 700 and ingredients 1,000 imply 500 orders at risk. At Rs 280 per order that is Rs 140,000 of exposure. This is gross order value, not a prediction of loss.
2. Reconsider saved figures and increase delivery to 1,400. Kitchen capacity now limits fulfillment and 400 orders remain at risk. The revision keeps its parent ID. Expand Decision history after refreshing to see saved results.
3. In Outcome & Learning select the revised ID and record a fictional incident. For example, 780 actual, 640 completed and 140 cancelled after rain reduced rider availability. Confirm a lesson to reserve backup riders during heavy rain. Check for Hindsight stored.
4. Wait for indexing. Propose a rainy corporate dinner with expected 600, kitchen 800, delivery 700 and stock 800. Run twice with recall off and on. Calculated capacity risk should stay LOW. Check the retrieved text and whether the advice cites the previous rider problem. A general warning alone does not prove recall.
5. If the lesson is missing, check the bank, verify indexing, then retry. The UI distinguishes empty, disabled and failed recall. The recall switch controls reads. Explicit saves still submit records to the bank.

## How the application works

FastAPI validates requests. Python calculates capacity from the minimum of the three resources over the same time window. A shortfall above 25% of demand is HIGH, a smaller positive shortfall is MEDIUM. These are prototype thresholds. Rescue plans use current capacity, a midpoint or full expansion. The midpoint is a heuristic. No cost or staffing feasibility is guaranteed.

POST /memory and /outcome persist locally and attempt Hindsight retention. POST /memory/{id}/sync retries a record. GET /memory, /decisions and /outcomes restore history. POST /analyze and /reconsider call Hindsight recall when enabled. Groq receives the proposal, calculations, plans and up to five retrieved passages. Displayed evidence comes from retrieval. Model prose can be wrong and needs manager review. The recommendation is stored with the calculation. This is retrieval-based learning without model retraining.

## Scope

The app is single-user, local and unauthenticated. Do not expose it publicly. Only use data you have permission to submit to providers. Do not commit .env, SQLite or node_modules. Team members with separate SQLite files do not share local history. Keep the live demo on one laptop.

Before submission record actual Band Desktop usage, prepare the demo video and live presentation, and check each member's article, post and video against the organizer's content guide.
