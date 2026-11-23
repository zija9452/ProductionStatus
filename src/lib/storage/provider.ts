/**
 * Where a file lives. Cloud now = Cloudinary; later "r2". "share" = office folder \\srv-1\F\JNS Portal.
 * "dev-local" = development store in .data/uploads when no cloud keys are set.
 */
export type ProviderName = "cloudinary" | "r2" | "share" | "dev-local" | "replaced";

/** What a file is for; decides its provider(s) in routing.ts. */
export type FileScope =
  | "customer-file"   // customer uploads: designs, category files, replies
  | "mockup-image"    // Mockup Designer revisions (customer must see them)
  | "print-file"      // Filing Designer print files / zips
  | "shortfall-fix"   // fixed files for a shortfall
  | "settings";       // admin files (size charts)

export type UploadTarget = {
  provider: Exclude<ProviderName, "share" | "replaced">;
  /** The browser POSTs multipart form data (fields + "file") directly here. */
  url: string;
  fields: Record<string, string>;
  key: string;
  maxBytes: number;
};

/** Server-side cloud storage adapter. Swapping Cloudinary → R2 = one new implementation of this. */
export interface StorageProvider {
  readonly name: Exclude<ProviderName, "share" | "replaced">;
  /** `pending`: a chat attachment not sent yet (owner 2026-11-19); deleted by the sweep unless a message has it. */
  createUpload(key: string, mime: string, maxBytes: number, opts?: { pending?: boolean }): Promise<UploadTarget>;
  getDownloadUrl(key: string, expiresInSeconds: number): Promise<string>;
  delete(key: string): Promise<void>;
  /** Pending uploads (cloud only): list them, delete one, or mark sent ones as kept. */
  pending?: {
    list(): Promise<PendingFile[]>;
    drop(type: PendingFile["type"], publicId: string): Promise<void>;
    keep(type: PendingFile["type"], publicIds: string[]): Promise<void>;
  };
}

export type PendingFile = { type: "image" | "raw"; publicId: string; at: Date };

export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024;
