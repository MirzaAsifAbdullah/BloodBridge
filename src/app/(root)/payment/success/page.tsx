import { Suspense } from "react";
import PaymentResult from "@/components/payment/PaymentResult";

const PaymentSuccessPage = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
          <p className="text-sm text-gray-500">Verifying payment status...</p>
        </div>
      }
    >
      <PaymentResult expectedStatus="success" />
    </Suspense>
  );
};

export default PaymentSuccessPage;
