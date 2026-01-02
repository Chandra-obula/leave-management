import { createContext, useContext, useState, useEffect } from "react";

const LeaveContext = createContext(null);

// Mock leave rules
const INITIAL_LEAVE_RULES = [
  {
    id: "CL",
    name: "Casual Leave",
    description: "Short term leaves for personal reasons",
    shortName: "CL",
    annualLimit: 12,
    monthlyLimit: 2,
    continuousLimit: 3,
    weekendsIncluded: false,
    holidaysIncluded: false,
    allowedUnderProbation: true,
    allowedUnderNoticePeriod: false,
    negativeAllowed: false,
    accrualEnabled: true,
    accrualFrequency: "Monthly",
    accrualRate: 1,
    accrualPeriodStart: "2025-01-01",
    accrualPeriodEnd: "2025-12-31",
    creditOnPresentDayBasis: true,
    futureDatedAllowed: true,
    futureDatedAllowedAfter: 0,
    backdatedAllowed: true,
    backdatedAllowedUpTo: 7,
    applyLeaveForNextYearTill: "December",
    carryForwardEnabled: true,
    leaveEncashEnabled: false,
  },
  {
    id: "EL",
    name: "Earned Leave",
    description: "Privilege leave earned through service",
    shortName: "EL",
    annualLimit: 24,
    monthlyLimit: 2,
    continuousLimit: 31,
    weekendsIncluded: false,
    holidaysIncluded: false,
    allowedUnderProbation: false,
    allowedUnderNoticePeriod: true,
    negativeAllowed: false,
    accrualEnabled: true,
    accrualFrequency: "Monthly",
    accrualRate: 2,
    accrualPeriodStart: "2025-01-01",
    accrualPeriodEnd: "2025-12-31",
    creditOnPresentDayBasis: true,
    futureDatedAllowed: true,
    futureDatedAllowedAfter: 30,
    backdatedAllowed: false,
    backdatedAllowedUpTo: 0,
    applyLeaveForNextYearTill: "November",
    carryForwardEnabled: true,
    leaveEncashEnabled: true,
  },
  {
    id: "SL",
    name: "Sick Leave",
    description: "Medical leave for illness",
    shortName: "SL",
    annualLimit: 10,
    monthlyLimit: 3,
    continuousLimit: 5,
    weekendsIncluded: true,
    holidaysIncluded: true,
    allowedUnderProbation: true,
    allowedUnderNoticePeriod: true,
    negativeAllowed: true,
    accrualEnabled: false,
    accrualFrequency: "Monthly",
    accrualRate: 0,
    accrualPeriodStart: "2025-01-01",
    accrualPeriodEnd: "2025-12-31",
    creditOnPresentDayBasis: false,
    futureDatedAllowed: false,
    futureDatedAllowedAfter: 0,
    backdatedAllowed: true,
    backdatedAllowedUpTo: 3,
    applyLeaveForNextYearTill: "December",
    carryForwardEnabled: false,
    leaveEncashEnabled: false,
  },
  {
    id: "CO",
    name: "Comp Off",
    description: "Compensatory off for overtime work",
    shortName: "CO",
    annualLimit: 12,
    monthlyLimit: 2,
    continuousLimit: 2,
    weekendsIncluded: false,
    holidaysIncluded: false,
    allowedUnderProbation: true,
    allowedUnderNoticePeriod: false,
    negativeAllowed: false,
    accrualEnabled: false,
    accrualFrequency: "Monthly",
    accrualRate: 0,
    accrualPeriodStart: "2025-01-01",
    accrualPeriodEnd: "2025-12-31",
    creditOnPresentDayBasis: false,
    futureDatedAllowed: true,
    futureDatedAllowedAfter: 0,
    backdatedAllowed: true,
    backdatedAllowedUpTo: 14,
    applyLeaveForNextYearTill: "December",
    carryForwardEnabled: false,
    leaveEncashEnabled: false,
  },
];

