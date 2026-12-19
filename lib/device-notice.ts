export interface DeviceNoticeContext {
  innerWidth: number;
  isCoarsePrimary: boolean;
  hasFinePointer: boolean;
  userAgent: string;
  isMobileUaData?: boolean;
}

const MOBILE_OR_TABLET_UA_RE =
  /android|iphone|ipod|ipad|tablet|mobile|silk|kindle|playbook|bb10/i;

/**
 * Show the gentle laptop recommendation on phones (including width=980 and
 * "Desktop site" toggles), tablets, and narrow non-laptop viewports — never on
 * standard laptops/desktops (even touchscreen laptops with a trackpad/mouse).
 */
export function shouldShowLaptopNotice(ctx: DeviceNoticeContext): boolean {
  if (ctx.innerWidth < 1024) return true;
  if (ctx.isMobileUaData === true) return true;
  if (MOBILE_OR_TABLET_UA_RE.test(ctx.userAgent)) return true;
  if (ctx.isCoarsePrimary && !ctx.hasFinePointer) return true;
  return false;
}
