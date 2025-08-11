export type ProjectRow = {
  id: number;
  domain: string;
  userName: string;
  userEmail: string;
  createdAt: string;
  dnsVerified: boolean;
  txtVerified: boolean;
  actions: string[];
};

export const projects: ProjectRow[];