// Mock leave balances
const INITIAL_LEAVE_BALANCES = [
  {
    employeeId: "EMP001",
    employeeName: "John Doe",
    department: "Engineering",
    location: "New York",
    balances: {
      CL: { credited: 12, total: 12, applied: 2, penalty: 0, balance: 10 },
      EL: { credited: 20, total: 24, applied: 5, penalty: 0, balance: 15 },
      SL: { credited: 10, total: 10, applied: 1, penalty: 0, balance: 9 },
      CO: { credited: 3, total: 3, applied: 0, penalty: 0, balance: 3 },
    },
    accrualHistory: {
      CL: [
        { month: "Jan", credited: 1, applied: 0, penalty: 0, balance: 1 },
        { month: "Feb", credited: 1, applied: 0, penalty: 0, balance: 2 },
        { month: "Mar", credited: 1, applied: 1, penalty: 0, balance: 2 },
        { month: "Apr", credited: 1, applied: 0, penalty: 0, balance: 3 },
        { month: "May", credited: 1, applied: 1, penalty: 0, balance: 3 },
        { month: "Jun", credited: 1, applied: 0, penalty: 0, balance: 4 },
        { month: "Jul", credited: 1, applied: 0, penalty: 0, balance: 5 },
        { month: "Aug", credited: 1, applied: 0, penalty: 0, balance: 6 },
        { month: "Sep", credited: 1, applied: 0, penalty: 0, balance: 7 },
        { month: "Oct", credited: 1, applied: 0, penalty: 0, balance: 8 },
        { month: "Nov", credited: 1, applied: 0, penalty: 0, balance: 9 },
        { month: "Dec", credited: 1, applied: 0, penalty: 0, balance: 10 },
      ],
      EL: [
        { month: "Jan", credited: 2, applied: 0, penalty: 0, balance: 2 },
        { month: "Feb", credited: 2, applied: 0, penalty: 0, balance: 4 },
        { month: "Mar", credited: 2, applied: 3, penalty: 0, balance: 3 },
        { month: "Apr", credited: 2, applied: 0, penalty: 0, balance: 5 },
        { month: "May", credited: 2, applied: 2, penalty: 0, balance: 5 },
        { month: "Jun", credited: 2, applied: 0, penalty: 0, balance: 7 },
        { month: "Jul", credited: 2, applied: 0, penalty: 0, balance: 9 },
        { month: "Aug", credited: 2, applied: 0, penalty: 0, balance: 11 },
        { month: "Sep", credited: 2, applied: 0, penalty: 0, balance: 13 },
        { month: "Oct", credited: 2, applied: 0, penalty: 0, balance: 15 },
        { month: "Nov", credited: 0, applied: 0, penalty: 0, balance: 15 },
        { month: "Dec", credited: 0, applied: 0, penalty: 0, balance: 15 },
      ],
    },
  },
  {
    employeeId: "EMP002",
    employeeName: "Jane Smith",
    department: "Marketing",
    location: "San Francisco",
    balances: {
      CL: { credited: 12, total: 12, applied: 3, penalty: 0, balance: 9 },
      EL: { credited: 18, total: 24, applied: 7, penalty: 0, balance: 11 },
      SL: { credited: 10, total: 10, applied: 2, penalty: 0, balance: 8 },
      CO: { credited: 2, total: 2, applied: 1, penalty: 0, balance: 1 },
    },
    accrualHistory: {},
  },
  {
    employeeId: "EMP003",
    employeeName: "Bob Wilson",
    department: "Sales",
    location: "London",
    balances: {
      CL: { credited: 12, total: 12, applied: 1, penalty: 0, balance: 11 },
      EL: { credited: 15, total: 24, applied: 3, penalty: 0, balance: 12 },
      SL: { credited: 10, total: 10, applied: 0, penalty: 0, balance: 10 },
      CO: { credited: 4, total: 4, applied: 2, penalty: 0, balance: 2 },
    },
    accrualHistory: {},
  },
];

