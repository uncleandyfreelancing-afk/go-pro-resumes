import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from 'node:crypto';
import { del, get as getBlob, list, put } from '@vercel/blob';

const RETENTION_MS = 24 * 60 * 60 * 1000;
const PREFIX = 'resumes/';

export class VercelBlobStore {
  constructor() {
    this.token = process.env.BLOB_READ_WRITE_TOKEN;
    if (!this.token) throw new Error('BLOB_READ_WRITE_TOKEN is required for Vercel Blob storage.');
    this.key = Buffer.from(process.env.DATA_ENCRYPTION_KEY || '', 'base64');
    if (this.key.length !== 32) throw new Error('DATA_ENCRYPTION_KEY must decode to exactly 32 bytes.');
  }

  encrypt(value) {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.key, iv);
    const encrypted = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
    return {
      iv: iv.toString('base64'),
      tag: cipher.getAuthTag().toString('base64'),
      data: encrypted.toString('base64'),
    };
  }

  decrypt(payload) {
    const decipher = createDecipheriv('aes-256-gcm', this.key, Buffer.from(payload.iv, 'base64'));
    decipher.setAuthTag(Buffer.from(payload.tag, 'base64'));
    const decrypted = Buffer.concat([decipher.update(Buffer.from(payload.data, 'base64')), decipher.final()]);
    return JSON.parse(decrypted.toString('utf8'));
  }

  pathname(id) {
    return `${PREFIX}${id}.json`;
  }

  async writeRecord(record) {
    await put(this.pathname(record.id), JSON.stringify(record), {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true,
      token: this.token,
    });
  }

  async readRecord(id) {
    const result = await getBlob(this.pathname(id), {
      access: 'private',
      token: this.token,
      useCache: false,
    });
    if (!result || result.statusCode !== 200) return null;
    return new Response(result.stream).json();
  }

  toPublic(record) {
    return {
      id: record.id,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      personal: this.decrypt(record.personal),
      profile: record.profile,
      generationMode: record.generationMode,
      template: record.template,
      usedProfessions: record.usedProfessions,
    };
  }

  async cleanup() {
    const cutoff = Date.now() - RETENTION_MS;
    const [resumes, payments] = await Promise.all([
      list({ prefix: PREFIX, limit: 1000, token: this.token }),
      list({ prefix: 'payments/', limit: 1000, token: this.token }),
    ]);
    const expired = [...resumes.blobs, ...payments.blobs].filter((blob) => Date.parse(blob.uploadedAt) < cutoff).map((blob) => blob.pathname);
    if (expired.length) await del(expired, { token: this.token });
  }

  async create({ personal, profile, generationMode }) {
    await this.cleanup();
    const now = new Date().toISOString();
    const record = {
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
      personal: this.encrypt(personal),
      profile,
      generationMode,
      template: 'modern',
      usedProfessions: [profile.professionId],
    };
    await this.writeRecord(record);
    return this.toPublic(record);
  }

  async get(id) {
    const record = await this.readRecord(id);
    if (!record) return null;
    if (Date.parse(record.updatedAt) < Date.now() - RETENTION_MS) {
      await del(this.pathname(id), { token: this.token });
      return null;
    }
    return this.toPublic(record);
  }

  async replaceProfile(id, profile, generationMode, personal) {
    const record = await this.readRecord(id);
    if (!record) return null;
    if (personal) record.personal = this.encrypt(personal);
    record.profile = profile;
    record.generationMode = generationMode;
    record.updatedAt = new Date().toISOString();
    record.usedProfessions = [...new Set([...record.usedProfessions, profile.professionId])];
    if (record.usedProfessions.length >= 17) record.usedProfessions = [profile.professionId];
    await this.writeRecord(record);
    return this.toPublic(record);
  }

  async setTemplate(id, template) {
    const record = await this.readRecord(id);
    if (!record) return null;
    record.template = template;
    record.updatedAt = new Date().toISOString();
    await this.writeRecord(record);
    return this.toPublic(record);
  }

  async delete(id) {
    const record = await this.readRecord(id);
    if (!record) return false;
    await del(this.pathname(id), { token: this.token });
    return true;
  }

  paymentPath(id) { return `payments/${id}.json`; }

  async createPayment({ id, personal, expectedAmount }) {
    const record = { id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), personal: this.encrypt(personal), expectedAmount, status: 'pending', gatewayReference: null, resumeIds: [] };
    await put(this.paymentPath(id), JSON.stringify(record), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false, token: this.token });
    return { ...record, personal };
  }

  async getPayment(id) {
    const result = await getBlob(this.paymentPath(id), { access: 'private', token: this.token, useCache: false });
    if (!result || result.statusCode !== 200) return null;
    const record = await new Response(result.stream).json();
    return { ...record, personal: this.decrypt(record.personal) };
  }

  async updatePayment(id, patch) {
    const record = await this.getPayment(id);
    if (!record) return null;
    const next = { ...record, ...patch, personal: this.encrypt(record.personal), updatedAt: new Date().toISOString() };
    await put(this.paymentPath(id), JSON.stringify(next), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true, token: this.token });
    return { ...next, personal: record.personal };
  }

  sessionSecret() {
    return this.key;
  }

  userPath(email) {
    return `users/${createHash('sha256').update(email).digest('hex')}.json`;
  }

  async createUser({ name, email, passwordHash }) {
    if (await this.findUserByEmail(email)) {
      const error = new Error('An account with this email already exists.');
      error.code = 'EMAIL_EXISTS';
      throw error;
    }
    const user = { id: randomUUID(), createdAt: new Date().toISOString() };
    await put(this.userPath(email), JSON.stringify({
      ...user,
      credentials: this.encrypt({ name, email, passwordHash }),
    }), {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: false,
      token: this.token,
    });
    return { id: user.id, name, email };
  }

  async findUserByEmail(email) {
    const result = await getBlob(this.userPath(email), { access: 'private', token: this.token, useCache: false });
    if (!result || result.statusCode !== 200) return null;
    const record = await new Response(result.stream).json();
    return { id: record.id, ...this.decrypt(record.credentials) };
  }
}
