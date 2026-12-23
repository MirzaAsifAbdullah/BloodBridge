import Image from "next/image";
import { Droplet } from "lucide-react";
import CustomButton from "./CustomButton";

const Banner = () => {
  return (
    <section className="relative flex min-h-[520px] items-center overflow-hidden bg-white lg:min-h-[560px]">
      {/* Background Image */}
      <Image
        src="/Designer (2).png"
        alt="Blood donation banner"
        fill
        priority
        sizes="100vw"
        className="object-cover object-right"
      />

      {/* Soft white overlay so the text on the left stays readable */}
      <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/20 md:via-white/80 md:to-transparent" />

      {/* Banner Content */}
      <div className="relative mx-auto w-full max-w-6xl px-4 py-20">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
            <Droplet className="h-3.5 w-3.5" />
            Every Drop Counts
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
            Donate Blood, <span className="text-red-600">Save Lives</span>
          </h1>

          <p className="mt-4 max-w-lg text-base leading-relaxed text-gray-600 sm:text-lg">
            A single donation can save up to three lives. Join our community of
            donors and volunteers to help patients in need find blood when it
            matters most.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <CustomButton
              text="Join as a Donor"
              href="/sign-up"
              className="h-12 bg-gradient-to-r from-red-600 to-red-500 px-6 text-base font-semibold text-white shadow-lg shadow-red-200 hover:from-red-700 hover:to-red-600"
            />
            <CustomButton
              text="Search Donors"
              href="/find-donor"
              variant="outline"
              className="h-12 border-red-200 bg-white px-6 text-base font-semibold text-red-700 hover:bg-red-50 hover:text-red-700"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Banner;
