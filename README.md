# CloudSnap

CloudSnap is a photo library with a browser interface called Folio. Upload a photo with a caption, search captions, sort by date, and open a photo for a larger view.

Express serves the interface and API from one process. ImageKit stores the files, and MongoDB stores each image URL, caption, and creation date.

## Run locally

You'll need Node.js 22 or newer, a running MongoDB instance or Atlas cluster, and an ImageKit account.

1. Run `npm ci` in the project directory.
2. Copy `.env.example` to `.env`. In PowerShell, run `Copy-Item .env.example .env` on a fresh clone.
3. Fill in the values below. Keep your private key and database credentials in the local `.env` file.
4. Run `npm start` and open [localhost:3000](http://localhost:3000).

| Variable | Value |
| --- | --- |
| `MONGO_URI` | Use the supplied local URI or enter your MongoDB connection string. |
| `IMAGEKIT_PUBLIC_KEY` | Public key from ImageKit |
| `IMAGEKIT_PRIVATE_KEY` | Private server key from ImageKit |
| `IMAGEKIT_URL_ENDPOINT` | URL endpoint from ImageKit |

Select **New post**, choose an image, and enter a caption. After saving, refresh the page and search for a word in the caption to check that the post persisted.

## Development

- `npm run dev` restarts the server when source files change.
- `npm test` runs the HTTP tests with local substitutes for MongoDB and ImageKit. No credentials are needed.

## API

| Method and path | Request | Success |
| --- | --- | --- |
| `GET /posts` | No body | `200` with a JSON object containing a `posts` array |
| `POST /posts` | Multipart form with an `image` file and a nonblank `caption` | `201` with a confirmation message |

The app currently allows anyone who can reach it to read and create posts. Add access controls and upload limits before exposing the server publicly.
