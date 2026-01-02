import { useState, useRef } from "react";
import { useLeave } from "../../context/LeaveContext";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputNumber } from "primereact/inputnumber";
import { Toast } from "primereact/toast";
import { ProgressBar } from "primereact/progressbar";
import {
  MagnifyingGlassIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";

const AdminLeaveBalance = () => {
  const { leaveBalances, updateLeaveBalance, leaveRules } = useLeave();
  const toast = useRef(null);
  const [globalFilter, setGlobalFilter] = useState("");
  const [editDialog, setEditDialog] = useState(false);
  const [selectedBalance, setSelectedBalance] = useState(null);
  const [editValue, setEditValue] = useState(0);

  // Flatten balances for table display
  const flattenedBalances = leaveBalances.flatMap((emp) =>
    Object.entries(emp.balances).map(([typeId, balance]) => ({
      employeeId: emp.employeeId,
      employeeName: emp.employeeName,
      leaveType: typeId,
      leaveTypeName: leaveRules.find((r) => r.id === typeId)?.name || typeId,
      shortName: leaveRules.find((r) => r.id === typeId)?.shortName || typeId,
      balance: balance.balance,
      annualLimit: leaveRules.find((r) => r.id === typeId)?.annualLimit || 0,
    }))
  );

  const openEditDialog = (row) => {
    setSelectedBalance(row);
    setEditValue(row.balance);
    setEditDialog(true);
  };

  const saveBalance = () => {
    if (!selectedBalance) return;
    updateLeaveBalance(
      selectedBalance.employeeId,
      selectedBalance.leaveType,
      editValue
    );
    toast.current.show({
      severity: "success",
      summary: "Updated",
      detail: "Balance updated successfully",
    });
    setEditDialog(false);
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
    <div>
      <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs font-medium">
        {row.shortName}
      </span>
      <span className="text-sm text-gray-600 ml-2">{row.leaveTypeName}</span>
    </div>
  );

  const balanceTemplate = (row) => {
    const percentage =
      row.annualLimit > 0 ? (row.balance / row.annualLimit) * 100 : 0;
    const color =
      percentage > 50 ? "#22c55e" : percentage > 25 ? "#f59e0b" : "#ef4444";

    return (
      <div className="flex items-center gap-3">
        <span className="font-bold text-gray-900 w-8">{row.balance}</span>
        <div className="flex-1 max-w-[120px]">
          <ProgressBar
            value={Math.min(percentage, 100)}
            showValue={false}
            style={{ height: "6px" }}
            color={color}
          />
        </div>
        <span className="text-xs text-gray-500">/ {row.annualLimit}</span>
      </div>
    );
  };

  const usedTemplate = (row) => {
    const used = row.annualLimit - row.balance;
    return <span className="text-sm text-gray-600">{used}</span>;
  };

  const remainingPercentTemplate = (row) => {
    const percentage =
      row.annualLimit > 0
        ? Math.round((row.balance / row.annualLimit) * 100)
        : 0;
    return (
      <span
        className={`px-2 py-0.5 rounded text-xs font-medium ${
          percentage > 50
            ? "bg-emerald-100 text-emerald-700"
            : percentage > 25
            ? "bg-amber-100 text-amber-700"
            : "bg-red-100 text-red-700"
        }`}
      >
        {percentage}%
      </span>
    );
  };

  const actionsTemplate = (row) => (
    <Button
      icon={<PencilSquareIcon className="h-4 w-4" />}
      className="p-button-text p-button-sm"
      tooltip="Edit Balance"
      onClick={() => openEditDialog(row)}
    />
  );

  const header = (
    <div className="flex items-center justify-between gap-3">
      <div className="relative">
        <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <InputText
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="Search employees..."
          className="pl-9 text-sm h-9"
        />
      </div>
      <div className="text-sm text-gray-500">
        {flattenedBalances.length} balance record(s)
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      <Toast ref={toast} />

      <div>
        <h1 className="text-xl font-semibold text-gray-900">Leave Balance</h1>
        <p className="text-sm text-gray-500">
          View and manage employee leave balances
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <DataTable
            value={flattenedBalances}
            header={header}
            globalFilter={globalFilter}
            globalFilterFields={[
              "employeeName",
              "employeeId",
              "leaveTypeName",
              "shortName",
            ]}
            paginator
            rows={15}
            rowsPerPageOptions={[10, 15, 25, 50]}
            size="small"
            stripedRows
            showGridlines
            scrollable
            scrollHeight="calc(100vh - 280px)"
            emptyMessage="No balance records found"
            className="text-sm"
            sortField="employeeName"
            sortOrder={1}
          >
            <Column
              field="employeeName"
              header="Employee"
              body={employeeTemplate}
              sortable
              style={{ minWidth: "150px" }}
            />
            <Column
              field="leaveTypeName"
              header="Leave Type"
              body={leaveTypeTemplate}
              sortable
              style={{ minWidth: "180px" }}
            />
            <Column
              field="balance"
              header="Balance"
              body={balanceTemplate}
              sortable
              style={{ minWidth: "200px" }}
            />
            <Column
              header="Used"
              body={usedTemplate}
              style={{ minWidth: "70px", textAlign: "center" }}
            />
            <Column
              field="annualLimit"
              header="Annual Limit"
              style={{ minWidth: "100px", textAlign: "center" }}
            />
            <Column
              header="Remaining %"
              body={remainingPercentTemplate}
              style={{ minWidth: "100px", textAlign: "center" }}
            />
            <Column
              header="Actions"
              body={actionsTemplate}
              frozen
              alignFrozen="right"
              style={{ minWidth: "80px" }}
            />
          </DataTable>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog
        visible={editDialog}
        onHide={() => setEditDialog(false)}
        header="Edit Leave Balance"
        className="w-[450px]"
        footer={
          <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 border-t">
            <Button
              label="Cancel"
              icon="pi pi-times"
              className="p-button-text"
              onClick={() => setEditDialog(false)}
            />
            <Button
              label="Save Changes"
              icon="pi pi-check"
              onClick={saveBalance}
            />
          </div>
        }
      >
        {selectedBalance && (
          <div className="space-y-4 px-6 py-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-gray-500 text-xs">Employee</div>
                <div className="font-medium">
                  {selectedBalance.employeeName}
                </div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Leave Type</div>
                <div className="font-medium">
                  {selectedBalance.leaveTypeName}
                </div>
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-700 block mb-1">
                New Balance
              </label>
              <InputNumber
                value={editValue}
                onValueChange={(e) => setEditValue(e.value)}
                className="w-full"
                min={0}
                showButtons
              />
              <div className="text-xs text-gray-500 mt-1">
                Annual limit: {selectedBalance.annualLimit} days
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
};

export default AdminLeaveBalance;
