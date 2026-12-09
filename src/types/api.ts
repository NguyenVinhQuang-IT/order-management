export type ApiStatus = "success" | "error";

export type ApiEnvelope = {
  status: ApiStatus;
  message: string;
};
