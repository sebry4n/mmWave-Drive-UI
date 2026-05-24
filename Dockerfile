# === Stage 1: Build the TypeScript/Vite frontend ===
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
# Vite compiles output into /app/frontend/dist
RUN npm run build 

# === Stage 2: Run the Flask Backend ===
FROM python:3.11-slim
WORKDIR /app/backend
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ ./

# Copy compiled frontend from Stage 1 into Flask's static folder
COPY --from=frontend-builder /app/frontend/dist /app/backend/static

EXPOSE 5000
CMD ["python", "app.py"]