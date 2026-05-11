import { useEffect, useState } from "react";

import DataTable from "../../components/admin/dashboard/DataTable";
import DashboardLayout from "../../components/admin/layout/DashboardLayout";
import { getTechnicians, updateTechnicianStatus } from "../../services/admin/adminService";
import { connectAdminRealtime } from "../../services/admin/realtimeService";

const columns = [
  { key: "name", label: "Name" },
  { key: "specialty", label: "Specialty" },
  { key: "status", label: "Status" },
  { key: "rating", label: "Rating" }
];

function TechniciansPage() {
  const [rows, setRows] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const loadTechnicians = () => getTechnicians().then(setRows).catch((error) => {
      setErrorMessage(error.response?.data?.message ?? "Unable to load technicians.");
    });
    loadTechnicians();
    const disconnect = connectAdminRealtime({
      onTechnicianVerification: loadTechnicians,
      onBookingRequest: loadTechnicians
    });
    return disconnect;
  }, []);

  const handleStatus = async (id, status) => {
    try {
      const updated = await updateTechnicianStatus(id, status);
      setRows((current) => current.map((row) => (row.id === id ? updated : row)));
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? "Unable to update technician.");
    }
  };

  return (
    <DashboardLayout
      title="Technicians Management"
      subtitle="Approve or reject new technician applicants and monitor current technician standing."
    >
      <DataTable
        columns={columns}
        rows={rows}
        actions={(row) => [
          { label: "Approve", variant: "primary", onClick: () => handleStatus(row.id, "approved") },
          { label: "Reject", variant: "secondary", onClick: () => handleStatus(row.id, "rejected") }
        ]}
      />
      {errorMessage ? (
        <div className="mt-4 rounded-[24px] border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
          {errorMessage}
        </div>
      ) : null}
    </DashboardLayout>
  );
}

export default TechniciansPage;
