export interface StoredFile {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  uploadedBy: string;
  branchId?: string | null;
  createdAt: string;
}

export type ProjectFile = Omit<StoredFile, 'uploadedBy' | 'createdAt'>;
