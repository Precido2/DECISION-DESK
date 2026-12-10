/** Palette shared by the generated answer screens (chart colours) and the Decision Desk CSS. */
export const PALETTE = ["#c8452d", "#1f8a8a", "#e9a23b", "#5468d4", "#7a9a3a", "#9b4f96"];

const shared = {
  intelligentChart1: PALETTE[0],
  intelligentChart2: PALETTE[1],
  intelligentChart3: PALETTE[2],
  intelligentChart4: PALETTE[3],
  intelligentChart5: PALETTE[4],
  intelligentChart6: PALETTE[5],
  intelligentRadiusSm: "8px",
  intelligentRadiusMd: "14px",
  intelligentRadiusLg: "18px",
  intelligentRadiusXl: "22px",
};

export const DESK_LIGHT = { ...shared };
export const DESK_DARK = { ...shared, intelligentChart1: "#e5694f", intelligentChart4: "#7d8ff0" };
