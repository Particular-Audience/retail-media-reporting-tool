# Retail Media Reporting CLI Tool — Docker Usage

This guide is for users who want to run the Retail Media Reporting CLI Tool using Docker, either by building the image locally or pulling from a container registry.

---

## 1. Environment Variables

You must provide the following environment variables (via `.env` file or directly):

```
CLIENT_ID=your_client_id
CLIENT_SECRET=your_client_secret
PA_RM_END_POINT=https://api.example.com
RETAILER_ID=your_retailer_id
OUTPUT_DIR=output
CONCURRENCY=5
```

- When using `docker-compose`, you can place these in a `.env` file in your project root.
- When running with `docker run`, use `-e` flags or `--env-file`.

---

## 2. Build and Run with Docker Compose

Build and run the tool using the provided `docker-compose.yml`:

```bash
docker-compose build
docker-compose run --rm retail-media-reporting
```

You can override the command and pass CLI flags as needed:

```bash
docker-compose run --rm retail-media-reporting --all-csv --last-month
```

---

## 3. Build and Run with Docker CLI

Build the image:
```bash
docker build -t retail-media-reporting:latest .
```

Run the tool (example for all CSVs for last month):
```bash
docker run --rm \
  -e CLIENT_ID=your_client_id \
  -e CLIENT_SECRET=your_client_secret \
  -e PA_RM_END_POINT=https://api.example.com \
  -e RETAILER_ID=your_retailer_id \
  -e OUTPUT_DIR=output \
  -e CONCURRENCY=5 \
  -v $(pwd)/output:/app/output \
  retail-media-reporting:latest --all-csv --last-month
```

---

## 4. Run from a Published Image (Container Registry)

If this image is published to a registry (e.g., Docker Hub, GitHub Container Registry):

```bash
docker pull <your-registry>/retail-media-reporting:latest

docker run --rm \
  --env-file .env \
  -v $(pwd)/output:/app/output \
  <your-registry>/retail-media-reporting:latest --all-csv --last-month
```

Replace `<your-registry>` with the actual registry path.

---

## 5. Output

- CSV files will be written to the `output/` directory (mounted as a volume).
- Filenames include the date range, e.g., `campaign-metrics_2025-05-01_to_2025-05-31.csv`.

---

## 6. Customizing the Command

You can pass any CLI flags supported by the tool (see main README for all options):

```bash
docker run --rm ... retail-media-reporting:latest --export-campaign-metrics-csv --fromDate 2025-05-01 --toDate 2025-05-31
```

---

## 7. Troubleshooting

- Ensure your environment variables are set correctly.
- Check the logs for any API or authentication errors.
- Make sure the `output/` directory is writable and mounted as a volume if you want to access the files on your host.

---

## 8. Updating the Image

If a new version is published, pull the latest image:
```bash
docker pull <your-registry>/retail-media-reporting:latest
```

---

## License
MIT 