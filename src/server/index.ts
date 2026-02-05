import express from 'express';
import cors from 'cors';
import apiLogic from './api/index.js'; // Correctly import the logic file

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Mount the logic router at the root. 
// Since your routes in api/index.ts already start with /api, 
// mounting at '/' prevents URLs like /api/api/verify-document.
app.use('/', apiLogic); 

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

export default app;