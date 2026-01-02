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
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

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
  const { leaveRules, addLeaveRule, updateLeaveRule, deleteLeaveRule } =
    useLeave();
  const toast = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [editDialog, setEditDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedRule, setSelectedRule] = useState(null);
  const [formData, setFormData] = useState({});

  const accrualFrequencies = [
    { label: "Monthly", value: "MONTHLY" },
    { label: "Yearly", value: "YEARLY" },
    { label: "Quarterly", value: "QUARTERLY" },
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
        backdatedAllowed: false,
        backdatedAllowedUpTo: 0,
        accrualEnabled: false,
        accrualRate: 0,
        accrualFrequency: "MONTHLY",
        carryForwardEnabled: false,
        maxCarryForward: 0,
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

  // Table view columns
  const actionsTemplate = (row) => (
    <div className="flex items-center gap-1">
      <Button
        icon={<PencilSquareIcon className="h-4 w-4" />}
        className="p-button-text p-button-sm"
        tooltip="Edit"
        onClick={() => openEditDialog(row)}
      />
      <Button
        icon={<TrashIcon className="h-4 w-4" />}
        className="p-button-text p-button-danger p-button-sm"
        tooltip="Delete"
        onClick={() => {
          setSelectedRule(row);
          setDeleteDialog(true);
        }}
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
            <div className="overflow-x-auto">
              <DataTable
                value={leaveRules}
                size="small"
                stripedRows
                showGridlines
                scrollable
                scrollHeight="calc(100vh - 320px)"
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
            </div>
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
        </TabView>
      </div>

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
              <label className="text-sm text-gray-700 block mb-1">Name *</label>
              <InputText
                value={formData.name || ""}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full"
              />
            </div>
            <div>
              <label className="text-sm text-gray-700 block mb-1">
                Short Name *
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
            <label className="text-sm text-gray-700 block mb-1">
              Description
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
              <label className="text-sm text-gray-700 block mb-1">
                Annual Limit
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
              <label className="text-sm text-gray-700 block mb-1">
                Monthly Limit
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
              <label className="text-sm text-gray-700 block mb-1">
                Continuous Limit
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
              <span className="text-sm text-gray-700">Weekends Included</span>
              <InputSwitch
                checked={formData.weekendsIncluded || false}
                onChange={(e) =>
                  setFormData({ ...formData, weekendsIncluded: e.value })
                }
              />
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-gray-700">Holidays Included</span>
              <InputSwitch
                checked={formData.holidaysIncluded || false}
                onChange={(e) =>
                  setFormData({ ...formData, holidaysIncluded: e.value })
                }
              />
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-gray-700">
                Allowed Under Probation
              </span>
              <InputSwitch
                checked={formData.allowedUnderProbation || false}
                onChange={(e) =>
                  setFormData({ ...formData, allowedUnderProbation: e.value })
                }
              />
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-gray-700">
                Allowed Under Notice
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
              <span className="text-sm text-gray-700">
                Negative Balance Allowed
              </span>
              <InputSwitch
                checked={formData.negativeAllowed || false}
                onChange={(e) =>
                  setFormData({ ...formData, negativeAllowed: e.value })
                }
              />
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-sm text-gray-700">
                Future Dated Allowed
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
              <span className="text-sm text-gray-700">Backdated Allowed</span>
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
              <span className="text-sm text-gray-700">Accrual Enabled</span>
              <InputSwitch
                checked={formData.accrualEnabled || false}
                onChange={(e) =>
                  setFormData({ ...formData, accrualEnabled: e.value })
                }
              />
            </div>
            {formData.accrualEnabled && (
              <div className="flex items-center gap-3 pl-4">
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
            )}
          </div>

          {/* Carry Forward */}
          <div className="space-y-2 pt-2 border-t">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">
                Carry Forward Enabled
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

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 pb-2 sticky bottom-0 bg-white border-t mt-4">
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
        footer={
          <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 border-t">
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
        }
      >
        <div className="px-6 py-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete{" "}
            <strong>{selectedRule?.name}</strong>? This action cannot be undone.
          </p>
        </div>
      </Dialog>
    </div>
  );
};

export default AdminLeaveRules;
