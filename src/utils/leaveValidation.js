import {
  parseISO,
  differenceInCalendarDays,
  isBefore,
  isAfter,
  addDays,
  subDays,
  format,
} from "date-fns";

/**
 * Validates a leave request against all business rules
 * @param {Object} request - The leave request to validate
 * @param {Object} rule - The leave rule
 * @param {Object} balance - Employee's leave balance
 * @param {Array} existingRequests - All existing leave requests for the employee
 * @returns {Object} - { valid: boolean, errors: string[] }
 */
export const validateLeaveRequest = (
  request,
  rule,
  balance,
  existingRequests = []
) => {
  const errors = [];

  if (!request.startDate || !request.endDate) {
    errors.push("Start date and end date are required");
    return { valid: false, errors };
  }

  const startDate = parseISO(request.startDate);
  const endDate = parseISO(request.endDate);
  const today = new Date();
  const leaveDays = differenceInCalendarDays(endDate, startDate) + 1;

  // Basic date validation
  if (isBefore(endDate, startDate)) {
    errors.push("End date must be after start date");
  }

  if (leaveDays <= 0) {
    errors.push("Invalid leave duration");
  }

  // Rule-based validations
  if (rule) {
    // Continuous leave limit
    if (leaveDays > rule.continuousLimit) {
      errors.push(
        `Cannot apply more than ${rule.continuousLimit} continuous days for ${rule.name}`
      );
    }

    // Monthly limit check
    const requestMonth = startDate.getMonth();
    const requestYear = startDate.getFullYear();
    const monthlyLeaves = existingRequests.filter((req) => {
      const reqDate = parseISO(req.startDate);
      return (
        req.leaveType === rule.id &&
        reqDate.getMonth() === requestMonth &&
        reqDate.getFullYear() === requestYear &&
        req.status !== "Rejected" &&
        req.status !== "Cancelled"
      );
    });

    const monthlyTotal =
      monthlyLeaves.reduce((sum, req) => sum + (req.days || 0), 0) + leaveDays;
    if (monthlyTotal > rule.monthlyLimit) {
      errors.push(
        `Monthly limit of ${rule.monthlyLimit} days exceeded for ${
          rule.name
        }. Already used ${monthlyTotal - leaveDays} days this month.`
      );
    }

    // Annual limit check
    const yearlyLeaves = existingRequests.filter((req) => {
      const reqDate = parseISO(req.startDate);
      return (
        req.leaveType === rule.id &&
        reqDate.getFullYear() === requestYear &&
        req.status !== "Rejected" &&
        req.status !== "Cancelled"
      );
    });

    const annualTotal =
      yearlyLeaves.reduce((sum, req) => sum + (req.days || 0), 0) + leaveDays;
    if (annualTotal > rule.annualLimit) {
      errors.push(
        `Annual limit of ${rule.annualLimit} days exceeded for ${
          rule.name
        }. Already used ${annualTotal - leaveDays} days this year.`
      );
    }

    // Balance check
    if (balance) {
      const ruleBalance = balance.balances?.[rule.id];
      if (
        ruleBalance &&
        leaveDays > ruleBalance.balance &&
        !rule.negativeAllowed
      ) {
        errors.push(
          `Insufficient balance. Available: ${ruleBalance.balance} days, Requested: ${leaveDays} days`
        );
      }
    }

    // Future-dated leave validation
    if (!rule.futureDatedAllowed && isAfter(startDate, today)) {
      errors.push(`Future-dated leaves are not allowed for ${rule.name}`);
    }

    if (rule.futureDatedAllowed && rule.futureDatedAllowedAfter > 0) {
      const minFutureDate = addDays(today, rule.futureDatedAllowedAfter);
      if (isAfter(startDate, today) && isBefore(startDate, minFutureDate)) {
        errors.push(
          `Future-dated leaves must be applied at least ${rule.futureDatedAllowedAfter} days in advance`
        );
      }
    }

    // Backdated leave validation
    if (!rule.backdatedAllowed && isBefore(startDate, today)) {
      errors.push(`Backdated leaves are not allowed for ${rule.name}`);
    }

    if (rule.backdatedAllowed && rule.backdatedAllowedUpTo > 0) {
      const minBackDate = subDays(today, rule.backdatedAllowedUpTo);
      if (isBefore(startDate, minBackDate)) {
        errors.push(
          `Backdated leaves can only be applied up to ${rule.backdatedAllowedUpTo} days in the past`
        );
      }
    }
  }

  // Overlapping leave check
  const overlapping = existingRequests.find((req) => {
    if (req.status === "Rejected" || req.status === "Cancelled") return false;
    const reqStart = parseISO(req.startDate);
    const reqEnd = parseISO(req.endDate);
    return (
      (isBefore(startDate, reqEnd) ||
        startDate.getTime() === reqEnd.getTime()) &&
      (isAfter(endDate, reqStart) || endDate.getTime() === reqStart.getTime())
    );
  });

  if (overlapping) {
    errors.push(
      `Leave request overlaps with existing request from ${overlapping.startDate} to ${overlapping.endDate}`
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * Calculate the number of leave days excluding weekends and holidays if configured
 * @param {string} startDate - Start date (ISO format)
 * @param {string} endDate - End date (ISO format)
 * @param {Object} rule - Leave rule configuration
 * @param {Array} holidays - List of holiday dates
 * @returns {number} - Number of leave days
 */
export const calculateLeaveDays = (startDate, endDate, rule, holidays = []) => {
  if (!startDate || !endDate) return 0;

  const start = parseISO(startDate);
  const end = parseISO(endDate);
  let days = 0;
  let currentDate = start;

  while (currentDate <= end) {
    let countDay = true;

    // Check if weekend should be excluded
    if (!rule?.weekendsIncluded) {
      const dayOfWeek = currentDate.getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        // Sunday = 0, Saturday = 6
        countDay = false;
      }
    }

    // Check if holiday should be excluded
    if (!rule?.holidaysIncluded && countDay) {
      const dateStr = currentDate.toISOString().split("T")[0];
      if (holidays.includes(dateStr)) {
        countDay = false;
      }
    }

    if (countDay) {
      days++;
    }

    currentDate = addDays(currentDate, 1);
  }

  return days;
};

/**
 * Get status badge styling
 * @param {string} status - Leave request status
 * @returns {string} - CSS classes for badge
 */
export const getStatusBadgeClass = (status) => {
  const styles = {
    Draft: "bg-gray-100 text-gray-800",
    Submitted: "bg-blue-100 text-blue-800",
    Pending: "bg-yellow-100 text-yellow-800",
    Approved: "bg-green-100 text-green-800",
    Rejected: "bg-red-100 text-red-800",
    Cancelled: "bg-gray-100 text-gray-800",
  };
  return styles[status] || "bg-gray-100 text-gray-800";
};

/**
 * Format date for display
 * @param {string} dateStr - Date string
 * @param {string} formatStr - Format pattern
 * @returns {string} - Formatted date
 */
export const formatDate = (dateStr, formatStr = "MMM dd, yyyy") => {
  if (!dateStr) return "";
  try {
    return format(parseISO(dateStr), formatStr);
  } catch {
    return dateStr;
  }
};

/**
 * Calculate accrual for a given period
 * @param {Object} rule - Leave rule with accrual settings
 * @param {number} months - Number of months
 * @returns {number} - Accrued leaves
 */
export const calculateAccrual = (rule, months) => {
  if (!rule?.accrualEnabled) return 0;
  return rule.accrualRate * months;
};
