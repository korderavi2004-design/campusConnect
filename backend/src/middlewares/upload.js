import { UPLOAD_CONFIG } from '../constants/index.js';
import { AppError } from '../utils/AppError.js';

/**
 * Supports either multipart/form-data (via Node 24 Web Request.formData())
 * or JSON { fileName, mimeType, contentBase64, kind, govIdNumber }.
 */
export async function parseUploadPayload(req) {
  const contentType = String(req.headers['content-type'] || '');

  if (contentType.includes('multipart/form-data')) {
    const chunks = [];
    let total = 0;
    const hardCap = UPLOAD_CONFIG.MAX_BYTES + 256 * 1024;

    for await (const chunk of req) {
      total += chunk.length;
      if (total > hardCap) {
        throw AppError.unprocessable('Uploaded file exceeds the 5 MB size limit.');
      }
      chunks.push(chunk);
    }
    const rawBody = Buffer.concat(chunks);
    const webReq = new Request('http://localhost/upload', {
      method: 'POST',
      headers: { 'content-type': contentType },
      body: rawBody,
    });
    const formData = await webReq.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string') {
      throw AppError.badRequest('Missing file field in multipart upload');
    }
    const arrayBuffer = await file.arrayBuffer();
    return {
      originalName: file.name,
      mimeType: file.type,
      buffer: Buffer.from(arrayBuffer),
      kind: String(formData.get('kind') || 'admission_proof'),
      govIdNumber: formData.get('govIdNumber') ? String(formData.get('govIdNumber')) : null,
    };
  }

  // JSON upload fallback (already parsed by express.json)
  const body = req.body || {};
  if (!body.fileName || !body.contentBase64) {
    throw AppError.badRequest('Provide multipart file or JSON { fileName, contentBase64 }');
  }
  const cleanB64 = String(body.contentBase64).replace(/^data:[^;]+;base64,/, '');
  const buffer = Buffer.from(cleanB64, 'base64');
  return {
    originalName: String(body.fileName),
    mimeType: body.mimeType ? String(body.mimeType) : '',
    buffer,
    kind: String(body.kind || 'admission_proof'),
    govIdNumber: body.govIdNumber ? String(body.govIdNumber) : null,
  };
}
