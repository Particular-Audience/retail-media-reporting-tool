# Retail Media Reporting CLI Tool — Docker Guide

Run the CLI in a container when you don't want to install Node.js locally.

## Table of Contents
1. [Environment Variables](#environment-variables)
2. [Build and Run with docker-compose](#build-and-run-with-docker-compose)
3. [Build and Run with Docker CLI](#build-and-run-with-docker-cli)
4. [Run from a Published Image](#run-from-a-published-image)
5. [Output](#output)
6. [Customising the Command](#customising-the-command)
7. [Troubleshooting](#troubleshooting)
8. [Updating the Image](#updating-the-image)
9. [License](#license)

## Environment Variables
Provide the following variables via a `.env` file or directly with `-e` flags:
```env
CLIENT_ID=your_client_id
CLIENT_SECRET=your_client_secret
PA_RM_END_POINT=https://api.example.com
RETAILER_ID=your_retailer_id
OUTPUT_DIR=output
CONCURRENCY=5
```

## Build and Run with docker-compose
```bash
docker-compose build
docker-compose run --rm retail-media-reporting
```
You can override the command and pass CLI flags:
```bash
docker-compose run --rm retail-media-reporting --all-csv --last-month
```

## Build and Run with Docker CLI
Build the image:
```bash
docker build -t retail-media-reporting:latest .
```
Run the tool:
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

## Run from a Published Image
```bash
docker pull <your-registry>/retail-media-reporting:latest

docker run --rm \
  --env-file .env \
  -v $(pwd)/output:/app/output \
  <your-registry>/retail-media-reporting:latest --all-csv --last-month
```
Replace `<your-registry>` with the registry host.

## Output
- CSV files are written to the mounted `output/` directory.
- Filenames include the date range, e.g. `campaign-metrics_2025-05-01_to_2025-05-31.csv`.

## Customising the Command
Pass any CLI flags supported by the tool:
```bash
docker run --rm ... retail-media-reporting:latest --export-campaign-metrics-csv --fromDate 2025-05-01 --toDate 2025-05-31
```

## Troubleshooting
- Verify environment variables are set correctly.
- Check logs for authentication or API errors.
- Ensure the `output/` directory is writable and mounted as a volume.

## Updating the Image
```bash
docker pull <your-registry>/retail-media-reporting:latest
```

## License
MIT
