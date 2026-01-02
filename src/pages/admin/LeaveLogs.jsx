import { useState, useRef } from "react";
import { useLeave } from "../../context/LeaveContext";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Toast } from "primereact/toast";
import { Tag } from "primereact/tag";
import { format, parseISO, differenceInDays } from "date-fns";
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  CheckIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

const AdminLeaveLogs = () => {
  const { leaveRequests, updateLeaveRequest, leaveRules } = useLeave();
  const toast = useRef(null);
  const [globalFilter, setGlobalFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [viewDialog, setViewDialog] = useState(false);
  const [actionDialog, setActionDialog] = useState(false);
  const [actionType, setActionType] = useState(null);
  const [remarks, setRemarks] = useState("");

  const statusOptions = [
    { label: "All Status", value: null },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
    { label: "Cancelled", value: "cancelled" },
  ];

  const filteredRequests = leaveRequests.filter((req) => {
    if (statusFilter && req.status !== statusFilter) return false;
    return true;
  });

  const getLeaveTypeName = (typeId) => {
    const rule = leaveRules.find((r) => r.id === typeId);
    return rule?.shortName || typeId;
  };

  const getStatusSeverity = (status) => {
    switch (status) {
      case "approved":
        return "success";
      case "rejected":
        return "danger";
      case "cancelled":
        return "warning";
      default:
        return "info";
    }
  };

  const handleAction = (request, type) => {
    setSelectedRequest(request);
    setActionType(type);
    setRemarks("");
    setActionDialog(true);
  };

  const confirmAction = () => {
    if (actionType === "approve") {
      updateLeaveRequest(selectedRequest.id, {
        status: "approved",
        approverRemarks: remarks,
        approvedBy: "Admin",
        approvedOn: new Date().toISOString(),
      });
      toast.current.show({
        severity: "success",
        summary: "Approved",
        detail: "Leave request approved",
      });
    } else if (actionType === "reject") {
      updateLeaveRequest(selectedRequest.id, {
        status: "rejected",
        approverRemarks: remarks,
        rejectedBy: "Admin",
        rejectedOn: new Date().toISOString(),
      });
      toast.current.show({
        severity: "info",
        summary: "Rejected",
        detail: "Leave request rejected",
      });
    }
    setActionDialog(false);
  };

  // Column templates
  const employeeTemplate = (row) => (
    <div>
      <div className="font-medium text-gray-900 text-sm">
        {row.employeeName}
      </div>
      <div className="text-xs text-gray-500">{row.employeeId}</div>
    </div>
  );

  const leaveTypeTemplate = (row) => (
    <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs font-medium">
      {getLeaveTypeName(row.leaveType)}
    </span>
  );

  const daysTemplate = (row) => {
    const days =
      differenceInDays(parseISO(row.endDate), parseISO(row.startDate)) + 1;
    return <span className="font-medium text-sm">{days}</span>;
  };

  const statusTemplate = (row) => (
    <Tag
      value={row.status.charAt(0).toUpperCase() + row.status.slice(1)}
      severity={getStatusSeverity(row.status)}
      className="text-xs"
    />
  );

  const actionsTemplate = (row) => (
    <div className="flex items-center gap-1">
      <Button
        icon={<EyeIcon className="h-4 w-4" />}
        className="p-button-text p-button-sm"
        tooltip="View Details"
        tooltipOptions={{
          position: "left",
          mouseTrack: true,
          mouseTrackTop: 15,
        }}
        onClick={() => {
          setSelectedRequest(row);
          setViewDialog(true);
        }}
      />
      {row.status === "pending" && (
        <>
          <Button
            icon={<CheckIcon className="h-4 w-4" />}
            className="p-button-text p-button-success p-button-sm"
            tooltip="Approve"
            tooltipOptions={{
              position: "left",
              mouseTrack: true,
              mouseTrackTop: 15,
            }}
            onClick={() => handleAction(row, "approve")}
          />
          <Button
            icon={<XMarkIcon className="h-4 w-4" />}
            className="p-button-text p-button-danger p-button-sm"
            tooltip="Reject"
            tooltipOptions={{
              position: "left",
              mouseTrack: true,
              mouseTrackTop: 15,
            }}
            onClick={() => handleAction(row, "reject")}
          />
        </>
      )}
    </div>
  );

  const header = (
    <div className="flex items-center justify-between gap-3 flex-wrap">
      <div className="flex items-center gap-2">
        <div className="relative">
          <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <InputText
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search..."
            className="search-with-icon text-sm h-9"
          />
        </div>
        <Dropdown
          value={statusFilter}
          options={statusOptions}
          onChange={(e) => setStatusFilter(e.value)}
          className="text-sm h-9"
          placeholder="Filter by Status"
          showClear
        />
      </div>
      <div className="text-sm text-gray-500">
        {filteredRequests.length} request(s)
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      <Toast ref={toast} />

      <div>
        <h1 className="text-xl font-semibold text-gray-900">Leave Logs</h1>
        <p className="text-sm text-gray-500">
          Manage all employee leave requests
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <DataTable
          value={filteredRequests}
          header={header}
          globalFilter={globalFilter}
          paginator
          rows={15}
          rowsPerPageOptions={[10, 15, 25, 50]}
          size="small"
          stripedRows
          showGridlines
          scrollable
          scrollHeight="calc(100vh - 280px)"
          scrollWidth="100%"
          emptyMessage="No leave requests found"
          className="text-sm"
          sortField="appliedOn"
          sortOrder={-1}
        >
          <Column
            field="id"
            header="ID"
            sortable
            style={{ minWidth: "60px" }}
          />
          <Column
            field="employeeName"
            header="Employee Name"
            body={employeeTemplate}
            sortable
            style={{ minWidth: "150px" }}
          />
          <Column
            field="department"
            header="Department"
            body={(row) => (
              <span className="text-sm">{row.department || "N/A"}</span>
            )}
            sortable
            style={{ minWidth: "120px" }}
          />
          <Column
            field="leaveType"
            header="Type"
            body={leaveTypeTemplate}
            sortable
            style={{ minWidth: "100px" }}
          />
          <Column
            field="startDate"
            header="Start Date"
            body={(row) => (
              <span className="text-sm">
                {format(parseISO(row.startDate), "dd MMM yyyy")}
              </span>
            )}
            sortable
            style={{ minWidth: "120px" }}
          />
          <Column
            field="endDate"
            header="End Date"
            body={(row) => (
              <span className="text-sm">
                {format(parseISO(row.endDate), "dd MMM yyyy")}
              </span>
            )}
            sortable
            style={{ minWidth: "120px" }}
          />
          <Column
            header="Days"
            body={daysTemplate}
            style={{ minWidth: "70px", textAlign: "center" }}
          />
          <Column
            field="status"
            header="Status"
            body={statusTemplate}
            sortable
            style={{ minWidth: "100px" }}
          />
          <Column
            header="Action"
            body={actionsTemplate}
            frozen
            alignFrozen="right"
            style={{ minWidth: "140px" }}
          />
        </DataTable>
      </div>

      {/* View Dialog */}
      <Dialog
        visible={viewDialog}
        onHide={() => setViewDialog(false)}
        header="Leave Request Details"
        className="w-[550px]"
      >
        {selectedRequest && (
          <div className="space-y-3 text-sm px-6 py-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-gray-500 text-xs">Employee</div>
                <div className="font-medium">
                  {selectedRequest.employeeName}
                </div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Employee ID</div>
                <div>{selectedRequest.employeeId}</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Leave Type</div>
                <div>{getLeaveTypeName(selectedRequest.leaveType)}</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Status</div>
                <Tag
                  value={selectedRequest.status}
                  severity={getStatusSeverity(selectedRequest.status)}
                />
              </div>
              <div>
                <div className="text-gray-500 text-xs">From</div>
                <div>
                  {format(parseISO(selectedRequest.startDate), "dd MMM yyyy")}
                </div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">To</div>
                <div>
                  {format(parseISO(selectedRequest.endDate), "dd MMM yyyy")}
                </div>
              </div>
            </div>
            <div>
              <div className="text-gray-500 text-xs">Reason</div>
              <div>{selectedRequest.reason}</div>
            </div>
            {selectedRequest.approverRemarks && (
              <div>
                <div className="text-gray-500 text-xs">Approver Remarks</div>
                <div>{selectedRequest.approverRemarks}</div>
              </div>
            )}

            <div className="flex justify-end pt-4">
              <Button
                label="Close"
                icon="pi pi-times"
                className="p-button-text"
                onClick={() => setViewDialog(false)}
              />
            </div>
          </div>
        )}
      </Dialog>

      {/* Action Dialog */}
      <Dialog
        visible={actionDialog}
        onHide={() => setActionDialog(false)}
        header={
          actionType === "approve"
            ? "Approve Leave Request"
            : "Reject Leave Request"
        }
        className="w-[450px]"
      >
        <div className="space-y-3 px-6 py-4">
          {selectedRequest && (
            <div className="text-sm">
              <span className="font-medium">
                {selectedRequest.employeeName}
              </span>
              <span className="text-gray-500">
                {" "}
                - {getLeaveTypeName(selectedRequest.leaveType)}
              </span>
            </div>
          )}
          <div>
            <label className="text-sm text-gray-700 block mb-1">
              Remarks (optional)
            </label>
            <InputText
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full"
              placeholder="Add remarks..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              label="Cancel"
              icon="pi pi-times"
              className="p-button-text"
              onClick={() => setActionDialog(false)}
            />
            <Button
              label={actionType === "approve" ? "Approve" : "Reject"}
              icon={actionType === "approve" ? "pi pi-check" : "pi pi-times"}
              className={
                actionType === "approve"
                  ? "p-button-success"
                  : "p-button-danger"
              }
              onClick={confirmAction}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default AdminLeaveLogs;
