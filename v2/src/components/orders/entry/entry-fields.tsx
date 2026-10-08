import { BuDonFields } from "./bu-don";
import { DonLoiFields } from "./don-loi";
import { GuiLayoutDonSanXuatFields } from "./gui-layout-don-san-xuat";
import { KiemDonFields } from "./kiem-don";
import { KiemDonVoiMauFields } from "./kiem-don-voi-mau";
import { LamDonFields } from "./lam-don";
import { LamDonMauFields } from "./lam-don-mau";
import { LamFileBanNhuaFields } from "./lam-file-ban-nhua";
import { LamLayoutFields } from "./lam-layout";
import { LuuBtwFields } from "./luu-btw";
import { LuuMacroFields } from "./luu-macro";
import { LuuSizeDoiChieuFields } from "./luu-size-doi-chieu";
import { LuuThongSoSanPhamFields } from "./luu-thong-so-san-pham";
import { PhanHinhTheMauTemChuyenInFields } from "./phan-hinh-the-mau-tem-chuyen-in";
import { SapXepSekaFields } from "./sap-xep-seka";
import type { StageId } from "./stages";
import type { EntryPanelProps } from "./types";
import { UploadHinhGiayFields } from "./upload-hinh-giay";
import { VeCatHinhGiayFields } from "./ve-cat-hinh-giay";
import { VietCodeFields } from "./viet-code";
import { XepBanNhanDonFields } from "./xep-ban-nhan-don";

const PANELS: Record<StageId, (props: EntryPanelProps) => React.ReactNode> = {
  "xep-ban-nhan-don": XepBanNhanDonFields,
  "kiem-don-voi-mau": KiemDonVoiMauFields,
  "phan-hinh-the-mau-tem-chuyen-in": PhanHinhTheMauTemChuyenInFields,
  "luu-thong-so-san-pham": LuuThongSoSanPhamFields,
  "sap-xep-seka": SapXepSekaFields,
  "lam-don": LamDonFields,
  "kiem-don": KiemDonFields,
  "gui-layout-don-san-xuat": GuiLayoutDonSanXuatFields,
  "lam-file-ban-nhua": LamFileBanNhuaFields,
  "lam-layout": LamLayoutFields,
  "lam-don-mau": LamDonMauFields,
  "bu-don": BuDonFields,
  "ve-cat-hinh-giay": VeCatHinhGiayFields,
  "luu-macro": LuuMacroFields,
  "upload-hinh-giay": UploadHinhGiayFields,
  "viet-code": VietCodeFields,
  "luu-size-doi-chieu": LuuSizeDoiChieuFields,
  "luu-btw": LuuBtwFields,
  "don-loi": DonLoiFields,
};

export function EntryFields({
  stageId,
  ...props
}: EntryPanelProps & { stageId: StageId }) {
  const Panel = PANELS[stageId];
  return <Panel {...props} />;
}
