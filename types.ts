export enum AssistantState {
  IDLE = "IDLE",
  CONNECTING = "CONNECTING",
  LISTENING = "LISTENING",
  SPEAKING = "SPEAKING",
  ERROR = "ERROR",
}

export enum Personality {
  NOVA = "Nova",
  HUMOROUS = "HUMOROUS",
}

export interface Source {
  uri: string;
  title: string;
  type: 'web' | 'map';
}

export interface Transcript {
  id: number;
  user: string;
  model: string;
  action?: string;
  sources?: Source[];
}

export interface LightState {
  on: boolean;
  color: string;
  brightness: number;
}

export interface Timer {
  id: number;
  name: string;
  endTime: number;
}
