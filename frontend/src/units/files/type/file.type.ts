export interface StoredFile {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  uploadedBy: string;
  createdAt: string;
}

export type ProjectFile = Omit<StoredFile, 'uploadedBy' | 'createdAt'>;
