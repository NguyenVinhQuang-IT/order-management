export const ORDER_STAGES = [
  { id: "xep-ban-nhan-don", label: "Xếp bản nhận đơn" },
  { id: "kiem-don-voi-mau", label: "Kiểm đơn với mẫu" },
  {
    id: "phan-hinh-the-mau-tem-chuyen-in",
    label: "Phân hình thể màu, phân số lượng tem chuyển in",
  },
  { id: "luu-thong-so-san-pham", label: "Lưu thông số sản phẩm" },
  { id: "sap-xep-seka", label: "Sắp xếp seka" },
  { id: "lam-don", label: "Làm đơn" },
  { id: "kiem-don", label: "Kiểm đơn" },
  { id: "gui-layout-don-san-xuat", label: "Gửi layout đơn sản xuất" },
  { id: "lam-file-ban-nhua", label: "Làm file bản nhựa" },
  { id: "lam-layout", label: "Làm layout" },
  { id: "lam-don-mau", label: "Làm đơn mẫu" },
  { id: "bu-don", label: "Bù đơn" },
  { id: "ve-cat-hinh-giay", label: "Vẽ, cắt hình giày" },
  { id: "luu-macro", label: "Lưu macro" },
  { id: "upload-hinh-giay", label: "Upload hình giày lên hệ thống" },
  { id: "viet-code", label: "Viết code" },
  { id: "luu-size-doi-chieu", label: "Lưu size đối chiếu" },
  { id: "luu-btw", label: "Lưu BTW" },
  { id: "don-loi", label: "Đơn lỗi" },
] as const;

export type StageId = (typeof ORDER_STAGES)[number]["id"];

export const PROCESSES = ORDER_STAGES.map((stage) => stage.label);

export function stageIdForLabel(label: string) {
  return ORDER_STAGES.find((stage) => stage.label === label)?.id;
}
