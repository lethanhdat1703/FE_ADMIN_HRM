import axiosCustomize from "../Utils/axiosCustomize";

const END_POINT = {
  OVERTIME: "Overtime",
};

const createOvertimeRequest = async (data) => {
  try {
    const response = await axiosCustomize.post(
      `${END_POINT.OVERTIME}/create-request`,
      data
    );
    return response;
  } catch (error) {
    throw error.response?.data || error;
  }
};

const getAllOvertime = (
  employeeName = "",
  fromDate = "",
  toDate = "",
  employeeResponse = "",
  overtimeType = "",
  sortOrder = "",
  pageIndex = 1,
  pageSize = 10
) => {
  return axiosCustomize.get(`${END_POINT.OVERTIME}`, {
    params: {
      EmployeeName: employeeName,
      FromDate: fromDate,
      ToDate: toDate,
      EmployeeResponse: employeeResponse,
      OvertimeType: overtimeType,
      SortOrder: sortOrder,
      PageIndex: pageIndex,
      PageSize: pageSize,
    },
  });
};

const respondToOvertimeRequest = (id, employeeResponse, employeeNote) => {
  return axiosCustomize.put(`${END_POINT.OVERTIME}/respond/${id}`, {
    employeeResponse,
    employeeNote,
  });
};

const checkInOvertime = (id) => {
  return axiosCustomize.put(`${END_POINT.OVERTIME}/check-in/${id}`);
};

const checkOutOvertime = (id) => {
  return axiosCustomize.put(`${END_POINT.OVERTIME}/check-out/${id}`);
};

export {
  getAllOvertime,
  createOvertimeRequest,
  respondToOvertimeRequest,
  checkInOvertime,
  checkOutOvertime,
};
