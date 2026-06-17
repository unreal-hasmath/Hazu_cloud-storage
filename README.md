# HAZU Storage (Client Dashboard)

A secure and scalable cloud storage dashboard built for IT agencies. Allows clients to manage their files with secure authentication and folder-based isolation.

## Features
- **Google Authentication:** Secure login using NextAuth.
- **Multi-tenant Storage:** Files are automatically isolated into folder structures based on user email.
- **Secure File Access:** Pre-signed URLs for safe downloads.
- **Management:** Upload, Delete, Share, and Filter files by category (Images, Videos, PDFs).

## Tech Stack
- **Framework:** Next.js (App Router)
- **Database/Auth:** NextAuth.js
- **Storage:** AWS S3
- **Styling:** Tailwind CSS
- **Utilities:** Lucide React, SweetAlert2

## Setup
1. Clone the repo.
2. Setup `.env` with `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET_NAME`.
3. Run `npm install`.
4. Run `npm run dev`.