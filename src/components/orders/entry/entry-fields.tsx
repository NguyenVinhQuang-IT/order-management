import { BuDonFields } from "./bu-don";
import { DonLoiFields } from "./don-loi";
import { GuiLayoutDonSanXuatFields } from "./gui-layout-don-san-xuat";
import { KiemDonFields } from "./kiem-don";
import { KiemDonVoiMauFields } from "./kiem-don-voi-mau";
import { LamDonFields } from "./lam-don";
import { LamDonMauFields } from "./lam-don-mau";
import { LamFileBanNhuaFields } from "./lam-file-ban-nhua";
import { LamLayoutFields } from "./lam-layout";
import { NhanDonLayoutFields } from "./nhan-don-layout";
import { LuuBtwFields } from "./luu-btw";
import { LuuMacroFields } from "./luu-macro";
import { LuuSizeDoiChieuFields } from "./luu-size-doi-chieu";
import { LuuThongSoSanPhamFields } from "./luu-thong-so-san-pham";
import { PhanHinhTheMauTemChuyenInFields } from "./phan-hinh-the-mau-tem-chuyen-in";
import { SapXepSekaFields } from "./sap-xep-seka";
import type { EntryPanelProps } from "./types";
import { UploadHinhGiayFields } from "./upload-hinh-giay";
import { VeCatHinhGiayFields } from "./ve-cat-hinh-giay";
import { VietCodeFields } from "./viet-code";
import { XepBanNhanDonFields } from "./xep-ban-nhan-don";

const PANELS: Partial<Record<number, (props: EntryPanelProps) => React.ReactNode>> = {
  1: XepBanNhanDonFields,
  2: KiemDonVoiMauFields,
  3: PhanHinhTheMauTemChuyenInFields,
  4: LuuThongSoSanPhamFields,
  5: SapXepSekaFields,
  6: LamDonFields,
  7: KiemDonFields,
  8: GuiLayoutDonSanXuatFields,
  9: LamFileBanNhuaFields,
  10: LamLayoutFields,
  11: LamDonMauFields,
  12: BuDonFields,
  13: VeCatHinhGiayFields,
  14: LuuMacroFields,
  15: UploadHinhGiayFields,
  16: VietCodeFields,
  17: LuuSizeDoiChieuFields,
  18: LuuBtwFields,
  19: DonLoiFields,
  20: NhanDonLayoutFields,
};

export function EntryFields({ processId, ...props }: EntryPanelProps & { processId: string }) {
  const Panel = PANELS[Number(processId)];
  if (!Panel) return null;
  return <Panel processId={processId} {...props} />;
}
