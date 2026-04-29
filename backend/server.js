import express, { json } from 'express';
import cors from 'cors';
import { get } from 'axios';
import { load } from 'cheerio';


const app = express();
const PORT = 8080;

app.use(cors());
app.use(json());

// Helper to resolve relative URLs
const resolveUrl = (base, relative) => {
  try {
    return new URL(relative, base).href;
  } catch {
    return relative;
  }
};


app.post('/api/images', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'No URL provided' });
  try {
    const { data } = await get(url);
    const $ = load(data);
    const images = [];
    $('img').each((_, el) => {
      let src = $(el).attr('src');
      if (src) {
        src = resolveUrl(url, src);
        images.push(src);
      }
    });
    res.json(images);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch images', details: err.message });
  }
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
