import express from 'express';
import getDeveloperMetrics from './metricEngine.js';
import cors from 'cors';

const app = express();
const PORT = 3001;

app.use(express.json());
app.use(cors());

app.get('/api/metrics/:devId', (req, res) => {
  const { devId } = req.params;
  const { month } = req.query; 

  const report = getDeveloperMetrics(devId, month);

  if (report.error) {
    return res.status(404).json(report);
  }

  res.json(report);
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
