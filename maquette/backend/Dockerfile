# syntax=docker/dockerfile:1
#
# 3ESSAS API — FastAPI + SQLAlchemy 2.0 (async) + PostgreSQL
#
# Build context: maquette/backend
#   docker build -t 3essas-backend maquette/backend
#
FROM ghcr.io/astral-sh/uv:python3.12-bookworm-slim

# Keep Python output unbuffered and put the uv-managed venv on PATH so we can
# call `uvicorn` / `python` directly at runtime.
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    PATH="/opt/venv/bin:$PATH"

WORKDIR /app

# 1. Install production dependencies only (cached when pyproject/uv.lock change).
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

# 2. Copy the application code (see .dockerignore for what is excluded).
COPY app ./app
COPY scripts ./scripts

# 3. Run as a non-root user.
RUN useradd --create-home --uid 10001 appuser \
    && chown -R appuser:appuser /app
USER appuser

EXPOSE 8000

# /api/health runs `SELECT 1`, so this is a real liveness+readiness probe.
HEALTHCHECK --interval=10s --timeout=5s --start-period=20s --retries=5 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=3)"

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
