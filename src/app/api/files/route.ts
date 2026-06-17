import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export async function GET() {
  try {
    // 1. Session check
    const session = await getServerSession();
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Fetch files from user-specific folder
    const command = new ListObjectsV2Command({
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Prefix: session.user.email + "/", 
    });

    const response = await s3Client.send(command);
    
    // 3. Format files safely with check for empty bucket
    const files = response.Contents 
      ? response.Contents.map((item) => ({
          name: item.Key,
          size: item.Size,
          url: `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${item.Key}`,
        })) 
      : [];

    return NextResponse.json(files);
  } catch (error) {
    console.error("Fetch error:", error);
    return NextResponse.json({ error: "Files fetch panna mudiyala" }, { status: 500 });
  }
}