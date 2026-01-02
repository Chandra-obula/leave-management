import { useState, useRef } from "react";
import { useLeave } from "../../context/LeaveContext";
import { useAuth } from "../../context/AuthContext";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Tag } from "primereact/tag";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Toast } from "primereact/toast";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { XMarkIcon, EyeIcon } from "@heroicons/react/24/outline";

const EmployeeLeaveLogs = () => {
  const { leaveRequests, deleteLeaveRequest } = useLeave();
  const { getEffectiveUser } = useAuth();
  const toast = useRef(null);
  const user = getEffectiveUser();

  const [globalFilter, setGlobalFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState(null);
  const [detailDialog, setDetailDialog] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  const userRequests = leaveRequests.filter(
    (r) => r.employeeId === user?.employeeId
  );

  const filteredRequests = userRequests.filter((req) => {
    return !statusFilter || req.status === statusFilter;
  });

  const statusOptions = [
    { label: "All Status", value: null },
    { label: "Submitted", value: "Submitted" },
    { label: "Pending", value: "Pending" },
    { label: "Approved", value: "Approved" },
    { label: "Rejected", value: "Rejected" },
  ];

  const handleCancel = (id) => {
    confirmDialog({
      message: "Are you sure you want to cancel this leave request?",
      header: "Cancel Request",
      icon: "pi pi-exclamation-triangle",
      acceptClassName: "p-button-danger",
      accept: () => {
        deleteLeaveRequest(id);
        toast.current.show({
          severity: "info",
          summary: "Cancelled",
          detail: "Leave request cancelled",
          life: 3000,
        });
      },
    });
  };

  const statusTemplate = (rowData) => {
    const severityMap = {
      Submitted: "info",
      Pending: "warning",
      Approved: "success",
      Rejected: "danger",
      Cancelled: "secondary",
    };
    return (
      <Tag
        value={rowData.status}
        severity={severityMap[rowData.status]}
        className="text-xs"
      />
    );
  };

  const actionsTemplate = (rowData) => {
    return (
      <div className="flex items-center gap-1">
        <Button
          icon={<EyeIcon className="h-4 w-4" />}
          className="p-button-text p-button-sm"
          tooltip="View"
          onClick={() => {
            setSelectedRequest(rowData);
            setDetailDialog(true);
          }}
        />
        {(rowData.status === "Submitted" || rowData.status === "Pending") && (
          <Button
            icon={<XMarkIcon className="h-4 w-4" />}
            className="p-button-text p-button-danger p-button-sm"
            tooltip="Cancel"
            onClick={() => handleCancel(rowData.id)}
          />
        )}
      </div>
    );
  };

  const header = (
    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
      <div className="relative">
        <i className="pi pi-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
        <InputText
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="Search..."
          className="pl-9 text-sm w-64"
        />
      </div>
      <Dropdown
        value={statusFilter}
        options={statusOptions}
        onChange={(e) => setStatusFilter(e.value)}
        placeholder="Filter Status"
        className="w-40 text-sm"
      />
    </div>
  );

  return (
    <div className="space-y-4">
      <Toast ref={toast} />
      <ConfirmDialog />

      <div>
        <h1 className="text-xl font-semibold text-gray-900">My Leave Logs</h1>
        <p className="text-sm text-gray-500">Track all your leave requests</p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <DataTable
          value={filteredRequests}
          header={header}
          globalFilter={globalFilter}
          globalFilterFields={[
            "leaveTypeName",
            "status",
            "startDate",
            "endDate",
          ]}
          paginator
          rows={10}
          rowsPerPageOptions={[10, 25, 50]}
          emptyMessage="No leave requests found"
          className="p-datatable-sm"
          stripedRows
          size="small"
          scrollable
          scrollHeight="400px"
        >
          <Column
            field="leaveTypeName"
            header="Leave Type"
            sortable
            style={{ minWidth: "120px" }}
          />
          <Column
            field="startDate"
            header="From"
            sortable
            style={{ minWidth: "100px" }}
          />
          <Column
            field="endDate"
            header="To"
            sortable
            style={{ minWidth: "100px" }}
          />
          <Column
            field="days"
            header="Days"
            sortable
            style={{ minWidth: "60px" }}
          />
          <Column
            header="Status"
            body={statusTemplate}
            sortable
            sortField="status"
            style={{ minWidth: "100px" }}
          />
          <Column
            header="Actions"
            body={actionsTemplate}
            style={{ minWidth: "80px" }}
          />
        </DataTable>
      </div>

      {/* Detail Dialog */}
      <Dialog
        visible={detailDialog}
        onHide={() => setDetailDialog(false)}
        header="Leave Request Details"
        className="w-full max-w-md"
        modal
      >
        {selectedRequest && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-gray-500">Leave Type</div>
                <div className="text-sm font-medium">
                  {selectedRequest.leaveTypeName}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Status</div>
                <div className="mt-0.5">{statusTemplate(selectedRequest)}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">From</div>
                <div className="text-sm font-medium">
                  {selectedRequest.startDate}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">To</div>
                <div className="text-sm font-medium">
                  {selectedRequest.endDate}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Days</div>
                <div className="text-sm font-medium">
                  {selectedRequest.days}
                </div>
              </div>
            </div>
            {selectedRequest.reason && (
              <div>
                <div className="text-xs text-gray-500">Reason</div>
                <div className="text-sm p-2 bg-gray-50 rounded mt-1">
                  {selectedRequest.reason}
                </div>
              </div>
            )}
            {selectedRequest.rejectionReason && (
              <div className="p-2 bg-red-50 border border-red-200 rounded">
                <div className="text-xs text-red-600 font-medium">
                  Rejection Reason
                </div>
                <div className="text-sm text-red-700">
                  {selectedRequest.rejectionReason}
                </div>
              </div>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
};

export default EmployeeLeaveLogs;
