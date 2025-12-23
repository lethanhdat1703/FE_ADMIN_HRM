import axiosCustomize from "../Utils/axiosCustomize";

const END_POINT = {
  ATTENDANCE: "Attendance",
};

const getAllAttendance = (
  workplacename,
  attendanceStatus,
  pageIndex,
  pageSize
) => {
  return axiosCustomize.get(`${END_POINT.ATTENDANCE}`, {
    params: {
      WorkPlaceName: workplacename,
      AttendanceStatus: attendanceStatus, // Thay đổi từ Month thành AttendanceStatus
      PageIndex: pageIndex,
      PageSize: pageSize,
    },
  });
};

const createAttendance = (attendance) => {
  return axiosCustomize.post(
    `${END_POINT.ATTENDANCE}/checkinandcheckout`,
    attendance
  );
};
const updateAttendance = (attendance) => {
  return axiosCustomize.put(
    `${END_POINT.ATTENDANCE}/updateattendance/${attendance.id}`,
    attendance
  );
};
const updateOvertimeOutsideWorkHours = (attendance) => {
  return axiosCustomize.put(
    `${END_POINT.ATTENDANCE}/overtimeOutsideWorkHours/${attendance.id}`,
    attendance
  );
};
const updateAbsent = (attendance) => {
  return axiosCustomize.put(
    `${END_POINT.ATTENDANCE}/updateAbsent/${attendance.id}`,
    attendance
  );
};
const registerEmployeeFace = (employeeId, faceImageFile) => {
  const formData = new FormData();
  formData.append("faceImage", faceImageFile);
  return axiosCustomize.post(
    `${END_POINT.ATTENDANCE}/register-face/${employeeId}`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        "Content-Type": "multipart/form-data",
      },
    }
  );
};

export {
  getAllAttendance,
  createAttendance,
  updateAttendance,
  updateOvertimeOutsideWorkHours,
  updateAbsent,
  registerEmployeeFace,
};
