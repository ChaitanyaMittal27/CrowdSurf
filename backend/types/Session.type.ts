export interface Session {
  id: string;
  userID: string;
  secretHash: Uint8Array<ArrayBuffer>;
  createdAt: Date;
}

export interface SessionWithToken extends Session {
  token: string;
}
