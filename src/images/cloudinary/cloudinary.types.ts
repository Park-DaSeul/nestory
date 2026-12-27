// 클라우디너리
export interface UploadSignatureResult {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  allowedFormats: string;
  signature: string;
}

export interface MovedAssetResult {
  publicId: string;
  secureUrl: string;
}
