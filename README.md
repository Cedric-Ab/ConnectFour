# Connect Four

## Project documentation

### Team

Cédric Ab

### Links

- [Try the game](https://cedric-ab.github.io/ConnectFour/)
- [Git repository](https://github.com/Cedric-Ab/ConnectFour)

### About the game

A two-player Connect Four game on a 7 × 6 board. Players take turns dropping red and blue pieces into a column. The first player to connect four pieces horizontally, vertically, or diagonally wins; a full board with no winner is a draw.

### Features

- Turn, winner, and draw status are shown as the game progresses.
- Undo and redo support multiple moves; Restart begins a fresh game.
- Save and load a board in browser storage, or use the optional server storage.
- Responsive layout and (mostly) touch-friendly board interaction.

### Implementation

The interface is built with React and the project's SJDON renderer. The `Board` model contains the game rules; a React state hook holds the current board, while the game model coordinates moves, history, and persistence. The UI is split into board, status, and control components.

Local saves use the browser's local storage. Server saves use the Express API; its sample data store is in memory and is cleared when the server restarts, so server storage requires a running API and is not durable across restarts.

### Deployment

GitHub Pages hosts only the frontend, not the Express API. To enable server saves, deploy the API separately (including the `/api/health` endpoint in `server.js`) and set `REACT_APP_API_BASE_URL` to its base URL when building the frontend; the API must allow requests from the frontend origin. The app checks `/api/health` on startup and disables server save/load if the API is unavailable. Local storage works without an API.
