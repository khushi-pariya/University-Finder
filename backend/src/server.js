import fs from 'fs';
import path from 'path';
import url from 'url';
import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '../data/universities.json');
const FALLBACK_JSON = path.resolve(__dirname, '../../world_universities_and_domains.json');
const API_URL = 'http://universities.hipolabs.com/search';
const PORT = process.env.PORT || 5000;
const app = express();

app.use(cors());
app.use(express.json());

let universityData = [];

function ensureDataDir() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function saveData(data) {
  ensureDataDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function loadFromFile() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed to read data file, returning empty list', err.message);
    return [];
  }
}

async function fetchFromApi() {
  const res = await fetch(`${API_URL}?name=`);
  if (!res.ok) {
    throw new Error(`API responded with ${res.status}`);
  }
  return res.json();
}

function readFallbackFile() {
  if (!fs.existsSync(FALLBACK_JSON)) return [];
  const raw = fs.readFileSync(FALLBACK_JSON, 'utf8');
  return JSON.parse(raw);
}

function normalize(items) {
  return items.map((item) => ({
    name: item.name,
    country: item.country,
    state_province: item['state-province'] || item.state_province || null,
    web_pages: item.web_pages || [],
    domains: item.domains || [],
    alpha_two_code: item.alpha_two_code || null
  }));
}

async function ensureSeeded() {
  universityData = loadFromFile();
  if (Array.isArray(universityData) && universityData.length > 0) {
    return;
  }

  console.log('Seeding universities dataset...');
  let data = [];
  try {
    data = await fetchFromApi();
    console.log(`Fetched ${data.length} universities from API`);
  } catch (err) {
    console.warn('API fetch failed, using local fallback file', err.message);
    data = readFallbackFile();
    console.log(`Loaded ${data.length} universities from fallback JSON`);
  }

  if (!Array.isArray(data) || data.length === 0) {
    throw new Error('No data available to seed dataset');
  }

  universityData = normalize(data);
  saveData(universityData);
  console.log('Dataset seeded successfully');
}

await ensureSeeded().catch((err) => {
  console.error('Failed to seed dataset:', err);
  process.exit(1);
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/countries', (_req, res) => {
  const countries = Array.from(new Set(universityData.map((u) => u.country))).filter(Boolean).sort();
  res.json(countries);
});

app.get('/api/provinces', (req, res) => {
  const country = req.query.country;
  if (!country) {
    return res.status(400).json({ error: 'country is required' });
  }
  const provinces = Array.from(
    new Set(
      universityData
        .filter((u) => u.country === country && u.state_province && u.state_province.trim() !== '')
        .map((u) => u.state_province)
    )
  )
    .filter(Boolean)
    .sort();
  res.json(provinces);
});

app.get('/api/universities', (req, res) => {
  const { country, province } = req.query;
  if (!country) {
    return res.status(400).json({ error: 'country is required' });
  }

  const result = universityData
    .filter((u) => u.country === country && (!province || u.state_province === province))
    .sort((a, b) => a.name.localeCompare(b.name));

  res.json(result);
});

const frontendDist = path.resolve(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});

