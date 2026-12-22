
"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      // Get form data
      const formData = new FormData(e.currentTarget);
      const data = Object.fromEntries(formData.entries());

      // Check password
      if (data.password !== data.confirmPassword) {
        throw new Error("Passwords do not match");
      }

      // Create user
      const { error } = await authClient.signUp.email({
        name: data.name as string,
        email: data.email as string,
        password: data.password as string,
        image: data.avatar as string,
        bloodGroup: data.bloodGroup as string,
        district: data.district as string,
        upazila: data.upazila as string,
      });

      if (error) {
        throw new Error(error.message);
      }

      // Redirect after successful signup
      window.location.href = "/dashboard";
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-lg rounded-xl border bg-white p-8 shadow-sm">

        <h1 className="mb-2 text-center text-3xl font-bold">
          Create Account
        </h1>

        <p className="mb-6 text-center text-gray-500">
          Join our blood donation community
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Name */}
          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <input
              name="name"
              type="text"
              required
              placeholder="Enter your name"
              className="w-full rounded-md border p-3"
            />
          </div>

          {/* Email */}
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input
              name="email"
              type="email"
              required
              placeholder="Enter your email"
              className="w-full rounded-md border p-3"
            />
          </div>

          {/* Avatar URL */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Avatar URL
            </label>
            <input
              name="avatar"
              type="url"
              required
              placeholder="Enter your image URL"
              className="w-full rounded-md border p-3"
            />
          </div>

          {/* Blood Group */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Blood Group
            </label>
            <select
              name="bloodGroup"
              required
              defaultValue=""
              className="w-full rounded-md border p-3"
            >
              <option value="" disabled>
                Select blood group
              </option>

              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                (group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                )
              )}
            </select>
          </div>

          {/* district */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              District
            </label>
            <input
              name="district"
              type="text"
              required
              placeholder="Enter your district"
              className="w-full rounded-md border p-3"
            />
          </div>

          {/* Upazila */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Upazila
            </label>
            <input
              name="upazila"
              type="text"
              required
              placeholder="Enter your upazila"
              className="w-full rounded-md border p-3"
            />
          </div>

          {/* Password */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Password
            </label>
            <input
              name="password"
              type="password"
              required
              minLength={8}
              placeholder="Enter password"
              className="w-full rounded-md border p-3"
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Confirm Password
            </label>
            <input
              name="confirmPassword"
              type="password"
              required
              placeholder="Confirm password"
              className="w-full rounded-md border p-3"
            />
          </div>

          {/* Error Message */}
          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-red-600 p-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>

        </form>

        <p className="mt-5 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-red-600">
            Login
          </Link>
        </p>

      </div>
    </div>
  );
}
