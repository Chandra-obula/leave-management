import { useState } from "react";
import { useLeave } from "../../context/LeaveContext";
import { useAuth } from "../../context/AuthContext";
import { TabView, TabPanel } from "primereact/tabview";
import {
  CalendarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

const EmployeeLeaveRules = () => {
  const { leaveRules, leaveAssignments } = useLeave();
  const { getEffectiveUser } = useAuth();
  const user = getEffectiveUser();
  const [activeIndex, setActiveIndex] = useState(0);

  // Get rules assigned to this employee
  const employeeAssignment = leaveAssignments.find(
    (a) => a.employeeId === user?.employeeId
  );
  const assignedRuleIds =
    employeeAssignment?.assignedRules || leaveRules.map((r) => r.id);
  const assignedRules = leaveRules.filter((r) =>
    assignedRuleIds.includes(r.id)
  );

  const BooleanBadge = ({ value, trueText = "Yes", falseText = "No" }) => (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${
        value ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"
      }`}
    >
      {value ? (
        <CheckCircleIcon className="h-3 w-3" />
      ) : (
        <XCircleIcon className="h-3 w-3" />
      )}
      {value ? trueText : falseText}
    </span>
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Leave Rules</h1>
        <p className="text-sm text-gray-500">
          View leave policies applicable to you
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <TabView
          activeIndex={activeIndex}
          onTabChange={(e) => setActiveIndex(e.index)}
        >
          {assignedRules.map((rule) => (
            <TabPanel
              key={rule.id}
              header={
                <span className="text-sm font-medium">
                  {rule.shortName} - {rule.name}
                </span>
              }
            >
              <div className="p-4 space-y-4">
                {/* Description */}
                <div>
                  <p className="text-sm text-gray-600">{rule.description}</p>
                </div>

                {/* Limits Section */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-gray-900">
                      {rule.annualLimit}
                    </div>
                    <div className="text-xs text-gray-500">Annual Limit</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-gray-900">
                      {rule.monthlyLimit}
                    </div>
                    <div className="text-xs text-gray-500">Monthly Limit</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-gray-900">
                      {rule.continuousLimit}
                    </div>
                    <div className="text-xs text-gray-500">
                      Continuous Limit
                    </div>
                  </div>
                </div>

                {/* General Rules */}
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-2">
                    General Rules
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex justify-between py-1.5 border-b border-gray-100">
                      <span className="text-gray-600">Weekends Included</span>
                      <BooleanBadge value={rule.weekendsIncluded} />
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-gray-100">
                      <span className="text-gray-600">Holidays Included</span>
                      <BooleanBadge value={rule.holidaysIncluded} />
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-gray-100">
                      <span className="text-gray-600">During Probation</span>
                      <BooleanBadge
                        value={rule.allowedUnderProbation}
                        trueText="Allowed"
                        falseText="Not Allowed"
                      />
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-gray-100">
                      <span className="text-gray-600">During Notice</span>
                      <BooleanBadge
                        value={rule.allowedUnderNoticePeriod}
                        trueText="Allowed"
                        falseText="Not Allowed"
                      />
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-gray-100">
                      <span className="text-gray-600">Negative Balance</span>
                      <BooleanBadge value={rule.negativeAllowed} />
                    </div>
                  </div>
                </div>

                {/* Date Rules */}
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-2">
                    Date Rules
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex justify-between py-1.5 border-b border-gray-100">
                      <span className="text-gray-600">Future Dated</span>
                      <BooleanBadge value={rule.futureDatedAllowed} />
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-gray-100">
                      <span className="text-gray-600">Backdated</span>
                      <span className="text-gray-900 text-xs">
                        {rule.backdatedAllowed
                          ? `Up to ${rule.backdatedAllowedUpTo} days`
                          : "Not Allowed"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Accrual */}
                {rule.accrualEnabled && (
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <ClockIcon className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-medium text-blue-900">
                        Accrual Enabled
                      </span>
                    </div>
                    <div className="text-sm text-blue-700">
                      {rule.accrualRate} day(s) per{" "}
                      {rule.accrualFrequency?.toLowerCase()}
                    </div>
                  </div>
                )}
              </div>
            </TabPanel>
          ))}
        </TabView>
      </div>
    </div>
  );
};

export default EmployeeLeaveRules;
