import { useState, useRef } from "react";
import { useLeave } from "../../context/LeaveContext";
import { TabView, TabPanel } from "primereact/tabview";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { InputSwitch } from "primereact/inputswitch";
import { Dropdown } from "primereact/dropdown";
import { Toast } from "primereact/toast";
import { Checkbox } from "primereact/checkbox";
import { Calendar } from "primereact/calendar";
import { OverlayPanel } from "primereact/overlaypanel";
import { Tooltip } from "primereact/tooltip";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  CheckCircleIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
  UserGroupIcon,
  ChevronDownIcon,
  InformationCircleIcon,
  ArrowUpTrayIcon,
  ArrowDownTrayIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import {
  exportAssignmentsToCSV,
  parseAssignmentsFromCSV,
  generateAssignmentTemplate,
  downloadCSV,
  triggerFileUpload,
} from "../../utils/csvHandler";

const BooleanBadge = ({ value }) => (
  <span
    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium ${
      value ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"
    }`}
  >
    {value ? (
      <CheckCircleIcon className="h-3 w-3" />
    ) : (
      <XCircleIcon className="h-3 w-3" />
    )}
  </span>
);

const AdminLeaveRules = () => {
  const {
    leaveRules,
    addLeaveRule,
    updateLeaveRule,
    deleteLeaveRule,
    leaveAssignments,
    assignRulesToEmployee,
  } = useLeave();
  const toast = useRef(null);
  const rulesOverlayRef = useRef({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [editDialog, setEditDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedRule, setSelectedRule] = useState(null);
  const [formData, setFormData] = useState({});
  const [currentOverlayEmployee, setCurrentOverlayEmployee] = useState(null);

  // Assign Rules Tab State
  const [assignGlobalFilter, setAssignGlobalFilter] = useState("");
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [assignDialog, setAssignDialog] = useState(false);
  const [selectedRulesForAssign, setSelectedRulesForAssign] = useState([]);
  const [effectiveDate, setEffectiveDate] = useState(null);

  const accrualFrequencies = [
    { label: "Monthly", value: "MONTHLY" },
    { label: "Yearly", value: "YEARLY" },
    { label: "Quarterly", value: "QUARTERLY" },
  ];

  const accrualPeriods = [
    { label: "Beginning of Period", value: "BEGINNING" },
    { label: "End of Period", value: "END" },
  ];

  const months = [
    { label: "January", value: "January" },
    { label: "February", value: "February" },
    { label: "March", value: "March" },
    { label: "April", value: "April" },
    { label: "May", value: "May" },
    { label: "June", value: "June" },
    { label: "July", value: "July" },
    { label: "August", value: "August" },
    { label: "September", value: "September" },
    { label: "October", value: "October" },
    { label: "November", value: "November" },
    { label: "December", value: "December" },
  ];

  const openEditDialog = (rule = null) => {
    if (rule) {
      setSelectedRule(rule);
      setFormData({ ...rule });
    } else {
      setSelectedRule(null);
      setFormData({
        name: "",
        shortName: "",
        description: "",
        annualLimit: 0,
        monthlyLimit: 0,
        continuousLimit: 0,
        weekendsIncluded: false,
        holidaysIncluded: false,
        allowedUnderProbation: true,
        allowedUnderNoticePeriod: true,
        negativeAllowed: false,
        futureDatedAllowed: true,
        futureDatedAllowedAfter: 0,
        backdatedAllowed: false,
        backdatedAllowedUpTo: 0,
        accrualEnabled: false,
        accrualRate: 0,
        accrualFrequency: "MONTHLY",
        accrualPeriod: "END",
        creditOnPresentDayBasis: false,
        carryForwardEnabled: false,
        maxCarryForward: 0,
        leaveEncashEnabled: false,
        applyLeaveForNextYearTill: "December",
      });
    }
    setEditDialog(true);
  };

  const saveRule = () => {
    if (!formData.name || !formData.shortName) {
      toast.current.show({
        severity: "warn",
        summary: "Validation",
        detail: "Name and Short Name are required",
      });
      return;
    }

    if (selectedRule) {
      updateLeaveRule(selectedRule.id, formData);
      toast.current.show({
        severity: "success",
        summary: "Updated",
        detail: "Leave rule updated successfully",
      });
    } else {
      addLeaveRule({ ...formData, id: `LR${Date.now()}` });
      toast.current.show({
        severity: "success",
        summary: "Created",
        detail: "Leave rule created successfully",
      });
    }
    setEditDialog(false);
  };

  const confirmDelete = () => {
    if (!selectedRule) return;
    deleteLeaveRule(selectedRule.id);
    toast.current.show({
      severity: "info",
      summary: "Deleted",
      detail: "Leave rule deleted",
    });
    setDeleteDialog(false);
  };

  // Check if rule is assigned to any employee
  const getRuleAssignmentCount = (ruleId) => {
    return leaveAssignments.filter(
      (a) => a.assignedRules?.includes(ruleId)
    ).length;
  };

  // Open delete dialog with protection check
  const handleDeleteClick = (rule) => {
    const assignedCount = getRuleAssignmentCount(rule.id);
    setSelectedRule(rule);
    
    if (assignedCount > 0) {
      confirmDialog({
        message: (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-amber-600">
              <ExclamationTriangleIcon className="h-5 w-5" />
              <span className="font-medium">Warning: Rule is in use</span>
            </div>
            <p className="text-sm text-gray-600">
              <strong>{rule.name}</strong> is currently assigned to{" "}
              <strong>{assignedCount} employee(s)</strong>.
            </p>
            <p className="text-sm text-gray-600">
              Deleting this rule will remove it from all assigned employees.
              This action cannot be undone.
            </p>
          </div>
        ),
        header: "Delete Assigned Rule?",
        icon: "pi pi-exclamation-triangle",
        acceptClassName: "p-button-danger",
        accept: () => {
          deleteLeaveRule(rule.id);
          toast.current.show({
            severity: "info",
            summary: "Deleted",
            detail: `Leave rule deleted and removed from ${assignedCount} employee(s)`,
          });
        },
      });
    } else {
      setDeleteDialog(true);
    }
  };

  // Import/Export functions for assignments
  const handleExportAssignments = () => {
    const csv = exportAssignmentsToCSV(leaveAssignments, leaveRules);
    downloadCSV(csv, `leave_assignments_${new Date().toISOString().split('T')[0]}.csv`);
    toast.current.show({
      severity: "success",
      summary: "Exported",
      detail: `${leaveAssignments.length} assignment(s) exported to CSV`,
    });
  };

  const handleExportTemplate = () => {
    const csv = generateAssignmentTemplate(leaveRules);
    downloadCSV(csv, "assignment_template.csv");
    toast.current.show({
      severity: "info",
      summary: "Template Downloaded",
      detail: "Use this template to import assignments",
    });
  };

  const handleImportAssignments = () => {
    triggerFileUpload((content, filename, error) => {
      if (error) {
        toast.current.show({
          severity: "error",
          summary: "Import Failed",
          detail: error,
        });
        return;
      }

      const result = parseAssignmentsFromCSV(content, leaveRules);
      
      if (!result.success) {
        toast.current.show({
          severity: "error",
          summary: "Import Failed",
          detail: result.errors?.join("; ") || "Invalid CSV format",
          life: 5000,
        });
        return;
      }

      // Update assignments
      let updated = 0;
      result.data.forEach((row) => {
        if (row.assignedRules.length > 0) {
          assignRulesToEmployee(row.employeeId, row.assignedRules);
          updated++;
        }
      });

      toast.current.show({
        severity: "success",
        summary: "Import Complete",
        detail: `${updated} assignment(s) imported successfully` + 
          (result.errors ? `. Warnings: ${result.errors.length}` : ""),
        life: 4000,
      });
    });
  };

  // Bulk delete assignments
  const handleBulkDeleteAssignments = () => {
    if (selectedEmployees.length === 0) return;
    
    confirmDialog({
      message: `Are you sure you want to remove all leave rules from ${selectedEmployees.length} selected employee(s)?`,
      header: "Bulk Remove Assignments",
      icon: "pi pi-exclamation-triangle",
      acceptClassName: "p-button-danger",
      accept: () => {
        selectedEmployees.forEach((emp) => {
          assignRulesToEmployee(emp.employeeId, []);
        });
        toast.current.show({
          severity: "info",
          summary: "Assignments Removed",
          detail: `Rules removed from ${selectedEmployees.length} employee(s)`,
        });
        setSelectedEmployees([]);
      },
    });
  };

  // Assign Rules Functions
  const openAssignDialog = () => {
    if (selectedEmployees.length === 0) {
      toast.current.show({
        severity: "warn",
        summary: "No Selection",
        detail: "Please select at least one employee",
      });
      return;
    }
    // Pre-select common rules if single employee
    if (selectedEmployees.length === 1) {
      const emp = leaveAssignments.find(
        (a) => a.employeeId === selectedEmployees[0].employeeId
      );
      setSelectedRulesForAssign(emp?.assignedRules || []);
    } else {
      setSelectedRulesForAssign([]);
    }
    setEffectiveDate(new Date());
    setAssignDialog(true);
  };

  const toggleRuleSelection = (ruleId) => {
    if (selectedRulesForAssign.includes(ruleId)) {
      setSelectedRulesForAssign(
        selectedRulesForAssign.filter((id) => id !== ruleId)
      );
    } else {
      setSelectedRulesForAssign([...selectedRulesForAssign, ruleId]);
    }
  };

  const applyRuleAssignments = () => {
    selectedEmployees.forEach((emp) => {
      assignRulesToEmployee(emp.employeeId, selectedRulesForAssign);
    });
    toast.current.show({
      severity: "success",
      summary: "Rules Assigned",
      detail: `Rules assigned to ${selectedEmployees.length} employee(s)`,
    });
    setAssignDialog(false);
    setSelectedEmployees([]);
    setSelectedRulesForAssign([]);
  };

  const removeRuleFromEmployee = (employeeId, ruleId) => {
    const emp = leaveAssignments.find((a) => a.employeeId === employeeId);
    if (emp) {
      const newRules = emp.assignedRules.filter((id) => id !== ruleId);
      assignRulesToEmployee(employeeId, newRules);
      toast.current.show({
        severity: "info",
        summary: "Rule Removed",
        detail: "Leave rule removed from employee",
      });
    }
  };

  // Get rule name by ID
  const getRuleName = (ruleId) => {
    const rule = leaveRules.find((r) => r.id === ruleId);
    return rule?.name || ruleId;
  };

  const getRuleShortName = (ruleId) => {
    const rule = leaveRules.find((r) => r.id === ruleId);
    return rule?.shortName || ruleId;
  };

  // Color palette for rule chips
  const ruleColors = [
    { bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-200" },
    { bg: "bg-green-100", text: "text-green-700", border: "border-green-200" },
    {
      bg: "bg-purple-100",
      text: "text-purple-700",
      border: "border-purple-200",
    },
    { bg: "bg-amber-100", text: "text-amber-700", border: "border-amber-200" },
    { bg: "bg-pink-100", text: "text-pink-700", border: "border-pink-200" },
    { bg: "bg-cyan-100", text: "text-cyan-700", border: "border-cyan-200" },
  ];

  const getRuleColor = (index) => ruleColors[index % ruleColors.length];

  // Table view columns
  const actionsTemplate = (row) => (
    <div className="flex items-center gap-1">
      <Button
        icon={<PencilSquareIcon className="h-4 w-4" />}
        className="p-button-text p-button-sm"
        tooltip="Edit"
        tooltipOptions={{ position: "left", mouseTrack: true, mouseTrackTop: 15 }}
        onClick={() => openEditDialog(row)}
      />
      <Button
        icon={<TrashIcon className="h-4 w-4" />}
        className="p-button-text p-button-danger p-button-sm"
        tooltip="Delete"
        tooltipOptions={{ position: "left", mouseTrack: true, mouseTrackTop: 15 }}
        onClick={() => handleDeleteClick(row)}
      />
    </div>
  );

  return (
    <div className="space-y-3">
      <Toast ref={toast} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Leave Rules</h1>
          <p className="text-sm text-gray-500">
            Configure and manage leave type policies
          </p>
        </div>
        <Button
          label="Add Rule"
          icon={<PlusIcon className="h-4 w-4 mr-1" />}
          className="p-button-sm"
          onClick={() => openEditDialog()}
        />
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <TabView
          activeIndex={activeIndex}
          onTabChange={(e) => setActiveIndex(e.index)}
          className="leave-rules-tabview"
        >
          {/* Table View Tab */}
          <TabPanel header="Table View">
            <DataTable
              value={leaveRules}
              size="small"
              stripedRows
              showGridlines
              scrollable
              scrollHeight="calc(100vh - 320px)"
              scrollWidth="100%"
              className="text-sm"
              emptyMessage="No leave rules defined"
            >
              <Column
                field="shortName"
                header="Code"
                sortable
                style={{ minWidth: "70px" }}
              />
              <Column
                field="name"
                header="Name"
                sortable
                style={{ minWidth: "120px" }}
              />
              <Column
                field="annualLimit"
                header="Annual"
                sortable
                style={{ minWidth: "70px", textAlign: "center" }}
              />
              <Column
                field="monthlyLimit"
                header="Monthly"
                sortable
                style={{ minWidth: "70px", textAlign: "center" }}
              />
              <Column
                field="continuousLimit"
                header="Continuous"
                sortable
                style={{ minWidth: "90px", textAlign: "center" }}
              />
              <Column
                field="weekendsIncluded"
                header="Weekends"
                body={(row) => <BooleanBadge value={row.weekendsIncluded} />}
                style={{ minWidth: "80px" }}
              />
              <Column
                field="holidaysIncluded"
                header="Holidays"
                body={(row) => <BooleanBadge value={row.holidaysIncluded} />}
                style={{ minWidth: "80px" }}
              />
              <Column
                field="allowedUnderProbation"
                header="Probation"
                body={(row) => (
                  <BooleanBadge value={row.allowedUnderProbation} />
                )}
                style={{ minWidth: "80px" }}
              />
              <Column
                field="negativeAllowed"
                header="Negative"
                body={(row) => <BooleanBadge value={row.negativeAllowed} />}
                style={{ minWidth: "80px" }}
              />
              <Column
                field="accrualEnabled"
                header="Accrual"
                body={(row) => <BooleanBadge value={row.accrualEnabled} />}
                style={{ minWidth: "70px" }}
              />
              <Column
                header="Actions"
                body={actionsTemplate}
                frozen
                alignFrozen="right"
                style={{ minWidth: "90px" }}
              />
            </DataTable>
          </TabPanel>

          {/* Card View Tab */}
          <TabPanel header="Card View">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-2">
              {leaveRules.map((rule) => (
                <div
                  key={rule.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs font-medium">
                        {rule.shortName}
                      </span>
                      <h3 className="text-sm font-semibold text-gray-900 mt-1">
                        {rule.name}
                      </h3>
                    </div>
                    <div className="flex gap-1">
                      <button
                        className="p-1 text-gray-400 hover:text-indigo-600"
                        onClick={() => openEditDialog(rule)}
                      >
                        <PencilSquareIcon className="h-4 w-4" />
                      </button>
                      <button
                        className="p-1 text-gray-400 hover:text-red-600"
                        onClick={() => {
                          setSelectedRule(rule);
                          setDeleteDialog(true);
                        }}
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                    {rule.description}
                  </p>

                  <div className="grid grid-cols-3 gap-2 text-center mb-3">
                    <div className="bg-gray-50 rounded p-2">
                      <div className="text-lg font-bold text-gray-900">
                        {rule.annualLimit}
                      </div>
                      <div className="text-[10px] text-gray-500">Annual</div>
                    </div>
                    <div className="bg-gray-50 rounded p-2">
                      <div className="text-lg font-bold text-gray-900">
                        {rule.monthlyLimit}
                      </div>
                      <div className="text-[10px] text-gray-500">Monthly</div>
                    </div>
                    <div className="bg-gray-50 rounded p-2">
                      <div className="text-lg font-bold text-gray-900">
                        {rule.continuousLimit}
                      </div>
                      <div className="text-[10px] text-gray-500">
                        Continuous
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {rule.weekendsIncluded && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded">
                        Weekends
                      </span>
                    )}
                    {rule.holidaysIncluded && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-purple-50 text-purple-600 rounded">
                        Holidays
                      </span>
                    )}
                    {rule.negativeAllowed && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-amber-50 text-amber-600 rounded">
                        Negative
                      </span>
                    )}
                    {rule.accrualEnabled && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-emerald-50 text-emerald-600 rounded">
                        Accrual
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </TabPanel>

          {/* Assign Leave Rules Tab */}
          <TabPanel header="Assign Leave Rules">
            {/* Assign Tab Header */}
            <div className="flex items-center justify-between gap-3 flex-wrap p-3 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white text-sm font-medium rounded">
                  {selectedEmployees.length}
                </div>
                <div className="relative">
                  <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <InputText
                    value={assignGlobalFilter}
                    onChange={(e) => setAssignGlobalFilter(e.target.value)}
                    placeholder="Search..."
                    className="search-with-icon text-sm h-9 w-64"
                  />
                </div>
                <Button
                  label="Assign Rules"
                  icon={<CheckCircleIcon className="h-4 w-4 mr-1" />}
                  className="p-button-sm"
                  onClick={openAssignDialog}
                  disabled={selectedEmployees.length === 0}
                />
                {selectedEmployees.length > 0 && (
                  <Button
                    label="Remove All Rules"
                    icon={<TrashIcon className="h-4 w-4 mr-1" />}
                    className="p-button-sm p-button-danger p-button-outlined"
                    onClick={handleBulkDeleteAssignments}
                  />
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  icon={<ArrowUpTrayIcon className="h-4 w-4" />}
                  className="p-button-sm p-button-outlined"
                  tooltip="Import from CSV"
                  tooltipOptions={{ position: "top" }}
                  onClick={handleImportAssignments}
                />
                <Button
                  icon={<ArrowDownTrayIcon className="h-4 w-4" />}
                  className="p-button-sm p-button-outlined"
                  tooltip="Export to CSV"
                  tooltipOptions={{ position: "top" }}
                  onClick={handleExportAssignments}
                />
                <Button
                  label="Template"
                  icon={<ArrowDownTrayIcon className="h-4 w-4 mr-1" />}
                  className="p-button-sm p-button-text"
                  tooltip="Download CSV template"
                  tooltipOptions={{ position: "top" }}
                  onClick={handleExportTemplate}
                />
                <span className="text-sm text-gray-500 ml-2">
                  {leaveAssignments.length} employee(s)
                </span>
              </div>
            </div>

            {/* Assign Tab Table */}
            <DataTable
              value={leaveAssignments}
              size="small"
              stripedRows
              showGridlines
              scrollable
              scrollHeight="calc(100vh - 380px)"
              scrollWidth="100%"
              className="text-sm"
              emptyMessage="No employees found"
              globalFilter={assignGlobalFilter}
              globalFilterFields={[
                "employeeId",
                "employeeName",
                "department",
                "manager",
                "type",
              ]}
              selection={selectedEmployees}
              onSelectionChange={(e) => setSelectedEmployees(e.value)}
              selectionMode="multiple"
              dataKey="employeeId"
            >
              <Column
                selectionMode="multiple"
                headerStyle={{ width: "3rem" }}
              />
              <Column
                field="employeeId"
                header="ID"
                sortable
                style={{ minWidth: "100px" }}
              />
              <Column
                field="employeeName"
                header="Employee Name"
                sortable
                style={{ minWidth: "180px" }}
                body={(row) => (
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-medium">
                      {row.employeeName
                        ?.split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </div>
                    <span>{row.employeeName}</span>
                  </div>
                )}
              />
              <Column
                field="department"
                header="Department"
                sortable
                style={{ minWidth: "120px" }}
                filterField="department"
              />
              <Column
                field="manager"
                header="Manager"
                sortable
                style={{ minWidth: "120px" }}
              />
              <Column
                field="type"
                header="Type"
                sortable
                style={{ minWidth: "100px" }}
              />
              <Column
                header="Rules Applied"
                style={{ minWidth: "220px" }}
                body={(row) => {
                  const ruleCount = row.assignedRules?.length || 0;

                  if (ruleCount === 0) {
                    return (
                      <span className="text-xs text-gray-400 italic">
                        No rules assigned
                      </span>
                    );
                  }

                  return (
                    <div className="relative">
                      <button
                        className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg text-sm text-blue-700 transition-colors w-full justify-between"
                        onClick={(e) => {
                          setCurrentOverlayEmployee(row);
                          rulesOverlayRef.current.toggle(e);
                        }}
                      >
                        <span className="flex items-center gap-1.5">
                          <span className="flex items-center justify-center w-5 h-5 bg-blue-600 text-white text-xs font-bold rounded-full">
                            {ruleCount}
                          </span>
                          <span className="font-medium">
                            {ruleCount === 1 ? "Rule" : "Rules"} Applied
                          </span>
                        </span>
                        <ChevronDownIcon className="h-4 w-4" />
                      </button>
                    </div>
                  );
                }}
              />
            </DataTable>
          </TabPanel>
        </TabView>
      </div>

      {/* Rules Overlay Panel */}
      <OverlayPanel
        ref={rulesOverlayRef}
        className="w-72"
        onHide={() => setCurrentOverlayEmployee(null)}
      >
        {currentOverlayEmployee && (
          <div className="space-y-2">
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide px-1 mb-2">
              Assigned Rules
            </div>
            <div className="space-y-1.5 max-h-60 overflow-y-auto">
              {currentOverlayEmployee.assignedRules?.map((ruleId, idx) => (
                <div
                  key={ruleId}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg ${
                    getRuleColor(idx).bg
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-6 h-6 rounded-full bg-white flex items-center justify-center text-xs font-bold ${
                        getRuleColor(idx).text
                      }`}
                    >
                      {getRuleShortName(ruleId).charAt(0)}
                    </span>
                    <div>
                      <div
                        className={`text-sm font-medium ${
                          getRuleColor(idx).text
                        }`}
                      >
                        {getRuleName(ruleId)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {getRuleShortName(ruleId)}
                      </div>
                    </div>
                  </div>
                  <button
                    className={`p-1 hover:bg-white/70 rounded-full transition-colors ${
                      getRuleColor(idx).text
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeRuleFromEmployee(
                        currentOverlayEmployee.employeeId,
                        ruleId
                      );
                      // Refresh overlay
                      const updatedEmp = leaveAssignments.find(
                        (a) =>
                          a.employeeId === currentOverlayEmployee.employeeId
                      );
                      if (updatedEmp && updatedEmp.assignedRules?.length > 1) {
                        setCurrentOverlayEmployee(updatedEmp);
                      } else {
                        rulesOverlayRef.current.hide();
                      }
                    }}
                    title="Remove rule"
                  >
                    <XCircleIcon className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </OverlayPanel>

      {/* Assign Rules Dialog */}
      <Dialog
        visible={assignDialog}
        onHide={() => setAssignDialog(false)}
        header="Select Rule"
        className="w-[400px]"
        modal
      >
        <div className="px-4 py-3 space-y-4">
          <div className="max-h-[280px] overflow-y-auto border border-gray-200 rounded-lg">
            {leaveRules.map((rule) => (
              <div
                key={rule.id}
                className="flex items-center gap-3 px-3 py-2.5 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 cursor-pointer"
                onClick={() => toggleRuleSelection(rule.id)}
              >
                <Checkbox
                  checked={selectedRulesForAssign.includes(rule.id)}
                  onChange={() => toggleRuleSelection(rule.id)}
                />
                <span className="text-sm text-gray-800">{rule.name}</span>
              </div>
            ))}
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">
              Effective Date
            </label>
            <Calendar
              value={effectiveDate}
              onChange={(e) => setEffectiveDate(e.value)}
              dateFormat="dd/mm/yy"
              placeholder="DD/MM/YYYY"
              className="w-full"
              showIcon
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 px-4 pt-4">
          <Button
            label="CANCEL"
            icon="pi pi-times"
            className="p-button-text"
            onClick={() => setAssignDialog(false)}
          />
          <Button
            label="APPLY"
            icon="pi pi-check"
            onClick={applyRuleAssignments}
            disabled={selectedRulesForAssign.length === 0}
          />
        </div>
      </Dialog>

      {/* Edit/Create Dialog */}
      <Dialog
        visible={editDialog}
        onHide={() => setEditDialog(false)}
        header={selectedRule ? "Edit Leave Rule" : "Add Leave Rule"}
        className="w-[700px]"
        style={{ maxHeight: "90vh" }}
      >
        <div
          className="space-y-4 px-6 py-4 overflow-y-auto"
          style={{ maxHeight: "calc(90vh - 140px)" }}
        >
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-700 flex items-center gap-1 mb-1">
                Name *
                <InformationCircleIcon 
                  className="h-4 w-4 text-gray-400 cursor-help" 
                  data-pr-tooltip="Specify the name for this leave type. This name will appear when employees apply for leave."
                  data-pr-position="top"
                />
              </label>
              <InputText
                value={formData.name || ""}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full"
              />
            </div>
            <div>
              <label className="text-sm text-gray-700 flex items-center gap-1 mb-1">
                Short Name *
                <InformationCircleIcon 
                  className="h-4 w-4 text-gray-400 cursor-help" 
                  data-pr-tooltip="Abbreviated name (max 5 characters) used in displays and reports."
                  data-pr-position="top"
                />
              </label>
              <InputText
                value={formData.shortName || ""}
                onChange={(e) =>
                  setFormData({ ...formData, shortName: e.target.value })
                }
                className="w-full"
                maxLength={5}
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-700 flex items-center gap-1 mb-1">
              Description
              <InformationCircleIcon 
                className="h-4 w-4 text-gray-400 cursor-help" 
                data-pr-tooltip="Optional description to provide additional details about this leave type."
                data-pr-position="top"
              />
            </label>
            <InputText
              value={formData.description || ""}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full"
            />
          </div>

          {/* Limits */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-sm text-gray-700 flex items-center gap-1 mb-1">
                Annual Limit
                <InformationCircleIcon 
                  className="h-4 w-4 text-gray-400 cursor-help" 
                  data-pr-tooltip="Maximum number of leave days allowed in a year."
                  data-pr-position="top"
                />
              </label>
              <InputNumber
                value={formData.annualLimit || 0}
                onValueChange={(e) =>
                  setFormData({ ...formData, annualLimit: e.value })
                }
                className="w-full"
                min={0}
              />
            </div>
            <div>
              <label className="text-sm text-gray-700 flex items-center gap-1 mb-1">
                Monthly Limit
                <InformationCircleIcon 
                  className="h-4 w-4 text-gray-400 cursor-help" 
                  data-pr-tooltip="Maximum number of leave days allowed per month."
                  data-pr-position="top"
                />
              </label>
              <InputNumber
                value={formData.monthlyLimit || 0}
                onValueChange={(e) =>
                  setFormData({ ...formData, monthlyLimit: e.value })
                }
                className="w-full"
                min={0}
              />
            </div>
            <div>
              <label className="text-sm text-gray-700 flex items-center gap-1 mb-1">
                Continuous Limit
                <InformationCircleIcon 
                  className="h-4 w-4 text-gray-400 cursor-help" 
                  data-pr-tooltip="Maximum number of consecutive days allowed in a single leave request."
                  data-pr-position="top"
                />
              </label>
              <InputNumber
                value={formData.continuousLimit || 0}
                onValueChange={(e) =>
                  setFormData({ ...formData, continuousLimit: e.value })
                }
                className="w-full"
                min={0}
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-gray-700 flex items-center gap-1">
                Weekends Included
                <InformationCircleIcon 
                  className="h-4 w-4 text-gray-400 cursor-help" 
                  data-pr-tooltip="Count weekends (Saturday/Sunday) as leave days."
                  data-pr-position="top"
                />
              </span>
              <InputSwitch
                checked={formData.weekendsIncluded || false}
                onChange={(e) =>
                  setFormData({ ...formData, weekendsIncluded: e.value })
                }
              />
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-gray-700 flex items-center gap-1">
                Holidays Included
                <InformationCircleIcon 
                  className="h-4 w-4 text-gray-400 cursor-help" 
                  data-pr-tooltip="Count public holidays as leave days."
                  data-pr-position="top"
                />
              </span>
              <InputSwitch
                checked={formData.holidaysIncluded || false}
                onChange={(e) =>
                  setFormData({ ...formData, holidaysIncluded: e.value })
                }
              />
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-gray-700 flex items-center gap-1">
                Allowed Under Probation
                <InformationCircleIcon 
                  className="h-4 w-4 text-gray-400 cursor-help" 
                  data-pr-tooltip="Allow employees on probation to apply for this leave type."
                  data-pr-position="top"
                />
              </span>
              <InputSwitch
                checked={formData.allowedUnderProbation || false}
                onChange={(e) =>
                  setFormData({ ...formData, allowedUnderProbation: e.value })
                }
              />
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-gray-700 flex items-center gap-1">
                Allowed Under Notice
                <InformationCircleIcon 
                  className="h-4 w-4 text-gray-400 cursor-help" 
                  data-pr-tooltip="Allow employees serving notice period to apply for this leave type."
                  data-pr-position="top"
                />
              </span>
              <InputSwitch
                checked={formData.allowedUnderNoticePeriod || false}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    allowedUnderNoticePeriod: e.value,
                  })
                }
              />
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-gray-700 flex items-center gap-1">
                Negative Balance Allowed
                <InformationCircleIcon 
                  className="h-4 w-4 text-gray-400 cursor-help" 
                  data-pr-tooltip="Allow employees to take leave even when their balance is zero or negative."
                  data-pr-position="top"
                />
              </span>
              <InputSwitch
                checked={formData.negativeAllowed || false}
                onChange={(e) =>
                  setFormData({ ...formData, negativeAllowed: e.value })
                }
              />
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-gray-700 flex items-center gap-1">
                Future Dated Allowed
                <InformationCircleIcon 
                  className="h-4 w-4 text-gray-400 cursor-help" 
                  data-pr-tooltip="Allow employees to apply for leave with future dates."
                  data-pr-position="top"
                />
              </span>
              <InputSwitch
                checked={formData.futureDatedAllowed || false}
                onChange={(e) =>
                  setFormData({ ...formData, futureDatedAllowed: e.value })
                }
              />
            </div>
          </div>

          {/* Backdated */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700 flex items-center gap-1">
                Backdated Allowed
                <InformationCircleIcon 
                  className="h-4 w-4 text-gray-400 cursor-help" 
                  data-pr-tooltip="Allow employees to apply for leave with past dates."
                  data-pr-position="top"
                />
              </span>
              <InputSwitch
                checked={formData.backdatedAllowed || false}
                onChange={(e) =>
                  setFormData({ ...formData, backdatedAllowed: e.value })
                }
              />
            </div>
            {formData.backdatedAllowed && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Up to</span>
                <InputNumber
                  value={formData.backdatedAllowedUpTo || 0}
                  onValueChange={(e) =>
                    setFormData({ ...formData, backdatedAllowedUpTo: e.value })
                  }
                  className="w-20"
                  min={0}
                />
                <span className="text-sm text-gray-600">days</span>
              </div>
            )}
          </div>

          {/* Accrual */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700 flex items-center gap-1">
                Accrual Enabled
                <InformationCircleIcon 
                  className="h-4 w-4 text-gray-400 cursor-help" 
                  data-pr-tooltip="Enable automatic accrual of leave days over time based on defined rate and frequency."
                  data-pr-position="top"
                />
              </span>
              <InputSwitch
                checked={formData.accrualEnabled || false}
                onChange={(e) =>
                  setFormData({ ...formData, accrualEnabled: e.value })
                }
              />
            </div>
            {formData.accrualEnabled && (
              <div className="flex flex-col gap-3 pl-4">
                <div className="flex items-center gap-3">
                  <InputNumber
                    value={formData.accrualRate || 0}
                    onValueChange={(e) =>
                      setFormData({ ...formData, accrualRate: e.value })
                    }
                    className="w-20"
                    min={0}
                    minFractionDigits={1}
                    maxFractionDigits={2}
                  />
                  <span className="text-sm text-gray-600">day(s) per</span>
                  <Dropdown
                    value={formData.accrualFrequency || "MONTHLY"}
                    options={accrualFrequencies}
                    onChange={(e) =>
                      setFormData({ ...formData, accrualFrequency: e.value })
                    }
                    className="w-32"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600">Credited at:</span>
                  <Dropdown
                    value={formData.accrualPeriod || "END"}
                    options={accrualPeriods}
                    onChange={(e) =>
                      setFormData({ ...formData, accrualPeriod: e.value })
                    }
                    className="w-48"
                    placeholder="Select period"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700 flex items-center gap-1">
                    Credit on Present Day Basis
                    <InformationCircleIcon 
                      className="h-4 w-4 text-gray-400 cursor-help" 
                      data-pr-tooltip="Leave is credited daily based on attendance/presence."
                      data-pr-position="top"
                    />
                  </span>
                  <InputSwitch
                    checked={formData.creditOnPresentDayBasis || false}
                    onChange={(e) =>
                      setFormData({ ...formData, creditOnPresentDayBasis: e.value })
                    }
                  />
                </div>
              </div>
            )}
          </div>

          {/* Carry Forward */}
          <div className="space-y-2 pt-2 border-t">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700 flex items-center gap-1">
                Carry Forward Enabled
                <InformationCircleIcon 
                  className="h-4 w-4 text-gray-400 cursor-help" 
                  data-pr-tooltip="Allow unused leave days to be carried forward to the next year up to a maximum limit."
                  data-pr-position="top"
                />
              </span>
              <InputSwitch
                checked={formData.carryForwardEnabled || false}
                onChange={(e) =>
                  setFormData({ ...formData, carryForwardEnabled: e.value })
                }
              />
            </div>
            {formData.carryForwardEnabled && (
              <div className="flex items-center gap-3 pl-4">
                <span className="text-sm text-gray-600">
                  Max carry forward:
                </span>
                <InputNumber
                  value={formData.maxCarryForward || 0}
                  onValueChange={(e) =>
                    setFormData({ ...formData, maxCarryForward: e.value })
                  }
                  className="w-24"
                  min={0}
                  suffix=" days"
                />
              </div>
            )}
          </div>

          {/* Leave Encash */}
          <div className="flex items-center justify-between py-2 border-t">
            <span className="text-sm text-gray-700 flex items-center gap-1">
              Leave Encash Enabled
              <InformationCircleIcon 
                className="h-4 w-4 text-gray-400 cursor-help" 
                data-pr-tooltip="Allow employees to convert unused leave days to cash payout."
                data-pr-position="top"
              />
            </span>
            <InputSwitch
              checked={formData.leaveEncashEnabled || false}
              onChange={(e) =>
                setFormData({ ...formData, leaveEncashEnabled: e.value })
              }
            />
          </div>

          {/* Apply Leave for Next Year Till */}
          <div className="flex items-center justify-between py-2 border-t">
            <span className="text-sm text-gray-700 flex items-center gap-1">
              Apply Leave for Next Year Till
              <InformationCircleIcon 
                className="h-4 w-4 text-gray-400 cursor-help" 
                data-pr-tooltip="The cutoff month until which employees can apply for next year's leave."
                data-pr-position="top"
              />
            </span>
            <Dropdown
              value={formData.applyLeaveForNextYearTill || "December"}
              options={months}
              onChange={(e) =>
                setFormData({ ...formData, applyLeaveForNextYearTill: e.value })
              }
              className="w-40"
              placeholder="Select month"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              label="Cancel"
              icon="pi pi-times"
              className="p-button-text"
              onClick={() => setEditDialog(false)}
            />
            <Button label="Save Rule" icon="pi pi-check" onClick={saveRule} />
          </div>
        </div>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog
        visible={deleteDialog}
        onHide={() => setDeleteDialog(false)}
        header="Confirm Delete"
        className="w-[400px]"
      >
        <div className="px-6 py-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete{" "}
            <strong>{selectedRule?.name}</strong>? This action cannot be undone.
          </p>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              label="Cancel"
              icon="pi pi-times"
              className="p-button-text"
              onClick={() => setDeleteDialog(false)}
            />
            <Button
              label="Delete"
              icon="pi pi-trash"
              className="p-button-danger"
              onClick={confirmDelete}
            />
          </div>
        </div>
      </Dialog>
      
      <Tooltip target="[data-pr-tooltip]" position="top" showDelay={300} hideDelay={300} />
      <ConfirmDialog />
    </div>
  );
};

export default AdminLeaveRules;
