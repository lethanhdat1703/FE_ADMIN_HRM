// ListOvertimeManagement.jsx
import React, { useState, useEffect } from "react";
import { Button, Modal, Form, Table, Badge } from "react-bootstrap";
import { toast } from "react-toastify";
import { Icon } from "@mdi/react";
import {
  mdiEye,
  mdiAccountClock,
  mdiClockCheck,
  mdiClockAlert,
  mdiCalendar,
  mdiAccount,
} from "@mdi/js";
import "./ListOvertimeManagementStyle.scss";

const ListOvertimeManagement = (props) => {
  const { listOvertime, fetchListOvertime, hasPermision } = props;
  const [overtimes, setOvertimes] = useState([]);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    setOvertimes(listOvertime);
  }, [listOvertime]);

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const formatHours = (hours) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}p`;
  };

  const getOvertimeTypeLabel = (type) => {
    const types = {
      // Xử lý cả number và string
      0: "Ngày thường",
      1: "Cuối tuần",
      2: "Ngày lễ",
      Weekday: "Ngày thường",
      Weekend: "Cuối tuần",
      Holiday: "Ngày lễ",
    };
    return types[type] || type;
  };

  const getOvertimeTypeColor = (type) => {
    const colors = {
      0: "primary",
      1: "warning",
      2: "danger",
      Weekday: "primary",
      Weekend: "warning",
      Holiday: "danger",
    };
    return colors[type] || "secondary";
  };

  const getEmployeeResponseLabel = (status) => {
    const statuses = {
      Chuaduyet: "Chưa phản hồi",
      Daduyet: "Đã đồng ý",
      Tuchoi: "Từ chối",
    };
    return statuses[status] || status;
  };

  const getEmployeeResponseClass = (status) => {
    const classes = {
      Chuaduyet: "warning",
      Daduyet: "success",
      Tuchoi: "danger",
    };
    return classes[status] || "secondary";
  };

  const getCheckInOutStatus = (item) => {
    if (item.employeeResponse !== "Daduyet") {
      return { label: "Chưa đồng ý", color: "secondary" };
    }

    if (item.actualStartTime && item.actualEndTime) {
      return { label: "Đã hoàn thành", color: "success" };
    } else if (item.actualStartTime) {
      return { label: "Đã check-in", color: "info" };
    } else {
      return { label: "Chưa check-in", color: "warning" };
    }
  };

  const openDetailModal = (item) => {
    setSelectedItem(item);
    setShowDetailModal(true);
  };

  const calculateActualEarnings = (item) => {
    if (item.actualHours && item.actualAmount) {
      return item.actualAmount.toLocaleString("vi-VN");
    }
    return "Chưa có";
  };

  return (
    <>
      <div className="overtime-management-list container">
        <Table className="overtime-management-table" striped bordered hover>
          <thead>
            <tr className="text-center">
              <th>Mã NV</th>
              <th>Tên nhân viên</th>
              <th>Ngày tăng ca</th>
              <th>Thời gian yêu cầu</th>
              <th>Loại tăng ca</th>
              <th>Giờ đăng ký</th>
              <th>Phản hồi NV</th>
              <th>Trạng thái</th>
              <th>Quản lý tạo</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {listOvertime && listOvertime.length > 0 ? (
              listOvertime.map((item, index) => {
                const checkInOutStatus = getCheckInOutStatus(item);
                return (
                  <tr key={item.id} className="text-center">
                    <td>{item.employeeCode}</td>
                    <td className="text-start">
                      <div className="d-flex align-items-center">
                        <Icon
                          path={mdiAccount}
                          size={0.8}
                          className="me-2 text-muted"
                        />
                        {item.employeeName}
                      </div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center justify-content-center">
                        <Icon
                          path={mdiCalendar}
                          size={0.8}
                          className="me-2 text-muted"
                        />
                        {formatDate(item.overtimeDate)}
                      </div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center justify-content-center">
                        <Icon
                          path={mdiAccountClock}
                          size={0.8}
                          className="me-2 text-muted"
                        />
                        {formatDateTime(item.startTime)} -{" "}
                        {formatDateTime(item.endTime)}
                      </div>
                    </td>
                    <td>
                      <Badge bg={getOvertimeTypeColor(item.overtimeType)}>
                        {getOvertimeTypeLabel(item.overtimeType)}
                      </Badge>
                    </td>
                    <td>
                      <span className="fw-bold text-primary">
                        {formatHours(item.hours)}
                      </span>
                    </td>
                    <td>
                      <Badge
                        bg={getEmployeeResponseClass(item.employeeResponse)}
                      >
                        {getEmployeeResponseLabel(item.employeeResponse)}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg={checkInOutStatus.color}>
                        {checkInOutStatus.label}
                      </Badge>
                    </td>
                    <td className="text-start">
                      <div style={{ maxWidth: "120px" }}>
                        <small className="text-muted">
                          {item.createdByManagerName || "Hệ thống"}
                        </small>
                        <br />
                        <small className="text-muted">
                          {item.createdByManagerTime
                            ? formatDate(item.createdByManagerTime)
                            : ""}
                        </small>
                      </div>
                    </td>
                    <td>
                      <Button
                        variant="outline-info"
                        size="sm"
                        onClick={() => openDetailModal(item)}
                        title="Xem chi tiết"
                      >
                        <Icon path={mdiEye} size={0.8} />
                      </Button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td className="text-center" colSpan="10">
                  Không có dữ liệu
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>

      {/* Detail Modal */}
      <Modal
        show={showDetailModal}
        onHide={() => setShowDetailModal(false)}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Chi tiết yêu cầu tăng ca</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedItem && (
            <div className="overtime-detail-content">
              <div className="row">
                <div className="col-md-6">
                  <div className="info-section mb-4">
                    <h6 className="section-title">
                      <Icon path={mdiAccount} size={1} className="me-2" />
                      Thông tin nhân viên
                    </h6>
                    <div className="info-item">
                      <strong>Tên:</strong> {selectedItem.employeeName}
                    </div>
                    <div className="info-item">
                      <strong>Mã NV:</strong> {selectedItem.employeeCode}
                    </div>
                  </div>

                  <div className="info-section mb-4">
                    <h6 className="section-title">
                      <Icon path={mdiCalendar} size={1} className="me-2" />
                      Thông tin tăng ca
                    </h6>
                    <div className="info-item">
                      <strong>Ngày:</strong>{" "}
                      {formatDate(selectedItem.overtimeDate)}
                    </div>
                    <div className="info-item">
                      <strong>Thời gian:</strong>{" "}
                      {formatDateTime(selectedItem.startTime)} -{" "}
                      {formatDateTime(selectedItem.endTime)}
                    </div>
                    <div className="info-item">
                      <strong>Loại tăng ca:</strong>
                      <Badge
                        bg={getOvertimeTypeColor(selectedItem.overtimeType)}
                        className="ms-2"
                      >
                        {getOvertimeTypeLabel(selectedItem.overtimeType)}
                      </Badge>
                    </div>
                    <div className="info-item">
                      <strong>Số giờ đăng ký:</strong>{" "}
                      {formatHours(selectedItem.hours)}
                    </div>
                    <div className="info-item">
                      <strong>Hệ số tăng ca:</strong> x
                      {selectedItem.overtimeRate}
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="info-section mb-4">
                    <h6 className="section-title">
                      <Icon path={mdiAccountClock} size={1} className="me-2" />
                      Phản hồi của nhân viên
                    </h6>
                    <div className="info-item">
                      <strong>Trạng thái:</strong>
                      <Badge
                        bg={getEmployeeResponseClass(
                          selectedItem.employeeResponse
                        )}
                        className="ms-2"
                      >
                        {getEmployeeResponseLabel(
                          selectedItem.employeeResponse
                        )}
                      </Badge>
                    </div>
                    {selectedItem.employeeResponseTime && (
                      <div className="info-item">
                        <strong>Thời gian phản hồi:</strong>{" "}
                        {formatDate(selectedItem.employeeResponseTime)}
                      </div>
                    )}
                    {selectedItem.employeeNote && (
                      <div className="info-item">
                        <strong>Ghi chú của nhân viên:</strong>
                        <div className="note-content">
                          {selectedItem.employeeNote}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="info-section mb-4">
                    <h6 className="section-title">
                      <Icon path={mdiClockCheck} size={1} className="me-2" />
                      Thực hiện tăng ca
                    </h6>
                    <div className="info-item">
                      <strong>Check-in:</strong>{" "}
                      {selectedItem.actualStartTime
                        ? formatDateTime(selectedItem.actualStartTime)
                        : "Chưa check-in"}
                    </div>
                    <div className="info-item">
                      <strong>Check-out:</strong>{" "}
                      {selectedItem.actualEndTime
                        ? formatDateTime(selectedItem.actualEndTime)
                        : "Chưa check-out"}
                    </div>
                    <div className="info-item">
                      <strong>Số giờ thực tế:</strong>{" "}
                      {selectedItem.actualHours
                        ? formatHours(selectedItem.actualHours)
                        : "Chưa có"}
                    </div>
                    <div className="info-item">
                      <strong>Tiền tăng ca:</strong>
                      <span className="text-success fw-bold">
                        {calculateActualEarnings(selectedItem)} VND
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="info-section">
                <h6 className="section-title">
                  <Icon path={mdiClockAlert} size={1} className="me-2" />
                  Thông tin quản lý
                </h6>
                <div className="row">
                  <div className="col-md-6">
                    <div className="info-item">
                      <strong>Người tạo yêu cầu:</strong>{" "}
                      {selectedItem.createdByManagerName || "Hệ thống"}
                    </div>
                    <div className="info-item">
                      <strong>Thời gian tạo:</strong>{" "}
                      {formatDate(selectedItem.createdDate)}
                    </div>
                  </div>
                  <div className="col-md-6">
                    {selectedItem.managerNote && (
                      <div className="info-item">
                        <strong>Ghi chú của quản lý:</strong>
                        <div className="note-content">
                          {selectedItem.managerNote}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="info-section">
                <h6 className="section-title">Lý do yêu cầu tăng ca</h6>
                <div className="reason-content p-3 bg-light rounded">
                  {selectedItem.reason}
                </div>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailModal(false)}>
            Đóng
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ListOvertimeManagement;
