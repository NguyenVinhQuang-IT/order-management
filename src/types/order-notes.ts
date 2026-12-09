export type OrderNoteHistory = {
  content: string;
  updated_at: string;
};

export type OrderNote = {
  id: string;
  employeeId: string;
  employeeName: string;
  body: string;
  createdAt: string;
};

export type OrderNoteCreateInput = {
  code: string;
  processId: number;
  body: string;
};

export type OrderNoteUpdateInput = OrderNoteCreateInput & {
  id: number;
};

export type OrderNoteDeleteInput = {
  code: string;
  processId: number;
  id: number;
};
