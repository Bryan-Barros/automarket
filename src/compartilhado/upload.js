const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const multer = require('multer');
const { MAX_FOTOS } = require('./config');

const pastaUploads = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(pastaUploads, { recursive: true });

const TIPOS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const upload = multer({
  storage: multer.diskStorage({
    destination: pastaUploads,
    filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${TIPOS[file.mimetype]}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: MAX_FOTOS },
  fileFilter: (req, file, cb) => {
    if (TIPOS[file.mimetype]) return cb(null, true);
    cb(new Error('Envie apenas imagens JPG, PNG ou WEBP.'));
  },
});

function receberFotos(req, res, next) {
  upload.array('fotos', MAX_FOTOS)(req, res, (erro) => {
    if (!erro) return next();
    req.erroUpload = erro.code === 'LIMIT_FILE_SIZE'
      ? 'Cada foto pode ter no máximo 5 MB.'
      : erro.code === 'LIMIT_FILE_COUNT'
        ? `Envie no máximo ${MAX_FOTOS} fotos.`
        : erro.message;
    req.files = [];
    next();
  });
}

function apagarArquivos(arquivos = []) {
  for (const nome of arquivos) {
    const caminho = path.join(pastaUploads, path.basename(nome));
    fs.rm(caminho, { force: true }, () => {});
  }
}

module.exports = { receberFotos, apagarArquivos, pastaUploads };
