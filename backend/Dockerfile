FROM python:3.12.9-slim-bookworm
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PORT=8100
WORKDIR /app
COPY requirements-lock.txt ./
RUN pip install --no-cache-dir -r requirements-lock.txt
COPY app ./app
COPY migrations ./migrations
COPY ia ./ia
COPY alembic.ini ./
RUN useradd --create-home eleva
USER eleva
EXPOSE 8100
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8100} --workers 1 --no-access-log"]
