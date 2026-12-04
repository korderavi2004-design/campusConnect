export function createVerificationRepository(db) {
  return {
    createDocument({
      id,
      userId,
      kind,
      originalName,
      mimeType,
      sizeBytes,
      sizeLabel,
      storageKey,
      sha256Hash,
    }) {
      const now = new Date().toISOString();
      db.prepare(`
        INSERT INTO verification_documents (
          id, user_id, kind, original_name, mime_type, size_bytes, size_label,
          storage_key, sha256_hash, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
      `).run(
        id,
        userId,
        kind,
        originalName,
        mimeType,
        sizeBytes,
        sizeLabel,
        storageKey,
        sha256Hash,
        now
      );
      return this.findDocumentById(id);
    },

    findDocumentById(id) {
      return db.prepare('SELECT * FROM verification_documents WHERE id = ?').get(id) || null;
    },

    updateDocumentStatus(id, status) {
      db.prepare('UPDATE verification_documents SET status = ? WHERE id = ?').run(status, id);
      return this.findDocumentById(id);
    },
  };
}
