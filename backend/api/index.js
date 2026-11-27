/* ═══════════════════════════════════════════════════
   TEA SPILL ☕ — Backend Upload Server
   Handles file uploads to Google Drive with organized
   folder structure: verification/, media/user_id/, avatars/
   ═══════════════════════════════════════════════════ */

'use strict';

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { google } = require('googleapis');
const stream = require('stream');
require('dotenv').config();

const app = express();
app.use(cors());

// ── Multer (in-memory) ──────────────────────────────
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 } // 25 MB max
});

// ── Google Drive Auth ───────────────────────────────
let _driveInstance = null;

const getDrive = () => {
  if (_driveInstance) return _driveInstance;
  try {
    const creds = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
    const auth = new google.auth.GoogleAuth({
      credentials: creds,
      scopes: ['https://www.googleapis.com/auth/drive.file']
    });
    _driveInstance = google.drive({ version: 'v3', auth });
    return _driveInstance;
  } catch (err) {
    console.error('[Drive] Failed to parse credentials:', err.message);
    return null;
  }
};

// ── Folder Cache ────────────────────────────────────
// Avoids re-creating folders that already exist on Drive.
// key = "parentId/folderName", value = folderId
const folderCache = new Map();

/**
 * Find or create a folder inside a parent folder on Google Drive.
 * Results are cached in-memory for the lifetime of the serverless function.
 */
async function getOrCreateFolder(drive, parentId, folderName) {
  const cacheKey = `${parentId}/${folderName}`;
  if (folderCache.has(cacheKey)) return folderCache.get(cacheKey);

  // Search for existing folder
  const query = `'${parentId}' in parents and name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;
  const list = await drive.files.list({ q: query, fields: 'files(id)', pageSize: 1 });

  if (list.data.files && list.data.files.length > 0) {
    const id = list.data.files[0].id;
    folderCache.set(cacheKey, id);
    return id;
  }

  // Create new folder
  const created = await drive.files.create({
    resource: {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId]
    },
    fields: 'id'
  });

  const id = created.data.id;
  folderCache.set(cacheKey, id);
  return id;
}

/**
 * Upload a file buffer to Google Drive and make it publicly readable.
 * Returns { fileId, url, viewUrl }.
 */
async function uploadFileToDrive(drive, parentFolderId, fileName, mimeType, buffer) {
  const bufferStream = new stream.PassThrough();
  bufferStream.end(buffer);

  const response = await drive.files.create({
    resource: { name: fileName, parents: [parentFolderId] },
    media: { mimeType, body: bufferStream },
    fields: 'id, webViewLink, webContentLink'
  });

  // Make publicly readable
  await drive.permissions.create({
    fileId: response.data.id,
    requestBody: { role: 'reader', type: 'anyone' }
  });

  return {
    fileId: response.data.id,
    url: `https://drive.google.com/uc?id=${response.data.id}&export=download`,
    viewUrl: response.data.webViewLink
  };
}

// ═══════════════════════════════════════════════════
//  ROUTES
// ═══════════════════════════════════════════════════

/**
 * POST /api/upload
 * 
 * Body (multipart/form-data):
 *   - file: The image/video file
 *   - type: "verification" | "media" | "avatar"  (default: "media")
 *   - userId: The user's ID (required for media & avatar)
 *
 * Google Drive Folder Structure:
 *   TeaSpill/
 *   ├── verification/    ← College ID uploads
 *   ├── media/
 *   │   └── user_abc/   ← Each user gets their own folder
 *   │       ├── 2026-09-02_photo_1693612800.jpg
 *   │       └── 2026-09-02_video_1693612800.mp4
 *   └── avatars/         ← Profile pictures
 */
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const drive = getDrive();
    if (!drive) {
      return res.status(500).json({ error: 'Server misconfigured. Missing Google Drive credentials.' });
    }

    const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
    if (!rootFolderId) {
      return res.status(500).json({ error: 'Missing GOOGLE_DRIVE_FOLDER_ID.' });
    }

    const uploadType = (req.body.type || 'media').toLowerCase();
    const userId = req.body.userId || 'anonymous';
    const mimeType = req.file.mimetype || 'application/octet-stream';
    const isVideo = mimeType.startsWith('video/');
    const isImage = mimeType.startsWith('image/');
    const mediaTag = isVideo ? 'video' : isImage ? 'photo' : 'file';

    // Build the date prefix for filenames
    const now = new Date();
    const datePrefix = now.toISOString().slice(0, 10); // "2026-09-02"
    const timestamp = Date.now();
    const ext = (req.file.originalname.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 6);

    let targetFolderId;
    let fileName;

    switch (uploadType) {
      case 'verification': {
        // TeaSpill/verification/
        targetFolderId = await getOrCreateFolder(drive, rootFolderId, 'verification');
        fileName = `${userId}_${timestamp}_id.${ext}`;
        break;
      }

      case 'avatar': {
        // TeaSpill/avatars/
        targetFolderId = await getOrCreateFolder(drive, rootFolderId, 'avatars');
        fileName = `${userId}_avatar.${ext}`;
        break;
      }

      case 'media':
      default: {
        // TeaSpill/media/user_abc/
        const mediaFolder = await getOrCreateFolder(drive, rootFolderId, 'media');
        targetFolderId = await getOrCreateFolder(drive, mediaFolder, userId);
        fileName = `${datePrefix}_${mediaTag}_${timestamp}.${ext}`;
        break;
      }
    }

    const result = await uploadFileToDrive(drive, targetFolderId, fileName, mimeType, req.file.buffer);

    res.status(200).json({
      success: true,
      ...result,
      fileName,
      type: uploadType
    });

  } catch (error) {
    console.error('[Upload Error]', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/health
 */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: '☕ Tea Spill Backend is running!',
    structure: 'verification/ | media/userId/ | avatars/'
  });
});

// ── Local Dev Server ────────────────────────────────
if (process.env.NODE_ENV !== 'production' && require.main === module) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`☕ Tea Spill Backend running on http://localhost:${PORT}`));
}

module.exports = app;
