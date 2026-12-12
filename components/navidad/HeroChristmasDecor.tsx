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
      <div className="rounded-xl bg-gradient-to-br from-red-900/40 via-gold/20 to-green-900/30 p-1 shadow-[0_0_24px_rgba(232,168,32,0.12)]">
        {children}
      </div>
    </div>
  );
}