import { useState, useRef, useMemo } from "react";
import { useLeave } from "../../context/LeaveContext";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";
import { Dialog } from "primereact/dialog";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { Tooltip } from "primereact/tooltip";
import { differenceInCalendarDays, format } from "date-fns";
import { validateLeaveRequest } from "../../utils/leaveValidation";
import {
  PlusIcon,
  CalendarIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";

const EmployeeApplyLeave = () => {
  const { leaveRules, leaveBalances, leaveRequests, addLeaveRequest } =
    useLeave();
  const { getEffectiveUser } = useAuth();
  const { notify } = useNotifications();
  const toast = useRef(null);
  const user = getEffectiveUser();

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    leaveType: null,
    startDate: null,
    endDate: null,
    startDateHalf: null,
    endDateHalf: null,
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

  // Real-time validation using useMemo
  const validationErrors = useMemo(() => {
    if (!formData.leaveType || !formData.startDate || !formData.endDate) {
      return [];
    }

    const requestData = {
      startDate: format(formData.startDate, "yyyy-MM-dd"),
      endDate: format(formData.endDate, "yyyy-MM-dd"),
      leaveType: formData.leaveType,
      days: leaveDays,
    };

    const validation = validateLeaveRequest(
      requestData,
      selectedRule,
      userBalance,
      userRequests
    );

    return validation.errors;
  }, [
    formData.leaveType,
    formData.startDate,
    formData.endDate,
    leaveDays,
    selectedRule,
    userBalance,
    userRequests,
  ]);

  // Rule-specific info for selected leave type
  const selectedRuleInfo = useMemo(() => {
    if (!selectedRule) return null;

    const info = [];
    if (selectedRule.continuousLimit) {
      info.push(`Max continuous: ${selectedRule.continuousLimit} days`);
    }
    if (selectedRule.monthlyLimit) {
      info.push(`Monthly limit: ${selectedRule.monthlyLimit} days`);
    }
    if (selectedRule.annualLimit) {
      info.push(`Annual limit: ${selectedRule.annualLimit} days`);
    }
    if (!selectedRule.futureDatedAllowed) {
      info.push("Future-dated leaves not allowed");
    } else if (selectedRule.futureDatedAllowedAfter > 0) {
      info.push(
        `Apply ${selectedRule.futureDatedAllowedAfter} days in advance for future dates`
      );
    }
    if (!selectedRule.backdatedAllowed) {
      info.push("Backdated leaves not allowed");
    } else if (selectedRule.backdatedAllowedUpTo > 0) {
      info.push(
        `Backdate up to ${selectedRule.backdatedAllowedUpTo} days allowed`
      );
    }
    if (selectedRule.negativeAllowed) {
      info.push("Negative balance allowed");
    }
    return info;
  }, [selectedRule]);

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

    // Run full validation before submit
    const requestData = {
      startDate: format(formData.startDate, "yyyy-MM-dd"),
      endDate: format(formData.endDate, "yyyy-MM-dd"),
      leaveType: formData.leaveType,
      days: leaveDays,
    };

    const validation = validateLeaveRequest(
      requestData,
      selectedRule,
      userBalance,
      userRequests
    );

    if (!validation.valid) {
      toast.current.show({
        severity: "error",
        summary: "Validation Failed",
        detail: validation.errors[0],
        life: 4000,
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
      halfDays: {
        startHalf: formData.startDateHalf,
        endHalf: formData.endDateHalf,
      },
    };

    addLeaveRequest(newRequest);
    toast.current.show({
      severity: "success",
      summary: "Submitted",
      detail: "Leave request submitted successfully",
      life: 3000,
    });

    // Add notification
    notify.success(
      `Leave request for ${selectedRule.name} (${leaveDays} day${
        leaveDays > 1 ? "s" : ""
      }) submitted successfully`
    );

    setShowModal(false);
    setFormData({
      leaveType: null,
      startDate: null,
      endDate: null,
      startDateHalf: null,
      endDateHalf: null,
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
            <label className="flex items-center gap-1 text-sm font-medium text-gray-700 mb-1.5">
              Leave Type
              <InformationCircleIcon
                className="h-4 w-4 text-gray-400 cursor-help"
                data-pr-tooltip="Select the type of leave you want to apply for. Your current balance for each leave type is shown on the right."
                data-pr-position="top"
              />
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

          {/* Rule Info Panel */}
          {selectedRuleInfo && selectedRuleInfo.length > 0 && (
            <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <InformationCircleIcon className="h-4 w-4 text-blue-500" />
                Rule Details for {selectedRule?.name}
              </div>
              <ul className="text-xs text-gray-600 space-y-1 ml-6 list-disc">
                {selectedRuleInfo.map((info, idx) => (
                  <li key={idx}>{info}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1 text-sm font-medium text-gray-700 mb-1.5">
                Start Date
                <InformationCircleIcon
                  className="h-4 w-4 text-gray-400 cursor-help"
                  data-pr-tooltip="Select the first day of your leave. You can only apply for leave from today onwards."
                  data-pr-position="top"
                />
              </label>
              <Calendar
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.value })
                }
                placeholder="Select date"
                className="w-full"
                dateFormat="dd/mm/yy"
                minDate={selectedRule?.backdatedAllowed ? null : new Date()}
              />
            </div>
            <div>
              <label className="flex items-center gap-1 text-sm font-medium text-gray-700 mb-1.5">
                End Date
                <InformationCircleIcon
                  className="h-4 w-4 text-gray-400 cursor-help"
                  data-pr-tooltip="Select the last day of your leave. The end date must be on or after the start date."
                  data-pr-position="top"
                />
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

          {/* Half-day selection (optional) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1 text-sm font-medium text-gray-700 mb-1.5">
                Select Half{" "}
                <span className="text-xs text-gray-500">(Optional)</span>
                <InformationCircleIcon
                  className="h-4 w-4 text-gray-400 cursor-help"
                  data-pr-tooltip="Optional: If taking half-day leave on the start date, select First Half (morning) or Second Half (afternoon)."
                  data-pr-position="top"
                />
              </label>
              <Dropdown
                value={formData.startDateHalf}
                options={[
                  { label: "First Half", value: "first-half" },
                  { label: "Second Half", value: "second-half" },
                ]}
                onChange={(e) =>
                  setFormData({ ...formData, startDateHalf: e.value })
                }
                placeholder="Full Day"
                className="w-full"
                showClear
              />
            </div>
            <div>
              <label className="flex items-center gap-1 text-sm font-medium text-gray-700 mb-1.5">
                Select Half{" "}
                <span className="text-xs text-gray-500">(Optional)</span>
                <InformationCircleIcon
                  className="h-4 w-4 text-gray-400 cursor-help"
                  data-pr-tooltip="Optional: If taking half-day leave on the end date, select First Half (morning) or Second Half (afternoon)."
                  data-pr-position="top"
                />
              </label>
              <Dropdown
                value={formData.endDateHalf}
                options={[
                  { label: "First Half", value: "first-half" },
                  { label: "Second Half", value: "second-half" },
                ]}
                onChange={(e) =>
                  setFormData({ ...formData, endDateHalf: e.value })
                }
                placeholder="Full Day"
                className="w-full"
                showClear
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

          {/* Validation Feedback */}
          {formData.leaveType && formData.startDate && formData.endDate && (
            <div className="space-y-2">
              {validationErrors.length > 0 ? (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2 text-sm font-medium text-red-700 mb-2">
                    <ExclamationTriangleIcon className="h-4 w-4" />
                    Validation Issues ({validationErrors.length})
                  </div>
                  <ul className="text-xs text-red-600 space-y-1 ml-6 list-disc">
                    {validationErrors.map((error, idx) => (
                      <li key={idx}>{error}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 text-sm font-medium text-green-700">
                    <CheckCircleIcon className="h-4 w-4" />
                    All validations passed
                  </div>
                </div>
              )}
            </div>
          )}

          <div>
            <label className="flex items-center gap-1 text-sm font-medium text-gray-700 mb-1.5">
              Reason
              <InformationCircleIcon
                className="h-4 w-4 text-gray-400 cursor-help"
                data-pr-tooltip="Provide a brief explanation for your leave request. This helps managers understand and approve your request."
                data-pr-position="top"
              />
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

          <div className="flex justify-end gap-3 pt-4">
            <Button
              label="Cancel"
              icon="pi pi-times"
              className="p-button-text"
              onClick={() => setShowModal(false)}
            />
            <Button
              label="Submit Request"
              icon="pi pi-check"
              onClick={handleSubmit}
              disabled={
                validationErrors.length > 0 ||
                !formData.leaveType ||
                !formData.startDate ||
                !formData.endDate ||
                !formData.reason.trim()
              }
            />
          </div>
        </div>
      </Dialog>

      <Tooltip
        target="[data-pr-tooltip]"
        position="top"
        showDelay={300}
        hideDelay={300}
      />
    </div>
  );
};

export default EmployeeApplyLeave;
