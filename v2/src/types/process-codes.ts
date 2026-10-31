export type CodeRule = {
  message: string;
  accept: (line: string) => string | null;
  acceptStored?: (line: string) => string | null;
  store?: (code: string, createdAt: Date) => string;
};

export type CodePreview = {
  before: string;
  after: string;
};
