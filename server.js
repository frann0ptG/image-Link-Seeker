const express = require('express'), multer = require('multer'), xlsx = require('xlsx'), fs = require('fs'), path = require('path'), axios = require('axios'), cheerio = require('cheerio');
const app = express(), upload = multer({ dest: 'uploads/' }), PORT = 3000;

if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');
app.use(express.static('public'), express.json());

let job = { processing: false, current: 0, total: 0, lastItem: '', ready: false };

async function getImg(n) {
  try {
    const clean = n.split('|')[0].replace(/,/g, '').trim();
    const url = 'https://www.bing.com/images/search?q=' + encodeURIComponent(clean + " товар фото");
    const res = await axios.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 5000 });
    const $ = cheerio.load(res.data);
    const m = $('a.iusc').first().attr('m');
    return m ? JSON.parse(m).murl : 'Не найдено';
  } catch (e) { return 'Не найдено'; }
}

app.post('/api/upload', upload.single('file'), async (req, res) => {
  res.json({ message: "OK" });
  job = { processing: true, current: 0, total: 0, lastItem: 'Запуск', ready: false };
  const wb = xlsx.readFile(req.file.path);
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const data = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: "" });
  
  const rows = data.filter((r, i) => i > 0 && r[0] && String(r[0]).includes('|'));
  job.total = rows.length;

  for (let i = 1; i < data.length; i++) {
    if (!data[i][0] || String(data[i][0]).startsWith('NAME|')) continue;
    const raw = String(data[i][0]);
    const name = raw.split('|')[0].trim();
    job.current++; job.lastItem = name;

    const link = await getImg(raw);
    data[i][11] = link; // Запись в колонку L
    data[i][12] = (link !== 'Не найдено') ? 'Ок' : 'Проверить';

    console.log("[" + job.current + "/" + job.total + "] " + name);

    if (job.current % 10 === 0 || i === data.length - 1) {
      const nWb = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(nWb, xlsx.utils.aoa_to_sheet(data), "Result");
      xlsx.writeFile(nWb, path.join(__dirname, 'output.xlsx'));
    }
    await new Promise(r => setTimeout(r, 2200));
  }
  job.processing = false; job.ready = true;
  if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
});

app.get('/api/status', (req, res) => res.json(job));
app.get('/api/download', (req, res) => res.download(path.join(__dirname, 'output.xlsx')));
app.listen(PORT, () => console.log('🚀 Работает на http://localhost:3000'));
