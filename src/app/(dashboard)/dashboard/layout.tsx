import React from "react";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  return <div className="min-h-screen">{children}</div>;
};

export default DashboardLayout;
