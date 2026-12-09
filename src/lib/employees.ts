import { employeeTable } from "@/models/employee";
import { getDb } from "@/lib/db";
import type {
  EmployeeCreateInput,
  EmployeeRecord,
  EmployeeRole,
  EmployeeUpdateInput,
} from "@/types/employee";
import { arrayOverlaps, eq, inArray } from "drizzle-orm";

const employeeColumns = {
  id: employeeTable.id,
  name: employeeTable.name,
  role: employeeTable.role,
  scanCodes: employeeTable.scanCodes,
};

export class EmployeeError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function isEmployeeRole(role: string): role is EmployeeRole {
  return role === "employee" || role === "manager";
}

function toRecord(row: {
  id: number;
  name: string;
  role: string;
  scanCodes: string[] | null;
}): EmployeeRecord {
  if (!isEmployeeRole(row.role)) {
    throw new EmployeeError("Vai trò trong bảng không hợp lệ.", 500);
  }
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    scanCodes: row.scanCodes ?? [],
  };
}

export function readScanCodes(value: unknown): string[] {
  if (!Array.isArray(value)) {
    throw new EmployeeError("Mã quét phải là một mảng.", 400);
  }
  const codes: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") {
      throw new EmployeeError("Mã quét phải là chuỗi.", 400);
    }
    const code = item.trim();
    if (!code || codes.includes(code)) continue;
    codes.push(code);
  }
  return codes;
}

function readId(value: unknown): number {
  const id = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new EmployeeError("Nhập số thẻ.", 400);
  }
  return id;
}

function readName(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new EmployeeError("Nhập tên nhân viên.", 400);
  }
  return value.trim();
}

function readRole(value: unknown): EmployeeRole {
  if (typeof value !== "string" || !isEmployeeRole(value)) {
    throw new EmployeeError("Chọn vai trò.", 400);
  }
  return value;
}

function readPassword(value: unknown, required: boolean): string | undefined {
  if (value == null || value === "") {
    if (required) throw new EmployeeError("Nhập mật khẩu.", 400);
    return undefined;
  }
  if (typeof value !== "string" || !value.trim()) {
    throw new EmployeeError("Nhập mật khẩu.", 400);
  }
  return value;
}

export function parseEmployeeCreate(body: unknown): EmployeeCreateInput {
  if (!body || typeof body !== "object") {
    throw new EmployeeError("Thiếu dữ liệu nhân viên.", 400);
  }
  const record = body as Record<string, unknown>;
  return {
    id: readId(record.id),
    name: readName(record.name),
    role: readRole(record.role),
    scanCodes: readScanCodes(record.scanCodes ?? []),
    password: readPassword(record.password, true) ?? "",
  };
}

export function parseEmployeeUpdate(body: unknown): EmployeeUpdateInput {
  if (!body || typeof body !== "object") {
    throw new EmployeeError("Thiếu dữ liệu nhân viên.", 400);
  }
  const record = body as Record<string, unknown>;
  return {
    name: readName(record.name),
    role: readRole(record.role),
    scanCodes: readScanCodes(record.scanCodes ?? []),
    password: readPassword(record.password, false),
  };
}

export function parseEmployeeIds(value: unknown): number[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new EmployeeError("Chọn nhân viên để xóa.", 400);
  }
  return [...new Set(value.map((item) => readId(item)))];
}

async function assertScanCodesFree(codes: string[], exceptId?: number) {
  if (codes.length === 0) return;
  const db = getDb();
  const rows = await db
    .select({ id: employeeTable.id, scanCodes: employeeTable.scanCodes })
    .from(employeeTable)
    .where(arrayOverlaps(employeeTable.scanCodes, codes));
  const conflict = rows.find((row) => row.id !== exceptId);
  if (!conflict) return;
  const used = (conflict.scanCodes ?? []).find((code) => codes.includes(code)) ?? codes[0];
  throw new EmployeeError(`Mã quét ${used} đã thuộc số thẻ ${conflict.id}.`, 409);
}

