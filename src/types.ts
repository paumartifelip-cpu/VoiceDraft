export type DocumentType = 'quote' | 'proposal' | 'brief' | 'report' | 'work_order';

export interface DocumentItem {
  description: string;
  quantity: number;
  price: number;
  total: number;
}

export interface DocumentData {
  title: string;
  type: DocumentType;
  transcription?: string;
  clientName: string;
  clientCompany?: string;
  clientEmail?: string;
  date: string;
  items: DocumentItem[];
  notes?: string;
  totalAmount: number;
  currency: string;
}

export interface AppState {
  isRecording: boolean;
  isProcessing: boolean;
  transcription: string;
  extractedData: DocumentData | null;
  error: string | null;
}
