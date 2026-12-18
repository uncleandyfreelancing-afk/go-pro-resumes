import { createCipheriv, createDecipheriv, randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync, chmodSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const RETENTION_MS = 24 * 60 * 60 * 1000;

export class ResumeStore {
  constructor(directory = process.env.RESUME_DATA_DIR || (process.env.VERCEL ? path.join(os.tmpdir(), 'go-pro-resumes') : path.resolve('.data'))) {
    this.directory = directory;
    this.file = path.join(directory, 'resumes.json');
    this.usersFile = path.join(directory, 'users.json');
    mkdirSync(directory, { recursive: true, mode: 0o700 });
    this.key = this.loadKey();
    this.records = this.loadRecords(this.file, 'resume');
    this.paymentsFile = path.join(directory, 'payments.json');
    this.payments = this.loadRecords(this.paymentsFile, 'payment');
    this.users = this.loadRecords(this.usersFile, 'user');
    this.cleanup();
  }

  loadKey() {
    if (process.env.DATA_ENCRYPTION_KEY) {
      const key = Buffer.from(process.env.DATA_ENCRYPTION_KEY, 'base64');
      if (key.length !== 32) throw new Error('DATA_ENCRYPTION_KEY must decode to exactly 32 bytes.');
      return key;
    }
    const keyFile = path.join(this.directory, 'encryption.key');
    if (existsSync(keyFile)) return Buffer.from(readFileSync(keyFile, 'utf8').trim(), 'base64');
    const key = randomBytes(32);
    writeFileSync(keyFile, key.toString('base64'), { mode: 0o600 });
    return key;
  }

  loadRecords(file = this.file, label = 'resume') {
    if (!existsSync(file)) return new Map();
    try {
      const saved = JSON.parse(readFileSync(file, 'utf8'));
      return new Map(saved.map((record) => [record.id, record]));
    } catch (error) {
      throw new Error(`Unable to read encrypted ${label} store: ${error.message}`);
    }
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

  persist() {
    const temporary = `${this.file}.${process.pid}.tmp`;
    writeFileSync(temporary, JSON.stringify([...this.records.values()]), { mode: 0o600 });
    renameSync(temporary, this.file);
    chmodSync(this.file, 0o600);
  }

  cleanup() {
    const cutoff = Date.now() - RETENTION_MS;
    let changed = false;
    for (const [id, record] of this.records) {
      if (Date.parse(record.updatedAt) < cutoff) {
        this.records.delete(id);
        changed = true;
      }
    }
    for (const [id, payment] of this.payments) {
      if (Date.parse(payment.updatedAt) < cutoff) { this.payments.delete(id); changed = true; }
    }
    if (changed) { this.persist(); this.persistPayments(); }
  }

  create({ personal, profile, generationMode }) {
    this.cleanup();
    const now = new Date().toISOString();
    const id = randomUUID();
    this.records.set(id, {
      id,
      createdAt: now,
      updatedAt: now,
      personal: this.encrypt(personal),
      profile,
      generationMode,
      template: 'modern',
      usedProfessions: [profile.professionId],
    });
    this.persist();
    return this.get(id);
  }

  get(id) {
    const record = this.records.get(id);
    if (!record) return null;
    if (Date.parse(record.updatedAt) < Date.now() - RETENTION_MS) {
      this.records.delete(id);
      this.persist();
      return null;
    }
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

  replaceProfile(id, profile, generationMode, personal) {
    const record = this.records.get(id);
    if (!record) return null;
    if (personal) record.personal = this.encrypt(personal);
    record.profile = profile;
    record.generationMode = generationMode;
    record.updatedAt = new Date().toISOString();
    record.usedProfessions = [...new Set([...record.usedProfessions, profile.professionId])];
    if (record.usedProfessions.length >= 17) record.usedProfessions = [profile.professionId];
    this.persist();
    return this.get(id);
  }

  setTemplate(id, template) {
    const record = this.records.get(id);
    if (!record) return null;
    record.template = template;
    record.updatedAt = new Date().toISOString();
    this.persist();
    return this.get(id);
  }

  delete(id) {
    const deleted = this.records.delete(id);
    if (deleted) this.persist();
    return deleted;
  }

  sessionSecret() {
    return this.key;
  }

  persistPayments() {
    const temporary = `${this.paymentsFile}.${process.pid}.tmp`;
    writeFileSync(temporary, JSON.stringify([...this.payments.values()]), { mode: 0o600 });
    renameSync(temporary, this.paymentsFile);
    chmodSync(this.paymentsFile, 0o600);
  }

  async createPayment({ id, personal, expectedAmount }) {
    const record = { id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), personal: this.encrypt(personal), expectedAmount, status: 'pending', gatewayReference: null, resumeIds: [] };
    this.payments.set(id, record);
    this.persistPayments();
    return { ...record, personal: this.decrypt(record.personal) };
  }

  async getPayment(id) {
    const record = this.payments.get(id);
    if (!record) return null;
    return { ...record, personal: this.decrypt(record.personal) };
  }

  async updatePayment(id, patch) {
    const record = this.payments.get(id);
    if (!record) return null;
    Object.assign(record, patch, { updatedAt: new Date().toISOString() });
    this.persistPayments();
    return { ...record, personal: this.decrypt(record.personal) };
  }

  persistUsers() {
    const temporary = `${this.usersFile}.${process.pid}.tmp`;
    writeFileSync(temporary, JSON.stringify([...this.users.values()]), { mode: 0o600 });
    renameSync(temporary, this.usersFile);
    chmodSync(this.usersFile, 0o600);
  }

  createUser({ name, email, passwordHash }) {
    if (this.findUserByEmail(email)) {
      const error = new Error('An account with this email already exists.');
      error.code = 'EMAIL_EXISTS';
      throw error;
    }
    const user = { id: randomUUID(), createdAt: new Date().toISOString() };
    this.users.set(user.id, {
      ...user,
      credentials: this.encrypt({ name, email, passwordHash }),
    });
    this.persistUsers();
    return { id: user.id, name, email };
  }

  findUserByEmail(email) {
    for (const record of this.users.values()) {
      const credentials = this.decrypt(record.credentials);
      if (credentials.email === email) return { id: record.id, ...credentials };
    }
    return null;
  }
}
