import pfp from "@/assets/Profile_Pic.jpg";

/**
 * "Virtual Johnson" avatar for the Ask Me page, driven by `state` and CSS only:
 *   idle → hairline ring · thinking → teal pulse · speaking → amber (live) pulse.
 * Pass a different `talkingSrc` frame to get a mouth flap while speaking.
 */
export const VirtualAvatar = ({ state = "idle", idleSrc = pfp, talkingSrc = pfp, size = 88, imgScale = 1.7, imgFocus = "50% 18%" }) => {
  const ring = state === "speaking" ? "avatar-ring-speaking" : state === "thinking" ? "avatar-ring-thinking" : "avatar-ring-idle";
  const imgStyle = { transform: `scale(${imgScale})`, transformOrigin: imgFocus };

  return (
    <div className={`relative shrink-0 overflow-hidden rounded-full ${ring}`} style={{ width: size, height: size }} role="img" aria-label="Virtual Johnson avatar">
      <img src={idleSrc} alt="" draggable="false" className="absolute inset-0 h-full w-full object-cover" style={imgStyle} />
      {talkingSrc !== idleSrc && (
        <img
          src={talkingSrc}
          alt=""
          draggable="false"
          className={`absolute inset-0 h-full w-full object-cover ${state === "speaking" ? "avatar-mouth" : "opacity-0"}`}
          style={imgStyle}
        />
      )}
    </div>
  );
};
