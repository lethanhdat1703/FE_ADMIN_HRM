// Fillter.jsx
import React from "react";
import { Form, Row, Col } from "react-bootstrap";

const Fillter = ({
  employeeResponse,
  setEmployeeResponse,
  overtimeType,
  setOvertimeType,
  fromDate,
  setFromDate,
  toDate,
  setToDate,
}) => {
  return (
    <Row>
      <Col md={3}>
        <Form.Group>
          <Form.Label>Phản hồi nhân viên</Form.Label>
          <Form.Select
            value={employeeResponse}
            onChange={(e) => setEmployeeResponse(e.target.value)}
          >
            <option value="">Tất cả</option>
            <option value="Chuaduyet">Chưa phản hồi</option>
            <option value="Daduyet">Đã đồng ý</option>
            <option value="Tuchoi">Từ chối</option>
          </Form.Select>
        </Form.Group>
      </Col>

      <Col md={3}>
        <Form.Group>
          <Form.Label>Loại tăng ca</Form.Label>
          <Form.Select
            value={overtimeType}
            onChange={(e) => setOvertimeType(e.target.value)}
          >
            <option value="">Tất cả</option>
            <option value="1">Ngày thường</option>
            <option value="2">Cuối tuần</option>
            <option value="3">Ngày lễ</option>
          </Form.Select>
        </Form.Group>
      </Col>

      <Col md={3}>
        <Form.Group>
          <Form.Label>Từ ngày</Form.Label>
          <Form.Control
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </Form.Group>
      </Col>

      <Col md={3}>
        <Form.Group>
          <Form.Label>Đến ngày</Form.Label>
          <Form.Control
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </Form.Group>
      </Col>
    </Row>
  );
};

export default Fillter;
