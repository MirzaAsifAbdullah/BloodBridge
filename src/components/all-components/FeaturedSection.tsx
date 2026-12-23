import {
  CheckCircle2,
  Droplet,
  HeartPulse,
  Stethoscope,
  Users,
} from "lucide-react";
import CustomButton from "./CustomButton";

// Static sample statistics (no real data yet)
const stats = [
  { value: "2,500+", label: "Registered Donors" },
  { value: "8,400+", label: "Lives Impacted" },
  { value: "64", label: "Districts Covered" },
  { value: "1,200+", label: "Requests Fulfilled" },
];

const reasons = [
  {
    icon: Droplet,
    title: "Every Drop Counts",
    description:
      "Blood cannot be manufactured. Your donation is the only way to provide it to patients in need.",
  },
  {
    icon: HeartPulse,
    title: "Save Up To 3 Lives",
    description:
      "One donation can be separated into red cells, plasma and platelets to help multiple patients.",
  },
  {
    icon: Stethoscope,
    title: "Free Health Checkup",
    description:
      "Every donor receives a basic health screening, including blood pressure and hemoglobin checks.",
  },
  {
    icon: Users,
    title: "Stronger Community",
    description:
      "Join a caring network of donors and volunteers working together to support local hospitals.",
  },
];

const benefits = [
  "Free basic health screening before every donation",
  "Learn your blood group and track your donation history",
  "Priority alerts when your blood group is urgently needed",
  "Be part of a trusted community of donors and volunteers",
];

const FeaturedSection = () => {
  return (
    <section className="bg-gray-50 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4">
        {/* Statistics */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-red-100 bg-white p-6 text-center shadow-sm transition-shadow hover:shadow-md"
            >
              <p className="text-3xl font-extrabold text-red-600">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-medium text-gray-600">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-gray-400">
          Sample statistics shown for demonstration.
        </p>

        {/* Why Donate Blood */}
        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">
            Why Donate Blood?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-gray-600">
            Blood donation is a simple act of kindness that can make a
            life-changing difference for someone in need.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason) => {
            const Icon = reason.icon;
            return (
              <div
                key={reason.title}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-red-100 hover:shadow-md"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">
                  {reason.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {reason.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Benefits of Becoming a Donor */}
        <div className="mt-16 grid grid-cols-1 items-center gap-8 rounded-3xl border border-red-100 bg-white p-8 shadow-sm lg:grid-cols-2 lg:p-12">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Benefits of Becoming a Donor
            </h2>
            <p className="mt-3 text-gray-600">
              Donating blood helps others, and it comes with a few benefits for
              you too.
            </p>
            <div className="mt-6">
              <CustomButton
                text="Become a Donor"
                href="/sign-up"
                className="h-11 bg-gradient-to-r from-red-600 to-red-500 px-6 text-sm font-semibold text-white shadow-md shadow-red-200 hover:from-red-700 hover:to-red-600"
              />
            </div>
          </div>

          <ul className="space-y-4">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <span className="text-sm leading-relaxed text-gray-700">
                  {benefit}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Call To Action */}
        <div className="mt-16 overflow-hidden rounded-3xl bg-gradient-to-r from-red-700 via-red-600 to-red-500 px-6 py-12 text-center shadow-lg shadow-red-200 sm:px-12">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Ready to Save a Life?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-red-100 sm:text-base">
            Join BloodBridge today as a donor or volunteer and help make sure
            no patient waits for blood.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <CustomButton
              text="Join as a Donor"
              href="/sign-up"
              className="h-11 bg-white px-6 text-sm font-semibold text-red-700 shadow-sm hover:bg-red-50"
            />
            <CustomButton
              text="Search Donors"
              href="/find-donor"
              variant="outline"
              className="h-11 border-white/40 bg-transparent px-6 text-sm font-semibold text-white hover:bg-white/10 hover:text-white"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedSection;
