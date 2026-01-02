
export interface LandmarkInfo {
  name: string;
  history: string;
  sources: { uri: string; title: string }[];
  audioBase64?: string;
  mapUrl?: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  data: LandmarkInfo;
  image: string;
}

export enum AppState {
  IDLE = 'IDLE',
  CAPTURING = 'CAPTURING',
  UPLOADING = 'UPLOADING',
  IDENTIFYING = 'IDENTIFYING',
  RESEARCHING = 'RESEARCHING',
  NARRATING = 'NARRATING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
  };
}
