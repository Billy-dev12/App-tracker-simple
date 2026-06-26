# Gunakan Node.js LTS sebagai base image
FROM node:20-alpine AS builder

# Install build dependencies untuk better-sqlite3 (karena native C++ addon)
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copy package files dan install dependencies
COPY package.json ./
RUN npm install

# Copy kode sumber lainnya
COPY . .

# Tahap runtime (lebih ramping)
FROM node:20-alpine

# Jalankan build dependencies untuk runtime SQLite (jika diperlukan shared library)
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Salin dependencies dan kode dari builder
COPY --from=builder /app /app

EXPOSE 3000

CMD ["npm", "run", "start"]
