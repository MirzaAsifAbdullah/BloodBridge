"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Droplets,
  Eye,
  Inbox,
  MapPin,
  RefreshCw,
  Search,
  UserRound,
} from "lucide-react";
import { getData } from "@/lib/fetch";
import { getDonorDivision, type Donor } from "@/lib/donor";
import DonorDetailsDialog from "@/components/all-components/DonorDetailsDialog";
import {
  DISTRICTS,
  getUpazilasForDistrict,
} from "@/lib/bangladesh-locations";
import { BLOOD_GROUPS } from "@/components/dashboard/DonationRequestFields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";

type DonorsResponse = {
  donors: Donor[];
  total: number;
};

type DonorSearchQuery = {
  bloodGroup: string;
  district: string;
  upazila: string;
};

const selectClass =
  "w-full [&_select]:h-10 [&_select]:rounded-lg [&_select]:border-gray-200 [&_select]:bg-white [&_select]:px-3 [&_select]:text-sm [&_select]:text-gray-900";

const FindDonorPage = () => {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");

  const [searchQuery, setSearchQuery] = useState<DonorSearchQuery | null>(null);
  const [donors, setDonors] = useState<Donor[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedDonorId, setSelectedDonorId] = useState<string | null>(null);

  const upazilas = district ? getUpazilasForDistrict(district) : [];

  useEffect(() => {
    if (!searchQuery) return;

    let active = true;

    const loadDonors = async () => {
      try {
        const params = new URLSearchParams({
          bloodGroup: searchQuery.bloodGroup,
          district: searchQuery.district,
        });

        if (searchQuery.upazila) {
          params.set("upazila", searchQuery.upazila);
        }

        const data = await getData<DonorsResponse>(
          `/donors?${params.toString()}`
        );
        if (!active) return;

        setDonors(data.donors || []);
        setTotal(data.total ?? data.donors?.length ?? 0);
        setError("");
      } catch (err) {
        if (!active) return;

        setDonors([]);
        setTotal(0);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load donors. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDonors();

    return () => {
      active = false;
    };
  }, [searchQuery, reloadKey]);

  const handleDistrictChange = (value: string) => {
    setDistrict(value);
    setUpazila("");
    setFormError("");
  };

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!bloodGroup || !district) {
      setFormError("Please select a blood group and district to search.");
      return;
    }

    setFormError("");
    setError("");
    setDonors([]);
    setTotal(0);
    setHasSearched(true);
    setLoading(true);
    setSelectedDonorId(null);
    setSearchQuery({
      bloodGroup,
      district,
      upazila: district ? upazila : "",
    });
  };

  const handleRetry = () => {
    if (!searchQuery) return;
    setLoading(true);
    setError("");
    setReloadKey((count) => count + 1);
  };

  return (
    <section className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-2xl bg-gradient-to-r from-red-700 via-red-600 to-red-500 px-6 py-8 text-white shadow-lg shadow-red-200 sm:px-8">
        <div className="flex items-start gap-4">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 sm:flex">
            <Droplets className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Find Donor
            </h1>
            <p className="mt-2 text-sm text-red-100 sm:text-base">
              Search registered blood donors by blood group, district, and
              upazila.
            </p>
          </div>
        </div>
      </div>

      <Card className="mb-8 rounded-2xl border-red-100 shadow-sm">
        <CardHeader className="border-b border-gray-100">
          <CardTitle className="text-lg text-gray-900">
            Search Donors
          </CardTitle>
          <CardDescription>
            Select a blood group and district, then optionally narrow the
            search by upazila.
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-6">
          <form onSubmit={handleSearch} noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="donor-blood-group">Blood Group *</Label>
                <NativeSelect
                  id="donor-blood-group"
                  value={bloodGroup}
                  onChange={(e) => {
                    setBloodGroup(e.target.value);
                    setFormError("");
                  }}
                  required
                  aria-invalid={formError && !bloodGroup ? true : undefined}
                  className={selectClass}
                >
                  {BLOOD_GROUPS.map((group) => (
                    <NativeSelectOption key={group} value={group}>
                      {group}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="donor-district">District *</Label>
                <NativeSelect
                  id="donor-district"
                  value={district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  required
                  aria-invalid={formError && !district ? true : undefined}
                  className={selectClass}
                >
                  <NativeSelectOption value="">
                    Select district
                  </NativeSelectOption>
                  {DISTRICTS.map((item) => (
                    <NativeSelectOption key={item} value={item}>
                      {item}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="donor-upazila">Upazila</Label>
                <NativeSelect
                  id="donor-upazila"
                  value={upazila}
                  onChange={(e) => setUpazila(e.target.value)}
                  disabled={!district}
                  className={selectClass}
                >
                  <NativeSelectOption value="">
                    {district ? "All upazilas" : "Select district first"}
                  </NativeSelectOption>
                  {upazilas.map((item) => (
                    <NativeSelectOption key={item} value={item}>
                      {item}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
            </div>

            {formError && (
              <p className="mt-3 text-sm text-red-600" role="alert">
                {formError}
              </p>
            )}

            <div className="mt-5 flex justify-end">
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600 sm:w-auto"
              >
                <Search className="h-4 w-4" />
                {loading ? "Searching..." : "Search Donors"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {!hasSearched && !loading && (
        <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Search className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            Start your donor search
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Choose a blood group and district, then click Search Donors to see
            matching registered donors.
          </p>
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="h-72 animate-pulse rounded-2xl border border-red-100 bg-white shadow-sm"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            Could not load donors
          </h2>
          <p className="mt-2 text-sm text-gray-600">{error}</p>
          <Button
            type="button"
            onClick={handleRetry}
            className="mt-5 bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
        </div>
      )}

      {!loading && !error && hasSearched && donors.length === 0 && (
        <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Inbox className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-gray-900">
            No matching donors found
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            No registered donors match the selected blood group and location.
            Try changing the district or upazila.
          </p>
        </div>
      )}

      {!loading && !error && hasSearched && donors.length > 0 && (
        <div className="space-y-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Matching Donors
            </h2>
            <p className="text-sm text-gray-500">
              Showing {donors.length} of {total} donors
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {donors.map((donor) => {
              const division = getDonorDivision(donor) || "Not set";

              return (
                <Card
                  key={donor._id}
                  className="flex h-full flex-col rounded-2xl border-red-100 shadow-sm transition-shadow hover:shadow-md"
                >
                  <CardHeader className="border-b border-gray-100">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                          <UserRound className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <CardTitle className="truncate text-lg text-gray-900">
                            {donor.name || "Unnamed donor"}
                          </CardTitle>
                          <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-red-600" />
                            <span className="truncate">
                              {[donor.district, donor.upazila]
                                .filter(Boolean)
                                .join(", ") || "Location not set"}
                            </span>
                          </p>
                        </div>
                      </div>
                      <Badge className="shrink-0 bg-red-600 text-sm font-bold text-white hover:bg-red-600">
                        {donor.bloodGroup || "N/A"}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 space-y-3 pt-5 text-sm">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div>
                        <p className="text-xs text-gray-500">Division</p>
                        <p className="font-medium text-gray-900">{division}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        <div>
                          <p className="text-xs text-gray-500">District</p>
                          <p className="font-medium text-gray-900">
                            {donor.district || "Not set"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        <div>
                          <p className="text-xs text-gray-500">Upazila</p>
                          <p className="font-medium text-gray-900">
                            {donor.upazila || "Not set"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="border-t border-gray-100 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSelectedDonorId(donor._id)}
                      className="w-full border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                    >
                      <Eye className="h-4 w-4" />
                      View Details
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      <DonorDetailsDialog
        donorId={selectedDonorId}
        onOpenChange={(open) => {
          if (!open) setSelectedDonorId(null);
        }}
      />
    </section>
  );
};

export default FindDonorPage;
