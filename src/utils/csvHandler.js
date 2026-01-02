/**
 * CSV Handler Utility for Leave Management System
 * Provides import parsing and export formatting for assignments and balances
 */

/**
 * Parse CSV string into array of objects
 * @param {string} csvString - Raw CSV content
 * @param {string[]} requiredFields - Required column headers
 * @returns {{ success: boolean, data?: object[], errors?: string[] }}
 */
export const parseCSV = (csvString, requiredFields = []) => {
  const errors = [];
  const lines = csvString.trim().split("\n");

  if (lines.length < 2) {
    return {
      success: false,
      errors: ["CSV file must have at least a header row and one data row"],
    };
  }

  // Parse header
  const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""));

  // Validate required fields
  const missingFields = requiredFields.filter(
    (field) => !headers.includes(field)
  );
  if (missingFields.length > 0) {
    return {
      success: false,
      errors: [`Missing required columns: ${missingFields.join(", ")}`],
    };
  }

  // Parse data rows
  const data = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const values = parseCSVLine(line);
    if (values.length !== headers.length) {
      errors.push(
        `Row ${i + 1}: Column count mismatch (expected ${headers.length}, got ${
          values.length
        })`
      );
      continue;
    }

    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index];
    });
    data.push(row);
  }

  if (errors.length > 0 && data.length === 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data,
    errors: errors.length > 0 ? errors : undefined,
  };
};

/**
 * Parse a single CSV line handling quoted values
 * @param {string} line - CSV line
 * @returns {string[]}
 */
const parseCSVLine = (line) => {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());

  return result;
};

/**
 * Convert array of objects to CSV string
 * @param {object[]} data - Array of objects
 * @param {string[]} columns - Column headers to include
 * @returns {string}
 */
export const toCSV = (data, columns) => {
  if (!data || data.length === 0) {
    return columns.join(",") + "\n";
  }

  const header = columns.join(",");
  const rows = data.map((row) =>
    columns
      .map((col) => {
        const value = row[col] ?? "";
        // Escape values with commas or quotes
        if (
          typeof value === "string" &&
          (value.includes(",") || value.includes('"'))
        ) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      })
      .join(",")
  );

  return [header, ...rows].join("\n");
};

/**
 * Download CSV content as file
 * @param {string} content - CSV content
 * @param {string} filename - Download filename
 */
export const downloadCSV = (content, filename) => {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Trigger file input dialog and read file content
 * @param {function} onFileRead - Callback with file content
 * @param {string} accept - Accepted file types
 */
export const triggerFileUpload = (onFileRead, accept = ".csv") => {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = accept;

  input.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      onFileRead(event.target.result, file.name);
    };
    reader.onerror = () => {
      onFileRead(null, file.name, "Failed to read file");
    };
    reader.readAsText(file);
  };

  input.click();
};

// ============================================
// Assignment Import/Export Helpers
// ============================================

/**
 * Export assignments to CSV format
 * @param {object[]} assignments - Leave assignments array
 * @param {object[]} leaveRules - Leave rules for names
 * @returns {string}
 */
export const exportAssignmentsToCSV = (assignments, leaveRules) => {
  const data = assignments.map((a) => ({
    EmployeeID: a.employeeId,
    EmployeeName: a.employeeName,
    Department: a.department,
    Manager: a.manager,
    Type: a.type,
    AssignedRules: (a.assignedRules || [])
      .map((ruleId) => {
        const rule = leaveRules.find((r) => r.id === ruleId);
        return rule ? rule.shortName : ruleId;
      })
      .join(";"),
  }));

  return toCSV(data, [
    "EmployeeID",
    "EmployeeName",
    "Department",
    "Manager",
    "Type",
    "AssignedRules",
  ]);
};

/**
 * Parse assignments from CSV
 * @param {string} csvContent - CSV content
 * @param {object[]} leaveRules - Available leave rules
 * @returns {{ success: boolean, data?: object[], errors?: string[] }}
 */
export const parseAssignmentsFromCSV = (csvContent, leaveRules) => {
  const result = parseCSV(csvContent, ["EmployeeID", "AssignedRules"]);

  if (!result.success) {
    return result;
  }

  const errors = [];
  const data = [];

  result.data.forEach((row, index) => {
    const employeeId = row.EmployeeID?.trim();
    const rulesString = row.AssignedRules?.trim();

    if (!employeeId) {
      errors.push(`Row ${index + 2}: Missing EmployeeID`);
      return;
    }

    // Parse rules (semicolon or comma separated)
    const ruleNames = rulesString
      ? rulesString.split(/[;,]/).map((r) => r.trim())
      : [];

    // Convert rule names/shortNames to IDs
    const ruleIds = [];
    ruleNames.forEach((name) => {
      const rule = leaveRules.find(
        (r) =>
          r.id === name ||
          r.shortName === name ||
          r.name.toLowerCase() === name.toLowerCase()
      );
      if (rule) {
        ruleIds.push(rule.id);
      } else if (name) {
        errors.push(`Row ${index + 2}: Unknown leave rule "${name}"`);
      }
    });

    data.push({
      employeeId,
      employeeName: row.EmployeeName || "",
      department: row.Department || "",
      manager: row.Manager || "",
      type: row.Type || "Full Time",
      assignedRules: ruleIds,
    });
  });

  return {
    success: data.length > 0,
    data,
    errors: errors.length > 0 ? errors : undefined,
  };
};

