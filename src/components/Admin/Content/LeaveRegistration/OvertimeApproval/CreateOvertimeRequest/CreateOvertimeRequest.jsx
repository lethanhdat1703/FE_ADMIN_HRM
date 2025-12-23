// CreateOvertimeRequest.jsx
import React, { useState, useEffect } from "react";
import { Modal, Form, Button, Alert } from "react-bootstrap";
import { toast } from "react-toastify";
import { createOvertimeRequest } from "../../../../../../services/OvertimeService";
import { getAllEmployee } from "../../../../../../services/EmployeeService";

const CreateOvertimeRequest = ({ show, onHide, onSuccess }) => {
  const [formData, setFormData] = useState({
    employeeId: "",
    overtimeDate: "",
    startTime: "",
    endTime: "",
    reason: "",
    overtimeType: 1, // Thay đổi từ 0 thành 1
    managerNote: "",
  });
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (show) {
      fetchEmployees();
    }
  }, [show]);

  const fetchEmployees = async () => {
    try {
      const response = await getAllEmployee("", "", "", "", "", 0, 1, 1000);
      if (response.isSuccess) {
        setEmployees(response.value.items || []);
      }
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.employeeId) {
      newErrors.employeeId = "Vui lòng chọn nhân viên";
    }

    if (!formData.overtimeDate) {
      newErrors.overtimeDate = "Vui lòng chọn ngày tăng ca";
    }

    if (!formData.startTime) {
      newErrors.startTime = "Vui lòng chọn giờ bắt đầu";
    }

    if (!formData.endTime) {
      newErrors.endTime = "Vui lòng chọn giờ kết thúc";
    }

    if (!formData.reason.trim()) {
      newErrors.reason = "Vui lòng nhập lý do tăng ca";
    }

    // Validate time logic
    if (formData.startTime && formData.endTime) {
      const startDateTime = new Date(
        `${formData.overtimeDate}T${formData.startTime}`
      );
      const endDateTime = new Date(
        `${formData.overtimeDate}T${formData.endTime}`
      );

      if (endDateTime <= startDateTime) {
        newErrors.endTime = "Giờ kết thúc phải sau giờ bắt đầu";
      }
    }

    // Validate overtime date
    if (formData.overtimeDate) {
      const selectedDate = new Date(formData.overtimeDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        newErrors.overtimeDate =
          "Không thể tạo yêu cầu tăng ca cho ngày trong quá khứ";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const requestData = {
        employeeId: formData.employeeId,
        overtimeDate: formData.overtimeDate,
        startTime: `${formData.overtimeDate}T${formData.startTime}:00`,
        endTime: `${formData.overtimeDate}T${formData.endTime}:00`,
        reason: formData.reason,
        overtimeType: parseInt(formData.overtimeType),
        managerNote: formData.managerNote,
      };

      const response = await createOvertimeRequest(requestData);

      if (response.isSuccess) {
        toast.success("Đã tạo yêu cầu tăng ca thành công!");
        handleClose();
        onSuccess();
      } else {
        toast.error(response.detail || "Có lỗi xảy ra khi tạo yêu cầu tăng ca");
      }
    } catch (error) {
      toast.error(error.detail || "Có lỗi xảy ra khi tạo yêu cầu tăng ca");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      employeeId: "",
      overtimeDate: "",
      startTime: "",
      endTime: "",
      reason: "",
      overtimeType: 1,
      managerNote: "",
    });
    setErrors({});
    onHide();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const getOvertimeTypeOptions = () => {
    const selectedDate = new Date(formData.overtimeDate);
    const dayOfWeek = selectedDate.getDay();

    if (dayOfWeek === 0 || dayOfWeek === 6) {
      // Sunday or Saturday
      return [{ value: 2, label: "Cuối tuần (hệ số x2.0)" }];
    } else {
      return [
        { value: 1, label: "Ngày thường (hệ số x1.5)" },
        { value: 3, label: "Ngày lễ (hệ số x3.0)" },
      ];
    }
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>Tạo yêu cầu tăng ca cho nhân viên</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <div className="row">
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>
                  Nhân viên <span className="text-danger">*</span>
                </Form.Label>
                <Form.Select
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleChange}
                  isInvalid={!!errors.employeeId}
                >
                  <option value="">Chọn nhân viên</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name} - {employee.maNV}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.employeeId}
                </Form.Control.Feedback>
              </Form.Group>
            </div>

            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>
                  Ngày tăng ca <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="date"
                  name="overtimeDate"
                  value={formData.overtimeDate}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  isInvalid={!!errors.overtimeDate}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.overtimeDate}
                </Form.Control.Feedback>
              </Form.Group>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>
                  Giờ bắt đầu <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="time"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  isInvalid={!!errors.startTime}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.startTime}
                </Form.Control.Feedback>
              </Form.Group>
            </div>

            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>
                  Giờ kết thúc <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="time"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                  isInvalid={!!errors.endTime}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.endTime}
                </Form.Control.Feedback>
              </Form.Group>
            </div>
          </div>

          {formData.overtimeDate && (
            <Form.Group className="mb-3">
              <Form.Label>
                Loại tăng ca <span className="text-danger">*</span>
              </Form.Label>
              <Form.Select
                name="overtimeType"
                value={formData.overtimeType}
                onChange={handleChange}
              >
                {getOvertimeTypeOptions().map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          )}

          <Form.Group className="mb-3">
            <Form.Label>
              Lý do yêu cầu tăng ca <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              placeholder="Nhập lý do yêu cầu nhân viên tăng ca..."
              isInvalid={!!errors.reason}
            />
            <Form.Control.Feedback type="invalid">
              {errors.reason}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Ghi chú của quản lý</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              name="managerNote"
              value={formData.managerNote}
              onChange={handleChange}
              placeholder="Nhập ghi chú thêm (không bắt buộc)..."
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Đóng
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? "Đang tạo..." : "Tạo yêu cầu"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default CreateOvertimeRequest;
