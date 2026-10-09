export type Employee = {
  id: string;
  name: string;
  pbb: string;
  pba: string;
  role: "employee" | "manager";
};

export const EMPLOYEES: Employee[] = [
  { id: "169", name: "Nguyễn Thị Trúc", pbb: "PBB0018", pba: "PBA0001", role: "manager" },
  { id: "315", name: "Trần Thị Kim Tuyến", pbb: "PBB0001", pba: "", role: "employee" },
  { id: "1141", name: "Bạch Hồng Vân", pbb: "PBB0008", pba: "", role: "employee" },
  { id: "1326", name: "Nguyễn Thị Thúy Vy", pbb: "PBB0010", pba: "PBA0021", role: "employee" },
  { id: "1416", name: "Huỳnh Công Hậu", pbb: "PBB0006", pba: "", role: "employee" },
  { id: "1701", name: "Trần Mai Thuận", pbb: "PBB0002", pba: "", role: "employee" },
  { id: "1964", name: "Đặng Thị Hồng Linh", pbb: "PBB0003", pba: "", role: "employee" },
  { id: "2032", name: "Lê Thị Hồng Điệp", pbb: "PBB0004", pba: "PBA0009", role: "employee" },
  { id: "2730", name: "Lê Thị Muội", pbb: "PBB0005", pba: "PBA0008", role: "employee" },
  { id: "3415", name: "Dương Thúy Sinh", pbb: "PBB0007", pba: "PBA0002", role: "employee" },
  { id: "4537", name: "Huỳnh Ngọc Kha", pbb: "PBB0014", pba: "PBA0013", role: "employee" },
  { id: "4567", name: "Huỳnh Nguyễn Tường Vi", pbb: "PBB0011", pba: "PBA0003", role: "employee" },
  { id: "4619", name: "Nguyễn Thị Minh Thư", pbb: "PBB0012", pba: "PBA0005", role: "employee" },
  { id: "4661", name: "Trần Thị Bảo Trân", pbb: "", pba: "PBA0004", role: "employee" },
  { id: "4673", name: "Nguyễn Ngọc Ánh", pbb: "PBB0009", pba: "", role: "employee" },
  { id: "4683", name: "Nguyễn Thị Kiều Vy", pbb: "PBB0013", pba: "PBA0006", role: "employee" },
  { id: "4719", name: "Nguyễn Thanh Huỳnh Trâm", pbb: "PBB0020", pba: "PBA0007", role: "employee" },
  { id: "4848", name: "Nguyễn Thị Yến Nhi", pbb: "", pba: "PBA0019", role: "employee" },
  { id: "4922", name: "Nguyễn Thị Thúy Ngân", pbb: "PBB0023", pba: "PBA0020", role: "employee" },
  { id: "304739", name: "Trương Thị Nhí", pbb: "PBB0022", pba: "", role: "employee" },
  { id: "304743", name: "Hồ Văn Mừng", pbb: "PBB0016", pba: "PBA0010", role: "employee" },
  { id: "304772", name: "Nguyễn Ngọc Châu", pbb: "PBB0021", pba: "PBA0011", role: "employee" },
  { id: "304788", name: "Lê Đoàn Thị Ly Băng", pbb: "PBB0019", pba: "PBA0012", role: "employee" },
  { id: "304822", name: "Trần Ngọc Yến Vy", pbb: "", pba: "PBA0014", role: "employee" },
  { id: "304827", name: "Dương Tiến Phát", pbb: "PBB0017", pba: "PBA0016", role: "employee" },
  { id: "304830", name: "Trần Thị Trúc My", pbb: "", pba: "PBA0015", role: "employee" },
  { id: "304836", name: "Nguyễn Vinh Quang", pbb: "PBB0015", pba: "PBA0017", role: "employee" },
  { id: "304839", name: "Nguyễn Anh Thư", pbb: "PBB0024", pba: "PBA0018", role: "employee" },
];

export function roleLabel(role: Employee["role"]) {
  return role === "manager" ? "Quản lý" : "Nhân viên";
}