// ============================================
// Balance Import/Export Helpers
// ============================================

/**
 * Export balances to CSV format
 * @param {object[]} balances - Leave balances array
 * @param {object[]} leaveRules - Leave rules for column headers
 * @returns {string}
 */
export const exportBalancesToCSV = (balances, leaveRules) => {
  const data = balances.map((emp) => {
    const row = {
      EmployeeID: emp.employeeId,
      EmployeeName: emp.employeeName,
      Department: emp.department,
      Location: emp.location,
    };

    // Add balance columns for each leave type
    leaveRules.forEach((rule) => {
      const balance = emp.balances[rule.id];
      row[`${rule.shortName}_Balance`] = balance?.balance ?? 0;
      row[`${rule.shortName}_Credited`] = balance?.credited ?? 0;
      row[`${rule.shortName}_Applied`] = balance?.applied ?? 0;
    });

    return row;
  });

  const columns = [
    "EmployeeID",
    "EmployeeName",
    "Department",
    "Location",
    ...leaveRules.flatMap((r) => [
      `${r.shortName}_Balance`,
      `${r.shortName}_Credited`,
      `${r.shortName}_Applied`,
    ]),
  ];

  return toCSV(data, columns);
};

/**
 * Parse balances from CSV
 * @param {string} csvContent - CSV content
 * @param {object[]} leaveRules - Available leave rules
 * @returns {{ success: boolean, data?: object[], errors?: string[] }}
 */
export const parseBalancesFromCSV = (csvContent, leaveRules) => {
  const result = parseCSV(csvContent, ["EmployeeID"]);

  if (!result.success) {
    return result;
  }

  const errors = [];
  const data = [];

  result.data.forEach((row, index) => {
    const employeeId = row.EmployeeID?.trim();

    if (!employeeId) {
      errors.push(`Row ${index + 2}: Missing EmployeeID`);
      return;
    }

    const balances = {};

    // Parse balance columns for each rule
    leaveRules.forEach((rule) => {
      const balanceKey = `${rule.shortName}_Balance`;
      const creditedKey = `${rule.shortName}_Credited`;
      const appliedKey = `${rule.shortName}_Applied`;

      if (row[balanceKey] !== undefined || row[rule.shortName] !== undefined) {
        const balance = parseFloat(row[balanceKey] || row[rule.shortName] || 0);
        const credited = parseFloat(row[creditedKey] || 0);
        const applied = parseFloat(row[appliedKey] || 0);

        if (isNaN(balance)) {
          errors.push(
            `Row ${index + 2}: Invalid balance value for ${rule.shortName}`
          );
          return;
        }

        balances[rule.id] = {
          balance: balance,
          credited: credited || balance,
          total: rule.annualLimit,
          applied: applied,
          penalty: 0,
        };
      }
    });

    if (Object.keys(balances).length > 0) {
      data.push({
        employeeId,
        employeeName: row.EmployeeName || "",
        department: row.Department || "",
        location: row.Location || "",
        balances,
      });
    }
  });

  return {
    success: data.length > 0,
    data,
    errors: errors.length > 0 ? errors : undefined,
  };
};

/**
 * Generate sample CSV template for assignments
 * @param {object[]} leaveRules - Available leave rules
 * @returns {string}
 */
export const generateAssignmentTemplate = (leaveRules) => {
  const ruleNames = leaveRules.map((r) => r.shortName).join(";");
  const sampleData = [
    {
      EmployeeID: "EMP001",
      EmployeeName: "John Doe",
      Department: "Engineering",
      Manager: "Sarah Smith",
      Type: "Full Time",
      AssignedRules: ruleNames,
    },
  ];

  return toCSV(sampleData, [
    "EmployeeID",
    "EmployeeName",
    "Department",
    "Manager",
    "Type",
    "AssignedRules",
  ]);
};

/**
 * Generate sample CSV template for balances
 * @param {object[]} leaveRules - Available leave rules
 * @returns {string}
 */
export const generateBalanceTemplate = (leaveRules) => {
  const columns = [
    "EmployeeID",
    "EmployeeName",
    "Department",
    "Location",
    ...leaveRules.flatMap((r) => [
      `${r.shortName}_Balance`,
      `${r.shortName}_Credited`,
      `${r.shortName}_Applied`,
    ]),
  ];

  const sampleRow = {
    EmployeeID: "EMP001",
    EmployeeName: "John Doe",
    Department: "Engineering",
    Location: "New York",
  };

  leaveRules.forEach((rule) => {
    sampleRow[`${rule.shortName}_Balance`] = 10;
    sampleRow[`${rule.shortName}_Credited`] = 12;
    sampleRow[`${rule.shortName}_Applied`] = 2;
  });

  return toCSV([sampleRow], columns);
};
