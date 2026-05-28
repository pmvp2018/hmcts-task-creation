const { createApp } = require('./app');

const app = createApp();
const port = Number.parseInt(process.env.PORT || '3001', 10);

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Task API running on http://localhost:${port}`);
});