function isPostgresCode(error: unknown, code: string): boolean {
  if (!error || typeof error !== "object") return false;
  const current = error as { code?: unknown; errno?: unknown; cause?: unknown };
  if (current.code === code || String(current.errno ?? "") === code) return true;
  return isPostgresCode(current.cause, code);
}

export async function listEmployees(): Promise<EmployeeRecord[]> {
  const rows = await getDb()
    .select(employeeColumns)
    .from(employeeTable)
    .orderBy(employeeTable.id);
  return rows.map(toRecord);
}


export async function authenticateEmployee(
  id: number,
  password: string,
  role: string,
): Promise<EmployeeRecord> {
  const INVALID_LOGIN = "Thông tin đăng nhập không đúng.";

  if (!Number.isInteger(id) || id <= 0 || !password || !isEmployeeRole(role)) {
    throw new EmployeeError(INVALID_LOGIN, 401);
  }
  const rows = await getDb()
    .select({
      ...employeeColumns,
      passwordHash: employeeTable.passwordHash,
    })
    .from(employeeTable)
    .where(eq(employeeTable.id, id))
    .limit(1);
  const row = rows[0];
  if (!row || row.role !== role) throw new EmployeeError(INVALID_LOGIN, 401);
  const matches = await Bun.password.verify(password, row.passwordHash);
  if (!matches) throw new EmployeeError(INVALID_LOGIN, 401);
  return toRecord(row);
}

export async function getEmployee(id: number): Promise<EmployeeRecord | null> {
  const rows = await getDb()
    .select(employeeColumns)
    .from(employeeTable)
    .where(eq(employeeTable.id, id))
    .limit(1);
  const row = rows[0];
  return row ? toRecord(row) : null;
}

export async function createEmployee(input: EmployeeCreateInput): Promise<EmployeeRecord> {
  const existing = await getEmployee(input.id);
  if (existing) throw new EmployeeError("Số thẻ đã tồn tại.", 409);
  await assertScanCodesFree(input.scanCodes);
  const passwordHash = await Bun.password.hash(input.password);
  try {
    const rows = await getDb()
      .insert(employeeTable)
      .values({
        id: input.id,
        name: input.name,
        passwordHash,
        role: input.role,
        scanCodes: input.scanCodes,
      })
      .returning(employeeColumns);
    const row = rows[0];
    if (!row) throw new EmployeeError("Không tạo được nhân viên.", 500);
    return toRecord(row);
  } catch (error) {
    if (error instanceof EmployeeError) throw error;
    if (isPostgresCode(error, "23505")) throw new EmployeeError("Số thẻ đã tồn tại.", 409);
    throw error;
  }
}

export async function updateEmployee(id: number, input: EmployeeUpdateInput): Promise<EmployeeRecord> {
  const existing = await getEmployee(id);
  if (!existing) throw new EmployeeError("Không tìm thấy nhân viên.", 404);
  await assertScanCodesFree(input.scanCodes, id);
  const passwordHash = input.password ? await Bun.password.hash(input.password) : undefined;
  const rows = await getDb()
    .update(employeeTable)
    .set({
      name: input.name,
      role: input.role,
      scanCodes: input.scanCodes,
      ...(passwordHash ? { passwordHash } : {}),
    })
    .where(eq(employeeTable.id, id))
    .returning(employeeColumns);
  const row = rows[0];
  if (!row) throw new EmployeeError("Không tìm thấy nhân viên.", 404);
  return toRecord(row);
}

export async function deleteEmployees(ids: number[]): Promise<number[]> {
  try {
    const rows = await getDb()
      .delete(employeeTable)
      .where(inArray(employeeTable.id, ids))
      .returning({ id: employeeTable.id });
    return rows.map((row) => row.id);
  } catch (error) {
    if (isPostgresCode(error, "23503")) {
      throw new EmployeeError("Không thể xóa nhân viên đang có đơn hàng.", 409);
    }
    throw error;
  }
}
