import ChristmasGarland from "./ChristmasGarland";
import ChristmasLights from "./ChristmasLights";
import ChristmasSnow from "./ChristmasSnow";

type Props = {
  enabled: boolean;
};

export default function HeroChristmasDecor({ enabled }: Props) {
  if (!enabled) return null;

  return (
    <>
      <ChristmasSnow />
      <div className="absolute left-0 right-0 top-[68px] z-[2] px-[4%] md:top-0 md:pt-[68px]">
        <ChristmasGarland className="h-5 sm:h-6" />
        <ChristmasLights className="mx-auto mt-1 max-w-md" />
      </div>
    </>
  );
}

export function HeroGridChristmasFrame({
  enabled,
  children,
}: {
  enabled: boolean;
  children: React.ReactNode;
}) {
  if (!enabled) return <>{children}</>;

  return (
    <div className="relative">
      <div className="rounded-xl bg-gradient-to-br from-red-700/50 via-gold/30 to-green-700/45 p-1.5 shadow-[0_0_28px_rgba(239,68,68,0.18),0_0_20px_rgba(74,222,128,0.1)] ring-1 ring-red-500/25">
        {children}
      </div>
    </div>
  );
}