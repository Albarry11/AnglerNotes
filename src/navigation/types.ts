// Navigation type definitions for React Navigation
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Main: undefined;
  AddNote: {capturedImage?: string; stepCount?: number} | undefined;
  EditNote: {id: number; capturedImage?: string; stepCount?: number};
  ViewNote: {id: number};
  Settings: undefined;
  SelectLocation: {latitude?: number | string; longitude?: number | string};
  KesanPesan: undefined;
  AlbarryProfile: undefined;
  Camera: {sourcePage: string; id?: number};
};

export type TabParamList = {
  Home: undefined;
  CurrencyExchange: undefined;
  Chatbot: undefined;
  MiniGame: undefined;
  Profile: undefined;
};
