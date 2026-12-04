import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { isRequestAdminAuthenticated } from "@/lib/adminAuth";

export const runtime = "nodejs";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const DEFAULT_FOLDER = "ecwearable/products/custom";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

function detectImageMimeFromBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  // AVIF: ....ftyp(avif|avis|mif1)
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis" || brand === "mif1") {
      return "image/avif";
    }
  }

  return null;
}

function sanitizeFolder(rawFolder: FormDataEntryValue | null): string {
  if (typeof rawFolder !== "string") return DEFAULT_FOLDER;
  const trimmed = rawFolder.trim().replace(/^\/+|\/+$/g, "");
  if (
    !trimmed ||
    trimmed.includes("..") ||
    !/^ecwearable\/[a-zA-Z0-9/_-]+$/.test(trimmed)
  ) {
    return DEFAULT_FOLDER;
  }
  return trimmed;
}

function signCloudinaryParams(
  params: Record<string, string>,
  apiSecret: string
): string {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return crypto
    .createHash("sha1")
    .update(`${toSign}${apiSecret}`)
    .digest("hex");
}

function injectAutoTransforms(secureUrl: string): string {
  if (!secureUrl.includes("/image/upload/")) return secureUrl;
  if (secureUrl.includes("/image/upload/f_auto")) return secureUrl;
  return secureUrl.replace("/image/upload/", "/image/upload/f_auto,q_auto/");
}

export async function POST(request: NextRequest) {
  try {
    const authenticated = await isRequestAdminAuthenticated(request);
    if (!authenticated) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin sign-in required." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        {
          success: false,
          error: "A valid image file upload is required.",
        },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { success: false, error: "Uploaded file is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        {
          success: false,
          error: "File exceeds maximum allowed size of 5 MB.",
        },
        { status: 413 }
      );
    }

    const declaredMime = (file.type || "").toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(declaredMime)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Unsupported media type. Only JPEG, PNG, WebP, and AVIF images are allowed.",
        },
        { status: 415 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    if (arrayBuffer.byteLength > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        {
          success: false,
          error: "File exceeds maximum allowed size of 5 MB.",
        },
        { status: 413 }
      );
    }

    const buffer = Buffer.from(arrayBuffer);
    const detectedMime = detectImageMimeFromBytes(buffer);
    if (!detectedMime || !ALLOWED_MIME_TYPES.has(detectedMime)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Unsupported or corrupted image signature. Only valid JPEG, PNG, WebP, and AVIF files are allowed.",
        },
        { status: 415 }
      );
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        {
          success: false,
          error: "Cloudinary upload service is not configured on this server.",
        },
        { status: 500 }
      );
    }

    const folder = sanitizeFolder(formData.get("folder"));
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const publicId = `${folder}/sku-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;

    const signParams: Record<string, string> = {
      invalidate: "true",
      overwrite: "true",
      public_id: publicId,
      timestamp,
    };

    const signature = signCloudinaryParams(signParams, apiSecret);

    const validatedBlob = new Blob([buffer], { type: detectedMime });
    const uploadBody = new FormData();
    uploadBody.append("file", validatedBlob, `upload.${detectedMime.split("/")[1] || "bin"}`);
    uploadBody.append("api_key", apiKey);
    uploadBody.append("timestamp", timestamp);
    uploadBody.append("public_id", publicId);
    uploadBody.append("overwrite", "true");
    uploadBody.append("invalidate", "true");
    uploadBody.append("signature", signature);

    const cloudinaryResp = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: uploadBody,
      }
    );

    const data = (await cloudinaryResp.json()) as {
      secure_url?: string;
      public_id?: string;
      error?: { message?: string };
    };

    if (!cloudinaryResp.ok || !data.secure_url) {
      console.error("[CloudinaryUpload] Upstream upload failed", {
        status: cloudinaryResp.status,
        message: data?.error?.message,
      });
      return NextResponse.json(
        {
          success: false,
          error: "Cloudinary upload failed. Please try again.",
        },
        { status: cloudinaryResp.status >= 400 ? cloudinaryResp.status : 502 }
      );
    }

    const optimizedSecureUrl = injectAutoTransforms(data.secure_url);

    return NextResponse.json({
      success: true,
      url: optimizedSecureUrl,
      secure_url: optimizedSecureUrl,
      public_id: data.public_id,
    });
  } catch (error: unknown) {
    console.error("[CloudinaryUpload] Unexpected error", error);
    return NextResponse.json(
      { success: false, error: "Failed to upload image to Cloudinary." },
      { status: 500 }
    );
  }
}
