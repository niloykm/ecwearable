import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class CloudinaryService {
  optimizeUrl(url: string, transformations: string = 'f_auto,q_auto') {
    if (!url) return '';
    if (url.includes('res.cloudinary.com')) {
      const parts = url.split('/upload/');
      return `${parts[0]}/upload/${transformations}/${parts[1]}`;
    }
    return url;
  }

  generateSignature(paramsToSign: Record<string, string | number | boolean>) {
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

    if (!apiKey || !apiSecret) {
      throw new InternalServerErrorException(
        'Cloudinary credentials are not configured on this server',
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const signedParams: Record<string, string> = { timestamp: String(timestamp) };

    for (const [key, value] of Object.entries(paramsToSign || {})) {
      if (value !== undefined && value !== null && key !== 'file' && key !== 'api_key') {
        signedParams[key] = String(value);
      }
    }

    const toSign = Object.keys(signedParams)
      .sort()
      .map((key) => `${key}=${signedParams[key]}`)
      .join('&');

    const signature = crypto
      .createHash('sha1')
      .update(`${toSign}${apiSecret}`)
      .digest('hex');

    return {
      timestamp,
      signature,
      apiKey,
    };
  }
}
