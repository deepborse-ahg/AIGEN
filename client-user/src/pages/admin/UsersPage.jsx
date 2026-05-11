import { useEffect, useState } from "react";

import DataTable from "../../components/admin/dashboard/DataTable";
import DashboardLayout from "../../components/admin/layout/DashboardLayout";
import { getUsers } from "../../services/admin/adminService";

const columns = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "role", label: "Role" },
  { key: "status", label: "Status" }
];

function UsersPage() {
  const [rows, setRows] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    getUsers().then(setRows).catch((error) => {
      setErrorMessage(error.response?.data?.message ?? "Unable to load users.");
    });
  }, []);

  return (
    <DashboardLayout
      title="Users Management"
      subtitle="Review user accounts and account health across the marketplace."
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

export default UsersPage;
