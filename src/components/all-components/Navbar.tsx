"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { notifyError, notifyRed } from "@/lib/toast";
import CustomButton from "./CustomButton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navLinks = [
  { label: "Donation Requests", href: "/donation-requests" },
  { label: "Find Donors", href: "/find-donor" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const handleLogout = async () => {
    try {
      const { error } = await authClient.signOut();

      if (error) {
        throw new Error(error.message || "Failed to log out");
      }

      setIsOpen(false);
      notifyRed("Logged out successfully");
      router.push("/");
      router.refresh();
    } catch (err) {
      notifyError(err instanceof Error ? err.message : "Failed to log out");
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-red-100 bg-white/90 backdrop-blur-md">
      <nav className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto] items-center gap-4 px-4 md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="flex items-center gap-2.5 justify-self-start">
          <Image
            src="/logo.png"
            alt="BloodBridge logo"
            width={40}
            height={40}
            className="h-10 w-10 rounded-full object-contain"
            priority
          />
          <span className="text-lg font-bold tracking-tight text-red-700">
            BloodBridge
          </span>
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-sm font-medium text-gray-700 transition-colors hover:text-red-600"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center justify-self-end md:flex">
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-red-100" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex cursor-pointer items-center gap-2 rounded-full border border-gray-100 py-1 pl-1 pr-2.5 transition-colors hover:border-red-100 hover:bg-red-50 focus:outline-none">
                {user.image ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={user.image}
                    alt={user.name || "User avatar"}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-sm font-semibold text-white">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>
                )}
                <span className="max-w-28 truncate text-sm font-medium text-gray-700">
                  {user.name}
                </span>
                <ChevronDown className="h-4 w-4 text-gray-500" />
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-60 p-1.5">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-2 py-1.5">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {user.name}
                    </p>
                    <p className="truncate text-xs font-normal text-gray-500">
                      {user.email}
                    </p>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => router.push("/dashboard")}
                  className="cursor-pointer gap-2 px-2 py-2"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={handleLogout}
                  className="cursor-pointer gap-2 px-2 py-2"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-3">
              <CustomButton
                text="Sign Up"
                href="/sign-up"
                className="h-9 bg-gradient-to-r from-red-600 to-red-500 px-4 text-sm font-semibold text-white shadow-sm shadow-red-200 hover:from-red-700 hover:to-red-600"
              />
              <CustomButton
                text="Log In"
                href="/sign-in"
                variant="outline"
                className="h-9 border-red-200 bg-white px-4 text-sm font-medium text-red-700 hover:bg-red-50 hover:text-red-700"
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          className="flex h-10 w-10 items-center justify-center justify-self-end rounded-lg text-red-700 transition-colors hover:bg-red-50 md:hidden"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {isOpen && (
        <div className="border-t border-red-100 bg-white px-4 py-4 md:hidden">
          <ul className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex flex-col gap-2 border-t border-red-100 pt-3">
            {isPending ? (
              <div className="h-10 w-full animate-pulse rounded-lg bg-red-100" />
            ) : user ? (
              <>
                <div className="flex items-center gap-3 rounded-lg bg-red-50/60 px-3 py-2.5">
                  {user.image ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={user.image}
                      alt={user.name || "User avatar"}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-sm font-semibold text-white">
                      {user.name?.charAt(0)?.toUpperCase() || "U"}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Link
                  href="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <CustomButton
                  text="Sign Up"
                  href="/sign-up"
                  className="h-10 w-full bg-gradient-to-r from-red-600 to-red-500 text-sm font-semibold text-white shadow-sm shadow-red-200 hover:from-red-700 hover:to-red-600"
                />
                <CustomButton
                  text="Log In"
                  href="/sign-in"
                  variant="outline"
                  className="h-10 w-full border-red-200 bg-white text-sm font-medium text-red-700 hover:bg-red-50 hover:text-red-700"
                />
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
