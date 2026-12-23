import 'dotenv/config';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT || 5200);
const app = createApp();

app.listen(PORT, () => {
  console.log(`BriefCraft server running at http://localhost:${PORT}`);
});
