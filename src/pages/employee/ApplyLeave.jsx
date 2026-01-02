import { useState, useRef } from "react";
import { useLeave } from "../../context/LeaveContext";
import { useAuth } from "../../context/AuthContext";
import { Dialog } from "primereact/dialog";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { differenceInCalendarDays, format } from "date-fns";
import {
  PlusIcon,
  CalendarIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

const EmployeeApplyLeave = () => {
  const { leaveRules, leaveBalances, leaveRequests, addLeaveRequest } =
    useLeave();
  const { getEffectiveUser } = useAuth();
  const toast = useRef(null);
  const user = getEffectiveUser();

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    leaveType: null,
    startDate: null,
    endDate: null,
    reason: "",
  });

  const userBalance = leaveBalances.find(
    (b) => b.employeeId === user?.employeeId
  );
  const userRequests = leaveRequests.filter(
    (r) => r.employeeId === user?.employeeId
  );

  const calculateDays = () => {
    if (!formData.startDate || !formData.endDate) return 0;
    return differenceInCalendarDays(formData.endDate, formData.startDate) + 1;
  };

  const leaveDays = calculateDays();

  const leaveTypeOptions = leaveRules.map((rule) => ({
    label: `${rule.name} (${rule.shortName})`,
    value: rule.id,
    balance: userBalance?.balances[rule.id]?.balance || 0,
  }));

  const selectedRule = leaveRules.find((r) => r.id === formData.leaveType);

  const handleSubmit = () => {
    if (
      !formData.leaveType ||
      !formData.startDate ||
      !formData.endDate ||
      !formData.reason.trim()
    ) {
      toast.current.show({
        severity: "warn",
        summary: "Required",
        detail: "Please fill all fields",
        life: 3000,
      });
      return;
    }

    if (leaveDays <= 0) {
      toast.current.show({
        severity: "error",
        summary: "Invalid Dates",
        detail: "End date must be after start date",
        life: 3000,
      });
      return;
    }

    const balance = userBalance?.balances[formData.leaveType];
    if (
      balance &&
      leaveDays > balance.balance &&
      !selectedRule?.negativeAllowed
    ) {
      toast.current.show({
        severity: "error",
        summary: "Insufficient Balance",
        detail: "Not enough leave balance",
        life: 3000,
      });
      return;
    }

    const newRequest = {
      employeeId: user.employeeId,
      employeeName: user.name,
      department: user.department,
      leaveType: formData.leaveType,
      leaveTypeName: selectedRule.name,
      startDate: format(formData.startDate, "yyyy-MM-dd"),
      endDate: format(formData.endDate, "yyyy-MM-dd"),
      days: leaveDays,
      reason: formData.reason,
    };

    addLeaveRequest(newRequest);
    toast.current.show({
      severity: "success",
      summary: "Submitted",
      detail: "Leave request submitted successfully",
      life: 3000,
    });
    setShowModal(false);
    setFormData({
      leaveType: null,
      startDate: null,
      endDate: null,
      reason: "",
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      Pending: "bg-amber-100 text-amber-700",
      Submitted: "bg-blue-100 text-blue-700",
      Approved: "bg-emerald-100 text-emerald-700",
      Rejected: "bg-red-100 text-red-700",
    };
    return colors[status] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="space-y-4">
      <Toast ref={toast} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Apply Leave</h1>
          <p className="text-sm text-gray-500">Request time off from work</p>
        </div>
        <Button
          label="Apply Leave"
          icon={<PlusIcon className="h-4 w-4 mr-1.5" />}
          className="p-button-sm"
          onClick={() => setShowModal(true)}
        />
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {leaveRules.map((rule) => {
          const balance = userBalance?.balances[rule.id];
          return (
            <div
              key={rule.id}
              className="bg-white rounded-lg border border-gray-200 p-3"
            >
              <div className="text-xs font-medium text-gray-500 uppercase">
                {rule.shortName}
              </div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-gray-900">
                  {balance?.balance ?? 0}
                </span>
                <span className="text-xs text-gray-400">
                  / {balance?.total ?? 0}
                </span>
              </div>
              <div className="text-xs text-gray-500 mt-0.5">{rule.name}</div>
            </div>
          );
        })}
      </div>

      {/* Recent Requests */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-4 py-3 border-b border-gray-200">
          <h2 className="text-sm font-medium text-gray-900">Recent Requests</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {userRequests.slice(0, 5).length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-gray-500">
              No leave requests yet
            </div>
          ) : (
            userRequests.slice(0, 5).map((req) => (
              <div
                key={req.id}
                className="px-4 py-3 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-blue-50 flex items-center justify-center">
                    <CalendarIcon className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {req.leaveTypeName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {req.startDate} to {req.endDate} • {req.days} day(s)
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 text-xs font-medium rounded ${getStatusColor(
                    req.status
                  )}`}
                >
                  {req.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Apply Leave Modal */}
      <Dialog
        visible={showModal}
        onHide={() => setShowModal(false)}
        header="Apply for Leave"
        className="w-[550px]"
        style={{ maxHeight: "90vh" }}
        modal
      >
        <div
          className="space-y-4 px-6 py-4 overflow-y-auto"
          style={{ maxHeight: "calc(90vh - 140px)" }}
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Leave Type
            </label>
            <Dropdown
              value={formData.leaveType}
              options={leaveTypeOptions}
              onChange={(e) => setFormData({ ...formData, leaveType: e.value })}
              placeholder="Select leave type"
              className="w-full"
              itemTemplate={(option) => (
                <div className="flex justify-between items-center">
                  <span>{option.label}</span>
                  <span className="text-xs text-gray-500">
                    {option.balance} days
                  </span>
                </div>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Start Date
              </label>
              <Calendar
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.value })
                }
                placeholder="Select date"
                className="w-full"
                dateFormat="dd/mm/yy"
                minDate={new Date()}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                End Date
              </label>
              <Calendar
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.value })}
                placeholder="Select date"
                className="w-full"
                dateFormat="dd/mm/yy"
                minDate={formData.startDate || new Date()}
              />
            </div>
          </div>

          {leaveDays > 0 && (
            <div className="p-3 bg-blue-50 rounded-lg text-center">
              <span className="text-sm text-blue-700">
                Total: <strong>{leaveDays} day(s)</strong>
              </span>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Reason
            </label>
            <InputTextarea
              value={formData.reason}
              onChange={(e) =>
                setFormData({ ...formData, reason: e.target.value })
              }
              placeholder="Enter reason for leave"
              rows={3}
              className="w-full"
            />
          </div>

          <div className="flex gap-3 pt-4 sticky bottom-0 bg-white border-t mt-4 pb-2">
            <Button
              label="Cancel"
              icon="pi pi-times"
              className="p-button-text flex-1"
              onClick={() => setShowModal(false)}
            />
            <Button
              label="Submit Request"
              icon="pi pi-check"
              className="flex-1"
              onClick={handleSubmit}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default EmployeeApplyLeave;