// Mock leave requests
const INITIAL_LEAVE_REQUESTS = [
  {
    id: "LR001",
    employeeId: "EMP001",
    employeeName: "John Doe",
    department: "Engineering",
    leaveType: "CL",
    leaveTypeName: "Casual Leave",
    startDate: "2025-06-10",
    endDate: "2025-06-12",
    days: 3,
    reason: "Personal work",
    status: "Approved",
    appliedOn: "2025-06-01",
    approvedBy: "Admin User",
    approvedOn: "2025-06-02",
  },
  {
    id: "LR002",
    employeeId: "EMP001",
    employeeName: "John Doe",
    department: "Engineering",
    leaveType: "EL",
    leaveTypeName: "Earned Leave",
    startDate: "2025-08-15",
    endDate: "2025-08-19",
    days: 5,
    reason: "Vacation",
    status: "Pending",
    appliedOn: "2025-07-20",
  },
  {
    id: "LR003",
    employeeId: "EMP002",
    employeeName: "Jane Smith",
    department: "Marketing",
    leaveType: "SL",
    leaveTypeName: "Sick Leave",
    startDate: "2025-05-05",
    endDate: "2025-05-06",
    days: 2,
    reason: "Fever",
    status: "Approved",
    appliedOn: "2025-05-05",
    approvedBy: "Admin User",
    approvedOn: "2025-05-05",
  },
  {
    id: "LR004",
    employeeId: "EMP003",
    employeeName: "Bob Wilson",
    department: "Sales",
    leaveType: "CO",
    leaveTypeName: "Comp Off",
    startDate: "2025-07-01",
    endDate: "2025-07-02",
    days: 2,
    reason: "Weekend work compensation",
    status: "Submitted",
    appliedOn: "2025-06-28",
  },
];

// Mock leave assignments
const INITIAL_LEAVE_ASSIGNMENTS = [
  {
    employeeId: "EMP001",
    employeeName: "John Doe",
    department: "Engineering",
    manager: "Sarah Smith",
    type: "Full Time",
    assignedRules: ["CL", "EL", "SL", "CO"],
  },
  {
    employeeId: "EMP002",
    employeeName: "Jane Smith",
    department: "Marketing",
    manager: "Mike Johnson",
    type: "Full Time",
    assignedRules: ["CL", "EL", "SL", "CO"],
  },
  {
    employeeId: "EMP003",
    employeeName: "Bob Wilson",
    department: "Sales",
    manager: "Sarah Smith",
    type: "Contract",
    assignedRules: ["CL", "SL"],
  },
];

