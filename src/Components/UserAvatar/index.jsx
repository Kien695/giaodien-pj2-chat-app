import { LuCrown } from "react-icons/lu";
import { isActivePlus } from "../../utils/aiPlan";

const defaultAvatar = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsGuNeeq7R_EoWkiZPOvfRF5B0ZSbLCwRAnA&s";
const sizes = {
  sm: { avatar: "h-6 w-6 md:h-8 md:w-8", badge: "h-3 w-3 text-[8px] md:h-4 md:w-4 md:text-[10px]" },
  md: { avatar: "h-10 w-10", badge: "h-4 w-4 text-[10px]" },
  lg: { avatar: "h-20 w-20", badge: "h-6 w-6 text-sm" },
};

export default function UserAvatar({
  user, size = "md", src, fallbackSrc = defaultAvatar, alt = "", className = "",
}) {
  const plus = isActivePlus(user);
  const dimensions = sizes[size] ?? sizes.md;
  return (
    <span className={`relative inline-flex shrink-0 rounded-full align-middle ${plus ? "plus-avatar" : ""} ${dimensions.avatar} ${className}`}>
      {plus && (
        <span aria-hidden="true" className="plus-avatar-ring animate-spin-slow pointer-events-none absolute -inset-0.5 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-orange-600" />
      )}
      <img
        src={src || user?.avatar || fallbackSrc}
        alt={alt}
        className="relative h-full w-full rounded-full object-cover"
      />
      {plus && (
        <span
          role="img"
          aria-label="AI Plus"
          className={`plus-avatar-crown pointer-events-none absolute -bottom-0.5 -right-0.5 grid place-items-center rounded-full border border-white bg-gradient-to-br from-amber-400 to-orange-700 text-white ${dimensions.badge}`}
        >
          <LuCrown aria-hidden="true" />
        </span>
      )}
    </span>
  );
}
