export type CodeRule = {
  message: string;
  accept: (line: string) => string | null;
};

export type CodePreview = {
  before: string;
  after: string;
};