export const LeaveProvider = ({ children }) => {
  const [leaveRules, setLeaveRules] = useState([]);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [leaveAssignments, setLeaveAssignments] = useState([]);
  const [selectedYear, setSelectedYear] = useState(2025);

  useEffect(() => {
    // Load initial data
    const storedRules = localStorage.getItem("leaveRules");
    const storedBalances = localStorage.getItem("leaveBalances");
    const storedRequests = localStorage.getItem("leaveRequests");
    const storedAssignments = localStorage.getItem("leaveAssignments");

    setLeaveRules(storedRules ? JSON.parse(storedRules) : INITIAL_LEAVE_RULES);
    setLeaveBalances(
      storedBalances ? JSON.parse(storedBalances) : INITIAL_LEAVE_BALANCES
    );
    setLeaveRequests(
      storedRequests ? JSON.parse(storedRequests) : INITIAL_LEAVE_REQUESTS
    );
    setLeaveAssignments(
      storedAssignments
        ? JSON.parse(storedAssignments)
        : INITIAL_LEAVE_ASSIGNMENTS
    );
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (leaveRules.length > 0)
      localStorage.setItem("leaveRules", JSON.stringify(leaveRules));
  }, [leaveRules]);

  useEffect(() => {
    if (leaveBalances.length > 0)
      localStorage.setItem("leaveBalances", JSON.stringify(leaveBalances));
  }, [leaveBalances]);

  useEffect(() => {
    if (leaveRequests.length > 0)
      localStorage.setItem("leaveRequests", JSON.stringify(leaveRequests));
  }, [leaveRequests]);

  useEffect(() => {
    if (leaveAssignments.length > 0)
      localStorage.setItem(
        "leaveAssignments",
        JSON.stringify(leaveAssignments)
      );
  }, [leaveAssignments]);

  // Leave Rules CRUD with audit fields
  const addLeaveRule = (rule, createdBy = "Admin") => {
    const ruleWithAudit = {
      ...rule,
      createdAt: new Date().toISOString(),
      createdBy,
      updatedAt: new Date().toISOString(),
      updatedBy: createdBy,
    };
    setLeaveRules([...leaveRules, ruleWithAudit]);
  };

  const updateLeaveRule = (id, updatedRule, updatedBy = "Admin") => {
    setLeaveRules(
      leaveRules.map((rule) =>
        rule.id === id
          ? {
              ...updatedRule,
              createdAt: rule.createdAt,
              createdBy: rule.createdBy,
              updatedAt: new Date().toISOString(),
              updatedBy,
            }
          : rule
      )
    );
  };

  const deleteLeaveRule = (id) => {
    setLeaveRules(leaveRules.filter((rule) => rule.id !== id));
    // Also remove from all assignments
    setLeaveAssignments(
      leaveAssignments.map((emp) => ({
        ...emp,
        assignedRules:
          emp.assignedRules?.filter((ruleId) => ruleId !== id) || [],
      }))
    );
  };

  // Leave Requests CRUD
  const addLeaveRequest = (request) => {
    const newRequest = {
      ...request,
      id: `LR${String(leaveRequests.length + 1).padStart(3, "0")}`,
      appliedOn: new Date().toISOString().split("T")[0],
      status: "Submitted",
    };
    setLeaveRequests([...leaveRequests, newRequest]);
    return newRequest;
  };

  const updateLeaveRequest = (id, updates) => {
    setLeaveRequests(
      leaveRequests.map((req) => (req.id === id ? { ...req, ...updates } : req))
    );
  };

  const deleteLeaveRequest = (id) => {
    setLeaveRequests(leaveRequests.filter((req) => req.id !== id));
  };

  const approveLeaveRequest = (id, approvedBy) => {
    updateLeaveRequest(id, {
      status: "Approved",
      approvedBy,
      approvedOn: new Date().toISOString().split("T")[0],
    });
  };

  const rejectLeaveRequest = (id, rejectedBy, reason) => {
    updateLeaveRequest(id, {
      status: "Rejected",
      rejectedBy,
      rejectedOn: new Date().toISOString().split("T")[0],
      rejectionReason: reason,
    });
  };

  // Leave Balance Management
  const updateLeaveBalance = (employeeId, balancesOrLeaveType, balance) => {
    // If balancesOrLeaveType is an object, it's the full balances update
    if (typeof balancesOrLeaveType === "object") {
      setLeaveBalances(
        leaveBalances.map((emp) =>
          emp.employeeId === employeeId
            ? {
                ...emp,
                balances: balancesOrLeaveType,
              }
            : emp
        )
      );
    } else {
      // Legacy support: balancesOrLeaveType is leaveType string
      setLeaveBalances(
        leaveBalances.map((emp) =>
          emp.employeeId === employeeId
            ? {
                ...emp,
                balances: {
                  ...emp.balances,
                  [balancesOrLeaveType]: balance,
                },
              }
            : emp
        )
      );
    }
  };

  // Leave Assignments
  const assignRulesToEmployee = (employeeId, ruleIds) => {
    const existingAssignment = leaveAssignments.find(
      (a) => a.employeeId === employeeId
    );
    if (existingAssignment) {
      setLeaveAssignments(
        leaveAssignments.map((a) =>
          a.employeeId === employeeId ? { ...a, assignedRules: ruleIds } : a
        )
      );
    } else {
      // Create new assignment with basic employee data
      setLeaveAssignments([
        ...leaveAssignments,
        {
          employeeId,
          employeeName: "Unknown Employee",
          department: "",
          manager: "",
          type: "Full Time",
          assignedRules: ruleIds,
        },
      ]);
    }
  };

  const value = {
    leaveRules,
    leaveBalances,
    leaveRequests,
    leaveAssignments,
    selectedYear,
    setSelectedYear,
    addLeaveRule,
    updateLeaveRule,
    deleteLeaveRule,
    addLeaveRequest,
    updateLeaveRequest,
    deleteLeaveRequest,
    approveLeaveRequest,
    rejectLeaveRequest,
    updateLeaveBalance,
    assignRulesToEmployee,
  };

  return (
    <LeaveContext.Provider value={value}>{children}</LeaveContext.Provider>
  );
};

export const useLeave = () => {
  const context = useContext(LeaveContext);
  if (!context) {
    throw new Error("useLeave must be used within LeaveProvider");
  }
  return context;
};
