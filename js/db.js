// ═══════════════════════════════════════════════════════════
// DENTALAGE-PT — Database Client Helper (Prisma API Adapter)
// ═══════════════════════════════════════════════════════════

let prisma;

if (typeof window === 'undefined') {
  // Node.js Server Environment
  const { PrismaClient } = require('@prisma/client');
  globalThis.prismaGlobal = globalThis.prismaGlobal || new PrismaClient();
  prisma = globalThis.prismaGlobal;

  module.exports = { prisma };
} else {
  // Browser Client Environment - REST API Adapter for Prisma DB
  window.dbAdapter = {
    async login(email, password) {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      return res.json();
    },

    async signup(full_name, email, mobile, password) {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name, email, mobile, password })
      });
      return res.json();
    },

    async getScans() {
      const res = await fetch('/api/scans');
      return res.json();
    },

    async getPatients() {
      const res = await fetch('/api/patients');
      return res.json();
    },

    async getProfile(email) {
      const res = await fetch(`/api/user/profile?email=${encodeURIComponent(email)}`);
      return res.json();
    },

    async updateProfile(data) {
      const res = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      return res.json();
    },

    async uploadScan(formData) {
      const res = await fetch('/predict', {
        method: 'POST',
        body: formData
      });
      return res.json();
    }
  };
}
