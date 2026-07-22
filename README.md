# Odometer Reading Service

A small Node.js HTTP service that extracts a vehicle's mileage reading from an odometer image.

The service accepts JPEG and PNG uploads, preprocesses the image with Sharp, and uses Tesseract.js for optical character recognition (OCR). It returns a structured mileage result when a reading can be identified and an error response when the image cannot be processed reliably.

## Technology

- Node.js
- TypeScript with strict mode
- Fastify
- `@fastify/multipart`
- Sharp for image preprocessing
- Tesseract.js for OCR
- Vitest for tests

## Requirements

- Node.js 20 or later
- npm

No external OCR account or API credentials are required. Tesseract.js runs locally.

## Installation

```bash
npm install
```

## Running the service

Start the service in development mode:

```bash
npm run dev
```

The service listens on port `3000` by default:

```text
http://localhost:3000
```

Build and run the compiled application:

```bash
npm run build
npm start
```

## API

### `POST /odometer/reading`

Accepts one JPEG or PNG image using `multipart/form-data`. The file field must be named `image`.

Example request:

```bash
curl -X POST \
  -F "image=@images/example.jpg" \
  http://localhost:3000/odometer/reading
```

Replace `images/example.jpg` with the path to an available image.

### Successful response

```http
HTTP/1.1 200 OK
```

```json
{
  "reading": 48253,
  "unit": "miles",
  "confidence": "high"
}
```

### Error responses

| Status | Error | Meaning |
| ---: | --- | --- |
| `400` | `MISSING_IMAGE` | An image is required |
| `400` | `INVALID_IMAGE` | The uploaded file is not a valid image. |
| `413` | `FILE_TOO_LARGE` | The image must not exceed 5 MB. |
| `415` | `UNSUPPORTED_IMAGE_TYPE` | Only JPEG and PNG images are supported. |
| `422` | `UNREADABLE_IMAGE` | Could not extract a mileage reading from the provided image. |
| `500` | `INTERNAL_SERVER_ERROR` | An unexpected error occurred |

Example unreadable-image response:

```json
{
  "error": "UNREADABLE_IMAGE",
  "message": "Could not extract a mileage reading from the provided image."
}
```

## OCR approach

The processing flow is:

1. Validate the upload and its supported MIME type.
2. Read the uploaded file into a buffer.
3. Use Sharp to correct image orientation and create an OCR-friendly version of the image.
4. Use Tesseract.js to extract text from the processed image.
5. Find a plausible odometer value in the OCR output.
6. Return `UNREADABLE_IMAGE` when the result is missing or too ambiguous.

OCR confidence alone does not prove that a number is the total mileage rather than a clock, temperature, or trip reading. The service therefore treats OCR recognition and selection of the odometer value as separate concerns and avoids returning a value when the evidence is insufficient.

## Design decisions

### Multipart uploads

The exercise allows either `multipart/form-data` or a Base64-encoded JSON payload. This implementation uses multipart uploads because they are the conventional format for file uploads and avoid the additional size overhead of Base64 encoding.

### Local OCR

Tesseract.js was chosen because it:

- requires no cloud account or credentials;
- can be evaluated without external service setup;
- keeps images on the machine running the service;
- has no per-request API charge.

The trade-off is that generic OCR can struggle with reflections, unusual camera angles, low contrast, and seven-segment dashboard displays. A production implementation could compare multiple OCR providers or use a vision model, with appropriate privacy, cost, and reliability controls.

### Safe failure

For an insurance use case, returning an incorrect mileage is worse than rejecting an unclear image. Ambiguous or low-quality results therefore produce `UNREADABLE_IMAGE` rather than a guessed reading.

## Tests

Run all tests once:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

The test suite covers:

- successful extraction with OCR mocked;
- multipart requests without an image;
- unsupported file type;
- invalid or corrupted image;
- oversized upload;
- OCR output with no usable mileage;
- unreadable image;
- unexpected OCR failure;

The endpoint tests mock OCR so they remain fast and deterministic. Manual testing can be performed using the supplied files in the `images` directory.

## Known limitations and possible improvements

The service implements the complete upload, preprocessing, OCR, parsing, and error-handling flow. However, the current Tesseract.js implementation did not reliably extract a correct mileage reading from the supplied odometer images. The successful response path is therefore tested with a mocked OCR result, while real images currently return UNREADABLE_IMAGE.

Given the exercise’s 3–4 hour time limit, I chose to return a safe failure rather than an unverified mileage. With more time, I would:
- evaluate alternative OCR or computer vision solutions to improve recognition accuracy for odometer displays;
- experiment with display-region detection, perspective correction, cropping, scaling, and alternative contrast settings;
- compare candidate solutions using a labelled dataset of odometer images;
- add integration tests covering the complete preprocessing, OCR, and parsing flow with real images;
- improve unit detection, as the service currently rejects a reading when OCR identifies the number but not its unit;
- verify file content independently instead of relying primarily on the client-provided MIME type;
- add request timeouts, rate limiting, monitoring, and calibrated confidence thresholds;
- allow uncertain submissions to be retried with another image or routed for manual review.
- extract parts of the application and route logic into smaller functions.

## AI usage

AI assistance was used to discuss OCR trade-offs, Fastify upload handling, Sharp preprocessing, error handling, and test structure. The [AI conversation is available here](https://chatgpt.com/share/6a612092-d140-83eb-a818-7f5f571bc8f7)
