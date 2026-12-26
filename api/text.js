const fs = require('fs');
const path = require('path');

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  const folder = String((req.query && req.query.folder) || '');
  if (folder !== '1' && folder !== '2') {
    return res.status(400).json({ error: 'Invalid folder' });
  }

  const dirPath = path.join(process.cwd(), folder);
  try {
    if (!fs.existsSync(dirPath)) {
      return res.status(404).json({ error: 'Folder not found' });
    }

    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    const txtFiles = entries
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.') && /\.txt$/i.test(entry.name))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, 'ru'));

    if (txtFiles.length === 0) {
      return res.status(404).json({ error: 'No .txt file found' });
    }

    const fileName = txtFiles[0];
    const filePath = path.join(dirPath, fileName);
    const raw = fs.readFileSync(filePath, 'utf8');
    const text = raw.replace(/^\uFEFF/, '');

    return res.status(200).json({ fileName, text });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
