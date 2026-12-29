import { runDailyIndexNow } from '../api/indexnow-diario';

const result = await runDailyIndexNow();
console.log('indexnow', result.status, JSON.stringify(result.body));
if (result.status >= 400) process.exit(1);
