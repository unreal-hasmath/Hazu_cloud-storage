import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";

// S3 connection setup
const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "File select pannunga!" }, { status: 400 });
    }

    // File-ah raw data (buffer) aah maathurathu
    const buffer = Buffer.from(await file.arrayBuffer());
    
    // File name-la space iruntha underscore aah maathi, unique ID add panrathu
    const fileName = `${Date.now()}-${file.name.replace(/\s/g, '_')}`;

    // S3-ku anuppa vendiya command
    const command = new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: fileName,
      Body: buffer,
      ContentType: file.type,
    });

    await s3Client.send(command);

    // Upload aana file-oda link-ah uruvakurathu
    const fileUrl = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

    return NextResponse.json({ success: true, fileUrl });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload fail aagiduchu!" }, { status: 500 });
  }
}