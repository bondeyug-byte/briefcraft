import 'dotenv/config';
import { createApp } from './app.js';

const app = createApp();

if (!process.env.VERCEL) {
  const PORT = Number(process.env.PORT || 5200);
  app.listen(PORT, () => {
    console.log(`BriefCraft server running at http://localhost:${PORT}`);
  });
}

export default app;
