#!/bin/sh
set -e

echo "Waiting for PostgreSQL..."
until node -e "
const net = require('net');
const client = net.createConnection({ host: process.env.DB_HOST || 'postgres', port: Number(process.env.DB_PORT || 5432) });
client.on('connect', () => { client.end(); process.exit(0); });
client.on('error', () => process.exit(1));
"; do
  sleep 2
done

echo "Running database migrations..."
node src/database/migrate.js

echo "Seeding database..."
node src/database/seed.js

echo "Starting VisionCare Pro backend..."
exec node src/server.js
