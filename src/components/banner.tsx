import Image from "next/image";

/** Header picture. Narrow screens crop the sides, never the astronaut or the black hole. */
export function Banner() {
  return (
    <div
      role="img"
      aria-label="An astronaut standing in shallow water, facing a glowing black hole, after the film Interstellar"
      className="relative h-[230px] overflow-hidden"
    >
      <div className="absolute left-[max(100%-690px,50%-370px)] top-0 h-[230px] w-[690px]">
        <Image
          src="/interstellar.webp"
          alt=""
          width={690}
          height={230}
          priority
          className="max-w-none"
        />
        {/* The ring ship, turning once a minute. */}
        <svg
          aria-hidden="true"
          viewBox="-14 -14 28 28"
          className="absolute left-[212px] top-[46px] size-7 animate-[spin_60s_linear_infinite] fill-none stroke-[#c9b9a4] motion-reduce:animate-none"
        >
          <circle r="11" strokeWidth="0.7" />
          <circle r="11" strokeWidth="2.6" strokeDasharray="4.1 1.66" />
          <path d="M-10 0H10M0-10V10" strokeWidth="0.7" />
          <path d="M-2.6 0H2.6" strokeWidth="3.6" />
        </svg>
      </div>
    </div>
  );
}
