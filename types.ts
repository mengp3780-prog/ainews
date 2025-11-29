export interface NewsReport {
  date: string;
  content: string;
  groundingMetadata?: any;
}

export interface LoadingState {
  status: 'idle' | 'generating' | 'complete' | 'error';
  message?: string;
}

export interface GroundingChunk {
  web?: {
    uri?: string;
    title?: string;
  };
}