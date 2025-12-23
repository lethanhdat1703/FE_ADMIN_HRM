// OvertimeManagement.jsx
import React, { useEffect, useState } from "react";
import { Button } from "react-bootstrap";
import { Icon } from "@mdi/react";
import { mdiPlus } from "@mdi/js";
import { getAllOvertime } from "../../../../../services/OvertimeService";
import SearchFillter from "../../../../Common/Fillter/SearchFillter";
import Pagination from "../../../../Common/Pagination/Pagination";
import { useAuth } from "../../../../context/AuthContext";
import ListOvertimeManagement from "./ListOvertimeManagement/ListOvertimeManagement";
import CreateOvertimeRequest from "./CreateOvertimeRequest/CreateOvertimeRequest";
import "./OvertimeManagementStyle.scss";
import Fillter from "./Fillter/Fillter";

const OvertimeManagement = () => {
  const [listOvertime, setListOvertime] = useState([]);
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [filterText, setFilterText] = useState("");
  const [employeeResponse, setEmployeeResponse] = useState(""); // Bỏ filter mặc định
  const [overtimeType, setOvertimeType] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { user } = useAuth();

  const hasPermision = (feature) => {
    const roleAccess = {
      view: ["ADMIN", "HR_MANAGER", "DEPARTMENT_MANAGER"],
      create: ["ADMIN", "HR_MANAGER", "DEPARTMENT_MANAGER"],
      manage: ["ADMIN", "HR_MANAGER", "DEPARTMENT_MANAGER"],
    };
    if (!user?.roles || !roleAccess[feature]) return false;
    return roleAccess[feature].some((role) => user.roles.includes(role));
  };

  const fetchListOvertime = async (
    employeeName = "",
    fromDate = "",
    toDate = "",
    employeeResponse = "",
    overtimeType = "",
    pageIndex = 1,
    pageSize = 10
  ) => {
    try {
      setLoading(true);

      // Convert string status to number for API
      let employeeResponseNumber = "";
      if (employeeResponse === "Chuaduyet") employeeResponseNumber = 0;
      else if (employeeResponse === "Daduyet") employeeResponseNumber = 1;
      else if (employeeResponse === "Tuchoi") employeeResponseNumber = 2;

      // Sửa logic chuyển đổi overtime type để map với enum backend
      let overtimeTypeNumber = "";
      if (overtimeType === "1") overtimeTypeNumber = 1; // Weekday
      else if (overtimeType === "2") overtimeTypeNumber = 2; // Weekend
      else if (overtimeType === "3") overtimeTypeNumber = 3; // Holiday
      else if (overtimeType === "") overtimeTypeNumber = ""; // Tất cả

      console.log("Filter params:", {
        employeeName,
        fromDate,
        toDate,
        employeeResponse: employeeResponseNumber,
        overtimeType: overtimeTypeNumber,
      });

      let res = await getAllOvertime(
        employeeName,
        fromDate,
        toDate,
        employeeResponseNumber,
        overtimeTypeNumber, 
        "",
        pageIndex,
        pageSize
      );

      if (res.isSuccess) {
        setTotalCount(res.value.totalCount);
        setPageSize(res.value.pageSize);
        setListOvertime(res.value.items);
      } else {
        console.error("API error:", res.error);
        setListOvertime([]);
      }
    } catch (error) {
      console.error("Fetch error:", error);
      setListOvertime([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch initial data when component mounts
  useEffect(() => {
    if (hasPermision("view")) {
      fetchListOvertime(
        filterText,
        fromDate,
        toDate,
        employeeResponse,
        overtimeType,
        pageIndex,
        pageSize
      );
    }
  }, []);

  // Fetch data when pagination changes
  useEffect(() => {
    if (hasPermision("view")) {
      fetchListOvertime(
        filterText,
        fromDate,
        toDate,
        employeeResponse,
        overtimeType,
        pageIndex,
        pageSize
      );
    }
  }, [pageIndex, pageSize]);

  const handleFilter = () => {
    setPageIndex(1);
    fetchListOvertime(
      filterText,
      fromDate,
      toDate,
      employeeResponse,
      overtimeType,
      1,
      pageSize
    );
  };

  const handleClear = () => {
    setFilterText("");
    setEmployeeResponse("");
    setOvertimeType("");
    setFromDate("");
    setToDate("");
    setPageIndex(1);
    fetchListOvertime("", "", "", "", "", 1, pageSize);
  };

  const handlePreviousPage = () => {
    if (pageIndex > 1) {
      setPageIndex(pageIndex - 1);
    }
  };

  const handleNextPage = () => {
    if (pageIndex * pageSize < totalCount) {
      setPageIndex(pageIndex + 1);
    }
  };

  const handleCreateSuccess = () => {
    fetchListOvertime(
      filterText,
      fromDate,
      toDate,
      employeeResponse,
      overtimeType,
      pageIndex,
      pageSize
    );
  };

  if (!hasPermision("view")) {
    return <div>Bạn không có quyền truy cập trang này.</div>;
  }

  return (
    <div className="overtime-management-content container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Quản lý tăng ca</h2>
        {hasPermision("create") && (
          <Button variant="primary" onClick={() => setShowCreateModal(true)}>
            <Icon path={mdiPlus} size={1} className="me-2" />
            Tạo yêu cầu tăng ca
          </Button>
        )}
      </div>

      <div className="table-overtime-management-container">
        <div className="wrap_fillter">
          <SearchFillter
            filterText={filterText}
            setFilterText={setFilterText}
            handleFilter={handleFilter}
            handleClear={handleClear}
            placeholder="Nhập tên nhân viên"
          >
            <Fillter
              employeeResponse={employeeResponse}
              setEmployeeResponse={setEmployeeResponse}
              overtimeType={overtimeType}
              setOvertimeType={setOvertimeType}
              fromDate={fromDate}
              setFromDate={setFromDate}
              toDate={toDate}
              setToDate={setToDate}
            />
          </SearchFillter>
        </div>

        {loading ? (
          <div className="text-center p-4">
            <div className="spinner-border" role="status">
              <span className="sr-only">Đang tải...</span>
            </div>
          </div>
        ) : (
          <ListOvertimeManagement
            listOvertime={listOvertime}
            fetchListOvertime={() =>
              fetchListOvertime(
                filterText,
                fromDate,
                toDate,
                employeeResponse,
                overtimeType,
                pageIndex,
                pageSize
              )
            }
            hasPermision={hasPermision}
          />
        )}

        <Pagination
          pageIndex={pageIndex}
          pageSize={pageSize}
          totalCount={totalCount}
          handlePreviousPage={handlePreviousPage}
          handleNextPage={handleNextPage}
        />
      </div>

      {/* Create Overtime Request Modal */}
      <CreateOvertimeRequest
        show={showCreateModal}
        onHide={() => setShowCreateModal(false)}
        onSuccess={handleCreateSuccess}
      />
    </div>
  );
};

export default OvertimeManagement;
