import { toast } from "react-toastify";

const redToastOptions = {
  className: "bb-toast-red",
  progressClassName: "bb-toast-red-progress",
  autoClose: 3000,
} as const;

export function notifyError(message: string) {
  toast.error(message, redToastOptions);
}

export function notifySuccess(message: string) {
  toast.success(message, { autoClose: 3000 });
}

export function notifyRed(message: string) {
  toast.success(message, redToastOptions);
}
