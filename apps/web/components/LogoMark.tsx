// The OneMining mark: a cut crystal on a dark tile. Same drawing as app/icon.svg (the favicon).
export function LogoMark({ size = 30 }: { size?: number }) {
  return <img src="/icon.svg" width={size} height={size} alt="" aria-hidden="true" style={{ display: "block", borderRadius: size * 0.23 }} />;
}
