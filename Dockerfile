# -------------------------
# nodejs Dev stage
# docker build --target node-dev으로 선택.
# -------------------------
FROM node:24-alpine AS node-dev
# Create app directory 
RUN mkdir -p /app /app/http /app/console
# Set working directory
WORKDIR /app
# Copy application files
COPY . .
# Install dependencies
RUN npm install
# Set environment variables for development
ENV NODE_ENV=development
# Expose port
EXPOSE 8000 9229
# Start command
CMD ["npm", "run", "dev"]

# ---------------------------
# nodejs Production stage
# docker build --target node-production으로 선택.
# ---------------------------
FROM node:24-alpine AS node-production
# Create app directory and user
RUN addgroup -S appuser && adduser -S -G appuser appuser
# Create necessary directories and set permissions
RUN mkdir -p /app /app/http /app/console /app/src \
    && chown -R appuser:appuser /app /app/http /app/console /app/src
# Set working directory
WORKDIR /app
# package file복사
COPY --chown=appuser:appuser package*.json ./
# dependencies 설치
RUN npm ci
# Copy application files
COPY --chown=appuser:appuser . .
# Install all dependencies (including dev) so build tools like the Nest CLI are available
# NOTE: don't set NODE_ENV=production until after build, otherwise npm may omit devDeps
RUN npm ci
# Build the application using local binary (if available)
RUN if [ -x ./node_modules/.bin/nest ]; then ./node_modules/.bin/nest build; else npx nest build; fi
# Remove devDependencies to keep the final image small
RUN npm prune --production || true
# Ensure files are owned by appuser before switching
RUN chown -R appuser:appuser /app
# Switch to non-root user for running the app
USER appuser
# Set environment variables for production
ENV NODE_ENV=production
# Health check
HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
    CMD python -c "import requests; requests.get('http://localhost:8000/', timeout=10)" || exit 1
# Expose port
EXPOSE 8000
# Start production command
CMD ["npm", "run", "start:prod"]

# -------------------------
# Python Production stage
# docker build --target python-production으로 선택.
# -------------------------
FROM ghcr.io/astral-sh/uv:python3.13-bookworm AS python-production

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/app/.venv/bin:$PATH" \
    FLASK_APP=flask_chat_app.py \
    FLASK_ENV=production \
    UV_PROJECT_ENVIRONMENT="/app/.venv"

# Install runtime dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 ffmpeg \
    && rm -rf /var/lib/apt/lists/*
# Add uv to PATH
ENV PATH="/root/.cargo/bin:/app/.venv/bin:$PATH"
# Create app directory and user
RUN groupadd -r appuser && useradd -r -g appuser -m appuser
# Create necessary directories and set permissions
RUN mkdir -p /app /app/flask_session /home/appuser/.cache/uv && \
    chown -R appuser:appuser /app /home/appuser
# Set working directory
WORKDIR /app
# Copy application files
COPY --chown=appuser:appuser . .
# Switch to non-root user
USER appuser
# Create virtual environment with uv and install dependencies
RUN uv venv .venv && \
    uv sync --frozen --no-dev
# Health check
HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
    CMD python -c "import requests; requests.get('http://localhost:8000/health', timeout=10)" || exit 1

# Expose port
EXPOSE 8000

# Start command - use python with FLASK_ENV=production for gunicorn
CMD ["python", "flask_chat_app.py"]
