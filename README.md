# RoadWatch 2.0 — compatible frontend

This is a clean React frontend prototype configured with **Vite 4 + Rollup 3**.
It avoids the Rollup 4 Windows native `.node` package that appeared in the Smart App Control block message.

## Run on Windows

1. Extract this ZIP.
2. Open the extracted `RoadWatch_2.0_Compatible_Frontend` folder in VS Code.
3. Open Terminal → New Terminal. Make sure the terminal is inside this folder.
4. Run these commands one at a time:

```powershell
node -v
npm -v
npm install
npm run dev
```

5. Open the local URL printed by Vite (normally `http://127.0.0.1:5173/`).

## Important notes

- This is a frontend prototype. Report submission, dashboard and admin status updates use temporary browser state.
- Login is a UI demonstration only; it does not authenticate users.
- Real pothole detection requires connecting the image upload to your team's AI model/backend API.
- Real location/map services and persistent report storage also require backend/API integration.
- The dependency versions are pinned to keep this project on Vite 4 / Rollup 3. Do not run `npm update` for this prototype.

## If Smart App Control still blocks something

Do not disable Windows security. Take a screenshot of the exact blocked file and Windows Protection History. Smart App Control can block other downloaded executables too; changing frontend source code cannot override a Windows security policy.
