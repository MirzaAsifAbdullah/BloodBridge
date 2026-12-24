import { Suspense } from "react";
import PaymentResult from "@/components/payment/PaymentResult";

const PaymentCancelledPage = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
          <p className="text-sm text-gray-500">Verifying payment status...</p>
        </div>
      }
    >
      <PaymentResult expectedStatus="cancelled" />
    </Suspense>
  );
};

export default PaymentCancelledPage;
