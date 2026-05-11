import { useEffect, useState } from "react";

import DataTable from "../../components/admin/dashboard/DataTable";
import DashboardLayout from "../../components/admin/layout/DashboardLayout";
import { getBookings } from "../../services/admin/adminService";
import { connectAdminRealtime } from "../../services/admin/realtimeService";

const columns = [
  { key: "id", label: "Booking ID" },
  { key: "user", label: "User" },
  { key: "technician", label: "Technician" },
  { key: "status", label: "Status" },
  { key: "amount", label: "Amount" }
];

function BookingsPage() {
  const [rows, setRows] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const loadBookings = () => getBookings().then(setRows).catch((error) => {
      setErrorMessage(error.response?.data?.message ?? "Unable to load bookings.");
    });
    loadBookings();
    const disconnect = connectAdminRealtime({
      onBookingRequest: loadBookings,
      onBookingUpdated: loadBookings
    });
    return disconnect;
  }, []);

  return (
    <DashboardLayout
      title="Bookings Monitoring"
      subtitle="Review live booking status, operator load, and current marketplace throughput."
    >
      <DataTable columns={columns} rows={rows} />
      {errorMessage ? (
        <div className="mt-4 rounded-[24px] border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
          {errorMessage}
        </div>
      ) : null}
    </DashboardLayout>
  );
}

export default BookingsPage;
